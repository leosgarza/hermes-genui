"""A board as an HTML file that a phone app draws inside the chat: the Hermes app, or Conduit's.

Hermes has its own transcript line, `::preview{file="…"}`: the client reads that HTML file from the chat's working
folder and shows it in a sandboxed frame inside the message. The phone app has no GenUI, but it knows that line. So
for a message sent from a phone, a board is written there as one self-contained page (renderer, styles, data).

Three things differ from the page served at /blocks/{id}/page:
- The renderer is packed (deflate, base64) and unpacked by the page: Hermes 1.0 cuts a previewed file at 512 KB, and
  the renderer alone is twice that. Newer versions allow 8 MB.
- Inline scripts are allowed. The client adds its own to the page (to measure its height and to pass taps on), and a
  policy naming only our renderer would block them. The page still can't reach any network but https pictures.
- The board gets its own `window.hermes`. The client's answers {ok: true} and has no draft; the board asks for send
  and draft, and wants a word back.
"""

import base64
import contextlib
import hashlib
import html
import json
import os
import tempfile
import threading
import zlib
from collections.abc import Callable
from pathlib import Path

from . import held_folder, store, surface
from .board_page_asset import load_renderer
from .board_page_html import render_page
from .board_page_snapshot import read_snapshot

FOLDER = "genui-boards"
MAX_PAGES = 500  # about 190 MB; past it the oldest pages go, and their old replies show an empty card

# The pages this plugin wrote, beside the profile's boards: {"/work/genui-boards/7f3a09bc.html": "<sha256>"}. A file is
# ours only while it is listed here and still holds what we wrote; nothing else is ever replaced or removed.
PAGE_LIST = "phone-pages.json"
NAMES = 20  # a board's page takes the first free one of <id>.html, <id>-2.html, … <id>-20.html
_list_lock = threading.Lock()

MAX_FILE_BYTES = 512 * 1024  # what Hermes 1.0 reads of a previewed file

# Everything here runs at once, with no waiting: the phone app measures the page when it has loaded, and a board drawn
# a moment later was measured as empty and shown 120 points tall. DecompressionStream only works with a wait, so the
# renderer is unpacked by hand (inflate, RFC 1951).
LOADER = b"""(function(){
function unpack(b,size){
  var out=new Uint8Array(size),at=0,to=0,hold=0,have=0;
  function bits(k){
    while(have<k){hold|=b[at++]<<have;have+=8}
    var v=hold&((1<<k)-1);hold>>>=k;have-=k;return v;
  }
  function tree(sizes){
    var count=new Uint16Array(16),next=new Uint16Array(16),sym=new Uint16Array(sizes.length),i;
    for(i=0;i<sizes.length;i++)count[sizes[i]]++;
    count[0]=0;
    for(i=1;i<16;i++)next[i]=next[i-1]+count[i-1];
    for(i=0;i<sizes.length;i++)if(sizes[i])sym[next[sizes[i]]++]=i;
    return {count:count,sym:sym};
  }
  function read(t){
    for(var code=0,first=0,index=0,len=1;len<16;len++){
      code|=bits(1);
      var n=t.count[len];
      if(code-n<first)return t.sym[index+code-first];
      index+=n;first=(first+n)<<1;code<<=1;
    }
    throw new Error("bad data");
  }
  function steps(extra,base){
    return extra.map(function(e){var start=base;base+=1<<e;return [start,e]});
  }
  var LEN=steps([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5],3).concat([[258,0]]);
  var DIST=steps([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],1);
  var ORDER=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],last,i;
  do{
    last=bits(1);
    var kind=bits(2),lit,dist;
    if(kind===0){
      hold=have=0;
      var n=b[at]|b[at+1]<<8;at+=4;
      out.set(b.subarray(at,at+n),to);at+=n;to+=n;
      continue;
    }
    if(kind===1){
      var fixed=[];
      for(i=0;i<288;i++)fixed.push(i<144?8:i<256?9:i<280?7:8);
      lit=tree(fixed);dist=tree(new Array(30).fill(5));
    }else{
      var nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,sizes=new Array(19).fill(0),all=[];
      for(i=0;i<nc;i++)sizes[ORDER[i]]=bits(3);
      var codes=tree(sizes);
      while(all.length<nl+nd){
        var c=read(codes),again=1,value=c;
        if(c===16){value=all[all.length-1];again=3+bits(2)}
        else if(c===17){value=0;again=3+bits(3)}
        else if(c===18){value=0;again=11+bits(7)}
        while(again--)all.push(value);
      }
      lit=tree(all.slice(0,nl));dist=tree(all.slice(nl));
    }
    for(;;){
      var s=read(lit);
      if(s<256){out[to++]=s;continue}
      if(s===256)break;
      var l=LEN[s-257],count=l[0]+bits(l[1]),d=DIST[read(dist)],back=d[0]+bits(d[1]);
      while(count--){out[to]=out[to-back];to++}
    }
  }while(!last);
  return out;
}
var host=window.hermes,mine={
  send:function(text){
    var to=window.hermes!==mine&&window.hermes||host;
    if(!to||typeof to.send!=="function")return Promise.resolve("failed");
    return Promise.resolve(to.send(text)).then(function(ack){
      if(ack&&ack.ok===true)return "sent";
      return ack&&ack.ok===false?"failed":"unknown";
    },function(){return "unknown"});
  },
  draft:function(){return Promise.resolve("failed")}
};
window.hermes=mine;
var held=document.getElementById("hb-packed"),packed=atob(held.textContent),bytes=new Uint8Array(packed.length);
for(var i=0;i<packed.length;i++)bytes[i]=packed.charCodeAt(i);
var script=document.createElement("script");
script.textContent=new TextDecoder().decode(unpack(bytes,+held.getAttribute("data-size")));
document.body.append(script);
})();"""


