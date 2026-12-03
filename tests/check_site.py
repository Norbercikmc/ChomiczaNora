#!/usr/bin/env python3
"""Offline check of the public site's local HTML and lazy-loaded game assets."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("index.html", "admin/index.html", "Chomicza-Nora.html")


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ("src", "href"):
            if key in attrs:
                self.urls.append(attrs[key] or "")


def check_local(page, url):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not parts.path:
        return
    path = unquote(parts.path)
    target = (ROOT / path.lstrip("/") if path.startswith("/") else page.parent / path).resolve()
    if not target.is_relative_to(ROOT) or not target.exists():
        raise AssertionError(f"{page.relative_to(ROOT)}: missing local target {url}")


def main():
    for name in PAGES:
        page = ROOT / name
        parser = References()
        parser.feed(page.read_text(encoding="utf-8"))
        for url in parser.urls:
            check_local(page, url)
    # The game bundle is loaded dynamically, not by an HTML script tag.
    assert (ROOT / "assets/game.js").is_file()
    assert "assets/game.js" in (ROOT / "assets/page.js").read_text(encoding="utf-8")
    assert (ROOT / "assets/game.css").is_file()
    assert (ROOT / "assets/cinema.js").is_file()
    assert (ROOT / "images/Logo.png").is_file()
    for name in ("game-nav-icons.webp", "game-nav-buttons.webp"):
        data = (ROOT / "assets" / name).read_bytes()
        assert data[:4] == b"RIFF" and data[8:12] == b"WEBP", name
    print("OK: local HTML references and game assets")


if __name__ == "__main__":
    main()
