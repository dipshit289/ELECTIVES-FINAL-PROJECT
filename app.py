import json
import os
import re
from pathlib import Path
from urllib.parse import urlparse

import qrcode
import qrcode.image.svg
from flask import Flask, render_template, request

app = Flask(__name__)
DATA = Path(__file__).parent / "data"

def read_json(name):
    with open(DATA / name, encoding="utf-8") as f:
        return json.load(f)


def preview_enabled():
    return os.getenv("SINTA_REVIEW") == "1" and request.args.get("preview") == "true"


@app.get("/")
def index():
    return render_template("index.html", preview=preview_enabled())


@app.get("/api/guides")
def guide_list():
    review = preview_enabled()
    guides = [g for g in read_json("guides.json") if review or g["status"] == "approved"]
    return sorted(guides, key=lambda g: g["priority"])


@app.get("/api/offices")
def office_list():
    return list(dict.fromkeys(g["office"] for g in read_json("guides.json")))


@app.get("/api/links")
def link_list():
    return read_json("links.json")


def poster_url(site_url):
    """Validated permanent HTTPS address, or ValueError."""
    if not site_url:
        raise ValueError
    u = urlparse(site_url)
    host = u.hostname or ""
    if (u.scheme != "https" or "." not in host or re.fullmatch(r"[\d.]+", host)
            or re.search(r"\.(invalid|local|localhost|test|example)$", host)
            or u.query or u.fragment or u.username or u.password or u.port):
        raise ValueError
    return u.geturl()


@app.get("/qr-poster.html")
@app.get("/poster")
def poster():
    svg = url = None
    try:
        # Never encode request.host_url: a preview or local host could disappear.
        url = poster_url(read_json("links.json").get("siteUrl"))
        img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage,
                          error_correction=qrcode.constants.ERROR_CORRECT_M, border=4)
        svg = img.to_string().decode("utf-8")
    except (ValueError, OSError, KeyError):
        pass
    return render_template("poster.html", svg=svg, url=url)


if __name__ == "__main__":
    app.run()
