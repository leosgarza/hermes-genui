"""Verify sandbox download restrictions with trusted browser input.

Both frames use the compiled renderer and identical CSP.
Only the positive control receives allow-downloads.
Downloads are confined to a temporary test directory.
"""
from __future__ import annotations

import html
import json
import shutil
import time
from pathlib import Path

import pytest

from test_standalone_browser import (
    run_responsive_probe,
    standalone_bundle,  # noqa: F401 - shared pytest fixture
)
from test_standalone_navigation import policy_meta, restricted_policy


CHILD_PROBE = """
(async () => {
  const mode = document.body.dataset.mode;

  const report = data => parent.postMessage({
    type: "download-test",
    mode,
    ...data,
  }, "*");

  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

  try {
    const root = document.getElementById("hb-standalone-root");

    for (let i = 0; i < 100; i++) {
      if (root.querySelector(".hb-blocks")) break;
      await pause(50);
    }

    const checks = {
      opaqueOrigin: self.origin === "null",
      rendererReady:
        root.textContent.includes("Download isolation ready"),
      noRendererFailure:
        !root.querySelector(".hb-block-failed"),
      noRendererDownloadControl:
        !root.querySelector("[download]"),
    };

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Download test";
    button.style.cssText = [
      "position:fixed",
      "top:8px",
      "left:8px",
      "width:160px",
      "height:32px",
      "z-index:2147483647",
    ].join(";");

    document.body.append(button);

    button.addEventListener("click", async event => {
      if (!event.isTrusted) return;

      try {
        checks.trustedInput = event.isTrusted;
        checks.userActivation = navigator.userActivation.isActive;

        const blob = new Blob(
          ["synthetic-download-test:" + mode],
          {type: "text/plain"}
        );

        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = mode + "-probe.txt";

        document.body.append(anchor);
        anchor.click();
        anchor.remove();

        // Keep the object URL valid while the browser processes it.
        await pause(1000);

        URL.revokeObjectURL(url);

        checks.originalDocumentRetained =
          location.href === "about:srcdoc" &&
          document.getElementById("hb-standalone-root") === root;

        report({
          phase: "attempted",
          checks,
        });
      } catch (error) {
        report({
          phase: "error",
          error: String(error),
          checks,
        });
      }
    }, {once: true});

    report({
      phase: "ready",
      checks,
    });
  } catch (error) {
    report({
      phase: "error",
      error: String(error),
    });
  }
})();
"""


PARENT_PROBE = """
(() => {
  const results = {};

  window.addEventListener("message", event => {
    if (event.origin !== "null") return;
    if (event.data?.type !== "download-test") return;

    const mode = event.data.mode;
    if (mode !== "control" && mode !== "blocked") return;

    const frame = document.getElementById(mode + "-frame");

    if (!frame || event.source !== frame.contentWindow) return;

    results[mode] = {
      ...event.data,
      isolated: frame.contentDocument === null,
      sandbox: frame.getAttribute("sandbox"),
    };

    document.getElementById("probe-progress").textContent =
      JSON.stringify(results);

    if (event.data.phase === "error") {
      document.getElementById("probe-result").textContent =
        JSON.stringify({error: event.data.error, results});

      return;
    }

    if (results.control && results.blocked) {
      document.getElementById("probe-result").textContent =
        JSON.stringify({
          results,
          parentIntact:
            document.getElementById("parent-marker").textContent
              === "Trusted parent",
        });
    }
  });
})();
"""


