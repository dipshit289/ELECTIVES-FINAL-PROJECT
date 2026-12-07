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

## How the site works

The site uses HTML, CSS, and vanilla JavaScript. The browser reads procedures from `data/guides.json` and partner destinations from `data/links.json`. Collaborators can update an office procedure or fix a link through GitHub without changing the page layout. The printable QR poster points to the permanent homepage so the same poster can serve future guide revisions.

## Run the manual

From this folder, run `python3 -m http.server 3000` and visit http://localhost:3000/. Use a local HTTP server so the browser can read the JSON files. No build or installation is required if Python 3 is available.

Open [team preview](http://localhost:3000/?preview=true) to review all 11 entries. Open [the lost ID example](http://localhost:3000/?preview=true#lost-id-replacement) to test a shared guide. The public directory starts empty because the references contain no office sign-offs. Preview is an editorial convenience on a static site. Anyone can read the JSON or use the preview URL. Keep private records and student information out of this repository.

## Files

- `index.html`, `css/site.css`, `js/app.js` — directory, navigation, search, guide display and print styles
- `data/guides.json` — guide content, priority and verification
- `data/links.json` — partner destinations, feedback and permanent poster address
- `qr-poster.html`, `css/poster.css`, `js/poster.js` — printable static QR poster
- `images/pup-seal.png` — [PUP seal source](https://www.pup.edu.ph/resources/images/logo.png)
- `js/vendor/` — locally bundled qrcode-generator 1.4.4 by Kazuhiko Arase and its MIT license
- `docs/` — content instructions, sign-off log and testing checklists

## Edit content or add a guide

1. A repository collaborator opens `data/guides.json` on GitHub and chooses the pencil icon.
2. For a new guide, copy the object in [the content guide](docs/content-guide.md) into the array. Separate neighboring objects with a comma. Choose a unique, permanent ID.
3. Enter office-provided facts, mark gaps and keep the guide in draft. Set priority using the survey results. All seed entries have the same provisional priority.
4. Commit the change. Check the guide in team preview, proofread it, expand it and select **Print this guide**. The sheet has an office signature and date line.
5. Record the signed approval in [the validation log](docs/validation-log.md). Set the verification date, approving office and approved status together. Confirm it appears in public search and at its shared link.
6. When a procedure changes, return it to review until the office signs the revision. Keep the same ID so the link continues to work.

## Deploy to GitHub Pages

1. In this repository, add the student editors as collaborators under Settings.
2. Confirm that `index.html` and the `data`, `css`, and `js` folders are at the root of the main branch.
3. Open Settings → Pages. Under Build and deployment, choose **Deploy from a branch**, select **main** and **/(root)**, then save.
4. Wait for Pages to report a successful deployment. Open the HTTPS site URL shown under Settings → Pages and check the public page and team preview.
5. Copy that exact permanent homepage URL, including the repository path and trailing slash, into `siteUrl` in data/links.json. For a permanent custom domain, finish DNS and HTTPS setup and test it before setting this value. Never enter a preview, IP address, temporary domain or short-lived redirect.
6. For each confirmed partner, replace the placeholder URL and set ready to true. Set feedback.url to the team's free Google Form or a team mailto address, then enable feedback.ready. Commit and wait for redeployment.
7. Visit qr-poster.html on the deployed site. The bundled library encodes the configured address directly. Print the poster once the [QR tests](docs/qr-testing-checklist.md) pass. Future guide edits do not change the destination. Keep the repository name, owner and address stable for the life of the posters.

Free hosting alternatives are Netlify or Cloudflare Pages. GitHub Pages is the intended host for this pilot.

## Anonymous counts

The logEvent(type, payload) hook in js/app.js does nothing by default. It supports guide opens by ID, partner clicks by link key and submitted searches matching known keywords. Live keystrokes and arbitrary search text are never sent. To connect free GoatCounter for a qualifying project, wire the hook to anonymous event counts using these allowlisted values, exclude preview traffic and verify the privacy settings before updating the footer notice. Do not send names, student numbers, account identifiers or raw search strings.

## Before launch

Complete [the pre-launch checklist](docs/pre-launch.md), including office approval, survey-based priorities, mobile tests and poster checks.
