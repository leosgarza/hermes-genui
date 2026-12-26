import importlib
from pathlib import Path

import pytest

from conftest import load_plugin_package

load_plugin_package()
nudge = importlib.import_module("hermes_genui.hooks.visual_nudge")


def test_visual_asks_get_the_reminder_in_the_desktop_app():
    for ask in ["Create an interesting dashboard of my profiles, rich and interactive",
                "show the analysis visually", "compare Alphabet and Microsoft", "plan 3 days in Lisbon",
                "chart my spending", "how's the market?"]:
        context = nudge.visual_nudge(user_message=ask, platform="local")
        assert context and "show_blocks" in context and "::preview" in context, ask


def test_plain_questions_get_nothing():
    assert nudge.visual_nudge(user_message="what's the capital of Peru?", platform="local") is None


def test_other_surfaces_get_nothing():
    assert nudge.visual_nudge(user_message="make a dashboard", platform="telegram") is None
    assert nudge.visual_nudge(user_message="make a dashboard", platform="cli") is None


def test_multimodal_messages_are_read_from_their_text_parts():
    parts = [{"type": "text", "text": "turn this into a dashboard"}, {"type": "image_url", "image_url": {"url": "x"}}]
    assert nudge.visual_nudge(user_message=parts, platform="local")


def test_things_to_keep_on_screen_get_the_keep_reminder():
    for ask in ["put NVDA and Pune weather on my Today page", "always show my CPU and RAM",
                "keep an eye on my scheduled tasks on the Today page", "pin it to my sidebar",
                "put NVDA in my ticker", "pin Tokyo time to the status bar"]:
        assert nudge.visual_nudge(ask, "local") == nudge.KEEP_REMINDER, ask
    # Today page: the today-page recipe. A dashboard kept as a sidebar page: board_page. No ticker to send anyone to.
    assert "today-page recipe" in nudge.KEEP_REMINDER and "board_page keep" in nudge.KEEP_REMINDER
    assert "live_board" not in nudge.KEEP_REMINDER and "no status-bar ticker" in nudge.KEEP_REMINDER


def test_one_off_dashboards_and_prices_still_get_the_block_reminder():
    for ask in ["an NVDA dashboard", "how's the market?"]:
        assert nudge.visual_nudge(ask, "local") == nudge.MENU_REMINDER, ask
    assert nudge.visual_nudge("live NVDA price", "local") != nudge.KEEP_REMINDER  # "live" alone isn't a place


def test_asks_to_keep_something_on_screen_get_nothing_off_desktop():
    assert nudge.visual_nudge("put NVDA on my Today page", "telegram") is None


def test_ordinary_uses_of_ticker_sidebar_and_pin_are_not_asks_to_keep_something():
    for ask in ["Compare AAPL and MSFT, ticker symbols included", "what's the ticker for Reliance",
                "add a sidebar to this layout", "my SIM pin isn't working"]:
        assert nudge.visual_nudge(ask, "local") != nudge.KEEP_REMINDER, ask
    assert nudge.visual_nudge("Compare AAPL and MSFT, ticker symbols included", "local") == nudge.MENU_REMINDER


def test_personal_dashboard_asks_get_the_assistant_reminder():
    for ask in ["create my personal dashboard", "be my assistant", "watch my mail and calendar",
                "set up a personal assistant"]:
        assert nudge.visual_nudge(ask, "local") == nudge.ASSISTANT_REMINDER, ask
    assert "personal-assistant" in nudge.ASSISTANT_REMINDER
    assert nudge.visual_nudge("create my personal dashboard", "telegram") is None


def test_asks_for_slides_to_swipe_get_the_reminder():
    for ask in ["Tell it as a story in slides: how rooftop solar pays for itself",
                "Give me my year in running as a few slides I can swipe through",
                "Recap compound interest for me", "Explain photosynthesis as a short story",
                "a visual story of how a bill becomes law", "Make it a slideshow"]:
        assert nudge.asks_for_story(ask), ask
        assert nudge.visual_nudge(ask, "local") == nudge.MENU_REMINDER + nudge.STORY_REMINDER, ask
    assert "slides to swipe" in nudge.REMINDER


