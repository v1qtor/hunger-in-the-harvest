// =====================================================================================
//  Small dependency-free SVG charts for the story. They need no sign-in, so every
//  reader sees them straight away. Each chart gets a hover tooltip and a data table.
// =====================================================================================
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#1d2420", MUTED = "#5f6b64", GRID = "#ebe6da";

  const svg = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  };
  const text = (parent, x, y, str, attrs = {}) => {
    const t = svg("text", { x, y, "font-family": "Inter, system-ui, sans-serif", "font-size": 12, fill: MUTED, ...attrs }, parent);
    t.textContent = str;
    return t;
  };
  // Round axis: 4 or 5 steps of 1, 2, 2.5 or 5 x 10^k, whichever ends lowest
  const niceScale = (v) => {
    let best = null;
    for (const n of [4, 5]) {
      const raw = v / n, p = Math.pow(10, Math.floor(Math.log10(raw)));
      const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((st) => st >= raw);
      if (!best || step * n < best.max) best = { max: step * n, n };
    }
    return best;
  };
  const fmtT = (t) => (t >= 1e6 ? (t / 1e6).toFixed(2) + " Mt" : Math.round(t / 1000) + "k t");

  // ---- shared tooltip ----------------------------------------------------------------
  const tip = document.createElement("div");
  tip.className = "chart-tip";
  tip.hidden = true;
  document.body.appendChild(tip);
  function showTip(html, evt) {
    tip.innerHTML = html;
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let x = evt.clientX + 14, y = evt.clientY + 14;
    if (x + r.width > window.innerWidth - 8) x = evt.clientX - r.width - 14;
    if (y + r.height > window.innerHeight - 8) y = evt.clientY - r.height - 14;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  const hideTip = () => (tip.hidden = true);
  const swatch = (c) => `<i style="background:${c}"></i>`;

  // ---- table view under each chart (accessibility + exact numbers) --------------------
  function addTable(el, head, rows) {
    const d = document.createElement("details");
    d.className = "table-view";
    d.innerHTML = `<summary>Show the numbers</summary><div class="tv-scroll"><table><thead><tr>${head
      .map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
      .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    el.after(d);
  }

  function frame(el, h) {
    const w = Math.max(320, el.clientWidth || 640);
    el.innerHTML = "";
    const s = svg("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: h, role: "img" }, el);
    return { s, w, h };
  }

  // ---- line chart with end labels, optional shaded window, crosshair tooltip -----------
  function lineChart(el, o) {
    const H = o.height || 360;
    const { s, w } = frame(el, H);
    s.setAttribute("aria-label", o.aria || "");
    const m = { t: 18, r: o.rightPad || 96, b: 30, l: 48 };
    const iw = w - m.l - m.r, ih = H - m.t - m.b;
    const sc = niceScale(Math.max(...o.series.flatMap((d) => d.values)) * 1.05), yMax = sc.max;
    const x = (i) => m.l + (iw * i) / (o.years.length - 1);
    const y = (v) => m.t + ih - (ih * v) / yMax;

    if (o.window) {
      const i0 = o.years.indexOf(o.window.from), i1 = o.years.indexOf(o.window.to);
      svg("rect", { x: x(i0), y: m.t, width: x(i1) - x(i0), height: ih, fill: "#c98b2b", opacity: 0.09 }, s);
      text(s, x(i0) + 6, m.t + 14, x(i1) - x(i0) < 300 ? o.window.short : o.window.label, { fill: INK, "font-weight": 600 });
    }
    for (let k = 0; k <= sc.n; k++) {
      const v = (yMax * k) / sc.n;
      svg("line", { x1: m.l, x2: m.l + iw, y1: y(v), y2: y(v), stroke: GRID }, s);
      text(s, m.l - 8, y(v) + 4, o.yFmt(v), { "text-anchor": "end" });
    }
    const step = Math.ceil(o.years.length / (iw / 52));
    o.years.forEach((yr, i) => {
      const last = o.years.length - 1;
      if ((i % step === 0 && last - i >= step / 2) || i === last) text(s, x(i), H - 8, yr, { "text-anchor": "middle" });
    });
    if (o.markYear) {
      const i = o.years.indexOf(o.markYear.year);
      svg("line", { x1: x(i), x2: x(i), y1: m.t, y2: m.t + ih, stroke: MUTED, "stroke-dasharray": "4 4" }, s);
      text(s, x(i) + 5, m.t + ih - 6, o.markYear.label, { "font-size": 11 });
    }

    // lines + end labels (nudged apart so they never overlap)
    const ends = [];
    o.series.forEach((d) => {
      const pts = d.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
      svg("polyline", { points: pts, fill: "none", stroke: d.color, "stroke-width": 2.5, "stroke-linejoin": "round" }, s);
      const li = d.values.length - 1;
      svg("circle", { cx: x(li), cy: y(d.values[li]), r: 4, fill: d.color, stroke: "#fff", "stroke-width": 2 }, s);
      ends.push({ d, y: y(d.values[li]) });
    });
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
    ends.forEach((e) => text(s, m.l + iw + 10, e.y + 4, e.d.label || e.d.name, { fill: INK, "font-weight": 600 }));

    // hover: crosshair + tooltip
    const cross = svg("line", { y1: m.t, y2: m.t + ih, stroke: INK, "stroke-width": 1, opacity: 0 }, s);
    const hit = svg("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent" }, s);
    hit.addEventListener("mousemove", (evt) => {
      const r = s.getBoundingClientRect();
      const px = ((evt.clientX - r.left) / r.width) * w;
      const i = Math.max(0, Math.min(o.years.length - 1, Math.round(((px - m.l) / iw) * (o.years.length - 1))));
      cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("opacity", 0.35);
      const rows = [...o.series].sort((a, b) => b.values[i] - a.values[i])
        .map((d) => `<div>${swatch(d.color)}${d.name}<b>${o.tipFmt(d.values[i])}</b></div>`).join("");
      showTip(`<strong>${o.years[i]}</strong>${rows}`, evt);
    });
    hit.addEventListener("mouseleave", () => { cross.setAttribute("opacity", 0); hideTip(); });
  }

  // ---- horizontal stacked bars (two parts or several keys) -----------------------------
  function hbars(el, o) {
    const rowH = o.rowH || 30, H = o.rows.length * rowH + 26;
    const { s, w } = frame(el, H);
    s.setAttribute("aria-label", o.aria || "");
    const m = { t: 4, r: 70, b: 22, l: o.labelW || 120 };
    const iw = w - m.l - m.r;
    const sc = o.max ? { max: o.max, n: o.ticks || 4 } : niceScale(Math.max(...o.rows.map((r) => o.keys.reduce((a, k) => a + r[k.key], 0)))), max = sc.max;
    const x = (v) => (iw * v) / max;
    for (let k = 0; k <= sc.n; k++) {
      const v = (max * k) / sc.n, gx = m.l + x(v);
      svg("line", { x1: gx, x2: gx, y1: m.t, y2: H - m.b, stroke: GRID }, s);
      text(s, gx, H - 6, o.xFmt(v), { "text-anchor": "middle", "font-size": 11 });
    }
    o.rows.forEach((r, i) => {
      const cy = m.t + i * rowH, bh = rowH - 10;
      text(s, m.l - 10, cy + bh / 2 + 4, r[o.labelKey], { "text-anchor": "end", fill: INK });
      let acc = 0;
      o.keys.forEach((k) => {
        const v = r[k.key];
        if (!v) return;
        const seg = svg("rect", { x: m.l + x(acc) + (acc ? 1 : 0), y: cy, width: Math.max(0, x(v) - (acc ? 1 : 0)),
          height: bh, rx: 3, fill: k.color }, s);
        if (o.segLabels && x(v) > 18) text(s, m.l + x(acc) + x(v) / 2, cy + bh / 2 + 4, v, { "text-anchor": "middle", fill: "#fff", "font-weight": 600 });
        seg.addEventListener("mousemove", (evt) => showTip(`<strong>${r[o.labelKey]}</strong><div>${swatch(k.color)}${k.label}<b>${o.tipFmt(v)}</b></div>`, evt));
        seg.addEventListener("mouseleave", hideTip);
        acc += v;
      });
      text(s, m.l + x(acc) + 8, cy + bh / 2 + 4, o.totalFmt(acc), { fill: INK, "font-weight": 600 });
    });
  }

  // ---- dumbbell: early vs recent per country ------------------------------------------
  function dumbbell(el, o) {
    const rowH = 40, H = o.rows.length * rowH + 30;
    const { s, w } = frame(el, H);
    s.setAttribute("aria-label", o.aria || "");
    const m = { t: 8, r: 64, b: 22, l: 84 };
    const iw = w - m.l - m.r;
    const sc = niceScale(Math.max(...o.rows.map((r) => Math.max(...r[o.key]))) * 1.05), max = sc.max;
    const x = (v) => m.l + (iw * v) / max;
    for (let k = 0; k <= sc.n; k++) {
      const v = (max * k) / sc.n;
      svg("line", { x1: x(v), x2: x(v), y1: m.t, y2: H - m.b, stroke: GRID }, s);
      text(s, x(v), H - 6, o.fmt(v), { "text-anchor": "middle", "font-size": 11 });
    }
    o.rows.forEach((r, i) => {
      const cy = m.t + i * rowH + rowH / 2 - 4;
      const [a, b] = r[o.key];
      text(s, m.l - 10, cy + 4, r.country, { "text-anchor": "end", fill: INK });
      svg("line", { x1: x(a), x2: x(b), y1: cy, y2: cy, stroke: r.color, "stroke-width": 3, opacity: 0.45 }, s);
      svg("circle", { cx: x(a), cy, r: 5, fill: "#fff", stroke: r.color, "stroke-width": 2 }, s);
      const dot = svg("circle", { cx: x(b), cy, r: 6, fill: r.color, stroke: "#fff", "stroke-width": 2 }, s);
      text(s, Math.max(x(a), x(b)) + 10, cy + 4, o.fmt(b), { fill: INK, "font-weight": 600 });
      const hitR = svg("rect", { x: m.l, y: cy - rowH / 2, width: iw, height: rowH, fill: "transparent" }, s);
      hitR.addEventListener("mousemove", (evt) => showTip(
        `<strong>${r.country}</strong><div>${o.periods[0]}<b>${o.fmt(a)}</b></div><div>${swatch(r.color)}${o.periods[1]}<b>${o.fmt(b)}</b></div>`, evt));
      hitR.addEventListener("mouseleave", hideTip);
      void dot;
    });
  }

  // ---- corridor heat table: loss % and import % per crop x country ---------------------
  function corridorTable(el, o) {
    const shade = (v, amber, red, rgb) => (v >= red ? `rgba(${rgb},.85)` : v >= amber ? `rgba(${rgb},.35)` : "transparent");
    const ink = (v, red) => (v >= red ? "#fff" : INK);
    let html = `<table class="corridor"><thead><tr><th rowspan="2">Crop</th>${o.countries
      .map((c) => `<th colspan="2">${c}</th>`).join("")}</tr><tr>${o.countries
      .map(() => `<th class="sub">Lost</th><th class="sub">Imported</th>`).join("")}</tr></thead><tbody>`;
    o.rows.forEach((r) => {
      html += `<tr><th scope="row">${r.crop}</th>`;
      o.countries.forEach((c, i) => {
        html += `<td style="background:${shade(r.loss[i], 7, 10, "201,139,43")};color:${ink(r.loss[i], 10)}">${r.loss[i].toFixed(1)}%</td>`;
        html += `<td style="background:${shade(r.imp[i], 15, 30, "25,130,196")};color:${ink(r.imp[i], 30)}">${r.imp[i].toFixed(1)}%</td>`;
      });
      html += "</tr>";
    });
    el.innerHTML = html + "</tbody></table>";
  }

  // ===================================================================================
  //  Draw the story's charts
  // ===================================================================================
  const D = window.STORY_DATA;
  const drawers = {
    hunger(el) {
      lineChart(el, {
        years: D.hunger.years, series: D.hunger.series, rightPad: 84,
        aria: "Line chart of undernourished people per country, 2001 to 2024",
        yFmt: (v) => v + "M", tipFmt: (v) => v.toFixed(1) + " M",
        markYear: { year: 2015, label: "2015: UN goals start" }
      });
    },
    maize(el) {
      lineChart(el, {
        years: D.maize.years, rightPad: 150, height: 380,
        aria: "Line chart of Tanzania's maize losses and Kenya's maize imports, 2010 to 2023",
        series: [
          { name: "Lost in Tanzania", label: "Lost in Tanzania", color: "#C98B2B", values: D.maize.tzLost },
          { name: "Imported by Kenya", label: "Imported by Kenya", color: "#1982C4", values: D.maize.keImport }
        ],
        window: { from: 2015, to: 2023, label: "2015–2023: 7.23 Mt lost vs 7.33 Mt imported", short: "2015–2023" },
        yFmt: (v) => (v ? v / 1e6 + "M" : "0"), tipFmt: fmtT
      });
    },
    corridors(el) { corridorTable(el, D.corridors); },
    store(el) {
      hbars(el, {
        rows: D.store.map((r) => ({ ...r, rest: r.t - r.tz })), labelKey: "crop", labelW: 120,
        aria: "Bar chart of tonnes lost after harvest per crop in 2023",
        keys: [
          { key: "tz", label: "Tanzania", color: "#C98B2B" },
          { key: "rest", label: "Ethiopia, Kenya, Uganda", color: "#B9B2A3" }
        ],
        xFmt: (v) => (v ? v / 1e6 + "M" : "0"), tipFmt: fmtT, totalFmt: fmtT
      });
    },
    nitrogen(el) {
      dumbbell(el, { rows: D.field, key: "n", periods: ["2000–03", "2019–22"], fmt: (v) => v.toFixed(v < 10 ? 1 : 0) + " kg",
        aria: "Nitrogen fertilizer per hectare, early 2000s versus recent years" });
    },
    yield(el) {
      dumbbell(el, { rows: D.field, key: "y", periods: ["2000–03", "2019–22"], fmt: (v) => v.toFixed(1) + " t",
        aria: "Maize yield per hectare, early 2000s versus recent years" });
    },
    leaks(el) {
      hbars(el, {
        rows: D.leaks.rows, labelKey: "country", keys: D.leaks.keys, labelW: 84, rowH: 38, max: 14, ticks: 7, segLabels: true,
        aria: "Stacked bars: number of crops per country whose biggest leak is the field, the border or the store",
        xFmt: (v) => v, tipFmt: (v) => v + (v === 1 ? " crop" : " crops"), totalFmt: (v) => v + " crops"
      });
    }
  };

  const tables = {
    hunger: () => [["Year", ...D.hunger.series.map((s) => s.name)],
      D.hunger.years.map((y, i) => [y, ...D.hunger.series.map((s) => s.values[i].toFixed(1))])],
    maize: () => [["Year", "Lost in Tanzania (t)", "Imported by Kenya (t)"],
      D.maize.years.map((y, i) => [y, D.maize.tzLost[i].toLocaleString("en"), D.maize.keImport[i].toLocaleString("en")])],
    store: () => [["Crop", "Lost, all four (t)", "of which Tanzania (t)"],
      D.store.map((r) => [r.crop, r.t.toLocaleString("en"), r.tz.toLocaleString("en")])],
    nitrogen: () => [["Country", "N kg/ha 2000–03", "N kg/ha 2019–22", "Maize t/ha 2000–03", "Maize t/ha 2019–22"],
      D.field.map((r) => [r.country, r.n[0], r.n[1], r.y[0], r.y[1]])],
    leaks: () => [["Country", "Field", "Border", "Store"], D.leaks.rows.map((r) => [r.country, r.field, r.border, r.store])]
  };

  function drawAll() {
    document.querySelectorAll("[data-static]").forEach((el) => drawers[el.dataset.static](el));
  }
  drawAll();
  document.querySelectorAll("[data-static]").forEach((el) => {
    const t = tables[el.dataset.static];
    if (t && !el.dataset.noTable) addTable(el.closest(".viz-card") ? el : el, ...t());
  });
  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawAll, 150); });
})();
