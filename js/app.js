// =====================================================================================
//  The Hunger in the Harvest – page logic
//  1. "Explore it yourself": live Qlik charts, loaded only on request (needs a Qlik sign-in)
//  2. country buttons select a value in the live charts through the ref API (slide 25)
//  3. small reading aids: progress bar, counters, active chapter
//  The story charts themselves are drawn by js/charts.js and need no sign-in.
// =====================================================================================
const cfg = window.QLIK_CONFIG;

// ---- 1. Live Qlik charts --------------------------------------------------------------
const live = document.getElementById("live");
const liveBtn = document.getElementById("load-live");
const liveStatus = document.getElementById("live-status");

function makeEmbed(attrs) {
  const el = document.createElement("qlik-embed");
  Object.entries(attrs).forEach(([k, v]) => v && el.setAttribute(k, v));
  return el;
}

function startLive() {
  if (window.location.protocol === "file:") {
    liveStatus.textContent = "Open the page through a web server (npm start) to load the live charts.";
    return;
  }
  const m2m = cfg.mode === "m2m";
  if (!m2m) sessionStorage.setItem("qlikLive", "1");
  window.loadQlikEmbed();
  live.classList.add("on");
  liveBtn.hidden = true;
  liveStatus.textContent = m2m
    ? "Loading the live charts from Qlik Cloud…"
    : "Connecting to Qlik Cloud. Sign in when Qlik asks; the charts appear below.";
  // Every reader is the same view-only Qlik user in "m2m" mode. A per-tab identity gives each
  // reader their own engine session, so one reader's filters never show up for another.
  if (m2m && !sessionStorage.getItem("qlikIdentity")) {
    sessionStorage.setItem("qlikIdentity", "reader-" + Math.random().toString(36).slice(2, 10));
  }
  const identity = m2m ? sessionStorage.getItem("qlikIdentity") : null;
  live.querySelectorAll(".viz[data-chart], .viz[data-ui]").forEach((slot) => {
    if (slot.querySelector("qlik-embed")) return;
    const key = slot.dataset.chart;
    slot.innerHTML = "";
    slot.appendChild(makeEmbed({
      ui: slot.dataset.ui || "analytics/chart",
      "app-id": cfg.appId,
      "object-id": key ? cfg.objects[key] : null,
      theme: cfg.theme,
      identity
    }));
  });
  // The status line only matters while loading or signing in.
  if (m2m) setTimeout(() => { liveStatus.textContent = ""; }, 4000);
}
liveBtn.addEventListener("click", startLive);

// No sign-in needed (token endpoint works): load the live charts as the reader nears them.
// Otherwise keep the sign-in button, and resume after the Qlik sign-in round trip.
window.detectQlikMode().then((mode) => {
  if (mode === "m2m") {
    liveBtn.textContent = "Load the live charts";
    document.querySelector(".needs-signin")?.remove();
    new IntersectionObserver((entries, obs) => {
      if (entries.some((e) => e.isIntersecting)) { obs.disconnect(); startLive(); }
    }, { rootMargin: "400px 0px" }).observe(live);
  } else if (sessionStorage.getItem("qlikLive") === "1") {
    startLive();
  }
});

// ---- 2. Country buttons -> Qlik selection (ref API) ----------------------------------
async function getDoc() {
  const el = document.querySelector("qlik-embed");
  if (!el || !el.getRefApi) return null;
  const refApi = await el.getRefApi();
  return refApi.getDoc();
}

// Each country button toggles; any mix of one to four countries can be on at once.
const countryBtns = [...document.querySelectorAll(".country-buttons button[data-country]")];
const clearBtn = document.querySelector(".country-buttons button[data-clear]");

async function applyCountries() {
  const picked = countryBtns.filter((b) => b.classList.contains("active")).map((b) => b.dataset.country);
  countryBtns.forEach((b) => b.setAttribute("aria-pressed", b.classList.contains("active")));
  const doc = await getDoc().catch(() => null);
  if (!doc) return;
  const field = await doc.getField("CountryName");
  if (picked.length) await field.selectValues(picked.map((c) => ({ qText: c })), false, false);
  else await field.clear();
}

countryBtns.forEach((btn) => btn.addEventListener("click", () => {
  btn.classList.toggle("active");
  applyCountries();
}));
clearBtn.addEventListener("click", () => {
  countryBtns.forEach((b) => b.classList.remove("active"));
  applyCountries();
});
countryBtns.forEach((b) => b.setAttribute("aria-pressed", "false"));

// ---- 3. Reading aids -----------------------------------------------------------------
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

// Count-up animation for the hero numbers
const counters = document.querySelectorAll("[data-count]");
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, end = parseFloat(el.dataset.count), dec = +el.dataset.decimals, t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1200), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    io.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach((c) => io.observe(c));

// Fade chapters in as they enter the viewport
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => e.isIntersecting && e.target.classList.add("visible"));
}, { threshold: 0.12 });
document.querySelectorAll(".chapter").forEach((s) => reveal.observe(s));
