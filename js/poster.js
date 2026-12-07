"use strict";
async function loadPoster() {
  const response = await fetch("data/links.json");
  if (!response.ok) throw Error();
  const { siteUrl } = await response.json();
  // Never encode the address bar. A preview or local host could disappear.
  if (!siteUrl) throw Error();
  const url = new URL(siteUrl);
  if (
    url.protocol !== "https:" ||
    !url.hostname.includes(".") ||
    /^[\d.]+$/.test(url.hostname) ||
    url.hostname.includes(":") ||
    /\.(invalid|local|localhost|test|example)$/.test(url.hostname) ||
    url.search ||
    url.hash ||
    url.username ||
    url.password ||
    url.port
  )
    throw Error();
  const qr = qrcode(0, "M");
  qr.addData(url.href, "Byte");
  qr.make();
  // Four blank modules on every side let phone cameras locate the code.
  document.querySelector("#code").innerHTML = qr.createSvgTag(5, 20);
  document.querySelector("#fallback").textContent = url.href;
  const print = document.querySelector("#poster-print");
  print.disabled = false;
  print.onclick = () => window.print();
}
loadPoster().catch(() => {
  document.querySelector("#code").removeAttribute("role");
  document.querySelector("#code").removeAttribute("aria-label");
  document.querySelector("#fallback").textContent =
    "Poster draft. Set the permanent HTTPS address in data/links.json before printing.";
});