def test_a_story_in_words_or_a_deck_to_take_away_is_not_an_ask_for_slides():
    for ask in ["Write me a story about a dragon", "What's the story with the new tax rule?",
                "Make slides for Monday as a PowerPoint", "Export the slides as a PDF",
                "Build me a pitch deck in Keynote", "Write an HTML slideshow file"]:
        assert not nudge.asks_for_story(ask), ask
    assert nudge.visual_nudge("Write me a story about a dragon", "local") is None
    assert nudge.visual_nudge("Make slides for Monday as a PowerPoint", "local") is None
    assert nudge.visual_nudge("Recap my week", "telegram") is None


def test_a_presentation_asked_for_by_name_is_an_ask_for_slides():
    for ask in ["Make a presentation on how vaccines work", "Create a pitch deck for my coffee subscription",
                "make a ppt on the history of the internet", "I need a deck for the board on Monday",
                "Prepare an investor deck for our seed round", "Turn these numbers into a presentation",
                "A presentation about the monsoon for class 8", "Put together a sales deck for Acme"]:
        assert nudge.asks_for_story(ask), ask


def test_a_deck_that_is_not_slides_or_talk_about_a_presentation_is_not_an_ask_for_one():
    for ask in ["My presentation is on Monday", "Build a wooden deck behind the house",
                "How is a deck of cards shuffled?", "Make a card deck game in Python",
                "Give me tips for my presentation", "Write a speech for my presentation",
                "Make a presentation on tax as a pptx", "Save the deck as deck.ppt", "Create a PowerPoint deck on tax",
                "The presentation went well"]:
        assert not nudge.asks_for_story(ask), ask


def test_asks_for_a_picture_drawn_by_the_model_get_the_drawing_reminder_too():
    for ask in ["Draw me a simple animated picture of how the water cycle works", "Sketch how a lever works",
                "Can you illustrate why the moon has phases?", "Make an animation of a pendulum"]:
        assert nudge.asks_for_drawing(ask), ask
        assert nudge.visual_nudge(ask, "local") == nudge.MENU_REMINDER + nudge.DRAWING_REMINDER, ask
    both = "Explain a rainbow in four slides and draw the light bending yourself on one of them"
    assert nudge.visual_nudge(both, "local") == nudge.MENU_REMINDER + nudge.STORY_REMINDER + nudge.DRAWING_REMINDER
    assert "drawing block" in nudge.DRAWING_REMINDER
    assert nudge.visual_nudge("Sketch how a lever works", "telegram") is None


def test_a_chart_or_the_word_draw_alone_is_not_an_ask_for_a_drawing():
    for ask in ["Draw a chart of my expenses", "Draw me a dashboard for my budget", "Explain the water cycle",
                "How much can I draw from my provident fund?", "The match ended in a draw", "Draw up a list of names",
                # Data is charted, not drawn by hand (both were answered with a hand-made SVG chart in an eval run).
                "Rank cities by average rent and draw the lengths: Mumbai 55k, Bengaluru 38k, Pune 28k, Kochi 16k",
                "Sensor readings: Mon 21.4, Tue 22.1, Wed missing, Thu 23.8. Don't draw it as zero.",
                "Draw this for me"]:
        assert not nudge.asks_for_drawing(ask), ask
    assert nudge.visual_nudge("Draw a chart of my expenses", "local") == nudge.MENU_REMINDER
    assert nudge.visual_nudge("The match ended in a draw", "local") is None


