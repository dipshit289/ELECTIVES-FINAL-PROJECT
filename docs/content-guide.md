# Editing service guides

Use one object per service in the JSON array. Double-quote text and field names. Do not add comments or trailing commas. Copy this blank object, then fill it from the office's notes.

```json
{
  "id": "",
  "title": "",
  "office": "",
  "audience": "",
  "prerequisites": [],
  "location": "",
  "personToLookFor": "",
  "requirements": [],
  "price": "",
  "processingTime": "",
  "steps": [
    "Content pending office validation"
  ],
  "warnings": [],
  "redirects": [],
  "contributedBy": "",
  "status": "draft",
  "priority": 100,
  "keywords": [],
  "lastVerified": null,
  "approvedBy": null
}
```

| Field | What to enter |
| --- | --- |
| id | Unique stable lowercase words separated by hyphens. This becomes the shared URL fragment. |
| title, office | Service name and exact office name. Reuse existing office spelling for filters. |
| audience | Who can use the service. |
| prerequisites | Array of required prior approvals or eligibility conditions. |
| location, personToLookFor | Exact office location and confirmed contact person or role. |
| requirements | Array of documents and other checklist items. |
| price, processingTime | Confirmed fee or Free, and the office's turnaround time. |
| steps | Ordered array, one action per entry. |
| warnings | Array of office reminders, exceptions and deadlines. |
| redirects | Array such as [{"label":"Book an Appointment","linkKey":"appointment"}]. Use a key in links.json. |
| contributedBy | Guide contributor (person or group), or an empty string. |
| status | draft, for review, or approved. Only approved guides appear in the normal directory. |
| priority | Number. Smaller numbers appear first. The first three visible guides get quick-access cards. Equal values keep file order. |
| keywords | Array of student search terms and abbreviations. Avoid personal information. |
| lastVerified, approvedBy | Use null until signed, then YYYY-MM-DD and the approving office name. |

Use [NEEDS CONFIRMATION] for unverified details. For missing procedures, use “Content pending office validation” and draft status. Resolve flagged fields with the office before approval. Use an empty array for optional items with no entries. For a confirmed absence of prerequisites or fees, explicitly say “None” or “Free” as appropriate.

Use the review and publication steps in the [README](../README.md). Check a guide's direct link after publishing. Editing a guide's title is safe if you keep its ID.
