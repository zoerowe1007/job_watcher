"""The configuration and site files are in place and consistent."""
import re
import json
from pathlib import Path

from watcher.fetchers import FETCHERS

ROOT = Path(__file__).resolve().parent.parent
NEEDS = {"workday": ["host", "tenant", "site"], "oracle": ["host", "site"], "greenhouse": ["board"],
         "lever": ["company"], "ashby": ["board"], "smartrecruiters": ["company"]}


def test_sources_are_well_formed():
    sources = json.loads((ROOT / "sources.json").read_text())["sources"]
    names = [s["name"] for s in sources]
    assert len(names) == len(set(names))
    for s in sources:
        assert s["ats"] in FETCHERS
        assert s["employer"]
        for key in NEEDS[s["ats"]]:
            assert s.get(key), f"{s['name']} lacks {key}"


def test_candidates_file_parses():
    c = json.loads((ROOT / "tools" / "candidates.json").read_text())["candidates"]
    assert len(c) >= 15 and all(x["guesses"] for x in c)


def test_site_files_exist_and_share_navigation():
    for page in ("index.html", "browse.html", "market.html", "play.html"):
        html = (ROOT / page).read_text()
        for link in ('href="index.html"', 'href="browse.html"', 'href="market.html"', 'href="play.html"',
                     'assets/style.css', 'manifest.webmanifest'):
            assert link in html, f"{page} lacks {link}"
        assert 'aria-current="page"' in html
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text())
    assert manifest["start_url"] and manifest["display"] == "standalone"
    sizes = {i["sizes"] for i in manifest["icons"]}
    assert {"192x192", "512x512"} <= sizes
    for icon in manifest["icons"]:
        assert (ROOT / icon["src"]).exists()
    assert "fetch" in (ROOT / "sw.js").read_text()


def test_every_village_house_points_at_a_real_element():
    cfg = (ROOT / "assets" / "village-config.js").read_text(encoding="utf-8")
    houses = re.findall(r"page: '([\w.]+)',\s*id: '([\w-]+)'", cfg)
    assert len(houses) == 6
    for page, target in houses:
        html = (ROOT / page).read_text(encoding="utf-8")
        # Market headings are numbered by market.html's own script (h1 ... h6)
        assert f'id="{target}"' in html or (page == "market.html" and '<h2 id="h\' + n' in html), f"{page} has no #{target}"
    for page in ("index.html", "browse.html", "market.html", "play.html"):
        html = (ROOT / page).read_text(encoding="utf-8")
        assert 'id="village"' in html and "assets/village.js" in html and "assets/village-config.js" in html
        assert "assets/game.js" in html and "assets/game-config.js" in html and "assets/play-calc.js" in html
