import json
import re
from pathlib import Path
from urllib.parse import urlparse

import qrcode
import qrcode.image.svg
from flask import Flask, render_template, request

app = Flask(__name__)
DATA = Path(__file__).parent / "data"

SHORT_NAMES = {
    "Admission & Registration Section": "Admission & Registration",
    "Office of Student Services (OSS)": "Student Services",
    "Administrative Office": "Administrative",
    "Academic Office": "Academic",
    "Accounting Office": "Accounting",
}


def read_json(name):
    with open(DATA / name, encoding="utf-8") as f:
        return json.load(f)


def destination(links, key, label=None, full=False):
    """Only ready https links (or mailto for 'feedback') are clickable."""
    item = links.get(key)
    item = item if isinstance(item, dict) else {}
    usable = False
    try:
        u = urlparse(item.get("url", ""))
        usable = bool(item.get("ready")) and (
            (u.scheme == "https" and bool(u.hostname) and not u.hostname.endswith(".invalid"))
            or (key == "feedback" and u.scheme == "mailto")
        )
    except ValueError:
        pass
    return {"name": label or item.get("label") or key, "url": item.get("url", ""),
            "system": item.get("system", ""), "usable": usable, "full": full}


@app.context_processor
def shared():
    """Data every page needs: header links, sidebar, footer."""
    links = read_json("links.json")
    keys = [k for k, v in links.items() if isinstance(v, dict) and k != "feedback"]
    dates = sorted(g["lastVerified"] for g in read_json("guides.json")
                   if g.get("status") == "approved" and g.get("lastVerified"))
    return {
        "nav_links": [destination(links, k) for k in keys],
        "partners": [destination(links, k, full=True) for k in keys],
        "feedback": destination(links, "feedback"),
        "dest_fn": lambda key, label=None: destination(links, key, label),
        "verified": dates[-1] if dates else "Pending office approval",
    }


@app.route("/")
def index():
    preview = request.args.get("preview") == "true"
    q = request.args.get("q", "").strip()
    office = request.args.get("office", "")

    all_guides = read_json("guides.json")
    guides = sorted((g for g in all_guides if preview or g.get("status") == "approved"),
                    key=lambda g: g.get("priority", 0))
    offices = list(dict.fromkeys(g["office"] for g in all_guides))
    matches = [
        g for g in guides
        if (not office or g["office"] == office)
        and q.lower() in " ".join([g["title"], g["office"], *g["keywords"], *g["steps"]]).lower()
    ]
    return render_template("index.html", preview=preview, query=q, office=office,
                           guides=guides, matches=matches, offices=offices,
                           short=SHORT_NAMES, filtering=bool(q or office))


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


@app.route("/poster")
def poster():
    svg = url = None
    try:
        # Never encode request.host_url: a preview or local host could disappear.
        url = poster_url(read_json("links.json").get("siteUrl"))
        img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage,
                          error_correction=qrcode.constants.ERROR_CORRECT_M, border=4)
        svg = img.to_string(encoding="unicode")
    except (ValueError, OSError, KeyError):
        pass
    return render_template("poster.html", svg=svg, url=url)


if __name__ == "__main__":
    print(app.root_path, app.jinja_loader.searchpath)
    app.run(debug=True)
