"use strict";
const $ = (selector) => document.querySelector(selector);
const preview = new URLSearchParams(location.search).get("preview") === "true";
let guides = [],
  links = {},
  office = "",
  activeId = "";
const shortNames = {
  "Admission & Registration Section": "Admission & Registration",
  "Office of Student Services (OSS)": "Student Services",
  "Administrative Office": "Administrative",
  "Academic Office": "Academic",
  "Accounting Office": "Accounting",
};

// This hook deliberately sends and stores nothing.
function logEvent(type, payload) {}
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
async function readJSON(file) {
  const response = await fetch("data/" + file);
  if (!response.ok) throw Error("Could not load " + file);
  return response.json();
}
function destination(key, label, full = false) {
  const item = links[key];
  let usable = false;
  try {
    const url = new URL(item.url);
    usable =
      item.ready &&
      ((url.protocol === "https:" && !url.hostname.endsWith(".invalid")) ||
        (key === "feedback" && url.protocol === "mailto:"));
  } catch {
    /* Pending destinations stay disabled. */
  }
  const name = label || item?.label || key;
  const node = el(usable ? "a" : "button", name);
  if (usable) {
    node.href = item.url;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
    const icon = el("span", "↗", "external-icon");
    icon.setAttribute("aria-hidden", "true");
    node.append(icon);
    node.addEventListener("click", () => logEvent("redirect", { key }));
  } else {
    node.disabled = true;
    node.className = "pending";
    node.title = "Link pending";
    node.setAttribute("aria-label", name + " — link pending");
    if (!full) node.append(el("small", " · Pending"));
  }
  if (full)
    node.append(
      el(
        "small",
        [item?.system, usable ? "" : "Link pending"]
          .filter(Boolean)
          .join(" · "),
      ),
    );
  return node;
}
function addField(panel, label, value, type) {
  panel.append(el("h4", label));
  if (Array.isArray(value)) {
    const list = el(type || "ul");
    for (const line of value) list.append(el("li", line));
    panel.append(list);
  } else panel.append(el("p", value));
}
function content(g) {
  const p = el("div", undefined, "panel");
  p.id = "steps-" + g.id;
  addField(p, "Who is this for", g.audience);
  addField(p, "Prerequisites", g.prerequisites);
  addField(p, "Location", g.location);
  addField(p, "Person to look for", g.personToLookFor);
  addField(p, "Requirements checklist", g.requirements);
  addField(p, "Fees and processing time", "Price: " + g.price);
  p.append(el("p", "Processing time: " + g.processingTime));
  addField(p, "Step-by-step process", g.steps, "ol");
  const warning = el("div", undefined, "warning");
  addField(warning, "Important reminders", g.warnings);
  p.append(warning);
  if (g.redirects.length) {
    p.append(
      el("h4", "Partner systems"),
      el(
        "p",
        "This button leads to a system managed by another group/office.",
        "small",
      ),
    );
    for (const link of g.redirects)
      p.append(destination(link.linkKey, link.label));
  }
  if (g.contributedBy) addField(p, "Contributed by", g.contributedBy);
  addField(
    p,
    "Validation",
    "Status: " +
      g.status +
      " · Last verified: " +
      (g.lastVerified || "Pending") +
      " · Approving office: " +
      (g.approvedBy || "Pending"),
  );
  const print = el("button", "Print this guide", "print");
  print.onclick = () => window.print();
  const permalink = el("a", "Guide link", "small-link");
  permalink.href = "#" + g.id;
  p.append(
    print,
    document.createTextNode(" "),
    permalink,
    el(
      "div",
      "Office signature: ____________________   Date: ______________",
      "sign",
    ),
  );
  return p;
}
function openGuide(id, updateURL) {
  activeId = id;
  for (const card of $("#list").children) {
    const open = card.id === id;
    card.classList.toggle("printing", open);
    card.querySelector(".toggle").setAttribute("aria-expanded", String(open));
    card.querySelector(".arrow").textContent = open ? "−" : "+";
    card.querySelector(".panel").hidden = !open;
  }
  if (updateURL) history.replaceState(null, "", "#" + (id || "directory"));
  if (id) logEvent("guide_view", { id });
}
function makeCard(g) {
  const card = el("article", undefined, "guide");
  card.id = g.id;
  const heading = el("h3"),
    button = el("button", undefined, "toggle");
  button.setAttribute("aria-controls", "steps-" + g.id);
  const glyph = el("span", "≣", "glyph");
  glyph.setAttribute("aria-hidden", "true");
  const text = el("span");
  text.append(el("strong", g.title), el("span", g.office, "tag"));
  if (preview) text.append(el("small", g.status, "review-status"));
  const arrow = el("span", "+", "arrow");
  arrow.setAttribute("aria-hidden", "true");
  button.append(glyph, text, arrow);
  button.onclick = () => openGuide(activeId === g.id ? "" : g.id, true);
  heading.append(button);
  const panel = content(g);
  card.append(heading, panel);
  return card;
}
function render() {
  const query = $("#query").value.trim().toLowerCase();
  const matches = guides.filter(
    (g) =>
      (!office || g.office === office) &&
      [g.title, g.office, ...g.keywords, ...g.steps]
        .join(" ")
        .toLowerCase()
        .includes(query),
  );
  $("#quick").hidden = !guides.length || Boolean(query || office);
  $("#reset").hidden = !query && !office;
  $(".hint").hidden = matches.length === 0;
  $("#office-select").value = office;
  $("#list").replaceChildren(...matches.map(makeCard));
  $("#count").textContent = String(matches.length);
  $("#count").setAttribute("aria-label", matches.length + " guides");
  $("#empty").hidden = matches.length > 0 || !guides.length;
  $("#empty").textContent =
    !guides.length && !query && !office
      ? "Guides are awaiting office approval. For now, ask the office directly."
      : "No guide found. Try another keyword or ask the office directly.";
  for (const chip of $("#chips").children)
    chip.setAttribute("aria-pressed", String(chip.value === office));
  if (activeId && location.hash === "#" + activeId) {
    history.replaceState(null, "", "#directory");
  }
  openGuide("", false);
}
function followHash() {
  const id = location.hash.slice(1);
  if (id === "terms") $("#terms").open = true;
  if (!guides.some((g) => g.id === id)) return;
  if (!document.getElementById(id)) {
    office = "";
    $("#query").value = "";
    render();
  }
  openGuide(id, false);
  document.getElementById(id).scrollIntoView();
}
async function start() {
  const [all, config] = await Promise.all([
    readJSON("guides.json"),
    readJSON("links.json"),
  ]);
  links = config;
  guides = all
    .filter((g) => preview || g.status === "approved")
    .sort((a, b) => a.priority - b.priority);
  $("#preview").hidden = !preview;
  const offices = [...new Set(all.map((g) => g.office))];
  if (!guides.length) {
    $(".finder").hidden = true;
    $("#office-index").hidden = false;
    $("#office-names").append(...offices.map(name => el("li", name)));
    $("#directory").prepend($("#office-index"));
    $("#directory").setAttribute("aria-labelledby", "office-heading");
    $(".sectionhead").hidden = true;
  }
  function filterOffice(name) {
    office = name;
    render();
  }
  $("#office-select").onchange = event => filterOffice(event.target.value);
  $("#reset").onclick = () => {
    $("#query").value = "";
    filterOffice("");
    $("#query").focus();
  };
  for (const name of ["", ...offices]) {
    $("#office-select").add(new Option(name || "All offices", name));
    const chip = el("button", shortNames[name] || name || "All offices");
    chip.value = name;
    chip.onclick = () => filterOffice(name);
    $("#chips").append(chip);
  }
  for (const slot of document.querySelectorAll("[data-partner]")) {
    const key = slot.dataset.partner;
    slot.append(destination(key));
    $("#partner-list").append(destination(key, null, true));
  }
  $("#feedback").append(destination("feedback"));
  for (const g of guides.slice(0, 3)) {
    const shortcut = el("a", g.title + " →");
    shortcut.href = "#" + g.id;
    shortcut.onclick = () => {
      if (location.hash === shortcut.hash) followHash();
    };
    $("#quick-links").append(shortcut);
  }
  $("#quick").hidden = !guides.length;
  const dates = all
    .filter((g) => g.status === "approved" && g.lastVerified)
    .map((g) => g.lastVerified)
    .sort();
  $("#verified").textContent =
    "Content last verified: " + (dates.pop() || "Pending office approval");
  render();
  followHash();
  $("#query").oninput = render;
  $("#searchform").onsubmit = (event) => {
    event.preventDefault();
    // Count only known public keywords; never pass arbitrary student input to analytics.
    const term = $("#query").value.trim().toLowerCase();
    if (guides.some((g) => g.keywords.some((k) => k.toLowerCase() === term)))
      logEvent("search", { term });
    render();
    location.hash = "directory";
    $("#directory").scrollIntoView();
  };
}
$("#menu").onclick = () =>
  $("#menu").setAttribute(
    "aria-expanded",
    String($("#nav").classList.toggle("open")),
  );
$("#nav").onclick = () => {
  $("#nav").classList.remove("open");
  $("#menu").setAttribute("aria-expanded", "false");
};
window.addEventListener("hashchange", followHash);
document.querySelector('a[href="#terms"]').onclick = () => {
  $("#terms").open = true;
};
start().catch(() => {
  $("#empty").hidden = false;
  $("#empty").textContent =
    "The manual could not load. Check your connection and reload the page.";
});