def session_cwd() -> str:
    """The chat's working folder, where the client may read a page from; "" when Hermes names none."""
    return surface.session_cwd()


def _packed(page: bytes, csp: str, renderer: bytes) -> bytes:
    """The page with its renderer packed, and a policy that lets the client's added scripts and LOADER run."""
    parts = [("script-src 'unsafe-inline'" if part.startswith("script-src") else part) for part in csp.split("; ")]
    old, new = (html.escape(text, quote=True).encode() for text in (csp, "; ".join(parts)))
    plain = b"<script>" + renderer + b"</script>"
    if page.count(old) != 1 or page.count(plain) != 1:
        raise ValueError("unexpected page")
    deflate = zlib.compressobj(9, zlib.DEFLATED, -15)
    packed = (f'<script id="hb-packed" type="text/plain" data-size="{len(renderer)}">'.encode()
              + base64.b64encode(deflate.compress(renderer) + deflate.flush()))
    return page.replace(old, new).replace(plain, packed + b"</script>\n<script>" + LOADER + b"</script>")


def _listed(root: Path) -> dict[str, str]:
    """The pages this plugin wrote, as path → sha256 of what it wrote; {} for a missing or damaged list."""
    try:
        found = json.loads((root / PAGE_LIST).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return {k: v for k, v in found.items() if isinstance(v, str)} if isinstance(found, dict) else {}


def _ours(page: Path, pages: dict[str, str]) -> bool:
    """Whether a file is a page this plugin wrote and nobody has changed since."""
    known = pages.get(str(page))
    if not known or page.is_symlink() or not page.is_file():
        return False
    try:
        return hashlib.sha256(page.read_bytes()).hexdigest() == known
    except OSError:
        return False


def _drop_oldest(folder: Path, pages: dict[str, str], keep: int = MAX_PAGES) -> None:
    """Keep the newest `keep` of this plugin's pages in a folder, and take the rest off the list. A listed file that is
    no longer ours (someone changed it) stays where it is."""
    here = [Path(path) for path in pages if Path(path).parent == folder]
    for gone in [p for p in here if not p.is_file()]:
        del pages[str(gone)]
    kept = [p for p in here if str(p) in pages]
    for page in sorted(kept, key=lambda p: p.stat().st_mtime, reverse=True)[keep:]:
        if _ours(page, pages):
            page.unlink(missing_ok=True)
        del pages[str(page)]


def _place(folder: Path, block_id: str, document: bytes, pages: dict[str, str]) -> Path | None:
    """Write a board's page: over its last one if that is ours, else under the first free name. A file that isn't ours
    is left alone. None when every name is taken."""
    for n in range(1, NAMES + 1):
        target = folder / (f"{block_id}.html" if n == 1 else f"{block_id}-{n}.html")
        if _ours(target, pages):
            handle, part = tempfile.mkstemp(dir=folder, suffix=".part")
            try:
                with os.fdopen(handle, "wb") as made:
                    made.write(document)
                Path(part).replace(target)
            except OSError:
                Path(part).unlink(missing_ok=True)
                raise
            return target
        try:
            # Only a new file, never one that is there or a link; and only for this user, as the replaced ones are.
            flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, "O_BINARY", 0)
            made = os.fdopen(os.open(target, flags, 0o600), "wb")
        except FileExistsError:
            continue
        try:
            with made:
                made.write(document)
        except OSError:
            target.unlink(missing_ok=True)
            raise
        return target
    return None


def write_page(block_id: str, cwd: str, root: Path | None = None) -> Path | None:
    """The board's page, written to <cwd>/genui-boards/<id>.html; None when it can't be made or shown."""
    folder = Path(cwd) if cwd else None
    if folder is None or not folder.is_absolute() or not folder.is_dir() or '"' in cwd or "\n" in cwd:
        return None
    try:
        root = root or store.default_root()
        asset = load_renderer()
        page = render_page(read_snapshot(block_id, root=root), renderer=asset.renderer,
                           expected_sha256=asset.expected_sha256, remote_images=True)
        document = _packed(page.html, page.csp, asset.renderer)
        if len(document) > MAX_FILE_BYTES:
            return None
        home = folder / FOLDER
        try:
            home.mkdir()
        except FileExistsError:
            if held_folder.is_link(home.lstat()):  # a project's own link would send the pages somewhere else
                return None
        else:  # our own new folder: ask the project's git to skip it. A folder that was there keeps its own rules.
            (home / ".gitignore").write_text("*\n", encoding="utf-8")
        with _list_lock:
            pages = _listed(root)
            target = _place(home, block_id, document, pages)
            if target is None:
                return None
            pages[str(target)] = hashlib.sha256(document).hexdigest()
            with contextlib.suppress(OSError):  # an old page that can't be removed doesn't cost this one
                _drop_oldest(home, pages)
            with contextlib.suppress(OSError):  # not listed, the page is never touched again
                store._write_whole(root / PAGE_LIST, json.dumps(pages, indent=0))
    except Exception:  # the reply still has its text
        return None
    return target


def preview_line(block_id: str, cwd: Callable[[], str] = session_cwd) -> str:
    """'::preview{file="/work/genui-boards/7f3a09bc.html"}', or "" when there is no page to show."""
    page = write_page(block_id, cwd())
    if page is None:
        return ""
    # On Windows, C:/Users/me/... is the same file to the app and has no backslash for Markdown to eat. A network folder
    # keeps its backslashes: the app knows it only by them.
    path = str(page) if page.drive.startswith("\\\\") else page.as_posix()
    return f'::preview{{file="{path}"}}'
