# SINTA COMPASS

The **Centralized Online Manual for Procedures and Student Services** helps students at PUP Santa Maria, Bulacan plan a campus office visit. A student who loses an ID, for example, can search for “lost ID” and open one guide to see which office to visit, what to bring, what the replacement costs, and how long processing takes.

Group 2 built the manual for the BSIT pilot in ELEC IT-FE1. Its goal is for a student to find the right guide in under one minute, starting from a single campus QR code or web address.

## What students can do

- Search by service, office, keyword, or wording in the steps. Combine a search with an office filter to narrow the results.
- Open a guide on a phone without installing an app or signing in. Each guide has a shareable link, requirements checklist, numbered steps, and office reminders.
- Continue to a partner system when the service requires a transaction. Group 1 manages appointment booking, Group 5 manages request tracking, and Group 3 manages Lost & Found. Each link becomes available when its destination is confirmed.

## Pilot coverage and review status

The seed collection covers 11 services across seven offices. Six entries contain gathered procedures for office review. Five await content validation. The public directory displays a guide once its office signs off and a collaborator marks it approved.

| Campus office | Services in the pilot |
| --- | --- |
| Admission & Registration Section | Freshman admission and PUPCET application |
| Office of Student Services | New ID, lost ID replacement, and Group 2's Excuse Letter Request |
| Registrar | Leave of absence and certifications |
| Administrative Office | Reservation of campus facilities (Sharlene) |
| Academic Office | Changing or adding a subject and applying for an overload |
| Accounting Office | General clearance |
| Clinic | Emergency and non-emergency consultation |

## Run the Flask integration branch

This branch serves the main frontend and the guide API from one Flask process. GitHub Pages continues to use the separate main branch.

From this repository folder, create a Python virtual environment and activate it:

```sh
python -m venv .venv
source .venv/bin/activate
```

On Windows PowerShell, activate with `.venv\Scripts\Activate.ps1`. Then run:

```sh
python -m pip install -r requirements.txt
python -m flask --app app run
```

Open http://127.0.0.1:5000/. The public view shows the campus offices until guides receive approval. For a local team review, stop the server, set `SINTA_REVIEW=1` in the environment (`export SINTA_REVIEW=1` in Bash or `$env:SINTA_REVIEW="1"` in PowerShell), restart it and open http://127.0.0.1:5000/?preview=true. Keep review mode on a local test machine.

## How the combined app works

- Flask reads data/guides.json and supplies approved entries at /api/guides. The frontend searches and filters these entries locally. /api/offices lists every office even when no guides are approved.
- /api/links supplies partner destinations from data/links.json.
- /poster displays the printable QR poster. It requires a permanent siteUrl before printing.
- Edit guide content using [the content guide](docs/content-guide.md) and record signed approvals in [the validation log](docs/validation-log.md).