@pytest.mark.parametrize(
    ("width", "height", "scheme"),
    [
        (1100, 900, "light"),
        (375, 300, "dark"),
    ],
    ids=["desktop-light", "phone-dark"],
)
def test_compiled_standalone_downloads(
    standalone_bundle: bytes,  # noqa: F811 - imported pytest fixture
    tmp_path: Path,
    width: int,
    height: int,
    scheme: str,
):
    chrome = next(
        (
            binary
            for name in ("google-chrome", "chromium", "chromium-browser", "chrome")
            if (binary := shutil.which(name))
        ),
        None,
    )

    if chrome is None:
        pytest.skip("Chrome/Chromium unavailable")

    bundle = standalone_bundle.decode("utf-8")

    assert "</script" not in bundle.lower()
    assert "</script" not in CHILD_PROBE.lower()

    downloads = tmp_path / "downloads"
    downloads.mkdir()

    payload = json.dumps([{
        "type": "text",
        "text": "Download isolation ready",
    }]).replace("<", "\\u003c")

    policy = restricted_policy(bundle, CHILD_PROBE)

    def child(mode: str) -> str:
        return (
            '<!doctype html><html><head><meta charset="utf-8">'
            + policy_meta(policy)
            + f"<style>html {{ color-scheme: {scheme}; }}</style>"
            + f'</head><body data-mode="{mode}">'
            + '<div id="hb-standalone-root"></div>'
            + '<script type="application/json" id="hb-standalone-data">'
            + payload
            + "</script><script>" + bundle + "</script>"
            + "<script>" + CHILD_PROBE + "</script></body></html>"
        )

    page = tmp_path / "probe.html"

    page.write_text(
        '<!doctype html><html><head><meta charset="utf-8"></head>'
        '<body style="margin:0">'
        '<span id="parent-marker" hidden>Trusted parent</span>'
        '<pre id="probe-progress">Starting</pre>'
        '<pre id="probe-result">pending</pre><script>'
        + PARENT_PROBE
        + '</script><iframe id="control-frame" '
        'sandbox="allow-scripts allow-downloads" '
        'style="display:block;border:0;width:320px;height:100px" srcdoc="'
        + html.escape(child("control"), quote=True)
        + '"></iframe><iframe id="blocked-frame" '
        'sandbox="allow-scripts" '
        + f'style="display:block;border:0;width:{width}px;height:{height}px" '
        + 'srcdoc="'
        + html.escape(child("blocked"), quote=True)
        + '"></iframe></body></html>',
        encoding="utf-8",
    )

    completed = []

    def exercise_downloads(cdp):
        def state():
            result = json.loads(cdp.js(
                'document.getElementById("probe-result").textContent'
            ))

            assert "error" not in result, result
            return result

        initial = state()

        for mode in ("control", "blocked"):
            assert initial["results"][mode]["phase"] == "ready"
            assert all(initial["results"][mode]["checks"].values())

        # Explicitly route browser downloads to our temporary directory.
        # This applies equally to both frames; sandbox flags still differ.
        cdp.call(
            "Browser.setDownloadBehavior",
            behavior="allow",
            downloadPath=str(downloads),
        )

        def click_frame(mode):
            frame_id = json.dumps(mode + "-frame")

            coords = json.loads(cdp.js("""
                JSON.stringify((() => {
                  const frame = document.getElementById("""
                + frame_id
                + """);

                  frame.scrollIntoView({block:"start"});

                  const rect = frame.getBoundingClientRect();
                  const x = rect.left + 88;
                  const y = rect.top + 24;

                  return {
                    x, y,
                    hitsFrame: document.elementFromPoint(x, y) === frame,
                  };
                })())
            """))

            assert coords["hitsFrame"], coords

            x, y = coords["x"], coords["y"]

            cdp.call("Input.dispatchMouseEvent", type="mouseMoved", x=x, y=y)
            cdp.call(
                "Input.dispatchMouseEvent",
                type="mousePressed",
                x=x, y=y, button="left", clickCount=1,
            )
            cdp.call(
                "Input.dispatchMouseEvent",
                type="mouseReleased",
                x=x, y=y, button="left", clickCount=1,
            )

            deadline = time.monotonic() + 8

            while time.monotonic() < deadline:
                result = state()

                if result["results"][mode]["phase"] == "attempted":
                    assert all(result["results"][mode]["checks"].values())
                    return

                time.sleep(0.1)

            pytest.fail("Trusted download attempt did not complete: " + mode)

        click_frame("control")

        positive = downloads / "control-probe.txt"

        deadline = time.monotonic() + 8

        while time.monotonic() < deadline:
            if positive.is_file():
                break

            time.sleep(0.1)

        assert positive.is_file(), (
            "Positive control failed to download; "
            "cannot establish sandbox enforcement"
        )

        assert positive.read_text(encoding="utf-8") == (
            "synthetic-download-test:control"
        )

        click_frame("blocked")

        # Keep Chrome alive to observe any delayed download.
        deadline = time.monotonic() + 2

        while time.monotonic() < deadline:
            names = sorted(path.name for path in downloads.iterdir())

            assert names == ["control-probe.txt"], names

            time.sleep(0.1)

        completed.append(state())

    run_responsive_probe(
        chrome,
        page,
        tmp_path,
        after_probe=exercise_downloads,
    )

    assert completed

    result = completed[0]

    print(
        f"\nDOWNLOAD SANDBOX {width}x{height} {scheme}: "
        + json.dumps(result, sort_keys=True)
    )

    names = sorted(path.name for path in downloads.iterdir())

    print("DOWNLOADED FILES: " + json.dumps(names))

    assert result["parentIntact"]

    control = result["results"]["control"]
    blocked = result["results"]["blocked"]

    assert control["sandbox"] == "allow-scripts allow-downloads"
    assert blocked["sandbox"] == "allow-scripts"

    for frame in (control, blocked):
        assert frame["isolated"]
        assert frame["phase"] == "attempted"
        assert all(frame["checks"].values()), frame

    assert names == ["control-probe.txt"]
