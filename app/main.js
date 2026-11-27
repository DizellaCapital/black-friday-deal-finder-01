// TrueDeal — a working Black Friday deal finder. All data lives in data.js;
// nothing is fetched from the network. Routes:
//   #/            the deal list, with search + filters
//   #/deal/<id>   one deal, with its verdict and its source
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, SIGNAL_LABEL, SIGNAL_NOTE } from "./data.js";

const app = document.getElementById("app");

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
const pct = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => usd(d.was - d.price);
const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

const stores = [...new Set(deals.map((d) => d.store))].sort();
const categories = [...new Set(deals.map((d) => d.category))].sort();
const signals = ["new-low", "strong", "routine", "inflated"];

const state = { q: "", cat: "all", store: "all", minOff: 0, signal: "all", sort: "off" };

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category} ${d.blurb}`.toLowerCase().includes(q)) return false;
    if (state.cat !== "all" && d.category !== state.cat) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (state.signal !== "all" && d.signal !== state.signal) return false;
    if (pct(d) < state.minOff) return false;
    return true;
  });
  const by = {
    off: (a, b) => pct(b) - pct(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    saved: (a, b) => b.was - b.price - (a.was - a.price),
  }[state.sort];
  return list.sort(by);
}

function option(value, label, selected) {
  return `<option value="${escape(value)}"${value === selected ? " selected" : ""}>${escape(label)}</option>`;
}

function card(d) {
  return `<li class="card">
  <span><span class="pill ${escape(d.signal)}">${escape(SIGNAL_LABEL[d.signal])}</span></span>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <div class="meta">${escape(d.store)} &middot; ${escape(d.category)} &middot; checked ${escape(when(d.checked))}</div>
  <div class="price"><span class="now">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${pct(d)}% off &middot; save ${saved(d)}</span></div>
  <p class="blurb">${escape(d.blurb)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <a class="store-link" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} &rarr;</a>
</li>`;
}

function listPage() {
  const list = filtered();
  const best = [...deals].sort((a, b) => pct(b) - pct(a))[0];
  const newLows = deals.filter((d) => d.signal === "new-low").length;
  return `<section class="hero">
  <h1>Black Friday deals worth your money</h1>
  <p class="best">Best cut right now: <b>${escape(best.title)}</b> — ${usd(best.price)} instead of ${usd(best.was)} (${pct(best)}% off) at ${escape(best.store)}.</p>
  <p>${deals.length} deals checked today, ${newLows} of them at new all-time lows. Every card tells you whether the discount is real — and on what evidence.</p>
</section>
<div class="controls">
  <div class="grow"><label for="q">Search deals</label><input id="q" type="search" placeholder="Try “OLED”, “MacBook”, “vacuum”…" value="${escape(state.q)}"></div>
  <div><label for="cat">Category</label><select id="cat">${option("all", "All categories", state.cat)}${categories.map((c) => option(c, c, state.cat)).join("")}</select></div>
  <div><label for="store">Store</label><select id="store">${option("all", "All stores", state.store)}${stores.map((s) => option(s, s, state.store)).join("")}</select></div>
  <div><label for="minoff">Min. discount</label><select id="minoff">${option("0", "Any discount", String(state.minOff))}${[10, 20, 30, 40, 50].map((n) => option(String(n), `${n}% off or more`, String(state.minOff))).join("")}</select></div>
  <div><label for="signal">Verdict</label><select id="signal">${option("all", "Any verdict", state.signal)}${signals.map((s) => option(s, SIGNAL_LABEL[s], state.signal)).join("")}</select></div>
  <div><label for="sort">Sort by</label><select id="sort">${option("off", "Biggest % off", state.sort)}${option("saved", "Most dollars saved", state.sort)}${option("priceAsc", "Price: low to high", state.sort)}${option("priceDesc", "Price: high to low", state.sort)}</select></div>
</div>
<p class="count"><b>${list.length}</b> of ${deals.length} deals shown &middot; prices checked 27 Nov 2026</p>
<p class="legend">Verdicts: New low = lowest price ever seen &middot; Strong price = a big cut below the usual price &middot; Routine sale = a real but small discount &middot; Inflated sale = padded “was” price.</p>
${list.length === 0 ? `<div class="empty"><p>No deal matches those filters.</p><p>Try clearing the search or lowering the minimum discount.</p></div>` : `<ul class="grid">${list.map(card).join("")}</ul>`}`;
}

function dealPage(d) {
  return `<article class="detail">
  <p class="back"><a href="#/">&larr; All ${deals.length} deals</a></p>
  <span class="pill ${escape(d.signal)}">${escape(SIGNAL_LABEL[d.signal])}</span>
  <h1>${escape(d.title)}</h1>
  <p class="blurb">${escape(d.blurb)}</p>
  <div class="price"><span class="now">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${pct(d)}% off &middot; save ${saved(d)}</span></div>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Verdict</dt><dd><strong>${escape(SIGNAL_LABEL[d.signal])}</strong> — ${escape(SIGNAL_NOTE[d.signal])}</dd>
    <dt>Why this verdict</dt><dd>${escape(d.evidence)}</dd>
    <dt>Price checked</dt><dd>${escape(when(d.checked))}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="store-link" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} &rarr;</a></p>
  <p class="meta">Prices move during Black Friday — the store's own page is the final word.</p>
</article>`;
}

function missing() {
  return `<div class="empty"><h1>Deal not found</h1><p>There is no deal at this address.</p><p><a href="#/">See all ${deals.length} deals</a></p></div>`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | TrueDeal`;
    app.innerHTML = found ? dealPage(found) : missing();
  } else {
    document.title = "TrueDeal — Black Friday deal finder";
    app.innerHTML = listPage();
    app.querySelector("#q").addEventListener("input", (e) => {
      state.q = e.target.value;
      refreshGrid();
    });
    for (const [id, key] of [["cat", "cat"], ["store", "store"], ["minoff", "minOff"], ["signal", "signal"], ["sort", "sort"]]) {
      app.querySelector(`#${id}`).addEventListener("change", (e) => {
        state[key] = key === "minOff" ? Number(e.target.value) : e.target.value;
        render();
      });
    }
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refreshGrid() {
  const list = filtered();
  const grid = app.querySelector(".grid");
  const empty = app.querySelector(".empty");
  const count = app.querySelector(".count");
  if (count) count.innerHTML = `<b>${list.length}</b> of ${deals.length} deals shown &middot; prices checked 27 Nov 2026`;
  // When a search narrows to zero results the grid is replaced by the empty
  // message, so a later search that matches again must restore the grid from
  // the empty message too — otherwise the list never comes back.
  const html = list.length === 0
    ? `<div class="empty"><p>No deal matches those filters.</p><p>Try clearing the search or lowering the minimum discount.</p></div>`
    : `<ul class="grid">${list.map(card).join("")}</ul>`;
  if (grid) grid.outerHTML = html;
  else if (empty) empty.outerHTML = html;
}

window.addEventListener("hashchange", render);
render();