def test_an_ask_for_study_notes_is_reminded_of_the_notes_block():
    for ask in ["Write me study notes on compound interest", "Explain photosynthesis like a page from a book",
                "Make notes on the French Revolution", "Give me a study guide for the water cycle",
                "Teach me first principles thinking, notes like a book", "Show me some cool book notes as newspaper",
                "First principles, notes as a magazine"]:
        assert nudge.asks_for_notes(ask), ask
        assert nudge.visual_nudge(ask, "local").endswith(nudge.NOTES_REMINDER), ask
    assert nudge.visual_nudge("Write me study notes on tax", "local") == nudge.MENU_REMINDER + nudge.NOTES_REMINDER


def test_a_note_to_keep_or_a_file_is_not_an_ask_for_study_notes():
    for ask in ["Note that I'm away on Friday", "Add this to my notes", "Explain photosynthesis",
                "Take a note: call the bank", "Study notes on tax as a PDF", "What did my meeting notes say?",
                # Notes of one's own life, notes that exist already, and a book in another sense (review 4).
                "Make notes on my call with Ravi", "make notes for the meeting tomorrow",
                "give me notes for my dentist appointment", "He reads me like a book",
                "the house looks like a page from a book", "Where are my study notes?", "Where are my book notes?",
                "Lecture notes from yesterday are in my Downloads, summarise them"]:
        assert not nudge.asks_for_notes(ask), ask
    assert nudge.visual_nudge("Explain photosynthesis", "local") is None


def test_a_phone_apps_message_gets_the_markdown_reminder(monkeypatch):
    monkeypatch.setattr(nudge.surface, "phone_turn", lambda client=None: True)
    for ask in ["make a dashboard", "what's the capital of Peru?", "put NVDA on my Today page",
                "write me study notes on tax", "tell it as a story in slides", "draw me how a lever works"]:
        context = nudge.visual_nudge(user_message=ask, platform="desktop")
        assert context == nudge.PHONE_REMINDER, ask
        assert "Markdown" in context and "show_blocks" in context
    assert nudge.visual_nudge(user_message="make a dashboard", platform="telegram") is None


def test_a_webapp_client_gets_the_phone_reminder_for_any_wording(monkeypatch):
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "webapp"})
    for ask in ["make a dashboard", "what's the capital of Peru?", "put NVDA on my Today page"]:
        context = nudge.visual_nudge(user_message=ask, platform="local", session_id="s-web")
        assert context == nudge.PHONE_REMINDER, ask
        assert "phone or desktop browser" in context
        assert "show_blocks" in context


@pytest.mark.parametrize("platform", ["local", "desktop"])
def test_webapp_gets_the_phone_reminder_on_any_drawing_platform(monkeypatch, platform):
    # A webapp on a desktop platform gets the text reminder too; the decision uses the announced kind,
    # not the device or browser width.
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "webapp"})
    context = nudge.visual_nudge("make a dashboard", platform=platform, session_id=f"s-web-{platform}")
    assert context == nudge.PHONE_REMINDER
    assert "desktop browser" in context


def test_a_mobile_client_gets_the_phone_reminder_for_any_wording(monkeypatch):
    # Sagar's mobile path, through the live client read rather than a patched phone_turn.
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "mobile"})
    for ask in ["make a dashboard", "what's the capital of Peru?", "put NVDA on my Today page"]:
        context = nudge.visual_nudge(user_message=ask, platform="local", session_id="s-mobile")
        assert context == nudge.PHONE_REMINDER, ask
        assert "show_blocks" in context


def test_the_webapp_reminder_points_at_the_shipped_recipe_and_not_a_machine_path(monkeypatch):
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "webapp"})
    out = nudge.visual_nudge("make a dashboard", platform="local", session_id="s-recipe")
    assert nudge.PHONE_RECIPE_DOC in out
    assert "/Volumes/" not in out and "/Users/" not in out and "C:\\" not in out
    assert "one column" in out and "phone width" in out
    assert "carry every fact" in out
    assert "find_photos" not in out
    assert "stock photo" in out
    assert "plugin does not generate" in out
    # The recipe doc ships in the repo and itself carries no machine-local path.
    recipe = Path(nudge.__file__ or "").resolve().parent.parent / nudge.PHONE_RECIPE_DOC
    assert recipe.is_file()
    assert "/Volumes/" not in recipe.read_text(encoding="utf-8")
    # Desktop keeps the desktop reminder and does not get the phone recipe pointer.
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "desktop"})
    desk = nudge.visual_nudge("make a dashboard", platform="local", session_id="s-desk")
    assert desk == nudge.MENU_REMINDER
    assert nudge.PHONE_RECIPE_DOC not in desk
    assert "/Volumes/" not in desk


