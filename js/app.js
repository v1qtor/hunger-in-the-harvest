// =====================================================================================
//  The Hunger in the Harvest – page logic
//  1. live Qlik charts, one per chapter, loaded as the reader gets near them
//  2. one filter bar for all charts, kept in step with clicks inside the charts
//  3. backup: if Qlik cannot be reached, a picture of each chart is shown instead
//  4. small reading aids: progress bar, active chapter
// =====================================================================================
const cfg = window.QLIK_CONFIG;
const slots = [...document.querySelectorAll(".viz[data-chart]")];
const filterBar = document.getElementById("filter-bar");
const otherFilters = document.getElementById("other-filters");
const countryBtns = [...document.querySelectorAll(".country-buttons button[data-country]")];
const clearBtn = document.querySelector(".country-buttons button[data-clear]");

// Every reader is the same view-only Qlik user. A per-tab identity gives each reader their own
// Qlik session, so one reader's filters never show up for another.
function readerIdentity() {
  let id = sessionStorage.getItem("qlikIdentity");
  if (!id) {
    id = "reader-" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem("qlikIdentity", id);
  }
  return id;
}

const ALT = {
  hunger: "Line chart: undernourished people per country, 2001 to 2024. Kenya and Ethiopia rise most since 2015.",
  store: "Treemap: tonnes lost after harvest per crop, 2010 to 2023. Maize is the largest block, then bananas and cassava.",
  maize: "Line chart: maize lost in Tanzania and maize imported by Kenya, 2010 to 2023.",
  field: "Scatter plot: nitrogen use against maize yield, one dot per country and year. Only Ethiopia climbs.",
  leaks: "Bar chart: number of crops per country by biggest leak. Store leads in Ethiopia and Kenya, field in Tanzania and Uganda."
};
slots.forEach((s) => { s.setAttribute("role", "group"); s.setAttribute("aria-label", ALT[s.dataset.chart]); });

// ---- 1. Live charts --------------------------------------------------------------------
let live = true;
let qlikDoc = null;

function mountLive(slot) {
  if (!live || slot.dataset.mounted) return;
  slot.dataset.mounted = "1";
  const el = document.createElement("qlik-embed");
  Object.entries({
    ui: "analytics/chart",
    "app-id": cfg.appId,
    "object-id": cfg.objects[slot.dataset.chart],
    theme: cfg.theme,
    identity: readerIdentity()
  }).forEach(([k, v]) => el.setAttribute(k, v));
  slot.replaceChildren(el);
}

const withTimeout = (promise, ms) => Promise.race([
  promise, new Promise((_, reject) => setTimeout(() => reject(new Error("Qlik took too long")), ms))
]);

async function startLive() {
  await window.loadQlikEmbed();
  mountLive(slots[0]);
  await customElements.whenDefined("qlik-embed");
  const ref = await slots[0].querySelector("qlik-embed").getRefApi();
  const doc = await ref.getDoc();
  // A sheet that is no longer public makes this fail, which switches the page to the backup.
  await Promise.all(Object.values(cfg.objects).map((id) => doc.getObject(id)));
  return doc;
}

// ---- 2. Filter bar <-> Qlik selections -------------------------------------------------
async function watchSelections(doc) {
  const obj = await doc.createSessionObject({ qInfo: { qType: "CurrentSelections" }, qSelectionObjectDef: {} });
  const show = async () => {
    const list = (await obj.getLayout()).qSelectionObject.qSelections || [];
    const country = list.find((s) => s.qField === "CountryName");
    const picked = country ? country.qSelectedFieldSelectionInfo.map((v) => v.qName) : [];
    countryBtns.forEach((b) => {
      const on = picked.includes(b.dataset.country);
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on);
    });
    const names = { CropName: "Crop", Year: "Year" };
    otherFilters.textContent = list.filter((s) => s.qField !== "CountryName")
      .map((s) => `${names[s.qField] || "Also filtered"}: ${s.qSelected}`).join(" · ");
  };
  obj.on("changed", show);
  await show();
}

countryBtns.forEach((btn) => btn.addEventListener("click", async () => {
  if (!qlikDoc) return;
  btn.classList.toggle("active");
  const picked = countryBtns.filter((b) => b.classList.contains("active")).map((b) => b.dataset.country);
  const field = await qlikDoc.getField("CountryName");
  if (picked.length) await field.selectValues(picked.map((c) => ({ qText: c })), false, false);
  else await field.clear();
}));
clearBtn.addEventListener("click", () => qlikDoc && qlikDoc.clearAll(false));

// ---- 3. Start, or fall back to pictures of the charts -------------------------------------
slots.forEach((s) => { s.innerHTML = '<p class="loading">Loading the chart…</p>'; });

withTimeout(startLive(), 25000).then(async (doc) => {
  qlikDoc = doc;
  await watchSelections(doc);
  filterBar.hidden = false;
  const near = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { near.unobserve(e.target); mountLive(e.target); }
  }), { rootMargin: "600px 0px" });
  slots.forEach((s) => near.observe(s));
}).catch((err) => {
  console.warn("Live charts unavailable, showing pictures:", err.message);
  live = false;
  filterBar.hidden = true;
  slots.forEach((s) => {
    const img = new Image();
    img.src = `img/${s.dataset.chart}.png`;
    img.alt = ALT[s.dataset.chart];
    s.classList.add("backup");
    s.replaceChildren(img);
  });
});

// ---- 4. Reading aids -----------------------------------------------------------------
const bar = document.getElementById("progress-bar");
const links = [...document.querySelectorAll(".chapters a[href^='#']")];
window.addEventListener("scroll", () => {
  const h = document.documentElement;
  bar.style.width = (100 * h.scrollTop) / (h.scrollHeight - h.clientHeight) + "%";
  let current = "";
  document.querySelectorAll(".chapter[id]").forEach((s) => {
    if (s.getBoundingClientRect().top < 160) current = s.id;
  });
  links.forEach((a) => a.classList.toggle("current", a.getAttribute("href") === "#" + current));
}, { passive: true });

// Fade chapters in as they enter the viewport
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => e.isIntersecting && e.target.classList.add("visible"));
}, { threshold: 0.12 });
document.querySelectorAll(".chapter").forEach((s) => reveal.observe(s));