def test_the_phone_reminder_states_policy_for_webapp_and_incapacity_for_phone(monkeypatch):
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "webapp"})
    out = nudge.visual_nudge("make a dashboard", platform="local", session_id="s-policy")
    # The webapp clause is a deliberate per-turn policy, not an inability; the phone clause is real.
    assert "Hermes phone app" in out and "can't draw boards" in out
    assert "web app" in out and "under this policy" in out
    assert "chooses text even where the Webapp can draw" in out
    assert "a web app can't draw" not in out
    assert out == nudge.PHONE_REMINDER
    # Mobile still gets the same reminder; desktop still gets the draw reminder.
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "mobile"})
    assert nudge.visual_nudge("make a dashboard", platform="local", session_id="s-policy-m") == nudge.PHONE_REMINDER
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "desktop"})
    assert nudge.visual_nudge("make a dashboard", platform="local", session_id="s-policy-d") == nudge.MENU_REMINDER


def test_the_phone_reminder_is_self_contained_without_the_doc(monkeypatch):
    # The reminder carries the key guidance itself, so it is useful even where the shipped doc is absent.
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "webapp"})
    out = nudge.visual_nudge("make a dashboard", platform="local", session_id="s-standalone")
    for phrase in ("one column", "phone width", "carry every fact", "stock photo",
                  "plugin does not generate or deliver"):
        assert phrase in out


def test_a_failed_client_getter_falls_back_to_the_platform(monkeypatch):
    def broken():
        raise RuntimeError("no turn client")
    monkeypatch.setattr(nudge.surface, "_turn_client", broken)
    # No usable client is not a phone: the desktop reminder (draw) comes back, not the phone form.
    assert nudge.visual_nudge("make a dashboard", platform="local", session_id="s-fail") == nudge.MENU_REMINDER
    assert nudge.visual_nudge("what's the capital of Peru?", platform="local", session_id="s-fail2") is None


def test_a_desktop_client_still_draws(monkeypatch):
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {"kind": "desktop"})
    assert nudge.visual_nudge("make a dashboard", platform="local", session_id="s-desk2") == nudge.MENU_REMINDER
    assert nudge.visual_nudge("what's the capital of Peru?", platform="local", session_id="s-desk3") is None


def test_no_client_keeps_the_platform(monkeypatch):
    monkeypatch.setattr(nudge.surface, "_turn_client", lambda: {})
    assert nudge.visual_nudge("make a dashboard", platform="local", session_id="s-none") == nudge.MENU_REMINDER
    assert nudge.visual_nudge("what's the capital of Peru?", platform="local", session_id="s-none2") is None


def test_the_phone_reminder_states_the_pocket_rules():
    reminder = nudge.PHONE_REMINDER
    assert "the words carry every fact" in reminder and "say each fact once" in reminder
    assert "no closing recap" in reminder
    assert "the decision, or the one thing to watch, first" in reminder
    for kind in ("status", "checklist", "report", "comparison"):
        assert kind in reminder
    assert "text only, with no picture" in reminder
    assert "only for a trend" in reminder and "shape only" in reminder
    assert "Never attach a picture that only repeats readable text" in reminder


def test_the_recipe_says_decision_first_each_fact_once_and_a_picture_only_for_a_trend():
    recipe = (Path(nudge.__file__ or "").resolve().parent.parent / nudge.PHONE_RECIPE_DOC).read_text(encoding="utf-8")
    for rule in ("Decision first", "Say each fact once", "only for a trend", "shape only"):
        assert rule in recipe, rule
