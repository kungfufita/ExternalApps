/* Pathworking — UI controller */
import { TreeScene } from "./tree.js";
import {
  SEPHIROTH, SEPH_BY_KEY, PATHS, PATH_BY_N, DESCENTS, SERPENT_ORDER, buildShem, letterName, WORLDS,
} from "./data.js";
import {
  SOURCES, ORDER, DANGERS, ENTERING, PROTECTION, INTEGRATION, TEMPLES, PATH_SCRIPTS, PROTECTION_STEPS, JOURNAL_MATERIALS,
  sessionNeeds, DEFAULT_EFFECT_KINDS,
} from "./guide.js";
import { FOUR_WORLDS, WORLD_BY_KEY, FOUR_SHELLS, QLIPHOTH, LADDER_NOTE, QLIPHOTH_NOTE } from "./worlds.js";
import { MAJORS, MAJOR_BY_PATH, SUITS, buildMinors, TAROT_USES, TAROT_SECRET, TAROT_SOURCES } from "./tarot.js";
import { APP_VERSION, CHANGELOG, TYPE_LABELS } from "./changelog.js";
import { speech, phonetic, sayBtn, PRONOUNCE } from "./speech.js";
import { MP_SOURCES, MP_CENTRES, MP_INTRO, buildMiddlePillar, mpNeeds, MP_PSEUDO_PATH } from "./middlepillar.js";
import { DECK, CARD_BY_ID, cardImage, SPREADS, SPREAD_BY_KEY, STYLES, STYLE_BY_KEY, interpret, interpretationText, aiPrompt, impactOf, clarify, answerAbout, askKind, ASK_KINDS, INVESTIGATIONS, INV_BY_KEY, investigate, narrative, relations, AI_SYSTEM, aiPromptFull, IDENTIFY_PROMPT } from "./reading.js";
/* a saved reading's spread: a named one, or the layout of a photographed reading */
const spreadOf = r => r.custom || SPREAD_BY_KEY[r.spread];
import { TRADITIONS, opening, closing, INTUITION } from "./ritual.js";
import { dictation, micFor } from "./dictate.js";
const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* a journal/guide "path" is a path number, or "mp" for the Middle Pillar exercise */
const PINFO = n => n === "mp" ? MP_PSEUDO_PATH : PATH_BY_N[n];
const isMP = n => n === "mp";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ord = n => { const r = n % 100, u = n % 10; return n + (r >= 11 && r <= 13 ? "th" : u === 1 ? "st" : u === 2 ? "nd" : u === 3 ? "rd" : "th"); };
const fmt = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const nowLocal = () => { const d = new Date(); d.setSeconds(0, 0); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
const fmtDate = iso => { try { return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }); } catch { return iso; } };
const fmtDay = iso => { try { return new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" }); } catch { return iso; } };
const store = {
  get(k, d) { try { const v = localStorage.getItem("pw:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("pw:" + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

/* ───────────── scene ───────────── */
const scene = new TreeScene($("#scene"));
const shem = buildShem();
scene.setShem(shem.names);

const hud = { title: $("#hud-title"), sub: $("#hud-sub") };
function setHud(title, sub = "") { hud.title.innerHTML = title; hud.sub.innerHTML = sub; }

let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2600);
}

/* ───────────── panel + tabs ───────────── */
const panel = $("#panel");
const stage = $(".stage");
let mode = "tree";
const PANEL_W = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--panel-w")) || 450;

/* Layout: auto (by screen width), or forced phone / desktop. Sets body.wide / body.narrow, which the stylesheet keys on. */
const layoutPick = $("#layout-pick");
const wideQuery = matchMedia("(min-width: 900px)");
let layout = store.get("layout", "auto");
layoutPick.value = layout;
const isWide = () => layout === "desktop" || (layout === "auto" && wideQuery.matches);
function applyLayout() {
  const wide = isWide();
  document.body.classList.toggle("wide", wide);
  document.body.classList.toggle("narrow", !wide);
  if (wide) panel.classList.remove("tall");
  updateViewport();
}
layoutPick.addEventListener("change", () => { layout = layoutPick.value; store.set("layout", layout); applyLayout(); toast(layout === "auto" ? "Layout follows the screen size" : `${layout === "phone" ? "Phone" : "Desktop"} layout`); });
wideQuery.addEventListener("change", applyLayout);

function updateViewport() {
  const W = innerWidth, H = innerHeight, wide = isWide();
  const collapsed = panel.classList.contains("collapsed");
  stage.classList.toggle("panel-hidden", collapsed);
  const top = wide ? 70 : 118;
  let rect;
  if (wide) rect = { x: 0, y: top, w: collapsed ? W : W - PANEL_W - 28, h: H - top - 10 };
  else rect = { x: 0, y: top, w: W, h: (collapsed ? H - 58 : H - panel.offsetHeight) - top - 6 };
  scene.setVisibleRect(rect);
}
function setCollapsed(c) {
  panel.classList.toggle("collapsed", c);
  if (c) panel.classList.remove("tall");
  $("#toggle-panel").setAttribute("aria-expanded", String(!c));
  gripHint();
  updateViewport();
}
/* phone sheet: tap the grip to cycle half → tall → hidden → half */
function gripHint() {
  const h = $("#grip-hint");
  h.textContent = panel.classList.contains("collapsed") ? "tap to open" : panel.classList.contains("tall") ? "tap to hide" : "tap to expand";
}
function cycleSheet() {
  if (panel.classList.contains("collapsed")) setCollapsed(false);
  else if (!panel.classList.contains("tall")) { panel.classList.add("tall"); gripHint(); updateViewport(); }
  else setCollapsed(true);
}
$("#toggle-panel").addEventListener("click", () => setCollapsed(!panel.classList.contains("collapsed")));
$(".panel-grip").addEventListener("click", cycleSheet);
$(".panel-grip").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cycleSheet(); } });
addEventListener("resize", updateViewport);
new ResizeObserver(updateViewport).observe(panel);
$("#reset-view").addEventListener("click", () => scene.resetView());

$$(".tab").forEach(tab => tab.addEventListener("click", () => setMode(tab.dataset.tab)));
function setMode(m) {
  mode = m;
  $$(".tab").forEach(t => t.setAttribute("aria-selected", String(t.dataset.tab === m)));
  $$(".tabpanel").forEach(p => (p.hidden = p.dataset.tab !== m));
  if (panel.classList.contains("collapsed")) setCollapsed(false);
  if (!isWide()) { $(`.tab[data-tab="${m}"]`)?.scrollIntoView({ inline: "center", block: "nearest" }); $(".panel-body").scrollTop = 0; }
  scene.showFlash(m === "descent");
  scene.showSerpent(m === "ascent");
  scene.focusShem(null);
  if (scene.ladderFocus && m !== "worlds") { scene.focusWorld(null); scene.resetView(); $$(".world-chip").forEach(c => c.classList.remove("active")); }
  if (m === "tree") { scene.clearLit(); setHud("Tree of Life", "Drag to rotate · pinch or scroll to zoom · tap a sphere, path or name"); }
  if (m === "descent") { scene.setFlashProgress(descent.position()); descentRender(); }
  if (m === "ascent") { scene.setSerpentProgress(ascent.position()); ascentRender(); }
  if (m === "names") {
    if (!scene.options.ring) { scene.setOptions({ ring: true }); $('[data-opt="ring"]').checked = true; }
    scene.clearLit(); setHud("Shem HaMephorash", "The 72 Names · tap a name in the ring or the list");
  }
  if (m === "worlds") { scene.clearLit(); setHud("The Four Worlds", "Above: Atziluth, Briah, Yetzirah, Assiah · Below: the four Shells · tap a World"); }
  if (m === "tarot") { scene.clearLit(); setHud("Tarot", "The 78 cards on the Tree · tap a card"); if (tarotSelected) selectTarot(tarotSelected); }
  if (m === "reading") { scene.clearLit(); setHud("Reading", "Choose a spread, ask, and stop the shuffle to draw"); }
  if (m === "guide") { guideRender(); renderReadiness(); }
  if (m === "journal") { scene.clearLit(); setHud("Journal", "Your record of each working and what followed it · kept on this device"); journalRender(); }
  if (m === "history") { scene.clearLit(); setHud("Revision history", `Pathworking ${APP_VERSION} · what was added, adjusted and fixed`); }
  store.set("mode", m);
}

/* ───────────── sequence player ───────────── */
class Player {
  constructor({ count, travel, hold, onUpdate }) {
    Object.assign(this, { count, travel, hold, onUpdate, t: 0, playing: false, last: 0 });
  }
  cycle() { return this.travel + this.hold; }
  total() { return (this.count - 1) * this.cycle() + this.hold; }
  position() {
    const c = this.cycle(), k = Math.floor(this.t / c), r = this.t - k * c;
    if (k >= this.count - 1) return this.count - 1;
    return r < this.hold ? k : k + (r - this.hold) / this.travel;
  }
  phase() {
    const c = this.cycle(), k = Math.floor(this.t / c), r = this.t - k * c;
    if (k >= this.count - 1) return { node: this.count - 1, resting: true, frac: 1, done: true };
    return r < this.hold ? { node: k, resting: true, frac: this.hold ? r / this.hold : 1 } : { node: k, resting: false, frac: (r - this.hold) / this.travel };
  }
  seek(node) { this.t = Math.max(0, Math.min(node, this.count - 1)) * this.cycle(); this.emit(); }
  step(d) { const ph = this.phase(); this.seek(ph.resting ? ph.node + d : (d > 0 ? ph.node + 1 : ph.node)); }
  play() { this.playing = true; this.last = performance.now(); if (this.phase().done) this.t = 0; this.tick(); }
  pause() { this.playing = false; }
  toggle() { this.playing ? this.pause() : this.play(); return this.playing; }
  tick() {
    if (!this.playing) return;
    const now = performance.now(); const dt = Math.min((now - this.last) / 1000, 0.25); this.last = now;
    this.t = Math.min(this.t + dt, this.total());
    this.emit();
    if (this.t >= this.total()) { this.playing = false; this.emit(); return; }
    requestAnimationFrame(() => this.tick());
  }
  emit() { this.onUpdate(this.position(), this.phase()); }
}

/* ───────────── correspondences cards ───────────── */
function sephCard(s, { close = true } = {}) {
  const pillar = { right: "Pillar of Mercy", left: "Pillar of Severity", mid: "Pillar of Equilibrium" }[s.pillar];
  return `
    ${close ? '<button class="close" type="button" aria-label="Close">×</button>' : ""}
    <div class="title"><span class="heb">${esc(s.hebrew)}</span><span class="name">${esc(s.name)}</span>${sayBtn(s.name)}<span class="meta">${s.hidden ? "hidden" : s.id} · ${esc(s.meaning)}</span></div>
    <dl>
      <dt>Divine Name</dt><dd>${esc(s.godName)}${s.godHebrew ? `<span class="heb">${esc(s.godHebrew)}</span>` : ""}${s.godName !== "—" ? sayBtn(s.godName) : ""}</dd>
      <dt>Archangel</dt><dd>${esc(s.archangel)}${s.archangel !== "—" ? sayBtn(s.archangel) : ""}</dd>
      <dt>Choir</dt><dd>${esc(s.choir)}${s.choir !== "—" ? sayBtn(s.choir) : ""}</dd>
      <dt>Sphere</dt><dd>${esc(s.planet)}</dd>
      <dt>Intelligence</dt><dd>${esc(s.intelligence)}</dd>
      <dt>World · Pillar</dt><dd>${esc(s.world)} · ${pillar}</dd>
      <dt>Colour</dt><dd><span class="swatch" style="background:${s.color}"></span>${esc(s.colorName)}</dd>
    </dl>
    <p class="note">${esc(s.note)}</p>`;
}
function pathCard(p, { close = true } = {}) {
  const a = SEPH_BY_KEY[p.from], b = SEPH_BY_KEY[p.to];
  return `
    ${close ? '<button class="close" type="button" aria-label="Close">×</button>' : ""}
    <div class="title"><span class="heb">${esc(p.letter)}</span><span class="name">${esc(p.name)}</span>${sayBtn(p.name)}<span class="meta">Path ${p.n} · ${esc(p.lmeaning)}</span></div>
    <dl>
      <dt>Joins</dt><dd>${esc(b.name)} ↔ ${esc(a.name)}</dd>
      <dt>Attribution</dt><dd>${esc(p.glyph)} ${esc(p.attr)}</dd>
      <dt>Tarot</dt><dd>${esc(p.tarot)}</dd>
      <dt>Intelligence</dt><dd>${esc(p.intelligence)}</dd>
      <dt>Colour</dt><dd><span class="swatch" style="background:${p.color}"></span>${esc(p.colorName)}</dd>
    </dl>`;
}
function shemCard(nm, { close = true } = {}) {
  return `
    ${close ? '<button class="close" type="button" aria-label="Close">×</button>' : ""}
    <div class="big-heb" lang="he" dir="rtl">${esc(nm.hebrew)}</div>
    <div class="center"><strong>${nm.n}</strong> · ${esc(nm.angel)} <span class="heb">${esc(nm.root + nm.suffix)}</span> ${sayBtn(nm.angel)}</div>
    <div class="center note">said: ${esc(phonetic(nm.angel))} · letters: ${nm.letterNames.map(l => esc(phonetic(l))).join(" · ")}</div>
    <dl>
      <dt>Letters</dt><dd>${nm.letterNames.map(esc).join(" · ")}</dd>
      <dt>From verse 19</dt><dd>letter ${nm.indices.v19 + 1}: <span class="heb">${esc(nm.letters[0])}</span></dd>
      <dt>From verse 20</dt><dd>letter ${nm.indices.v20 + 1} (read backwards): <span class="heb">${esc(nm.letters[1])}</span></dd>
      <dt>From verse 21</dt><dd>letter ${nm.indices.v21 + 1}: <span class="heb">${esc(nm.letters[2])}</span></dd>
      <dt>Angelic form</dt><dd>${nm.suffix === "יה" ? "־יה (-iah), of Mercy" : "־אל (-el), of Severity"}</dd>
    </dl>`;
}

/* ───────────── TREE tab ───────────── */
const detail = $("#detail");
function showDetail(html) {
  detail.innerHTML = html; detail.hidden = false;
  $(".close", detail)?.addEventListener("click", () => { detail.hidden = true; scene.clearLit(); setChipActive(null); });
  detail.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function setChipActive(id) { $$(".chip").forEach(c => c.classList.toggle("active", c.dataset.id === id)); }

const sephList = $("#seph-list");
for (const s of SEPHIROTH) {
  const b = document.createElement("button");
  b.className = "chip"; b.type = "button"; b.dataset.id = "s:" + s.key;
  b.innerHTML = `<span class="dot" style="background:${s.quartered ? "linear-gradient(135deg,#c7b94a,#6b7a2a,#8b4a2a,#1b1b22)" : s.color}"></span>${esc(s.name)} <span class="heb">${esc(s.hebrew)}</span>`;
  b.addEventListener("click", () => selectSephirah(s.key));
  sephList.appendChild(b);
}
const pathList = $("#path-list");
for (const p of PATHS) {
  const b = document.createElement("button");
  b.className = "chip"; b.type = "button"; b.dataset.id = "p:" + p.n;
  b.innerHTML = `<span class="dot" style="background:${p.color}"></span>${p.n} <span class="heb">${esc(p.letter)}</span> ${esc(p.name)}`;
  b.addEventListener("click", () => selectPath(p.n));
  pathList.appendChild(b);
}
function selectSephirah(key) {
  const s = SEPH_BY_KEY[key];
  if (mode !== "tree") setMode("tree");
  scene.setLit([key], []); scene.focusSephirah(key);
  setChipActive("s:" + key); showDetail(sephCard(s));
  setHud(`${esc(s.name)} <span class="heb">${esc(s.hebrew)}</span>`, `${s.hidden ? "The hidden Sephirah" : "Sephirah " + s.id} · ${esc(s.meaning)} · ${esc(s.godName)}`);
}
function selectPath(n) {
  const p = PATH_BY_N[n];
  if (mode !== "tree") setMode("tree");
  scene.setLit([p.from, p.to], [n]);
  setChipActive("p:" + n); showDetail(pathCard(p));
  setHud(`Path ${n} · ${esc(p.name)} <span class="heb">${esc(p.letter)}</span>`, `${esc(SEPH_BY_KEY[p.to].name)} ↔ ${esc(SEPH_BY_KEY[p.from].name)} · ${esc(p.attr)} · ${esc(p.tarot)}`);
}
scene.onSelect = sel => {
  if (sel.type === "sephirah") { selectSephirah(sel.key); tapSay(SEPH_BY_KEY[sel.key].name); }
  else if (sel.type === "path") { selectPath(sel.n); tapSay(`Path ${sel.n}, ${PATH_BY_N[sel.n].name}`); }
  else if (sel.type === "shem") { setMode("names"); selectShem(sel.n); tapSay(shem.names[sel.n - 1].angel); }
  else if (sel.type === "world") { selectWorld(sel.key, { fromScene: true }); tapSay(sel.key === "esh" ? "Esh Mitlakachat" : sel.key === "anan" ? "Anan Gadol" : sel.key === "ruach" ? "Ruach Se'arah" : sel.key[0].toUpperCase() + sel.key.slice(1)); }
};

$$("[data-opt]").forEach(cb => {
  const saved = store.get("opt." + cb.dataset.opt, null);
  if (saved != null) cb.checked = saved;
  cb.addEventListener("change", () => { scene.setOptions({ [cb.dataset.opt]: cb.checked }); store.set("opt." + cb.dataset.opt, cb.checked); });
});
scene.setOptions(Object.fromEntries($$("[data-opt]").map(cb => [cb.dataset.opt, cb.checked])));
const ringPlace = $("#ring-place");
ringPlace.value = store.get("ringPlace", "base");
scene.setOptions({ ringPlace: ringPlace.value });
ringPlace.addEventListener("change", () => { scene.setOptions({ ringPlace: ringPlace.value }); store.set("ringPlace", ringPlace.value); });

/* ───────────── DESCENT tab ───────────── */
let descentPreset = store.get("descentPreset", "flash");
$("#descent-preset").value = descentPreset;
const dTravel = $("#d-travel"), dHold = $("#d-hold");
dTravel.value = store.get("dTravel", 3); dHold.value = store.get("dHold", 8);

const descent = new Player({ count: DESCENTS[descentPreset].steps.length, travel: +dTravel.value, hold: +dHold.value, onUpdate: descentUpdate });
function descentReset() {
  const d = DESCENTS[descentPreset];
  descent.pause(); descent.count = d.steps.length; descent.t = 0;
  scene.setFlashSequence(d.steps);
  const ol = $("#d-steps"); ol.innerHTML = "";
  d.steps.forEach((k, i) => {
    const s = SEPH_BY_KEY[k];
    const li = document.createElement("li");
    li.innerHTML = `<span class="dot" style="background:${s.quartered ? "#c7b94a" : s.color}"></span><span class="heb">${esc(s.hebrew)}</span><span class="lbl">${esc(s.name)}<div class="sub">${esc(s.meaning)}${s.hidden ? " · across the Abyss" : " · " + esc(s.godName)}</div></span>`;
    li.addEventListener("click", () => { descent.seek(i); });
    ol.appendChild(li);
  });
  descent.emit();
}
function descentUpdate(pos, ph) {
  if (mode === "descent") scene.setFlashProgress(pos);
  const d = DESCENTS[descentPreset];
  $("#d-bar").style.width = `${(descent.t / descent.total()) * 100}%`;
  $$("#d-steps li").forEach((li, i) => { li.classList.toggle("active", i === ph.node); li.classList.toggle("done", i < ph.node); });
  const s = SEPH_BY_KEY[d.steps[ph.node]];
  const nxt = SEPH_BY_KEY[d.steps[ph.node + 1]];
  $("#d-detail").innerHTML = sephCard(s, { close: false });
  const btn = $('[data-act="d-play"]');
  btn.textContent = descent.playing ? "❚❚ Pause" : ph.done ? "↻ Again" : descent.t > 0 ? "▶ Resume" : "▶ Begin";
  if (mode === "descent") {
    const where = ph.resting
      ? `Resting in ${esc(s.name)} · ${esc(s.meaning)} — ${ph.done ? "the channels are open" : `vibrate <b>${esc(s.godName)}</b>`}`
      : `Descending to ${esc(nxt?.name || "")}${nxt?.hidden ? " — leaping the Abyss" : ""}`;
    setHud(`${esc(d.name)} <span class="heb">${esc(s.hebrew)}</span>`, where);
  }
}
function descentRender() { descentUpdate(descent.position(), descent.phase()); }
$("#descent-preset").addEventListener("change", e => { descentPreset = e.target.value; store.set("descentPreset", descentPreset); descentReset(); });
dTravel.addEventListener("change", () => { descent.travel = Math.max(0.5, +dTravel.value || 3); store.set("dTravel", descent.travel); descent.seek(descent.phase().node); });
dHold.addEventListener("change", () => { descent.hold = Math.max(0, +dHold.value || 0); store.set("dHold", descent.hold); descent.seek(descent.phase().node); });
descentReset();

/* ───────────── ASCENT tab ───────────── */
const sTravel = $("#s-travel");
sTravel.value = store.get("sTravel", 6);
const ascent = new Player({ count: SERPENT_ORDER.length + 1, travel: +sTravel.value, hold: 1.2, onUpdate: ascentUpdate });
{
  const ol = $("#s-steps");
  const li0 = document.createElement("li");
  li0.innerHTML = `<span class="num">—</span><span class="heb">מלכות</span><span class="lbl">Malkuth<div class="sub">coiled at the root</div></span>`;
  li0.addEventListener("click", () => ascent.seek(0));
  ol.appendChild(li0);
  SERPENT_ORDER.forEach((n, i) => {
    const p = PATH_BY_N[n];
    const li = document.createElement("li");
    li.innerHTML = `<span class="num">${n}</span><span class="heb">${esc(p.letter)}</span><span class="lbl">${esc(p.name)}<div class="sub">${esc(p.attr)}</div></span>`;
    li.addEventListener("click", () => ascent.seek(i + 1));
    ol.appendChild(li);
  });
}
function ascentUpdate(pos, ph) {
  if (mode === "ascent") scene.setSerpentProgress(pos);
  $("#s-bar").style.width = `${(ascent.t / ascent.total()) * 100}%`;
  $$("#s-steps li").forEach((li, i) => { li.classList.toggle("active", i === ph.node); li.classList.toggle("done", i < ph.node); });
  const btn = $('[data-act="s-play"]');
  btn.textContent = ascent.playing ? "❚❚ Pause" : ph.done ? "↻ Again" : ascent.t > 0 ? "▶ Resume" : "▶ Begin ascent";
  const kind = $("#serpent-kind").value === "dragon" ? "The Dragon" : "The Serpent of Wisdom";
  if (ph.node === 0) {
    $("#s-detail").innerHTML = sephCard(SEPH_BY_KEY.malkuth, { close: false });
    if (mode === "ascent") setHud(`${kind} <span class="heb">נחשתן</span>`, ph.resting ? "Coiled at the root of the Tree in Malkuth" : "Rising toward the 32nd path, Tav");
  } else {
    const n = SERPENT_ORDER[ph.node - 1], p = PATH_BY_N[n], nx = SERPENT_ORDER[ph.node];
    $("#s-detail").innerHTML = pathCard(p, { close: false });
    if (mode === "ascent") {
      const sub = ph.done ? "Arrived in Kether — the circuit is complete" : ph.resting ? `Path ${n} · ${esc(p.lmeaning)} · ${esc(p.attr)} · ${esc(p.tarot)}` : `Climbing from path ${n} toward path ${nx} (${esc(PATH_BY_N[nx].name)})`;
      setHud(`${kind} · ${esc(p.name)} <span class="heb">${esc(p.letter)}</span>`, sub);
    }
  }
}
function ascentRender() { ascentUpdate(ascent.position(), ascent.phase()); }
$("#serpent-kind").value = store.get("serpentKind", "serpent");
scene.setSerpentKind($("#serpent-kind").value);
$("#serpent-kind").addEventListener("change", e => { scene.setSerpentKind(e.target.value); store.set("serpentKind", e.target.value); ascentRender(); });
sTravel.addEventListener("change", () => { ascent.travel = Math.max(1, +sTravel.value || 6); store.set("sTravel", ascent.travel); ascent.seek(ascent.phase().node); });
ascent.emit();

/* transport buttons */
document.addEventListener("click", e => {
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (!act) return;
  const map = {
    "d-play": () => descent.toggle(), "d-prev": () => descent.step(-1), "d-next": () => descent.step(1), "d-restart": () => { descent.pause(); descent.seek(0); },
    "s-play": () => ascent.toggle(), "s-prev": () => ascent.step(-1), "s-next": () => ascent.step(1), "s-restart": () => { ascent.pause(); ascent.seek(0); },
    "g-play": () => guideToggle(), "g-prev": () => guideStep(-1), "g-next": () => guideStep(1),
  };
  map[act]?.();
  if (act.startsWith("d-")) descentRender();
  if (act.startsWith("s-")) ascentRender();
});

/* ───────────── NAMES tab ───────────── */
const shemGrid = $("#shem-grid");
let shemSelected = null;
for (const nm of shem.names) {
  const b = document.createElement("button");
  b.className = "shem"; b.type = "button"; b.dataset.n = nm.n;
  b.innerHTML = `<span class="heb" lang="he" dir="rtl">${esc(nm.hebrew)}</span><span class="num">${nm.n}</span><span class="ang">${esc(nm.angel)}</span>`;
  b.addEventListener("click", () => selectShem(nm.n));
  shemGrid.appendChild(b);
}
function selectShem(n) {
  shemSelected = n;
  const nm = shem.names[n - 1];
  $$(".shem").forEach(el => el.classList.toggle("active", +el.dataset.n === n));
  const card = $("#shem-detail"); card.innerHTML = shemCard(nm); card.hidden = false;
  $(".close", card).addEventListener("click", () => { card.hidden = true; shemSelected = null; scene.focusShem(null); $$(".shem").forEach(el => el.classList.remove("active")); renderDerivation(); });
  scene.focusShem(n);
  setHud(`${esc(nm.angel)} <span class="heb">${esc(nm.hebrew)}</span>`, `Name ${n} of 72 · ${nm.letterNames.join(" · ")}`);
  renderDerivation();
  $(".vl.hit", $("#shem-derivation"))?.scrollIntoView({ block: "nearest", inline: "center" });
  card.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
$("#shem-search").addEventListener("input", e => {
  const q = e.target.value.trim().toLowerCase();
  $$(".shem").forEach(el => {
    const nm = shem.names[+el.dataset.n - 1];
    const hit = !q || String(nm.n) === q || nm.hebrew.includes(q) || nm.root.includes(q) || nm.angel.toLowerCase().includes(q) || nm.letterNames.join(" ").toLowerCase().includes(q);
    el.classList.toggle("dim", !hit);
  });
});
$("#shem-derive").addEventListener("change", renderDerivation);
function renderDerivation() {
  const box = $("#shem-derivation");
  box.hidden = !$("#shem-derive").checked;
  if (box.hidden) return;
  const sel = shemSelected ? shem.names[shemSelected - 1] : null;
  const row = (label, letters, hitIdx, reversed) => {
    const cells = [...letters].map((ch, i) => `<span class="vl ${sel && i === hitIdx ? "hit" : ""}">${esc(ch)}</span>`);
    return `<div class="vrow"><span class="vlabel">${label}${reversed ? " ⟵" : ""}</span><div class="vletters" lang="he" dir="rtl">${cells.join("")}</div></div>`;
  };
  box.innerHTML =
    row("Ex. 14:19", shem.verses.v19, sel?.indices.v19, false) +
    row("Ex. 14:20", shem.verses.v20, sel?.indices.v20, true) +
    row("Ex. 14:21", shem.verses.v21, sel?.indices.v21, false) +
    `<div class="vnote">Each row is 72 letters, read right to left. Verse 20 is taken in reverse (boustrophedon), so Name 1 pairs the first letters of verses 19 and 21 with the last letter of verse 20.${sel ? ` Highlighted: Name ${sel.n}, <span class="heb">${esc(sel.hebrew)}</span>.` : ""}</div>`;
}

/* ───────────── WORLDS tab ───────────── */
const ladderToggle = $("#ladder-toggle");
const ladderOpt = $('[data-opt="ladder"]');
function setLadder(v) {
  ladderToggle.checked = v; ladderOpt.checked = v;
  scene.setOptions({ ladder: v }); store.set("opt.ladder", v);
}
ladderToggle.addEventListener("change", () => setLadder(ladderToggle.checked));
ladderOpt.addEventListener("change", () => { ladderToggle.checked = ladderOpt.checked; });
ladderToggle.checked = ladderOpt.checked;

function worldCard(w) {
  const rows = w.sephiroth.map(k => { const s = SEPH_BY_KEY[k]; return `<tr><td><span class="dot" style="background:${s.quartered ? "#c7b94a" : s.color}"></span>${esc(s.name)}</td><td>${esc(s[w.field])}</td></tr>`; }).join("");
  return `<button class="close" type="button" aria-label="Close">×</button>
    <div class="title"><span class="heb">${esc(w.hebrew)}</span><span class="name">${esc(w.name)}</span>${sayBtn(w.name)}<span class="meta">${esc(w.meaning)}</span></div>
    <dl>
      <dt>Letter of the Name</dt><dd>${esc(w.letter)}</dd>
      <dt>Element</dt><dd>${esc(w.element)}</dd>
      <dt>Part of the soul</dt><dd>${esc(w.soul)}</dd>
      <dt>Tarot</dt><dd>${esc(w.suit)} · ${esc(w.court)} · ${esc(w.trumps)}</dd>
      <dt>Colour scale</dt><dd>${esc(w.scale)} — ${esc(w.scaleNote)}</dd>
      <dt>Partzuf</dt><dd>${esc(w.partzuf)}</dd>
      <dt>In the body</dt><dd>${esc(w.body)}</dd>
      <dt>How it is sensed</dt><dd>${esc(w.sense)}</dd>
      <dt>Joins</dt><dd>${esc(w.kether)}</dd>
    </dl>
    <p class="note">${esc(w.description)}</p>
    <p><strong>In practice.</strong> ${esc(w.practice)}</p>
    <h3 class="jh">${esc(w.hierarchy)} in ${esc(w.name)}</h3>
    <p class="note">${esc(w.hierarchyNote)}</p>
    <table class="vtable"><tbody>${rows}</tbody></table>`;
}
function shellCard(s) {
  const mirror = WORLD_BY_KEY[s.mirrors];
  return `<button class="close" type="button" aria-label="Close">×</button>
    <div class="title"><span class="heb">${esc(s.hebrew)}</span><span class="name">${esc(s.name)}</span>${sayBtn(s.name)}<span class="meta">${esc(s.meaning)}</span></div>
    <dl>
      <dt>Source</dt><dd>${esc(s.source)}</dd>
      <dt>Reflects</dt><dd>${esc(mirror.name)} · ${esc(mirror.meaning)}</dd>
      <dt>Danger</dt><dd>${esc(s.danger)}</dd>
      <dt>Redeemed?</dt><dd>${esc(s.redeem)}</dd>
    </dl>
    <p class="note">${esc(s.description)}</p>
    <div class="stop"><strong>How to recognise it in a working</strong><p>${esc(s.recognise)}</p></div>`;
}
function selectWorld(key, { fromScene = false } = {}) {
  const w = WORLD_BY_KEY[key], sh = FOUR_SHELLS.find(x => x.key === key);
  if (!w && !sh) return;
  if (mode !== "worlds") setMode("worlds");
  if (!ladderToggle.checked) setLadder(true);
  scene.focusWorld(key);
  $$(".world-chip").forEach(c => c.classList.toggle("active", c.dataset.key === key));
  const d = $("#world-detail"); d.innerHTML = w ? worldCard(w) : shellCard(sh); d.hidden = false;
  $(".close", d).addEventListener("click", () => { d.hidden = true; scene.focusWorld(null); $$(".world-chip").forEach(c => c.classList.remove("active")); });
  setHud(`${esc((w || sh).name)} <span class="heb">${esc((w || sh).hebrew)}</span>`, esc((w || sh).meaning));
  if (!fromScene) d.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
{
  const wl = $("#worlds-list");
  for (const w of FOUR_WORLDS) {
    const b = document.createElement("button"); b.className = "world-chip"; b.type = "button"; b.dataset.key = w.key;
    b.style.setProperty("--wc", w.color);
    b.innerHTML = `<span class="w-name">${esc(w.name)} <span class="heb">${esc(w.hebrew)}</span></span><span class="w-sub">${esc(w.meaning.split(" · ")[0])} · ${esc(w.letter)} · ${esc(w.element)} · ${esc(w.hierarchy)}</span>`;
    b.addEventListener("click", () => selectWorld(w.key));
    wl.appendChild(b);
  }
  const sl = $("#shells-list");
  for (const s of FOUR_SHELLS) {
    const b = document.createElement("button"); b.className = "world-chip world-chip-shell"; b.type = "button"; b.dataset.key = s.key;
    b.style.setProperty("--wc", s.tone);
    b.innerHTML = `<span class="w-name">${esc(s.name)} <span class="heb">${esc(s.hebrew)}</span></span><span class="w-sub">${esc(s.meaning)}</span>`;
    b.addEventListener("click", () => selectWorld(s.key));
    sl.appendChild(b);
  }
  $("#ladder-note").innerHTML = `<p>${esc(LADDER_NOTE)}</p>`;
  $("#qliphoth-note").innerHTML = `<p class="prep-intro">${esc(QLIPHOTH_NOTE)}</p><table class="vtable"><thead><tr><th>Sephirah</th><th>Qlipha</th><th>What it is</th><th>Archdemon (777)</th></tr></thead><tbody>${SEPHIROTH.map(s => { const q = QLIPHOTH[s.key]; return `<tr><td><span class="dot" style="background:${s.quartered ? "#c7b94a" : s.color}"></span>${esc(s.name)}</td><td>${esc(q.name)} <span class="heb">${esc(q.hebrew)}</span></td><td>${esc(q.meaning)}</td><td>${esc(q.demon)}</td></tr>`; }).join("")}</tbody></table>`;
}

/* ───────────── TAROT tab ───────────── */
const MINORS = buildMinors();
const SUIT_BY_KEY = Object.fromEntries(SUITS.map(s => [s.key, s]));
const tarotFilter = $("#tarot-filter"), tarotSearch = $("#tarot-search"), tarotGrid = $("#tarot-grid");
tarotFilter.value = store.get("tarotFilter", "major");
let tarotSelected = null;
function tarotCards() {
  const f = tarotFilter.value, q = tarotSearch.value.trim().toLowerCase();
  let list = f === "major" ? MAJORS.map(m => ({ ...m, id: "major-" + m.num, kind: "major" })) : MINORS.filter(c => c.suit === f);
  if (q) list = list.filter(c => [c.name, c.title, c.roman, c.path, c.decan, c.seph].filter(Boolean).join(" ").toLowerCase().includes(q));
  return list;
}
function renderTarotGrid() {
  const list = tarotCards();
  tarotGrid.innerHTML = list.map(c => {
    if (c.kind === "major") { const p = PATH_BY_N[c.path]; return `<button class="tcard" type="button" data-id="${c.id}" style="--tc:${p.color}"><span class="t-num">${c.roman}</span><span class="t-name">${esc(c.name)}</span><span class="t-sub"><span class="heb">${esc(p.letter)}</span> path ${c.path} · ${esc(p.attr)}</span></button>`; }
    const s = SUIT_BY_KEY[c.suit], sp = SEPH_BY_KEY[c.seph];
    return `<button class="tcard" type="button" data-id="${c.id}" style="--tc:${s.color}"><span class="t-num">${c.kind === "court" ? c.name.split(" ")[0] : c.num}</span><span class="t-name">${esc(c.name)}</span><span class="t-sub">${esc(c.title)}<br>${esc(sp.name)} · ${esc(WORLD_BY_KEY[c.world].name)}</span></button>`;
  }).join("");
  $$(".tcard", tarotGrid).forEach(b => b.addEventListener("click", () => selectTarot(b.dataset.id)));
  $$(".tcard", tarotGrid).forEach(b => b.classList.toggle("active", b.dataset.id === tarotSelected));
}
function selectTarot(id) {
  tarotSelected = id;
  $$(".tcard").forEach(b => b.classList.toggle("active", b.dataset.id === id));
  const d = $("#tarot-detail"); d.hidden = false;
  if (id.startsWith("major-")) {
    const m = MAJORS[+id.slice(6)], p = PATH_BY_N[m.path], lo = SEPH_BY_KEY[p.to], up = SEPH_BY_KEY[p.from];
    d.innerHTML = `<button class="close" type="button" aria-label="Close">×</button>
      <div class="title"><span class="t-big" style="color:${p.color}">${m.roman}</span><span class="name">${esc(m.name)}</span><span class="meta">${esc(m.title)}</span></div>
      <div class="t-img"><img src="cards/m${String(m.num).padStart(2, "0")}.jpg" alt="${esc(m.name)}, Rider–Waite" loading="lazy"><div class="note">Rider–Waite–Smith, 1909. Sit with the image until you can close your eyes and see it whole; then let it become the door of the path.</div></div>
      <dl>
        <dt>Path</dt><dd>${m.path} · <span class="heb">${esc(p.letter)}</span> ${esc(p.name)} (${esc(p.lmeaning)}) · ${esc(lo.name)} ↔ ${esc(up.name)}</dd>
        <dt>Attribution</dt><dd>${esc(p.glyph)} ${esc(p.attr)}</dd>
        <dt>Intelligence</dt><dd>${esc(p.intelligence)}</dd>
        <dt>Colour</dt><dd><span class="swatch" style="background:${p.color}"></span>${esc(p.colorName)}</dd>
        <dt>Upright</dt><dd>${esc(m.upright)}</dd>
        <dt>Reversed</dt><dd>${esc(m.reversed)}</dd>
      </dl>
      <div class="secret"><strong>What the image keeps</strong><p>${esc(m.secret)}</p></div>
      <div class="transport"><button class="btn btn-wide" type="button" id="t-open">Open this path in the Guide</button></div>`;
    scene.setLit([p.from, p.to], [p.n]);
    setHud(`${m.roman} · ${esc(m.name)} <span class="heb">${esc(p.letter)}</span>`, `${esc(m.title)} · path ${p.n}`);
    $("#t-open", d).addEventListener("click", () => { guideSel.value = p.n; store.set("guidePath", p.n); guideLoad(p.n); setMode("guide"); });
  } else {
    const c = MINORS.find(x => x.id === id), s = SUIT_BY_KEY[c.suit], sp = SEPH_BY_KEY[c.seph], w = WORLD_BY_KEY[c.world];
    d.innerHTML = `<button class="close" type="button" aria-label="Close">×</button>
      <div class="title"><span class="t-big" style="color:${s.color}">${esc(s.sign)}</span><span class="name">${esc(c.name)}</span><span class="meta">${esc(c.title)}</span></div>
      ${cardImage(c) ? `<div class="t-img"><img src="${cardImage(c)}" alt="${esc(c.name)}, Rider–Waite" loading="lazy"></div>` : ""}
      <dl>
        <dt>Suit</dt><dd>${esc(s.name)} · ${esc(s.element)} · ${esc(s.letter)} of the Name</dd>
        <dt>Sephirah</dt><dd><span class="dot-inline" style="background:${sp.quartered ? "#c7b94a" : sp.color}"></span>${esc(sp.name)} · ${esc(sp.meaning)}</dd>
        <dt>World</dt><dd>${esc(w.name)} · ${esc(w.meaning)}</dd>
        ${c.kind === "pip" ? `<dt>Decan</dt><dd>${esc(c.decan)}</dd>` : ""}
        <dt>Meaning</dt><dd>${esc(c.meaning)}</dd>
      </dl>`;
    scene.setLit([c.seph], []);
    setHud(`${esc(c.name)}`, `${esc(c.title)} · ${esc(sp.name)} in ${esc(w.name)}`);
  }
  $(".close", d).addEventListener("click", () => { d.hidden = true; tarotSelected = null; scene.clearLit(); $$(".tcard").forEach(b => b.classList.remove("active")); });
  d.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
tarotFilter.addEventListener("change", () => { store.set("tarotFilter", tarotFilter.value); renderTarotGrid(); });
tarotSearch.addEventListener("input", renderTarotGrid);
{
  const T = Object.fromEntries(TAROT_SOURCES.map(s => [s.key, s]));
  const tags = keys => `<span class="src">${keys.map(k => `<span class="src-tag" title="${esc(T[k].cite)}">${esc(T[k].cite.split(",")[0])}</span>`).join("")}</span>`;
  $("#tarot-uses").innerHTML = TAROT_USES.map(u => `<div class="method"><strong>${esc(u.title)}</strong><p>${esc(u.text)}</p>${tags(u.src)}</div>`).join("");
  $("#tarot-secret").innerHTML = `<strong class="secret-title">${esc(TAROT_SECRET.title)}</strong>${TAROT_SECRET.text.map(t => `<p>${esc(t)}</p>`).join("")}`;
  $("#tarot-sources").innerHTML = `<ul class="sources">${TAROT_SOURCES.map(s => `<li>${esc(s.cite)}</li>`).join("")}</ul>`;
}
renderTarotGrid();

/* ───────────── READING tab ───────────── */
const RKEY = "readings";
const readingsAll = () => store.get(RKEY, []);
const readingsSave = l => store.set(RKEY, l);
const rdSpread = $("#rd-spread"), rdStyle = $("#rd-style"), rdQ = $("#rd-question"), rdMethod = $("#rd-method");
const rdVoiceOn = () => $("#rd-voice").checked;
const rdSay = t => { if (rdVoiceOn()) speech.read(t); };
{
  let group = "";
  for (const s of SPREADS) { if (s.group !== group) { group = s.group; const og = document.createElement("optgroup"); og.label = group; rdSpread.appendChild(og); } const o = document.createElement("option"); o.value = s.key; o.textContent = `${s.name} · ${s.cards} card${s.cards > 1 ? "s" : ""}`; rdSpread.lastElementChild.appendChild(o); }
  for (const s of STYLES) { const o = document.createElement("option"); o.value = s.key; o.textContent = s.name; rdStyle.appendChild(o); }
  for (const s of SPREADS) { const o = document.createElement("option"); o.value = s.key; o.textContent = s.name; $("#rd-filter").appendChild(o); }
  rdSpread.value = store.get("rdSpread", "ppf"); rdStyle.value = store.get("rdStyle", "classical"); rdMethod.value = store.get("rdMethod", "stop");
  $("#rd-reversals").checked = store.get("rdRev", true); $("#rd-images").checked = store.get("rdImg", true);
  $("#rd-live").checked = store.get("rdLive", true); $("#rd-voice").checked = store.get("rdVoice", true);
  const desc = () => { const s = SPREAD_BY_KEY[rdSpread.value]; $("#rd-spread-desc").textContent = `${s.desc} Positions: ${s.positions.map(p => p[0]).join(" · ")}.`; };
  rdSpread.addEventListener("change", () => { store.set("rdSpread", rdSpread.value); desc(); });
  rdStyle.addEventListener("change", () => store.set("rdStyle", rdStyle.value));
  rdMethod.addEventListener("change", () => store.set("rdMethod", rdMethod.value));
  $("#rd-reversals").addEventListener("change", e => store.set("rdRev", e.target.checked));
  $("#rd-live").addEventListener("change", e => store.set("rdLive", e.target.checked));
  $("#rd-voice").addEventListener("change", e => { store.set("rdVoice", e.target.checked); if (!e.target.checked) speech.stop(); });
  $("#rd-images").addEventListener("change", e => { store.set("rdImg", e.target.checked); document.body.classList.toggle("no-card-images", !e.target.checked); });
  document.body.classList.toggle("no-card-images", !$("#rd-images").checked);
  desc();
  $("#rd-method-note").innerHTML = `<p class="prep-intro">The app reads on this device, without any service. For each card it combines the traditional meaning (upright or reversed), the meaning of its position in the spread, and the framing of the chosen style; then it reads the neighbouring cards against each other by the Golden Dawn's elemental dignities, and the whole by the readers' old rules of thumb: how many Major Arcana (fate versus everyday), which suit dominates (what the question is really about), how many court cards (other people), how many reversals (blocked or inward energy), repeated numbers, and a few famous pairings.</p>
    <p>The styles are five schools of reading: <strong>Classical</strong> (A. E. Waite's Pictorial Key and Eden Gray), <strong>Psychological</strong> (Rachel Pollack's 78 Degrees of Wisdom and Mary K. Greer's 21 Ways), <strong>Qabalistic</strong> (the Golden Dawn's Book T and Crowley's Book of Thoth), <strong>Fortune-telling</strong> (the Romani and Etteilla tradition: events, people, timing) and <strong>Counsel</strong> (every card turned into advice). The wording is the app's own, in the manner of each school; none is quoted.</p>
    <p><strong>Three ways to draw.</strong> Stop the shuffle: the cards pass under your hand and the one there when you stop is drawn. Choose face-down: the deck is spread face-down and you take the card you are drawn to. Let the deck choose: the next card falls at random. Reversal is decided at the instant of the draw. The old readers held that the querent's hand, not the reader's, must cut; the first two methods keep that principle.</p>
    <p><strong>Asking about a card.</strong> Any drawn card can be asked who it is, what impact it is having here, when, what it asks of you, what is hidden in it, or anything in your own words; the engine answers from the card, its position, its neighbours and your question. When words are not enough, draw a clarifier for that card and let the deck answer, or choose one face-down.</p>
    <p><strong>Comparing with what happened.</strong> Every reading is saved with its questions and clarifiers. Afterwards, write in what transpired and mark each position borne out, partly, or not. The app keeps a running accuracy, overall and by spread and style.</p>
    <p><strong>Reading real cards from a photograph.</strong> Photograph your own deck laid out, and either let Claude identify the cards (with your key) or enter them by hand; the app then reads them with the same engine, in the spread you name or simply as laid, position by position and card against card.</p>
    <p><strong>On other dimensions.</strong> This app does not reach into the quantum field or any other world, and no app can. What it offers is a disciplined way of looking: the images, their places, their relations, and your own attention, which is where every tradition says the insight actually arrives. The Intuitive style and the opening of the space are built for that attention. Treat anything that claims more as marketing.</p>
    <p class="note">Card images: the 1909 Rider–Waite–Smith deck drawn by Pamela Colman Smith, in the public domain.</p>`;
}

/* ─── the space: opened or not ─── */
function spaceState() {
  const t = store.get("spaceOpen", null); const box = $("#rd-space");
  if (t && Date.now() - new Date(t).getTime() < 6 * 3600e3) box.innerHTML = `<span class="ok">✓</span> The space was opened at ${new Date(t).toLocaleTimeString([], { timeStyle: "short" })}. <button class="btn btn-sm" type="button" id="rd-close-space">Close the space</button>`;
  else { if (t) store.set("spaceOpen", null); box.innerHTML = `<span class="dim">○</span> The space is not opened. <button class="btn btn-sm btn-gold" type="button" id="rd-open-space">Open the space (guided)</button> <span class="note">ground, cleanse, call protection, set the intention</span>`; }
  $("#rd-open-space")?.addEventListener("click", () => ritualRun("open"));
  $("#rd-close-space")?.addEventListener("click", () => ritualRun("close"));
}

/* ─── the shuffle and draw ─── */
let rd = null; // { spread, style, question, rev, deck, idx, draws, clar, qa, timer, method, live }
function rdBegin() {
  const spread = SPREAD_BY_KEY[rdSpread.value];
  const deck = DECK.map(c => c.id);
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  rd = { spread, style: STYLE_BY_KEY[rdStyle.value], question: rdQ.value.trim(), rev: $("#rd-reversals").checked, deck, idx: 0, draws: [], clar: [], qa: [], inv: [], timer: null, started: new Date().toISOString(), method: rdMethod.value, live: $("#rd-live").checked };
  if (!store.get("spaceOpen", null)) toast("The space is not opened. You can still read; opening first is better.");
  $("#rd-setup").hidden = true; $("#rd-result").hidden = true; $("#rd-draw").hidden = false; $("#rd-livebox").hidden = true;
  $("#rd-drawn").innerHTML = "";
  scene.clearLit();
  rdSay(`${spread.name}. ${spread.positions[0][0]}.`);
  rdNext();
}
function rdPrompt() {
  const i = rd.draws.length, [name, mean] = rd.spread.positions[i];
  $("#rd-pos").textContent = `${i + 1} of ${rd.spread.cards} · ${name}`; $("#rd-posmean").textContent = mean;
  setHud(`${esc(rd.spread.name)}`, `${esc(name)} · ${rd.method === "stop" ? "stop the shuffle to draw" : rd.method === "pick" ? "choose a card" : "the deck chooses"}`);
  if (rd.spread.seph) scene.setLit([rd.spread.seph[i]], []);
}
/* present the next position according to the draw method */
function rdNext() {
  if (!rd) return;
  if (rd.draws.length >= rd.spread.cards) { rdFinish(); return; }
  rdPrompt();
  $("#rd-livebox").hidden = true;
  $("#rd-deck").hidden = rd.method === "pick"; $("#rd-pick").hidden = rd.method !== "pick"; $("#rd-stop").hidden = rd.method !== "stop";
  if (rd.method === "stop") rdSpin();
  else if (rd.method === "pick") rdPickGrid($("#rd-pick"), rd.deck.length, k => rdDraw(k, false));
  else { clearInterval(rd.timer); clearTimeout(rd.autoT); rd.autoT = setTimeout(() => { if (rd && rd.draws.length < rd.spread.cards) rdDraw(Math.floor(Math.random() * rd.deck.length), false); }, 400); }
}
function rdSpin() {
  clearInterval(rd.timer);
  const face = $("#rd-face"), back = $("#rd-back");
  const tick = () => { rd.idx = (rd.idx + 1) % rd.deck.length; face.src = CARD_BY_ID[rd.deck[rd.idx]].img; back.style.transform = `rotate(${(Math.random() - 0.5) * 6}deg)`; };
  tick(); rd.timer = setInterval(tick, REDUCED_MOTION ? 140 : 70);
}
function rdPickGrid(el, n, onPick) {
  el.innerHTML = `<div class="note">Pass your hand over the deck and take the card you are drawn to.</div><div class="pick-grid">${Array.from({ length: n }, (_, k) => `<button type="button" class="pick" data-k="${k}" aria-label="Face-down card ${k + 1}"></button>`).join("")}</div>`;
  $$(".pick", el).forEach(b => b.addEventListener("click", () => onPick(+b.dataset.k)));
}
function rdDraw(k, auto) {
  if (!rd) return;
  clearInterval(rd.timer); clearTimeout(rd.autoT);
  const id = rd.deck.splice(k, 1)[0]; rd.idx = Math.min(rd.idx, Math.max(0, rd.deck.length - 1));
  const rev = rd.rev && Math.random() < 0.5;
  rd.draws.push({ id, rev });
  const c = CARD_BY_ID[id], i = rd.draws.length - 1;
  const d = document.createElement("div"); d.className = "rd-card" + (rev ? " rev" : ""); d.dataset.say = c.name + (rev ? " reversed" : "");
  d.innerHTML = `<img src="${c.img}" alt="${esc(c.name)}"><div class="rd-cap"><b>${esc(rd.spread.positions[i][0])}</b><br>${esc(c.name)}${rev ? " · reversed" : ""}</div>`;
  $("#rd-drawn").appendChild(d);
  if (auto || !rd.live) { if (!auto) rdSay(`${rd.spread.positions[i][0]}: ${c.name}${rev ? ", reversed" : ""}`); rdNext(); return; }
  rdLive(i);
}
function rdStop() { if (rd && rd.method === "stop") rdDraw(rd.idx, false); }
/* read the card just drawn, in its position, and offer questions and clarifiers before going on */
function rdLive(i) {
  const d = rd.draws[i], c = { ...CARD_BY_ID[d.id], rev: d.rev };
  const blocks = interpret({ spreadKey: rd.spread.key, styleKey: rd.style.key, question: rd.question, draws: rd.draws });
  const block = blocks.find(b => b.card && blocks.indexOf(b) === i + 1);
  const prev = i > 0 ? { ...CARD_BY_ID[rd.draws[i - 1].id], rev: rd.draws[i - 1].rev } : null;
  const box = $("#rd-livebox"); box.hidden = false;
  const last = rd.draws.length >= rd.spread.cards;
  box.innerHTML = `<div class="card rd-livecard">
    <div class="rd-liverow"><img src="${c.img}" alt="${esc(c.name)}" class="${c.rev ? "rev" : ""}"><div><div class="rd-pos">${esc(rd.spread.positions[i][0])}</div><strong class="rd-livename">${esc(c.name)}${c.rev ? " · reversed" : ""}</strong><p>${esc(block.p)}</p>${prev ? `<p class="note">${esc(impactOf(c, i, rd.draws, rd.spread, rd.question).split(". ").slice(2, 4).join(". "))}</p>` : ""}</div></div>
    <div id="rd-askhost"></div>
    <div class="transport"><button class="btn btn-gold btn-wide" type="button" id="rd-go">${last ? "Finish the reading" : "Next card ▶"}</button></div>
  </div>`;
  askPanel($("#rd-askhost", box), { i, draws: rd.draws, spread: rd.spread, question: rd.question, clar: rd.clar, qa: rd.qa, inv: rd.inv, deckLeft: rd.deck });
  rdSay(`${rd.spread.positions[i][0]}: ${c.name}${c.rev ? ", reversed" : ""}. ${block.p}`);
  $("#rd-go", box).addEventListener("click", () => { speech.stop(); rdNext(); });
  box.scrollIntoView({ block: "start", behavior: "smooth" });
}
function rdFinish() {
  clearInterval(rd.timer);
  const blocks = interpret({ spreadKey: rd.spread.key, styleKey: rd.style.key, question: rd.question, draws: rd.draws });
  const r = { id: uid(), date: rd.started.slice(0, 16), spread: rd.spread.key, style: rd.style.key, question: rd.question, reversals: rd.rev, method: rd.method, draws: rd.draws, clar: rd.clar, qa: rd.qa, inv: rd.inv, text: interpretationText(blocks), ai: "", outcomes: [], verdicts: {}, notes: "" };
  const list = readingsAll(); list.push(r); readingsSave(list);
  $("#rd-draw").hidden = true; $("#rd-setup").hidden = false;
  rdShow(r); rdList(); rd = null;
  const whole = blocks.find(b => b.h === "Reading the whole"); if (whole) rdSay(`Reading the whole. ${whole.p}`);
  toast("Reading saved on this device");
}
$("#rd-begin").addEventListener("click", rdBegin);
$("#rd-stop").addEventListener("click", rdStop);
$("#rd-auto").addEventListener("click", () => { if (!rd) return; $("#rd-livebox").hidden = true; while (rd && rd.draws.length < rd.spread.cards) rdDraw(Math.floor(Math.random() * rd.deck.length), true); });

/* ─── the ask panel: questions about a card, answered by the engine or a clarifier ─── */
function askPanel(host, ctx) {
  const { i, draws, spread, question, clar, qa, deckLeft, onChange } = ctx; const inv = ctx.inv || (ctx.inv = []);
  const c = { ...CARD_BY_ID[draws[i].id], rev: draws[i].rev };
  const mine = clar.filter(x => x.for === i), myQa = qa.filter(x => x.for === i), myInv = inv.filter(x => x.for === i);
  host.innerHTML = `<div class="ask">
    <div class="ask-head">Ask about this card <span class="note">· the engine answers from the card, its place and its neighbours; or let the deck answer</span></div>
    <div class="ask-kinds">${ASK_KINDS.map(([k, l]) => `<button type="button" class="btn btn-sm" data-ask="${k}">${l}</button>`).join("")}</div>
    <div class="ask-free" hidden><textarea rows="2" placeholder="e.g. Is this card about my sister? Why is it reversed here?"></textarea><button class="btn btn-sm btn-gold" type="button" data-ask-go>Answer</button>${store.get("anthropicKey", "") ? `<button class="btn btn-sm" type="button" data-ask-ai>✦ Ask Claude</button>` : ""}</div>
    <div class="ask-clar"><span class="note">Let a card clarify:</span><button class="btn btn-sm" type="button" data-clar="random">Deck chooses</button><button class="btn btn-sm" type="button" data-clar="pick">Choose face-down</button></div>
    <div class="ask-pick" hidden></div>
    <div class="ask-inv"><span class="note">Investigate with extra cards:</span><select class="inv-kind">${INVESTIGATIONS.map(x => `<option value="${x.key}">${esc(x.name)}</option>`).join("")}</select><select class="inv-how"><option value="random">deck chooses</option><option value="pick">choose face-down</option><option value="stop">stop the shuffle</option></select><button class="btn btn-sm btn-gold" type="button" data-inv-go>Draw</button></div>
    <div class="inv-stage" hidden></div>
    <div class="ask-log">${myInv.map(x => invHTML(x, c, spread.positions[i][0])).join("")}${mine.map(x => `<div class="ask-item clar"><img src="${CARD_BY_ID[x.id].img}" alt="" class="${x.rev ? "rev" : ""}"><div><b>Clarifier: ${esc(CARD_BY_ID[x.id].name)}${x.rev ? " reversed" : ""}</b>${x.q ? `<div class="note">“${esc(x.q)}”</div>` : ""}<p>${esc(x.a)}</p></div></div>`).join("")}${myQa.map(x => `<div class="ask-item"><div><b>${esc(x.q)}</b><p>${esc(x.a)}</p></div></div>`).join("")}</div>
  </div>`;
  const free = $(".ask-free", host), ta = $("textarea", free); micFor(ta);
  const log = (q, a) => { qa.push({ for: i, q, a }); onChange?.(); askPanel(host, ctx); rdSay(a); };
  $$("[data-ask]", host).forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.ask;
    if (k === "free") { free.hidden = !free.hidden; if (!free.hidden) ta.focus(); return; }
    log(ASK_KINDS.find(x => x[0] === k)?.[1] || b.textContent, askKind(k, c, i, draws, spread, question));
  }));
  $("[data-ask-go]", host).addEventListener("click", () => { const q = ta.value.trim(); if (!q) return; dictation.stop(); log(q, answerAbout(q, c, i, draws, spread, question)); });
  $("[data-ask-ai]", host)?.addEventListener("click", async () => {
    const q = ta.value.trim() || "Tell me more about this card in this position."; dictation.stop();
    const ctxText = `Spread: ${spread.name}. Question: ${question || "(none)"}.\nCards:\n${draws.map((d, k) => `${k + 1}. ${spread.positions[k][0]}: ${CARD_BY_ID[d.id].name}${d.rev ? " reversed" : ""}`).join("\n")}\nThe card being asked about: #${i + 1}, ${c.name}${c.rev ? " reversed" : ""} in "${spread.positions[i][0]}".\nQuerent's question about it: ${q}\nAnswer in about 150 words, concretely, as an experienced reader would; speak of tendencies, not certainties.`;
    const a = await askClaude(ctxText); log(q, a);
  });
  $("[data-inv-go]", host).addEventListener("click", () => investigateCard(host, ctx, $(".inv-kind", host).value, $(".inv-how", host).value));
  $$("[data-clar]", host).forEach(b => b.addEventListener("click", () => {
    const q = ta.value.trim();
    const take = k => { const id = deckLeft.splice(k, 1)[0]; const rev = $("#rd-reversals").checked && Math.random() < 0.5; const cl = { ...CARD_BY_ID[id], rev }; const a = clarify(c, cl, q); clar.push({ for: i, id, rev, q, a }); onChange?.(); askPanel(host, ctx); rdSay(`Clarifier: ${cl.name}${rev ? ", reversed" : ""}. ${a}`); };
    if (b.dataset.clar === "random") take(Math.floor(Math.random() * deckLeft.length));
    else { const pk = $(".ask-pick", host); pk.hidden = false; rdPickGrid(pk, Math.min(deckLeft.length, 40), k => take(k)); pk.scrollIntoView({ block: "nearest" }); }
  }));
}
/* an investigation rendered: the extra cards in their mini-positions and the synthesis */
function invHTML(x, target, tpos) {
  const inv = INV_BY_KEY[x.kind];
  const res = investigate(target, tpos, inv, x.draws, x.question);
  return `<div class="ask-item inv"><div class="inv-cards">${res.blocks.map(b => `<figure><img src="${b.card.img}" alt="${esc(b.card.name)}" class="${b.card.rev ? "rev" : ""}"><figcaption><b>${esc(b.pos)}</b><br>${esc(b.card.name)}${b.card.rev ? " · rev." : ""}</figcaption></figure>`).join("")}</div><div><b>${esc(inv.name)} · ${esc(target.name)}${target.rev ? " reversed" : ""}</b>${res.blocks.map(b => `<p><span class="rd-pos">${esc(b.pos)}</span> ${esc(b.p)}</p>`).join("")}<p class="inv-sum">${esc(res.summary)}</p></div></div>`;
}
/* draw the extra cards of an investigation one by one, then synthesise and keep it */
function investigateCard(host, ctx, kind, how) {
  const { i, draws, spread, question, inv, deckLeft, onChange } = ctx;
  const c = { ...CARD_BY_ID[draws[i].id], rev: draws[i].rev }, def = INV_BY_KEY[kind], tpos = spread.positions[i][0];
  const stage = $(".inv-stage", host); stage.hidden = false;
  const rec = { for: i, kind, draws: [], question: $(".ask-free textarea", host)?.value.trim() || "" };
  let timer = null, idx = 0;
  const step = () => {
    clearInterval(timer);
    const k = rec.draws.length;
    if (k >= def.cards) {
      inv.push(rec); onChange?.(); askPanel(host, ctx);
      const res = investigate(c, tpos, def, rec.draws, question);
      rdSay(`${def.name.split(" (")[0]}. ${res.blocks.map(b => `${b.pos}: ${b.card.name}${b.card.rev ? ", reversed" : ""}. ${b.p}`).join(" ")} ${res.summary}`);
      $(".ask-log .inv", host)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    const [pname, pmean] = def.positions[k];
    const drawn = rec.draws.map(d => { const cc = CARD_BY_ID[d.id]; return `<figure><img src="${cc.img}" alt="" class="${d.rev ? "rev" : ""}"><figcaption>${esc(cc.name)}</figcaption></figure>`; }).join("");
    stage.innerHTML = `<div class="inv-head"><b>${esc(def.name)}</b> for ${esc(c.name)}${c.rev ? " reversed" : ""} · card ${k + 1} of ${def.cards}: <span class="rd-pos">${esc(pname)}</span> <span class="note">${esc(pmean)}</span></div><div class="inv-cards">${drawn}</div><div class="inv-draw"></div>`;
    const area = $(".inv-draw", stage);
    const take = j => { const id = deckLeft.splice(j, 1)[0]; const rev = $("#rd-reversals").checked && Math.random() < 0.5; rec.draws.push({ id, rev }); const cc = CARD_BY_ID[id]; rdSay(`${pname}: ${cc.name}${rev ? ", reversed" : ""}.`); step(); };
    if (how === "random") setTimeout(() => take(Math.floor(Math.random() * deckLeft.length)), 250);
    else if (how === "pick") rdPickGrid(area, Math.min(deckLeft.length, 40), take);
    else {
      area.innerHTML = `<div class="rd-stage"><div class="rd-deck inv-deck"><img alt="" draggable="false"><div class="rd-back"></div></div><button class="btn btn-gold" type="button">✋ Stop here</button></div>`;
      const img = $("img", area); const tick = () => { idx = (idx + 1) % deckLeft.length; img.src = CARD_BY_ID[deckLeft[idx]].img; }; tick(); timer = setInterval(tick, REDUCED_MOTION ? 140 : 70);
      $("button", area).addEventListener("click", () => take(idx));
    }
  };
  step();
}
async function askClaude(prompt, { system = AI_SYSTEM, content = null, maxTokens = 4000 } = {}) {
  const key = store.get("anthropicKey", ""); if (!key) return "No API key saved.";
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2026-10-21", "anthropic-beta": "server-side-fallback-2026-07-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify({ model: "claude-opus-5-5", max_tokens: maxTokens, fallbacks: "default", output_config: { effort: "medium" }, system, messages: [{ role: "user", content: content || prompt }] }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    if (data.stop_reason === "refusal") throw new Error("Claude declined this request.");
    return (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim() || "Empty reply.";
  } catch (e) { return `Could not reach Claude: ${e.message}`; }
}

/* ─── showing a saved reading, with asking, clarifiers, outcomes and verdicts ─── */
const VERDICTS = [["yes", "borne out"], ["partly", "partly"], ["no", "not borne out"]];
function rdAccuracy(list) {
  let yes = 0, partly = 0, no = 0;
  for (const r of list) for (const v of Object.values(r.verdicts || {})) { if (v === "yes") yes++; else if (v === "partly") partly++; else if (v === "no") no++; }
  const n = yes + partly + no; return { n, yes, partly, no, score: n ? Math.round(((yes + partly * 0.5) / n) * 100) : null };
}
function rdShow(r, openAsk = null) {
  const spread = spreadOf(r), style = STYLE_BY_KEY[r.style];
  r.clar = r.clar || []; r.qa = r.qa || []; r.inv = r.inv || [];
  const blocks = interpret({ spreadKey: r.spread, styleKey: r.style, question: r.question, draws: r.draws, custom: r.custom });
  const prose = narrative({ spreadKey: r.spread, styleKey: r.style, question: r.question, draws: r.draws, custom: r.custom });
  r.text = prose.join("\n\n") + "\n\n" + interpretationText(blocks);
  const box = $("#rd-result"); box.hidden = false;
  const acc = rdAccuracy([r]);
  const used = new Set([...r.draws.map(d => d.id), ...r.clar.map(x => x.id), ...r.inv.flatMap(x => x.draws.map(d => d.id))]);
  const deckLeft = DECK.map(c => c.id).filter(id => !used.has(id));
  for (let i = deckLeft.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deckLeft[i], deckLeft[j]] = [deckLeft[j], deckLeft[i]]; }
  const grand = spread.key === "grand";
  const figs = r.draws.map((d, i) => { const c = CARD_BY_ID[d.id]; const cl = r.clar.filter(x => x.for === i), iv = r.inv.filter(x => x.for === i); return `<figure class="rd-card${d.rev ? " rev" : ""}" data-say="${esc(c.name)}${d.rev ? " reversed" : ""}" data-i="${i}"><img src="${c.img}" alt="${esc(c.name)}" loading="lazy"><figcaption><b>${i + 1} · ${esc(spread.positions[i][0])}</b><br>${esc(c.name)}${d.rev ? " · reversed" : ""}${cl.length || iv.length ? `<div class="clar-mini">${cl.map(x => `<img src="${CARD_BY_ID[x.id].img}" alt="clarifier" class="${x.rev ? "rev" : ""}" title="Clarifier: ${esc(CARD_BY_ID[x.id].name)}">`).join("")}${iv.map(x => `<span class="inv-mark" title="${esc(INV_BY_KEY[x.kind].name)}">${x.draws.length}+</span>`).join("")}</div>` : ""}</figcaption></figure>`; });
  const layout = grand ? spread.themes.map((t, ti) => `<div class="grand-col"><div class="grand-t">${esc(t)}</div>${figs.slice(ti * 3, ti * 3 + 3).join("")}</div>`).join("") : figs.join("");
  box.innerHTML = `<div class="card rd-view">
    <button class="close" type="button" aria-label="Close">×</button>
    <div class="title"><span class="name">${esc(spread.name)}</span><span class="meta">${esc(style.name)} · ${fmtDate(r.date)}${r.method ? ` · drawn by ${({ stop: "stopping the shuffle", pick: "choosing face-down", random: "the deck", photo: "hand, from a photograph" })[r.method] || r.method}` : ""}</span></div>
    ${r.question ? `<p class="rd-q">“${esc(r.question)}”</p>` : ""}
    ${r.thumb ? `<div class="rd-photo"><img src="${r.thumb}" alt="the cards as photographed"><div class="note">${esc(r.deckName || "Your cards, as photographed")}${r.identifiedBy ? ` · identified ${esc(r.identifiedBy)}` : ""}</div></div>` : ""}
    <div class="rd-layout rd-${spread.key}${grand ? " rd-grand" : ""}">${layout}</div>
    <div class="rd-prose"><div class="rd-bh"><strong>The reading</strong><span class="note"> · in prose; the card-by-card notes follow</span></div>${prose.map(t => `<p>${esc(t)}</p>`).join("")}</div>
    <p class="note">Tap a card to ask about it: who it is, what impact it has, when, what it asks, what is hidden; or draw a clarifier for it.</p>
    <div id="rd-askhost2"></div>
    <div class="transport"><button class="btn btn-sm" type="button" id="rd-read">🔊 Read the reading</button><button class="btn btn-sm" type="button" id="rd-askall">Ask the reading</button>${store.get("anthropicKey", "") ? `<button class="btn btn-sm" type="button" id="rd-ai">✦ Deeper reading</button>` : ""}<button class="btn btn-sm" type="button" id="rd-export">⇩ Text</button><button class="btn btn-sm btn-danger" type="button" id="rd-delete">Delete</button></div>
    <div class="rd-text">${blocks.map(b => b.card ? `<div class="rd-block"><div class="rd-bh"><span class="rd-pos">${esc(b.pos)}</span> <strong>${esc(b.card.name)}${b.card.rev ? " (reversed)" : ""}</strong><span class="note"> · ${esc(b.posMeaning)}</span></div><p>${esc(b.p)}</p><div class="rd-verdict" data-pos="${blocks.indexOf(b)}">${VERDICTS.map(([k, l]) => `<button type="button" class="r-state ${r.verdicts?.[blocks.indexOf(b)] === k ? "on " + (k === "yes" ? "better" : k === "partly" ? "same" : "worse") : ""}" data-v="${k}">${l}</button>`).join("")}</div></div>` : `<div class="rd-block"><div class="rd-bh"><strong>${esc(b.h)}</strong></div><p>${esc(b.p)}</p></div>`).join("")}</div>
    ${r.inv.length ? `<h3 class="jh">Investigations</h3><div class="ask-log">${r.inv.map(x => invHTML(x, { ...CARD_BY_ID[r.draws[x.for].id], rev: r.draws[x.for].rev }, spread.positions[x.for][0])).join("")}</div>` : ""}
    ${r.qa.length || r.clar.length ? `<h3 class="jh">Questions and clarifiers</h3><div class="ask-log">${r.clar.map(x => `<div class="ask-item clar"><img src="${CARD_BY_ID[x.id].img}" alt="" class="${x.rev ? "rev" : ""}"><div><b>For ${esc(spread.positions[x.for][0])}: ${esc(CARD_BY_ID[x.id].name)}${x.rev ? " reversed" : ""}</b>${x.q ? `<div class="note">“${esc(x.q)}”</div>` : ""}<p>${esc(x.a)}</p></div></div>`).join("")}${r.qa.map(x => `<div class="ask-item"><div><b>${x.for == null ? "The reading" : esc(spread.positions[x.for][0])}: ${esc(x.q)}</b><p>${esc(x.a)}</p></div></div>`).join("")}</div>` : ""}
    <div id="rd-ai-out" class="secret" ${r.ai ? "" : "hidden"}><strong>Deeper reading (Claude)</strong><p>${esc(r.ai || "")}</p></div>
    <h3 class="jh">What actually happened <span class="sub">add entries as life unfolds; then mark each position above</span></h3>
    <div class="effects">${(r.outcomes || []).map((o, i) => `<div class="effect"><span class="ef-date">${fmtDay(o.date)}</span><span class="ef-text">${esc(o.text)}</span><button type="button" class="ef-del" data-i="${i}" aria-label="Remove">×</button></div>`).join("") || `<p class="note">Nothing recorded yet.</p>`}</div>
    <div class="ef-add rd-add"><input type="date" id="rd-odate" value="${new Date().toISOString().slice(0, 10)}"><textarea id="rd-otext" rows="2" placeholder="What transpired, in your own words. Tap the microphone to dictate."></textarea><button class="btn" type="button" id="rd-oplus">+</button></div>
    <label class="field">Notes on the reading<textarea id="rd-notes" rows="2">${esc(r.notes || "")}</textarea></label>
    <div class="note">Accuracy of this reading: ${acc.n ? `${acc.score}% over ${acc.n} position${acc.n === 1 ? "" : "s"} marked` : "not yet marked"}</div>
  </div>`;
  micFor($("#rd-otext", box)); micFor($("#rd-notes", box));
  const persistShow = () => { rdPersist(r); };
  $(".close", box).addEventListener("click", () => { box.hidden = true; scene.clearLit(); });
  $$(".rd-layout .rd-card", box).forEach(f => f.addEventListener("click", () => {
    const i = +f.dataset.i, c = CARD_BY_ID[r.draws[i].id];
    if (c.kind === "major") scene.setLit([PATH_BY_N[c.path].from, PATH_BY_N[c.path].to], [c.path]); else scene.setLit([c.seph], []);
    $$(".rd-layout .rd-card", box).forEach(x => x.classList.toggle("active", x === f));
    const host = $("#rd-askhost2", box); host.innerHTML = `<div class="ask-for">${esc(spread.positions[i][0])} · <strong>${esc(c.name)}${r.draws[i].rev ? " reversed" : ""}</strong></div>`;
    const inner = document.createElement("div"); host.appendChild(inner);
    askPanel(inner, { i, draws: r.draws, spread, question: r.question, clar: r.clar, qa: r.qa, inv: r.inv, deckLeft, onChange: persistShow });
    host.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }));
  $("#rd-askall", box).addEventListener("click", () => {
    const host = $("#rd-askhost2", box);
    host.innerHTML = `<div class="ask"><div class="ask-head">Ask the reading as a whole</div><div class="ask-kinds"><button class="btn btn-sm" type="button" data-q="Who are the people in this reading?">Who are the people?</button><button class="btn btn-sm" type="button" data-q="When will this come about?">When?</button><button class="btn btn-sm" type="button" data-q="What should I do?">What should I do?</button></div><div class="ask-free"><textarea rows="2" placeholder="Your own question about the reading"></textarea><button class="btn btn-sm btn-gold" type="button" data-go>Answer</button>${store.get("anthropicKey", "") ? `<button class="btn btn-sm" type="button" data-ai>✦ Ask Claude</button>` : ""}</div><div class="ask-log"></div></div>`;
    const ta = $("textarea", host); micFor(ta);
    const put = (q, a) => { r.qa.push({ for: null, q, a }); rdPersist(r); $(".ask-log", host).insertAdjacentHTML("afterbegin", `<div class="ask-item"><div><b>${esc(q)}</b><p>${esc(a)}</p></div></div>`); rdSay(a); };
    $$("[data-q]", host).forEach(b => b.addEventListener("click", () => put(b.dataset.q, answerAbout(b.dataset.q, null, null, r.draws, spread, r.question))));
    $("[data-go]", host).addEventListener("click", () => { const q = ta.value.trim(); if (!q) return; dictation.stop(); put(q, answerAbout(q, null, null, r.draws, spread, r.question)); });
    $("[data-ai]", host)?.addEventListener("click", async () => { const q = ta.value.trim() || "What is the heart of this reading?"; dictation.stop(); put(q, await askClaude(`${aiPromptFull({ spreadKey: r.spread, styleKey: r.style, question: r.question, draws: r.draws, custom: r.custom })}\n\nInstead of the full reading, answer only this question from the querent, in about 200 words: ${q}`)); });
    host.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  $$(".rd-verdict .r-state", box).forEach(b => b.addEventListener("click", () => {
    const pos = +b.closest(".rd-verdict").dataset.pos; const on = b.classList.contains("on");
    r.verdicts = r.verdicts || {}; if (on) delete r.verdicts[pos]; else r.verdicts[pos] = b.dataset.v;
    rdPersist(r); rdShow(r); rdList();
  }));
  $("#rd-oplus", box).addEventListener("click", () => { const t = $("#rd-otext", box).value.trim(); if (!t) return; dictation.stop(); r.outcomes = r.outcomes || []; r.outcomes.push({ date: $("#rd-odate", box).value || new Date().toISOString().slice(0, 10), text: t }); rdPersist(r); rdShow(r); rdList(); });
  $$(".ef-del", box).forEach(b => b.addEventListener("click", () => { r.outcomes.splice(+b.dataset.i, 1); rdPersist(r); rdShow(r); rdList(); }));
  $("#rd-notes", box).addEventListener("input", e => { r.notes = e.target.value; rdPersist(r); });
  $("#rd-read", box).addEventListener("click", () => { if (speech.speaking()) speech.stop(); else if (!speech.read(r.text)) toast("This browser has no speech voices"); });
  $("#rd-export", box).addEventListener("click", () => download(`reading-${r.date.replace(/[:T]/g, "-")}.md`, rdMarkdown(r), "text/markdown"));
  $("#rd-delete", box).addEventListener("click", () => { if (!confirm("Delete this reading? This cannot be undone.")) return; readingsSave(readingsAll().filter(x => x.id !== r.id)); box.hidden = true; rdList(); });
  $("#rd-ai", box)?.addEventListener("click", async () => { const out = $("#rd-ai-out", box); out.hidden = false; $("p", out).textContent = "Asking Claude…"; const a = await askClaude(aiPromptFull({ spreadKey: r.spread, styleKey: r.style, question: r.question, draws: r.draws, custom: r.custom })); r.ai = a; rdPersist(r); $("p", out).textContent = a; rdList(); });
  if (spread.seph) scene.setLit(spread.seph, []); else { const majors = r.draws.map(d => CARD_BY_ID[d.id]).filter(c => c.kind === "major"); scene.setLit(majors.flatMap(c => [PATH_BY_N[c.path].from, PATH_BY_N[c.path].to]), majors.map(c => c.path)); }
  box.scrollIntoView({ block: "start", behavior: "smooth" });
}
function rdPersist(r) { const list = readingsAll(); const i = list.findIndex(x => x.id === r.id); if (i >= 0) list[i] = r; else list.push(r); readingsSave(list); }
function rdMarkdown(r) {
  const spread = spreadOf(r), style = STYLE_BY_KEY[r.style];
  const L = [`# ${spread.name} · ${style.name} · ${fmtDate(r.date)}`, "", r.question ? `**Question:** ${r.question}` : "", "", ...r.draws.map((d, i) => `${i + 1}. ${spread.positions[i][0]}: ${CARD_BY_ID[d.id].name}${d.rev ? " (reversed)" : ""}${r.verdicts?.[i + 1] ? ` — ${r.verdicts[i + 1]}` : ""}`), "", r.text];
  if (r.inv?.length) L.push("", "## Investigations", "", ...r.inv.map(x => { const t = { ...CARD_BY_ID[r.draws[x.for].id], rev: r.draws[x.for].rev }; const res = investigate(t, spread.positions[x.for][0], INV_BY_KEY[x.kind], x.draws, x.question); return `### ${INV_BY_KEY[x.kind].name} · ${t.name}${t.rev ? " (reversed)" : ""} in ${spread.positions[x.for][0]}\n${res.blocks.map(b => `- ${b.pos}: ${b.card.name}${b.card.rev ? " (reversed)" : ""} — ${b.p}`).join("\n")}\n${res.summary}`; }));
  if (r.clar?.length) L.push("", "## Clarifiers", "", ...r.clar.map(x => `- For ${spread.positions[x.for][0]}: ${CARD_BY_ID[x.id].name}${x.rev ? " (reversed)" : ""}${x.q ? ` — “${x.q}”` : ""}: ${x.a}`));
  if (r.qa?.length) L.push("", "## Questions", "", ...r.qa.map(x => `- ${x.for == null ? "The reading" : spread.positions[x.for][0]}: ${x.q}\n  ${x.a}`));
  if (r.ai) L.push("", "## Deeper reading (Claude)", "", r.ai);
  if (r.outcomes?.length) L.push("", "## What actually happened", "", ...r.outcomes.map(o => `- ${o.date}: ${o.text}`));
  if (r.notes) L.push("", "## Notes", "", r.notes);
  return L.join("\n");
}
function rdList() {
  const f = $("#rd-filter").value;
  let list = readingsAll().slice().sort((a, b) => a.date < b.date ? 1 : -1);
  const all = list; if (f) list = list.filter(r => r.spread === f);
  const acc = rdAccuracy(all);
  const bySpread = SPREADS.map(s => [s.name, rdAccuracy(all.filter(r => r.spread === s.key))]).concat([["Photographed", rdAccuracy(all.filter(r => r.custom))]]).filter(([, a]) => a.n);
  const byStyle = STYLES.map(s => [s.name.split(" (")[0], rdAccuracy(all.filter(r => r.style === s.key))]).filter(([, a]) => a.n);
  $("#rd-stats").innerHTML = acc.n ? `${acc.score}% <span class="note">· ${acc.n} positions in ${all.length} readings</span>` : `<span class="note">mark positions after events to see</span>`;
  $("#rd-list").innerHTML = (bySpread.length ? `<div class="rd-acc note">${bySpread.map(([n, a]) => `${esc(n)} ${a.score}%`).join(" · ")}${byStyle.length ? ` · <em>by style:</em> ${byStyle.map(([n, a]) => `${esc(n)} ${a.score}%`).join(" · ")}` : ""}</div>` : "") +
    (list.length ? list.map(r => { const s = spreadOf(r), a = rdAccuracy([r]); return `<article class="j-entry rd-entry" data-id="${r.id}"><div class="j-row">${r.thumb ? `<img src="${r.thumb}" alt="" class="rd-thumb">` : ""}<strong>${esc(s.name)}</strong><span class="note">${esc(STYLE_BY_KEY[r.style].name.split(" (")[0])}</span><span class="j-date">${fmtDate(r.date)}</span></div>${r.question ? `<div class="j-meta">“${esc(r.question).slice(0, 120)}”</div>` : ""}<div class="rd-mini">${r.draws.slice(0, 13).map(d => `<img src="${CARD_BY_ID[d.id].img}" alt="" loading="lazy" class="${d.rev ? "rev" : ""}">`).join("")}${r.draws.length > 13 ? `<span class="note">+${r.draws.length - 13}</span>` : ""}</div><div class="j-meta">${r.outcomes?.length ? `${r.outcomes.length} outcome${r.outcomes.length === 1 ? "" : "s"} · ` : ""}${(r.qa?.length || 0) + (r.clar?.length || 0) + (r.inv?.length || 0) ? `${(r.qa?.length || 0) + (r.clar?.length || 0) + (r.inv?.length || 0)} asked · ` : ""}${a.n ? `<span class="${a.score >= 60 ? "ok" : a.score >= 40 ? "" : "warn"}">${a.score}% borne out</span>` : "not yet compared"}${r.ai ? " · ✦" : ""}</div></article>`; }).join("") : `<p class="note center">No readings yet.</p>`);
  $$(".rd-entry").forEach(a => a.addEventListener("click", () => { const r = readingsAll().find(x => x.id === a.dataset.id); if (r) rdShow(r); }));
}
$("#rd-filter").addEventListener("change", rdList);

/* ─── the opening and closing of the space, guided ─── */
let rit = null;
function ritualRun(kind) {
  const trad = $("#rd-trad").value; store.set("rdTrad", trad);
  const steps = kind === "open" ? opening(trad) : closing(trad);
  rit = { kind, steps, i: 0, timer: null };
  const box = $("#rd-ritual"); box.hidden = false;
  ritualStep();
  box.scrollIntoView({ block: "start", behavior: "smooth" });
}
function ritualStep() {
  const st = rit.steps[rit.i], box = $("#rd-ritual"), last = rit.i === rit.steps.length - 1;
  clearTimeout(rit.timer);
  box.innerHTML = `<div class="card ritual">
    <div class="title"><span class="name">${rit.kind === "open" ? "Opening the space" : "Closing the space"}</span><span class="meta">${rit.i + 1} of ${rit.steps.length} · ${esc(st.title)}</span></div>
    <p>${esc(st.text)}</p>
    <div class="say-box"><div class="note">Say, aloud or within:</div><p class="say-words">“${esc(st.say)}”</p><button class="btn btn-sm" type="button" id="rit-say">🔊 Say it for me</button></div>
    <div class="transport"><button class="btn" type="button" id="rit-back" ${rit.i === 0 ? "disabled" : ""}>◀ Back</button><button class="btn btn-gold btn-wide" type="button" id="rit-next">${last ? (rit.kind === "open" ? "The space is open" : "The space is closed") : "Next ▶"}</button><button class="btn" type="button" id="rit-stop" title="Stop">×</button></div>
    <div class="note">${rdVoiceOn() ? "Voice guidance reads each step and moves on after its time; press Next to go sooner." : "Turn on “Voice guidance” in the reading options to have the steps read and timed."}</div>
  </div>`;
  if (rdVoiceOn()) { speech.read(`${st.title}. ${st.text} Say: ${st.say}`); rit.timer = setTimeout(() => { if (rit) ritualAdvance(); }, st.secs * 1000); }
  $("#rit-say").addEventListener("click", () => speech.read(st.say));
  $("#rit-back").addEventListener("click", () => { rit.i--; ritualStep(); });
  $("#rit-next").addEventListener("click", ritualAdvance);
  $("#rit-stop").addEventListener("click", () => { clearTimeout(rit.timer); speech.stop(); rit = null; box.hidden = true; });
}
function ritualAdvance() {
  if (!rit) return;
  clearTimeout(rit.timer);
  if (rit.i < rit.steps.length - 1) { rit.i++; ritualStep(); return; }
  speech.stop();
  if (rit.kind === "open") { store.set("spaceOpen", new Date().toISOString()); toast("The space is open"); }
  else { store.set("spaceOpen", null); toast("The space is closed"); }
  rit = null; $("#rd-ritual").hidden = true; spaceState();
}
{
  const ts = $("#rd-trad"); for (const t of TRADITIONS) { const o = document.createElement("option"); o.value = t.key; o.textContent = t.name; ts.appendChild(o); }
  ts.value = store.get("rdTrad", "spirit");
  spaceState();
}

/* ─── the practice of intuition: teaching and two tracked exercises ─── */
const IKEY = "intuitionLog";
const ilog = () => store.get(IKEY, []);
function intuitionStats() {
  const L = ilog(), imp = L.filter(x => x.type === "impression"), sense = L.filter(x => x.type === "sense");
  const impScore = imp.length ? Math.round(imp.reduce((a, x) => a + x.score, 0) / (imp.length * 2) * 100) : null;
  const suitHit = sense.length ? Math.round(sense.filter(x => x.suitHit).length / sense.length * 100) : null;
  const orHit = sense.length ? Math.round(sense.filter(x => x.orHit).length / sense.length * 100) : null;
  $("#in-stats").innerHTML = `<div class="j-stat"><b>${imp.length}</b><span>impressions</span></div><div class="j-stat"><b>${impScore == null ? "—" : impScore + "%"}</b><span>impression match</span></div><div class="j-stat"><b>${suitHit == null ? "—" : suitHit + "%"}</b><span>suit sensed (chance 20%)</span></div><div class="j-stat"><b>${orHit == null ? "—" : orHit + "%"}</b><span>upright/reversed sensed (chance 50%)</span></div>`;
}
{
  $("#in-teach").innerHTML = `<p class="prep-intro">${esc(INTUITION.intro)}</p>${INTUITION.mechanism.map(([t, b]) => `<div class="method"><strong>${esc(t)}</strong><p>${esc(b)}</p></div>`).join("")}<p class="note">Sources: ${esc(INTUITION.sources)}</p>`;
  intuitionStats();
  // first impression
  let impCard = null;
  const impBox = $("#in-impression");
  const impRender = (stage) => {
    if (!impCard) { impBox.innerHTML = `<button class="btn btn-gold" type="button" id="in-turn">Turn a card</button>`; $("#in-turn").addEventListener("click", () => { impCard = DECK[Math.floor(Math.random() * DECK.length)]; impRender("look"); }); return; }
    impBox.innerHTML = `<div class="rd-liverow"><img src="${impCard.img}" alt="a card"><div>${stage === "look" ? `<p class="note">Before any meaning: what do you see, feel, remember? Say it or write it, then reveal.</p><textarea id="in-note" rows="3" placeholder="First impression…"></textarea><div class="transport"><button class="btn btn-gold" type="button" id="in-reveal">Reveal the meaning</button></div>` : `<strong>${esc(impCard.name)}</strong><p>${esc(impCard.upright)}</p><p class="note">Your impression: “${esc(impCard._note || "")}”</p><div class="note">How close was it?</div><div class="rd-verdict"><button class="r-state" data-s="2">matched</button><button class="r-state" data-s="1">partly</button><button class="r-state" data-s="0">missed</button></div>`}</div></div>`;
    if (stage === "look") { micFor($("#in-note")); $("#in-reveal").addEventListener("click", () => { impCard._note = $("#in-note").value.trim(); dictation.stop(); impRender("reveal"); }); }
    else $$("#in-impression .r-state").forEach(b => b.addEventListener("click", () => { const L = ilog(); L.push({ type: "impression", date: new Date().toISOString(), card: impCard.id, note: impCard._note, score: +b.dataset.s }); store.set(IKEY, L); impCard = null; impRender(); intuitionStats(); toast("Logged"); }));
  };
  impRender();
  // sense the card
  let senseCard = null, guess = {};
  const sBox = $("#in-sense");
  const sRender = (stage) => {
    if (!senseCard) { sBox.innerHTML = `<button class="btn btn-gold" type="button" id="in-draw">Draw a card face down</button>`; $("#in-draw").addEventListener("click", () => { senseCard = { ...DECK[Math.floor(Math.random() * DECK.length)], rev: Math.random() < 0.5 }; guess = {}; sRender("guess"); }); return; }
    if (stage === "guess") {
      sBox.innerHTML = `<div class="rd-liverow"><div class="pick big"></div><div><p class="note">Hold your hand over it. Warm or cool, heavy or light? Which suit? Which way up? Guess, then turn it.</p><div class="ask-kinds">${["major", "wands", "cups", "swords", "pentacles"].map(k => `<button class="btn btn-sm${guess.suit === k ? " on-gold" : ""}" type="button" data-suit="${k}">${k === "major" ? "Major" : k[0].toUpperCase() + k.slice(1)}</button>`).join("")}</div><div class="ask-kinds">${[["up", "Upright"], ["rev", "Reversed"]].map(([k, l]) => `<button class="btn btn-sm${guess.or === k ? " on-gold" : ""}" type="button" data-or="${k}">${l}</button>`).join("")}</div><div class="transport"><button class="btn btn-gold" type="button" id="in-turn2" ${guess.suit && guess.or ? "" : "disabled"}>Turn it</button></div></div></div>`;
      $$("[data-suit]", sBox).forEach(b => b.addEventListener("click", () => { guess.suit = b.dataset.suit; sRender("guess"); }));
      $$("[data-or]", sBox).forEach(b => b.addEventListener("click", () => { guess.or = b.dataset.or; sRender("guess"); }));
      $("#in-turn2").addEventListener("click", () => {
        const suitHit = (senseCard.kind === "major" ? "major" : senseCard.suit) === guess.suit, orHit = (senseCard.rev ? "rev" : "up") === guess.or;
        const L = ilog(); L.push({ type: "sense", date: new Date().toISOString(), card: senseCard.id, rev: senseCard.rev, guess, suitHit, orHit }); store.set(IKEY, L);
        sBox.innerHTML = `<div class="rd-liverow"><img src="${senseCard.img}" alt="" class="${senseCard.rev ? "rev" : ""}"><div><strong>${esc(senseCard.name)}${senseCard.rev ? " · reversed" : ""}</strong><p>Suit: ${suitHit ? '<span class="ok">sensed</span>' : '<span class="warn">missed</span>'} · Orientation: ${orHit ? '<span class="ok">sensed</span>' : '<span class="warn">missed</span>'}</p><p class="note">${suitHit && orHit ? "Both. Notice what the signal felt like, so you know it next time." : suitHit || orHit ? "One of two. Keep going; the rate climbs with practice." : "Neither. That is normal at first; the exercise is in the noticing, not the score."}</p><div class="transport"><button class="btn btn-gold" type="button" id="in-again">Again</button></div></div></div>`;
        intuitionStats();
        $("#in-again").addEventListener("click", () => { senseCard = null; sRender(); });
      });
    }
  };
  sRender();
}

/* ─── readings of real cards from a photograph ─── */
const NAME_ALIASES = [[/\b(coins?|disks?|discs?)\b/g, "pentacles"], [/\b(rods?|staves|staffs?|batons?)\b/g, "wands"], [/\bprincess\b/g, "page"], [/\bprince\b/g, "knight"], [/\bstrength|la force|fortitude\b/g, "strength"], [/\bjudgment\b/g, "judgement"], [/\bthe universe\b/g, "the world"], [/\bhigh priestess|papess\b/g, "the high priestess"], [/\bhierophant|pope\b/g, "the hierophant"], [/\bjupiter\b/g, "the hierophant"], [/\bthe fool\b/g, "the fool"]];
function findCard(name) {
  let q = String(name || "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  for (const [re, to] of NAME_ALIASES) q = q.replace(re, to);
  q = q.replace(/^the /, "");
  const norm = c => c.name.toLowerCase().replace(/ \(.*\)/, "").replace(/^the /, "");
  let hit = DECK.find(c => norm(c) === q); if (hit) return hit;
  hit = DECK.find(c => q.includes(norm(c)) || norm(c).includes(q)); if (hit) return hit;
  const m = q.match(/(ace|two|three|four|five|six|seven|eight|nine|ten|page|knight|queen|king|\d+) of (wands|cups|swords|pentacles)/);
  if (m) { const nums = { ace: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, page: 11, knight: 12, queen: 13, king: 14 }; const n = nums[m[1]] || +m[1]; return DECK.find(c => c.suit === m[2] && c.num === n) || null; }
  return null;
}
const ph = { file: null, dataUrl: null, thumb: null, rows: [], deckName: "", identifiedBy: "" };
function phRender() {
  const box = $("#ph-rows");
  box.innerHTML = ph.rows.length ? ph.rows.map((r, i) => `<div class="ph-row"><span class="ph-n">${i + 1}</span><select class="ph-card">${DECK.map(c => `<option value="${c.id}" ${r.id === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select><label class="toggle toggle-inline"><input type="checkbox" class="ph-rev" ${r.rev ? "checked" : ""}> reversed</label><input class="ph-pos" placeholder="position (e.g. Past)" value="${esc(r.pos || "")}"><button type="button" class="ef-del ph-del" aria-label="Remove">×</button>${r.uncertain ? '<span class="warn" title="uncertain identification">?</span>' : ""}</div>`).join("") : `<p class="note">No cards entered yet. Identify them from the photo with Claude, or add them by hand in the order they were laid.</p>`;
  $$(".ph-card", box).forEach((el, i) => el.addEventListener("change", () => { ph.rows[i].id = el.value; ph.rows[i].uncertain = false; }));
  $$(".ph-rev", box).forEach((el, i) => el.addEventListener("change", () => (ph.rows[i].rev = el.checked)));
  $$(".ph-pos", box).forEach((el, i) => el.addEventListener("input", () => (ph.rows[i].pos = el.value)));
  $$(".ph-del", box).forEach((el, i) => el.addEventListener("click", () => { ph.rows.splice(i, 1); phRender(); }));
  $("#ph-read").disabled = !ph.rows.length;
}
async function phLoad(file) {
  const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); });
  const scale = (max) => { const k = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement("canvas"); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); return cv.toDataURL("image/jpeg", 0.85); };
  ph.dataUrl = scale(1600); ph.thumb = scale(480);
  $("#ph-preview").innerHTML = `<img src="${ph.thumb}" alt="your cards">`;
  $("#ph-identify").disabled = !store.get("anthropicKey", "");
  $("#ph-identify").title = store.get("anthropicKey", "") ? "" : "Save an API key below to identify cards from the photo";
}
$("#ph-file").addEventListener("change", e => { const f = e.target.files?.[0]; if (f) phLoad(f); });
$("#ph-add").addEventListener("click", () => { ph.rows.push({ id: "m00", rev: false, pos: "" }); phRender(); });
$("#ph-identify").addEventListener("click", async () => {
  if (!ph.dataUrl) { toast("Choose or take a photo first"); return; }
  const btn = $("#ph-identify"); btn.disabled = true; btn.textContent = "Looking at the cards…";
  const media = ph.dataUrl.slice(5, ph.dataUrl.indexOf(";")), data = ph.dataUrl.slice(ph.dataUrl.indexOf(",") + 1);
  const a = await askClaude("", { system: "You identify tarot cards in photographs precisely and answer only with JSON.", maxTokens: 2000, content: [{ type: "image", source: { type: "base64", media_type: media, data } }, { type: "text", text: IDENTIFY_PROMPT }] });
  btn.disabled = false; btn.textContent = "Identify the cards with Claude";
  try {
    const j = JSON.parse(a.slice(a.indexOf("{"), a.lastIndexOf("}") + 1));
    const rows = (j.cards || []).sort((x, y) => (x.order || 0) - (y.order || 0)).map(c => { const card = findCard(c.name); return card ? { id: card.id, rev: !!c.reversed, pos: c.row != null ? `row ${c.row}, col ${c.col}` : "", uncertain: !!c.uncertain, seen: c.name } : null; }).filter(Boolean);
    if (!rows.length) throw new Error("no cards recognised");
    ph.rows = rows; ph.deckName = j.deck || ""; ph.identifiedBy = "by Claude from the photo"; phRender();
    toast(`${rows.length} card${rows.length === 1 ? "" : "s"} identified; check them and correct any mistakes`);
  } catch (e) { toast(`Could not identify the cards: ${a.slice(0, 80)}`); }
});
$("#ph-read").addEventListener("click", () => {
  if (!ph.rows.length) return;
  const sk = $("#ph-spread").value, named = sk !== "custom" ? SPREAD_BY_KEY[sk] : null;
  const draws = ph.rows.map(r => ({ id: r.id, rev: !!r.rev }));
  let custom = null, spreadKey = sk;
  if (!named || named.cards !== draws.length) {
    spreadKey = "custom";
    custom = { key: "custom", name: `As laid out (${draws.length} card${draws.length === 1 ? "" : "s"})`, cards: draws.length, desc: "The cards as you laid them, read in order with each card's own place.", positions: ph.rows.map((r, i) => [r.pos?.trim() || `Card ${i + 1}`, r.pos?.trim() ? `the place you named “${r.pos.trim()}”` : `the ${ord(i + 1)} card as laid`]) };
    if (named) toast(`${named.name} needs ${named.cards} cards; reading these ${draws.length} as laid out instead`);
  }
  const question = $("#ph-question").value.trim(), styleKey = rdStyle.value;
  const blocks = interpret({ spreadKey, styleKey, question, draws, custom });
  const r = { id: uid(), date: nowLocal(), spread: spreadKey, custom, style: styleKey, question, reversals: true, method: "photo", source: "photo", thumb: ph.thumb, deckName: ph.deckName, identifiedBy: ph.identifiedBy || "by hand", draws, clar: [], qa: [], inv: [], text: interpretationText(blocks), ai: "", outcomes: [], verdicts: {}, notes: "" };
  const list = readingsAll(); list.push(r); readingsSave(list);
  ph.rows = []; ph.dataUrl = null; ph.thumb = null; ph.deckName = ""; ph.identifiedBy = ""; $("#ph-preview").innerHTML = ""; $("#ph-file").value = ""; phRender();
  rdShow(r); rdList();
  const prose = narrative({ spreadKey, styleKey, question, draws, custom }); rdSay(prose.join(" "));
  toast("Reading saved on this device");
});
{ const sel = $("#ph-spread"); sel.innerHTML = `<option value="custom">As laid out (positions you name)</option>` + SPREADS.map(x => `<option value="${x.key}">${esc(x.name)} · ${x.cards}</option>`).join(""); micFor($("#ph-question")); phRender(); }

/* the optional API key, kept on this device */
$("#rd-key").value = store.get("anthropicKey", "") ? "••••••••" : "";
$("#rd-key-save").addEventListener("click", () => { const k = $("#rd-key").value.trim(); if (!k || k.startsWith("••")) return; store.set("anthropicKey", k); $("#rd-key").value = "••••••••"; $("#ph-identify").disabled = !ph.dataUrl; toast("Key saved on this device"); });
$("#rd-key-clear").addEventListener("click", () => { store.set("anthropicKey", ""); $("#rd-key").value = ""; toast("Key forgotten"); });
/* microphones on the question and the journal's long fields */
micFor(rdQ);
$$("#g-notes").forEach(el => micFor(el));
document.addEventListener("mic-unsupported", () => toast("Voice input is not available in this browser; try Chrome, Edge or Safari"));
document.addEventListener("mic-error", e => toast(`Microphone: ${e.detail}`));
rdList();

/* ───────────── GUIDE tab: preparation ───────────── */
const SRC_BY_KEY = Object.fromEntries(SOURCES.map(s => [s.key, s]));
const srcTags = keys => keys?.length ? `<span class="src">${keys.map(k => `<span class="src-tag" title="${esc(SRC_BY_KEY[k].cite)}">${esc(SRC_BY_KEY[k].short)}</span>`).join("")}</span>` : "";
const paras = arr => arr.map(t => `<p>${esc(t)}</p>`).join("");

/* Pentagram diagram: points 0 top, 1 upper-right, 2 lower-right, 3 lower-left, 4 upper-left.
   `order` is the sequence of point indices for the stroke; numbered arrows show the strokes. */
function pentagramSVG(order, color, label) {
  const R = 44, cx = 50, cy = 54;
  const pt = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
  const P = [0, 1, 2, 3, 4].map(pt);
  let d = "", marks = "";
  for (let k = 0; k < order.length - 1; k++) {
    const [x1, y1] = P[order[k]], [x2, y2] = P[order[k + 1]];
    d += `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} `;
    const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const ax = x1 + (x2 - x1) * 0.62, ay = y1 + (y2 - y1) * 0.62;
    marks += `<g transform="translate(${ax.toFixed(1)} ${ay.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M-4 -3.5 L2 0 L-4 3.5 Z" fill="${color}"/></g>`;
    // number badge near the start of the stroke, offset to the side so it sits clear of the lines
    const bx = x1 + (x2 - x1) * 0.2 + Math.cos((ang - 90) * Math.PI / 180) * 9, by = y1 + (y2 - y1) * 0.2 + Math.sin((ang - 90) * Math.PI / 180) * 9;
    marks += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="6" fill="#0d1020" stroke="${color}" stroke-width="0.8"/><text x="${bx.toFixed(1)}" y="${(by + 2.6).toFixed(1)}" text-anchor="middle" font-size="7.5" fill="${color}" font-weight="700">${k + 1}</text>`;
  }
  const [sx, sy] = P[order[0]];
  return `<figure class="sym"><svg viewBox="0 0 100 108" role="img" aria-label="${esc(label)}">
    <path d="${d.trim()}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${color})"/>
    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="4" fill="${color}"/><text x="${sx.toFixed(1)}" y="${(sy - 7).toFixed(1)}" text-anchor="middle" font-size="7" fill="#e8eaf6">start</text>
    ${marks}</svg><figcaption>${esc(label)}</figcaption></figure>`;
}
function hexagramSVG(color) {
  return `<figure class="sym"><svg viewBox="0 0 100 108" role="img" aria-label="Hexagram: fire triangle then water triangle">
    <polygon points="50,10 88,76 12,76" fill="none" stroke="#f03a3a" stroke-width="2.2" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px #f03a3a)"/>
    <polygon points="50,98 12,32 88,32" fill="none" stroke="#2f6fd6" stroke-width="2.2" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px #2f6fd6)"/>
    <circle cx="50" cy="10" r="3.5" fill="#f03a3a"/><text x="50" y="6" text-anchor="middle" font-size="6.5" fill="#e8eaf6">1 · fire ▲</text>
    <circle cx="50" cy="98" r="3.5" fill="#2f6fd6"/><text x="50" y="107" text-anchor="middle" font-size="6.5" fill="#e8eaf6">2 · water ▼</text>
    </svg><figcaption>Hexagram of the temple of arrival${color ? "" : ""}</figcaption></figure>`;
}
function crossSVG() {
  const pts = [["Ateh", 50, 14], ["ve-Gedulah", 18, 50], ["le-Olam, Amen", 50, 50], ["ve-Geburah", 82, 50], ["Malkuth", 50, 92]];
  return `<figure class="sym sym-wide"><svg viewBox="0 0 100 108" role="img" aria-label="The Kabbalistic Cross: forehead, breast, right shoulder, left shoulder, hands at heart">
    <line x1="50" y1="14" x2="50" y2="92" stroke="#fff7d6" stroke-width="2.2" style="filter:drop-shadow(0 0 4px #f2d14b)"/>
    <line x1="18" y1="50" x2="82" y2="50" stroke="#fff7d6" stroke-width="2.2" style="filter:drop-shadow(0 0 4px #f2d14b)"/>
    ${pts.map(([t, x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="#f2d14b"/><text x="${x}" y="${y + 1.9}" text-anchor="middle" font-size="5" fill="#1a1400" font-weight="700">${[1, 4, 5, 3, 2][i]}</text><text x="${x}" y="${y + (x === 50 && y === 50 ? -9 : y === 50 ? 12 : y < 50 ? -8 : 13)}" text-anchor="middle" font-size="6" fill="#e8eaf6">${t}</text>`).join("")}
    </svg><figcaption>The Kabbalistic Cross: 1 brow, 2 breast, 3 right shoulder (viewer's left), 4 left shoulder, 5 hands at heart</figcaption></figure>`;
}

function renderPrep() {
  $("#prep-order").innerHTML = `<p class="prep-intro">${esc(ORDER.intro)}</p><ol class="prep-steps">${ORDER.steps.map(s => `<li><div class="ps-head"><strong>${esc(s.title)}</strong><span class="ps-when">${esc(s.weeks)}</span></div><p>${esc(s.text)}</p>${srcTags(s.src)}</li>`).join("")}</ol>`;
  $("#prep-dangers").innerHTML = `<p class="prep-intro">${esc(DANGERS.intro)}</p>${DANGERS.items.map(d => `<div class="danger"><strong>${esc(d.title)}</strong><p>${esc(d.text)}</p>${srcTags(d.src)}</div>`).join("")}<div class="stop"><strong>Stop at once if…</strong><p>${esc(DANGERS.stop)}</p></div>`;
  $("#prep-entering").innerHTML = `<p class="prep-intro">${esc(ENTERING.intro)}</p>${ENTERING.methods.map(m => `<div class="method"><strong>${esc(m.title)}</strong>${paras(m.text)}${srcTags(m.src)}</div>`).join("")}`;
  const P = PROTECTION;
  $("#prep-protection").innerHTML = `<p class="prep-intro">${esc(P.intro)}</p>
    <div class="method"><strong>${esc(P.cross.title)}</strong><p>${esc(P.cross.text)}</p>${crossSVG()}<div class="say-grid">${P.cross.words.map(n => `<div class="say-row"><span>${esc(n)}</span><span class="say-ph">${esc(phonetic(n))}</span>${sayBtn(n)}</div>`).join("")}</div>${srcTags(P.cross.src)}</div>
    <div class="method"><strong>${esc(P.pentagram.title)}</strong><p>${esc(P.pentagram.text)}</p>
      <div class="sym-row">${pentagramSVG(P.pentagram.banishing, "#5fd38a", "Banishing Pentagram of Earth: trace in this order")}${pentagramSVG(P.pentagram.invoking, "#f2d14b", "Invoking Pentagram of Earth (advanced)")}</div>
      <p class="note">${esc(P.pentagram.note)}</p>${srcTags(P.pentagram.src)}</div>
    <div class="method"><strong>${esc(P.lamp.title)}</strong><p>${esc(P.lamp.text)}</p>${srcTags(P.lamp.src)}</div>
    <div class="method"><strong>${esc(P.hexagram.title)}</strong><p>${esc(P.hexagram.text)}</p>${hexagramSVG()}${srcTags(P.hexagram.src)}</div>
    <div class="method"><strong>${esc(P.seal.title)}</strong><p>${esc(P.seal.text)}</p>${srcTags(P.seal.src)}</div>
    <div class="method"><strong>${esc(P.lbrp.title)}</strong><p>${esc(P.lbrp.text)}</p>
      <div class="quarters">${P.lbrp.quarters.map(q => `<div class="quarter" style="--qc:${q.color}"><span class="q-dir">${q.dir}</span><span class="q-name">${esc(q.name)} ${sayBtn(q.name)}</span><span class="q-arch">${esc(q.archangel)} ${sayBtn(q.archangel)}</span></div>`).join("")}</div>${srcTags(P.lbrp.src)}</div>
    <div class="method"><strong>Pronunciation</strong><p>Every Name, Archangel, letter and ritual word in this app has a speaker button. Tap it to hear the word; with “vibrate slowly” on (Guide → Voice) each syllable is drawn out as it would be in practice. The respellings follow the usual Western pronunciation: <em>kh</em> is the guttural of Scottish <em>loch</em>, <em>tz</em> as in <em>its</em>, and the stress usually falls on the last syllable.</p>
      <div class="say-grid">${["Eheieh", "YHVH", "Adonai ha-Aretz", "Shaddai El Chai", "Elohim Tzabaoth", "Ateh", "ve-Geburah", "ve-Gedulah", "le-Olam, Amen", "AGLA"].map(n => `<div class="say-row"><span>${esc(n)}</span><span class="say-ph">${esc(phonetic(n))}</span>${sayBtn(n)}</div>`).join("")}</div></div>`;
  const V = INTEGRATION.virtues;
  $("#prep-integration").innerHTML = `<p class="prep-intro">${esc(INTEGRATION.intro)}</p><ul class="rules">${INTEGRATION.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
    <table class="vtable"><thead><tr><th>Sephirah</th><th>Virtue</th><th>Vice</th><th>Shows in life as</th></tr></thead><tbody>
    ${SEPHIROTH.filter(s => !s.hidden).slice().reverse().map(s => `<tr><td><span class="dot" style="background:${s.quartered ? "#c7b94a" : s.color}"></span>${esc(s.name)}</td><td>${esc(V[s.key].virtue)}</td><td>${esc(V[s.key].vice)}</td><td>${esc(V[s.key].life)}</td></tr>`).join("")}
    </tbody></table>${srcTags(["fortune", "knight"])}`;
  $("#prep-sources").innerHTML = `<p class="prep-intro">The method in this guide is a digest of the standard literature. These are the books it draws on, and what each one contributes. Read them; this app is a visual aid, not a teacher.</p><ul class="sources">${SOURCES.map(s => `<li><strong>${esc(s.cite)}</strong><div class="sub">${esc(s.why)}</div></li>`).join("")}</ul>`;
  $$(".prep-sec").forEach(d => {
    d.open = store.get("prep." + d.dataset.sec, false);
    d.addEventListener("toggle", () => store.set("prep." + d.dataset.sec, d.open));
  });
}
renderPrep();

/* ───────────── GUIDE tab: the pathworking ───────────── */
const guideSel = $("#guide-path");
for (const n of SERPENT_ORDER) {
  const p = PATH_BY_N[n];
  const o = document.createElement("option");
  o.value = n; o.textContent = `${n} · ${p.letter} ${p.name} — ${SEPH_BY_KEY[p.to].name} to ${SEPH_BY_KEY[p.from].name}`;
  guideSel.appendChild(o);
}
guideSel.value = store.get("guidePath", 32);
$("#guide-auto").checked = store.get("guideAuto", false);
$("#guide-breath").checked = store.get("guideBreath", false);
$("#breath").hidden = !$("#guide-breath").checked;
$("#g-notes").value = store.get("notes." + guideSel.value, "");

function templeText(s) {
  const t = TEMPLES[s.key];
  return `<p>Build the Temple of ${esc(s.name)} around you: ${esc(t.shape)}; walls ${esc(t.walls)}. In the centre, ${esc(t.altar)}. The light is ${esc(t.light)}. Notice ${esc(t.sense)}.</p>`;
}
function buildGuide(n) {
  const p = PATH_BY_N[n];
  const lower = SEPH_BY_KEY[p.to], upper = SEPH_BY_KEY[p.from];
  const col = p.color;
  const V = s => `<button type="button" class="vibrate" data-say="${esc(s)}" title="Tap to hear: ${esc(phonetic(s))}">${esc(s)} <span class="say-ico" aria-hidden="true">🔊</span></button>`;
  const sc = PATH_SCRIPTS[n];
  const tl = TEMPLES[lower.key], tu = TEMPLES[upper.key];
  const vu = INTEGRATION.virtues[upper.key];
  return [
    { title: "Ground and centre", where: "Malkuth", secs: 60, lit: ["malkuth"], paths: [], focus: "malkuth", protect: "ground",
      html: `<p>Sit upright. Breathe slowly: in for four, hold four, out four, hold four. Feel the weight of the body and the floor beneath you — Malkuth, the Kingdom.</p><p>State the intention aloud: <em>“I travel the ${ord(n)} path, ${esc(p.name)}, from ${esc(lower.name)} to ${esc(upper.name)}, and I return by the same road.”</em></p>` },
    { title: "The Kabbalistic Cross", where: "Opening · protection", secs: 60, lit: ["kether", "tiphareth", "malkuth"], paths: [], focus: "tiphareth", protect: "cross",
      html: `<p>Standing or seated, see white light above the head. Touch the brow: ${V("Ateh")}. Draw the light down to the breast: ${V("Malkuth")}. Right shoulder: ${V("ve-Geburah")}. Left shoulder: ${V("ve-Gedulah")}. Hands clasped at the heart: ${V("le-Olam, Amen")}.</p><p>See the cross of light standing in the body. This is the sign you will close with; nothing opened between now and then stays open.</p>` },
    { title: `Enter the Temple of ${lower.name}`, where: `${lower.name} · ${lower.meaning}`, secs: 90, lit: [lower.key], paths: [], focus: lower.key,
      html: `${templeText(lower)}<p>Vibrate the Divine Name ${V(lower.godName)} ${lower.godHebrew ? `<span class="heb">${esc(lower.godHebrew)}</span>` : ""} three times. Greet the Archangel: ${esc(tl.presence)}. Say: <em>“${esc(lower.archangel)}, I ask safe passage on the ${ord(n)} path.”</em></p>` },
    { title: `The door and the letter ${p.name}`, where: `Path ${n} · ${p.letter} ${p.name}`, secs: 60, lit: [lower.key], paths: [n], focus: lower.key,
      html: `<p>On the wall that faces ${esc(upper.name)} a door appears. Upon it kindles the letter <span class="heb" style="color:${col};font-size:1.6em">${esc(p.letter)}</span> ${esc(p.name)} — <em>${esc(p.lmeaning)}</em> — in <span class="swatch" style="background:${col}"></span>${esc(p.colorName)}. Above the door hangs the image of ${esc(p.tarot)}.</p><div class="t-img t-img-sm"><img src="cards/m${String(MAJOR_BY_PATH[n].num).padStart(2, "0")}.jpg" alt="${esc(p.tarot)}" loading="lazy"></div><p>Study the card until it is whole behind the eyes. This is the ${esc(p.intelligence)}; its nature is ${esc(p.glyph)} ${esc(p.attr)}. Look at the letter until it holds steady in its colour.</p>` },
    { title: "Trace the pentagram on the door", where: "Protection · Banishing Pentagram of Earth", secs: 45, lit: [lower.key], paths: [n], focus: lower.key, protect: "pentagram",
      html: `<p>With the right hand, trace the Banishing Pentagram of Earth over the door, large, in the colour of the letter: lower left → top → lower right → upper left → upper right → lower left. As you trace, vibrate ${V(lower.godName)}.</p><div class="sym-row">${pentagramSVG(PROTECTION.pentagram.banishing, col, "Trace in this order")}</div><p>The pentagram flames and sinks into the door. If the letter dims or changes colour, close the working: do not open this door today. If it burns brighter, vibrate the letter's name, ${V(p.name)}, and the door opens.</p>` },
    { title: "Walk the path", where: `${lower.name} → ${upper.name}`, secs: 240, lit: [lower.key, upper.key], paths: [n], focus: null, protect: "lamp",
      html: `<p>Step through, carrying the letter ${esc(p.name)} before you as a lamp. The door stays open behind you, the letter still burning on it.</p><p><strong>The landscape.</strong> ${esc(sc.land)}</p><p><strong>What you may meet.</strong> ${esc(sc.meet)} Test everything: hold up the letter and say, <em>“In the name of ${esc(lower.godName)}, show me your true form.”</em> What does not stand steady in the light of the Sign is dismissed with the pentagram.</p><p>Move steadily upward. Accept nothing you did not ask for.</p>` },
    { title: `Enter the Temple of ${upper.name}`, where: `${upper.name} · ${upper.meaning}`, secs: 150, lit: [upper.key], paths: [n], focus: upper.key,
      html: `<p>The path opens into ${esc(upper.name)}, the ${esc(upper.meaning)}, sphere of ${esc(upper.planet)}.</p>${templeText(upper)}<p>Vibrate ${V(upper.godName)} ${upper.godHebrew ? `<span class="heb">${esc(upper.godHebrew)}</span>` : ""}. Greet the Archangel: ${esc(tu.presence)}. Rest here. <strong>The gift of this path:</strong> ${esc(sc.gift)} Receive only what is freely given and shown true by the Sign.</p>` },
    { title: "Return by the same path", where: `${upper.name} → ${lower.name}`, secs: 120, lit: [lower.key, upper.key], paths: [n], focus: lower.key,
      html: `<p>Give thanks to ${esc(upper.archangel)}. Turn, find the open door with the letter ${esc(p.name)} burning on it, and walk the path back down to ${esc(lower.name)}, gathering nothing, leaving nothing behind. Do not take a shortcut, and do not climb on.</p>` },
    { title: "Seal the door", where: `${lower.name} · protection`, secs: 45, lit: [lower.key], paths: [n], focus: lower.key, protect: "seal",
      html: `<p>Back in the Temple of ${esc(lower.name)}, face the door you came through. Trace the Banishing Pentagram of Earth over it once more and vibrate ${V(lower.godName)}. The letter sinks into the wood; the door closes; the wall is whole.</p><p>Thank ${esc(lower.archangel)}. Let the temple fade from the walls inward until only the lamp-flame remains, then let the flame become the breath in your own chest.</p>` },
    { title: "Banish and close", where: "Kabbalistic Cross · LBRP", secs: 90, lit: ["kether", "tiphareth", "malkuth"], paths: [], focus: "tiphareth", protect: "lbrp",
      html: `<p>Perform the Kabbalistic Cross again: ${V("Ateh")} · ${V("Malkuth")} · ${V("ve-Geburah")} · ${V("ve-Gedulah")} · ${V("le-Olam, Amen")}.</p><p>Until you are experienced, or whenever anything felt wrong, add the full Lesser Banishing Ritual: pentagrams to the four quarters with ${V("YHVH")}, ${V("Adonai")}, ${V("Eheieh")}, ${V("AGLA")}; then <em>“Before me Raphael, behind me Gabriel, on my right hand Michael, on my left hand Auriel. About me flames the pentagram, and within me shines the six-rayed star.”</em></p>` },
    { title: "Ground and record", where: "Malkuth", secs: 60, lit: ["malkuth"], paths: [], focus: "malkuth", protect: "ground",
      html: `<p>Return attention to the body. Press your feet to the floor, stamp once, say your own name aloud. Eat and drink something.</p><p>Write it down now, before it fades: use <strong>Log this session</strong> below to open a journal entry pre-filled with this path, the Names vibrated and the protections used. In the days that follow, add what happens in ordinary life. <strong>Watch for:</strong> ${esc(sc.life)} The virtue of ${esc(upper.name)} is <em>${esc(vu.virtue)}</em>; its vice is <em>${esc(vu.vice)}</em>.</p>` },
  ];
}

const guidePractice = $("#guide-practice");
guidePractice.value = store.get("guidePractice", "path");
const currentGuideKey = () => guidePractice.value === "mp" ? "mp" : +guideSel.value;
const buildSteps = n => isMP(n) ? buildMiddlePillar() : buildGuide(n);
let guide = { n: currentGuideKey(), steps: buildSteps(currentGuideKey()), i: 0, running: false, elapsed: 0, last: 0, total: 0, started: null, cued: new Set() };
function guideLoad(n) {
  speech.stop();
  guide = { n, steps: buildSteps(n), i: 0, running: false, elapsed: 0, last: 0, total: 0, started: null, cued: new Set() };
  $("#guide-path-field").hidden = isMP(n);
  $("#mp-sec").hidden = !isMP(n);
  $("#g-notes").value = store.get("notes." + n, "");
  const ol = $("#g-steps"); ol.innerHTML = "";
  guide.steps.forEach((st, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="num">${i + 1}</span><span class="lbl">${esc(st.title)}${st.protect ? ' <span class="shield" title="protection">⛨</span>' : ""}<div class="sub">${fmt(st.secs)}</div></span>`;
    li.addEventListener("click", () => { guide.i = i; guide.elapsed = 0; guide.cued = new Set(); speech.stop(); guideRender(); });
    ol.appendChild(li);
  });
  guideRender();
  renderReadiness();
}
function guideRender() {
  const st = guide.steps[guide.i];
  const p = PINFO(guide.n);
  $$("#g-steps li").forEach((li, i) => { li.classList.toggle("active", i === guide.i); li.classList.toggle("done", i < guide.i); });
  $("#g-step").innerHTML = `<div class="step-title">${guide.i + 1}. ${esc(st.title)} <button type="button" class="say say-step" id="g-read" title="Read this step aloud" aria-label="Read this step aloud">🔊 Read</button></div><div class="step-where">${esc(st.where)}</div>${st.html}<div class="timer"><span>${fmt(guide.elapsed)} / ${fmt(st.secs)}</span><span>${guide.running ? "running" : "paused"} · session ${fmt(guide.total)}</span></div>`;
  $("#g-bar").style.width = `${Math.min(100, (guide.elapsed / st.secs) * 100)}%`;
  $('[data-act="g-play"]').textContent = guide.running ? "❚❚ Pause" : guide.elapsed > 0 || guide.i > 0 ? "▶ Resume" : "▶ Start";
  $("#g-read").addEventListener("click", () => readStep());
  if (mode === "guide" && $("#guide-read").checked && guide.lastRead !== guide.i && (guide.running || guide.i > 0)) { guide.lastRead = guide.i; if (!(st.cues && guide.running)) readStep(); }
  if (mode === "guide") {
    scene.setLit(st.lit, st.paths);
    if (st.focus) scene.focusSephirah(st.focus); else scene.resetView();
    setHud(isMP(guide.n) ? `The Middle Pillar` : `Path ${guide.n} · ${esc(p.name)} <span class="heb">${esc(p.letter)}</span>`, `${esc(st.title)} · ${esc(st.where)}`);
  }
}
function stepText(st) {
  const tmp = document.createElement("div"); tmp.innerHTML = st.html;
  $$("svg, figure, .say-ico", tmp).forEach(x => x.remove());
  return `${st.title}. ${tmp.textContent.replace(/\s+/g, " ").trim()}`;
}
function readStep() {
  const st = guide.steps[guide.i];
  if (speech.speaking()) { speech.stop(); return; }
  if (!speech.read(stepText(st))) toast("This browser has no speech voices");
}
function guideStep(d) {
  guide.i = Math.max(0, Math.min(guide.steps.length - 1, guide.i + d));
  guide.elapsed = 0; guide.cued = new Set(); speech.stop(); guideRender();
}
function guideToggle() {
  guide.running = !guide.running;
  if (!guide.running) speech.stop();
  if (guide.running) { guide.last = performance.now(); if (!guide.started) guide.started = new Date().toISOString(); guideTick(); }
  guideRender();
}
function guideTick() {
  if (!guide.running) return;
  const now = performance.now(); const dt = (now - guide.last) / 1000; guide.elapsed += dt; guide.total += dt; guide.last = now;
  const st = guide.steps[guide.i];
  if (guide.elapsed >= st.secs && $("#guide-auto").checked) {
    if (guide.i < guide.steps.length - 1) { guide.i++; guide.elapsed = 0; guide.cued = new Set(); }
    else { guide.running = false; }
  }
  // voice cues: tonings and breath prompts at their moment in the step
  const cur = guide.steps[guide.i];
  if (cur.cues && $("#guide-read").checked) {
    const due = cur.cues.find((c, k) => c.at <= guide.elapsed && !guide.cued.has(k));
    if (due) { guide.cued.add(cur.cues.indexOf(due)); if (due.name) speech.sayName(due.name, { vibrate: true }); else speech.read(due.text); }
  }
  // cheap re-render of the timer only
  const t = $$("#g-step .timer span"); if (t[0]) { t[0].textContent = `${fmt(guide.elapsed)} / ${fmt(st.secs)}`; t[1].textContent = `running · session ${fmt(guide.total)}`; }
  $("#g-bar").style.width = `${Math.min(100, (guide.elapsed / guide.steps[guide.i].secs) * 100)}%`;
  if (st !== guide.steps[guide.i] || !guide.running) guideRender();
  if (guide.running) setTimeout(guideTick, 250);
}
guideSel.addEventListener("change", () => { store.set("guidePath", +guideSel.value); guideLoad(+guideSel.value); });
guidePractice.addEventListener("change", () => { store.set("guidePractice", guidePractice.value); guideLoad(currentGuideKey()); });
/* the Middle Pillar teaching section */
$("#mp-body").innerHTML = `<p class="prep-intro">${esc(MP_INTRO.what)}</p><p>${esc(MP_INTRO.how)}</p>
  <table class="vtable"><thead><tr><th>Centre</th><th>In the body</th><th>Chakra</th><th>Colour</th><th>Name toned</th></tr></thead><tbody>
  ${MP_CENTRES.map(c => `<tr><td><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</td><td>${esc(c.body)}</td><td>${esc(c.chakra)}</td><td>${esc(c.colorName)}</td><td>${esc(c.godName)} ${sayBtn(c.godName)}<div class="sub">${esc(c.said)} · “${esc(c.meaning)}”</div></td></tr>`).join("")}
  </tbody></table>
  <strong>Practice notes</strong><ul class="rules">${MP_INTRO.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
  <p><strong>What it gives.</strong> ${esc(MP_INTRO.benefits)}</p>
  <p class="note">Turn on <em>Voice guidance</em> under Voice and press Start: each step is read, then the voice tones each Name four times at the right moments and counts the breaths of the circulations, so the exercise can be done with the eyes closed.</p>
  <ul class="sources">${MP_SOURCES.map(x => `<li><strong>${esc(x.cite)}</strong><div class="sub">${esc(x.why)}</div></li>`).join("")}</ul>`;
/* voice settings */
{
  Object.assign(speech.settings, store.get("speech", {}));
  const vsel = $("#voice-sel"), vrate = $("#voice-rate"), vvib = $("#voice-vibrate"), vread = $("#guide-read");
  const fill = () => { const vs = speech.voices(); vsel.innerHTML = `<option value="">Default voice</option>` + vs.map(v => `<option value="${esc(v.name)}" ${v.name === speech.settings.voice ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`).join(""); };
  if (speech.supported) { fill(); speechSynthesis.addEventListener?.("voiceschanged", fill); } else { $("#voice-box").innerHTML = `<p class="note">This browser does not offer speech voices. On iPhone and Android the built-in browser does; on desktop, Chrome, Edge and Safari do.</p>`; }
  vrate.value = speech.settings.rate; vvib.checked = speech.settings.vibrate; vread.checked = store.get("guideRead", false);
  const save = () => store.set("speech", speech.settings);
  vsel.addEventListener("change", () => { speech.settings.voice = vsel.value; save(); speech.sayName("Tiphareth"); });
  vrate.addEventListener("input", () => { speech.settings.rate = +vrate.value; save(); });
  vrate.addEventListener("change", () => speech.sayName("Adonai ha-Aretz"));
  vvib.addEventListener("change", () => { speech.settings.vibrate = vvib.checked; save(); speech.sayName("Eheieh"); });
  vread.addEventListener("change", () => { store.set("guideRead", vread.checked); if (!vread.checked) speech.stop(); });
  $("#voice-test").addEventListener("click", () => speech.sayName("YHVH Eloah va-Daath"));
}
/* any speaker button anywhere */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-say]"); if (!b) return;
  e.preventDefault();
  if (!speech.sayName(b.dataset.say)) toast("This browser has no speech voices");
});

/* ───────────── speak on tap: everything clickable says its name ───────────── */
let speakTap = store.get("speakTap", true);
const tapBtn = $("#speak-tap");
function renderTapBtn() { tapBtn.textContent = speakTap ? "🔊" : "🔇"; tapBtn.setAttribute("aria-pressed", String(speakTap)); tapBtn.title = speakTap ? "Speak on tap is on: tap anything to hear it. Tap to turn off." : "Speak on tap is off. Tap to turn on."; $("#voice-tap").checked = speakTap; }
function setSpeakTap(v) { speakTap = v; store.set("speakTap", v); renderTapBtn(); if (!v) speech.stop(); }
tapBtn.addEventListener("click", () => { setSpeakTap(!speakTap); if (speakTap) speech.read("Speak on tap is on"); });
$("#voice-tap").addEventListener("change", e => setSpeakTap(e.target.checked));
renderTapBtn();
/* say a short label for whatever was tapped; names inside are respelled */
function tapSay(text) { if (speakTap && text) speech.read(String(text).replace(/\s+/g, " ").trim()); }
const clean = el => { const c = el.cloneNode(true); $$("svg, figure, .say, .say-ico, .sub, .meta, .num, .dot, .swatch, .close, .prep-sub, .prep-num, .tag, .heb", c).forEach(x => x.remove()); return c.textContent.replace(/[🔊🔇⛨▶◀❚⏮⇩⇧✎⟲☰×+·|]/g, " ").replace(/\s+/g, " ").trim(); };
document.addEventListener("click", e => {
  if (!speakTap || e.target.closest("[data-say], #speak-tap, .close, input, textarea, select, option, .toggle")) return;
  const el = e.target.closest(".chip, .shem, .tcard, .world-chip, .steps li, .tab, summary, .j-entry, .btn, .icon-btn, .r-state, .scale button, .jp, [data-act]");
  if (e.target.closest(".mic")) return;
  if (!el) return;
  let text = "";
  if (el.matches(".chip")) { const id = el.dataset.id; text = id.startsWith("s:") ? SEPH_BY_KEY[id.slice(2)].name : `Path ${id.slice(2)}, ${PATH_BY_N[+id.slice(2)].name}`; }
  else if (el.matches(".shem")) { speech.sayName(shem.names[+el.dataset.n - 1].angel); return; }
  else if (el.matches(".tcard")) text = `${$(".t-name", el).textContent}. ${$(".t-sub", el).textContent.split("\n")[0].replace(/[֐-׿]+/g, "").replace(/·/g, ",")}`;
  else if (el.matches(".world-chip")) text = $(".w-name", el).textContent.replace(/[֐-׿]+/g, "");
  else if (el.matches(".steps li")) text = $(".lbl", el)?.firstChild?.textContent || clean(el);
  else if (el.matches(".j-entry")) text = $(".j-row strong", el).textContent.replace(/[֐-׿]+/g, "");
  else if (el.matches(".jp")) text = `Path ${el.textContent}${el.classList.contains("on") ? ", worked" : ""}`;
  else if (el.matches(".r-state")) text = `${el.closest(".result-row")?.dataset.kind}: ${el.textContent}`;
  else if (el.matches(".icon-btn")) text = el.getAttribute("aria-label") || el.title;
  else text = clean(el) || el.getAttribute("aria-label") || el.title;
  tapSay(text);
}, true); // capture: read the label before the tap changes it
/* selects say the option chosen; toggles say their new state */
document.addEventListener("change", e => {
  const t = e.target; if (!speakTap) return;
  if (t.matches("select") && t.id !== "voice-sel") { const o = t.options[t.selectedIndex]; if (o && !o.value.startsWith("__")) tapSay(o.textContent.replace(/[֐-׿]+/g, "")); }
  else if (t.matches(".toggle input[type=checkbox]") && t.id !== "voice-tap") { const l = t.closest(".toggle"); tapSay(`${clean(l)}, ${t.checked ? "on" : "off"}`); }
});
$("#guide-auto").addEventListener("change", e => store.set("guideAuto", e.target.checked));
$("#guide-breath").addEventListener("change", e => { store.set("guideBreath", e.target.checked); $("#breath").hidden = !e.target.checked; });
$("#g-notes").addEventListener("input", e => store.set("notes." + guide.n, e.target.value));
// breath pacer label (box breathing, 4 s each)
setInterval(() => {
  if ($("#breath").hidden) return;
  const ph = Math.floor((performance.now() / 4000) % 4);
  $("#breath-label").textContent = ["Inhale", "Hold", "Exhale", "Hold"][ph];
}, 250);

/* Readiness: what the journal says about this path and the one below it. */
function renderReadiness() {
  const n = guide.n, p = PINFO(n);
  const box = $("#guide-readiness");
  const entries = journalAll();
  if (isMP(n)) {
    const mine = entries.filter(e => e.path === "mp"), last = mine.map(e => e.date).sort().pop();
    const days = last ? Math.floor((Date.now() - new Date(last).getTime()) / 864e5) : null;
    box.innerHTML = `<div>${mine.length ? `<span class="ok">✓</span> Done ${mine.length}× · last ${days === 0 ? "today" : days + " days ago"}` : `<span class="dim">○</span> Not yet logged. Andrews asks for it daily, before any pathworking.`}</div>`;
    return;
  }
  const mine = entries.filter(e => +e.path === n);
  const lower = SEPH_BY_KEY[p.to];
  const feeding = PATHS.filter(q => q.from === lower.key).map(q => q.n); // paths that arrive in the lower Sephirah
  const prereqDone = lower.key === "malkuth" || feeding.some(q => entries.some(e => +e.path === q));
  const last = mine.map(e => e.date).sort().pop();
  const days = last ? Math.floor((Date.now() - new Date(last).getTime()) / 864e5) : null;
  const lastPath = entries.map(e => ({ d: e.date, n: +e.path })).sort((a, b) => a.d < b.d ? 1 : -1)[0];
  const sinceAny = lastPath ? Math.floor((Date.now() - new Date(lastPath.d).getTime()) / 864e5) : null;
  const items = [];
  items.push(mine.length ? `<span class="ok">✓</span> Worked ${mine.length}× · last ${days === 0 ? "today" : days + " days ago"}` : `<span class="dim">○</span> Not yet worked`);
  if (!prereqDone) items.push(`<span class="warn">!</span> No journal entry yet for a path arriving in ${esc(lower.name)} (paths ${feeding.join(", ")}). The order of operations asks for the lower Sephirah first.`);
  if (lastPath && lastPath.n !== n && sinceAny != null && sinceAny < 7) items.push(`<span class="warn">!</span> Last working (path ${lastPath.n}) was ${sinceAny === 0 ? "today" : sinceAny + " days ago"}. Integration asks for at least seven days before a new path.`);
  const ready = mine.filter(e => e.ready).length;
  if (mine.length) items.push(ready ? `<span class="ok">✓</span> Marked “ready to proceed” in ${ready} entr${ready === 1 ? "y" : "ies"}` : `<span class="dim">○</span> Not yet marked ready to proceed in the journal`);
  box.innerHTML = items.map(i => `<div>${i}</div>`).join("");
}

/* ───────────── JOURNAL tab ───────────── */
const JKEY = "journal";
function journalAll() { return store.get(JKEY, []); }
function journalSave(list) { store.set(JKEY, list); }

function blankEntry(n = guide.n) {
  const p = PINFO(n), lower = SEPH_BY_KEY[p.to], upper = SEPH_BY_KEY[p.from];
  if (isMP(n)) return {
    id: uid(), date: nowLocal(), path: "mp", duration: 0,
    location: "", materials: [], materialsOther: "", tools: "", state: "", conditions: "",
    protection: [], words: MP_CENTRES.map(c => `${c.godName} ×4`).join(" · "),
    intention: "I build the Middle Pillar in my body, charge its five centres, and circulate the light.",
    visual: "Five spheres: white at the crown, lavender at the throat, gold at the heart, violet at the sacrum, earth colours at the feet; the shaft; the three circulations; the fountain.",
    met: "", experience: "", gift: "", moodBefore: 3, moodAfter: 3, body: "", grounded: false, difficulty: 3,
    effects: [], results: {}, ready: false, vice: "", virtue: "",
  };
  return {
    id: uid(), date: nowLocal(), path: n, duration: 0,
    location: "", materials: [], materialsOther: "", tools: "", state: "", conditions: "",
    protection: [], words: `${lower.godName} ×3 · ${p.name} · ${upper.godName} · Ateh, Malkuth, ve-Geburah, ve-Gedulah, le-Olam Amen`,
    intention: `I travel the ${ord(n)} path, ${p.name}, from ${lower.name} to ${upper.name}, and I return by the same road.`,
    visual: `Temple of ${lower.name}; door with ${p.letter} ${p.name} in ${p.colorName}; ${p.tarot}; Temple of ${upper.name}.`,
    met: "", experience: "", gift: "", moodBefore: 3, moodAfter: 3, body: "", grounded: false, difficulty: 3,
    effects: [], results: {}, ready: false, vice: "", virtue: "",
  };
}
function entryFromGuide() {
  const e = blankEntry(guide.n);
  e.date = guide.started ? guide.started.slice(0, 16) : nowLocal();
  e.duration = Math.round(guide.total / 60);
  e.protection = [...new Set(guide.steps.filter(s => s.protect && guide.steps.indexOf(s) <= guide.i).map(s => s.protect))];
  if (guide.steps.some(s => s.protect === "cross")) e.protection.push("cross");
  e.protection = [...new Set(e.protection)];
  e.experience = store.get("notes." + guide.n, "");
  // the guide itself spoke the Names and used the sign: tick those as used
  if (isMP(guide.n)) { e.materials = mpNeeds().filter(n => n.group === "Words").map(n => n.text); return e; }
  const p = PATH_BY_N[guide.n];
  e.materials = sessionNeeds(p, SEPH_BY_KEY[p.to], SEPH_BY_KEY[p.from], MAJOR_BY_PATH[p.n]).filter(n => n.group === "Words").map(n => n.text);
  return e;
}

/* Result categories: the defaults plus whatever the user adds. */
function effectKinds() { return [...new Set([...DEFAULT_EFFECT_KINDS, ...store.get("effectKinds", [])])]; }
function addEffectKind(name) {
  name = (name || "").trim(); if (!name) return;
  const custom = store.get("effectKinds", []);
  if (!effectKinds().some(k => k.toLowerCase() === name.toLowerCase())) { custom.push(name); store.set("effectKinds", custom); }
}
function dropEffectKind(name) { store.set("effectKinds", store.get("effectKinds", []).filter(k => k !== name)); }
const STATES = [["better", "better"], ["same", "same"], ["worse", "worse"]];

/* What this session should have had ready, grouped, as a checklist. Checked items are stored by text in e.materials. */
function needsHTML(e) {
  const p = PINFO(e.path), lower = SEPH_BY_KEY[p.to], upper = SEPH_BY_KEY[p.from];
  const needs = isMP(e.path) ? mpNeeds() : sessionNeeds(p, lower, upper, MAJOR_BY_PATH[p.n]);
  const groups = [...new Set(needs.map(n => n.group))];
  const done = needs.filter(n => e.materials.includes(n.text)).length;
  return `<div class="needs-head"><span>${isMP(e.path) ? "For the Middle Pillar exercise" : `For the ${ord(p.n)} path, ${esc(p.name)} (${esc(lower.name)} → ${esc(upper.name)})`}</span><span class="needs-count">${done}/${needs.length} used</span><button class="btn btn-sm" type="button" id="needs-all">Mark all used</button></div>
    ${groups.map(g => `<div class="needs-group"><div class="needs-g">${esc(g)}</div>${needs.filter(n => n.group === g).map(n => `<label class="toggle"><input type="checkbox" name="materials" value="${esc(n.text)}" ${e.materials.includes(n.text) ? "checked" : ""}> ${esc(n.text)}</label>`).join("")}</div>`).join("")}
    <div class="needs-group"><div class="needs-g">General</div>${JOURNAL_MATERIALS.map(m => `<label class="toggle"><input type="checkbox" name="materials" value="${esc(m)}" ${e.materials.includes(m) ? "checked" : ""}> ${esc(m)}</label>`).join("")}</div>`;
}
function kindOptions(sel) {
  return effectKinds().map(k => `<option ${k === sel ? "selected" : ""}>${esc(k)}</option>`).join("") + `<option value="__add">+ Add a category…</option><option value="__manage">Manage categories…</option>`;
}
function resultsHTML(e) {
  const r = e.results || {};
  return effectKinds().map(k => { const v = r[k] || {}; return `<div class="result-row" data-kind="${esc(k)}"><span class="r-kind">${esc(k)}</span><span class="r-states">${STATES.map(([s, l]) => `<button type="button" class="r-state ${v.state === s ? "on " + s : ""}" data-s="${s}">${l}</button>`).join("")}</span><input class="r-note" placeholder="what happened" value="${esc(v.note || "")}"><span class="r-count">${(e.effects || []).filter(f => f.kind === k).length || ""}</span></div>`; }).join("");
}

let jEditing = null;
const jFilter = $("#j-filter"), jSort = $("#j-sort");
{ const o = document.createElement("option"); o.value = "mp"; o.textContent = "Middle Pillar"; jFilter.appendChild(o); }
for (const n of SERPENT_ORDER) { const o = document.createElement("option"); o.value = n; o.textContent = `${n} · ${PATH_BY_N[n].name}`; jFilter.appendChild(o); }
jFilter.value = store.get("jFilter", ""); jSort.value = store.get("jSort", "newest");
jFilter.addEventListener("change", () => { store.set("jFilter", jFilter.value); journalRender(); });
jSort.addEventListener("change", () => { store.set("jSort", jSort.value); journalRender(); });

const scale = (name, val, lo, hi) => `<div class="scale" data-name="${name}">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="${+val === v ? "on" : ""}" data-v="${v}" aria-label="${v}">${v}</button>`).join("")}<span class="scale-lbl"><span>${lo}</span><span>${hi}</span></span></div>`;

function journalEdit(e) {
  jEditing = e;
  const ed = $("#j-editor"); ed.hidden = false;
  const p = PINFO(e.path);
  ed.innerHTML = `
    <div class="j-head"><strong>${e.saved ? "Edit entry" : "New entry"}</strong><button class="close" type="button" aria-label="Close">×</button></div>
    <div class="row2">
      <label class="field">Date &amp; time<input name="date" type="datetime-local" value="${esc(e.date)}"></label>
      <label class="field">Path<select name="path"><option value="mp" ${isMP(e.path) ? "selected" : ""}>Middle Pillar</option>${SERPENT_ORDER.map(n => `<option value="${n}" ${+e.path === n ? "selected" : ""}>${n} · ${PATH_BY_N[n].letter} ${PATH_BY_N[n].name}</option>`).join("")}</select></label>
    </div>
    <div class="row2">
      <label class="field">Duration (minutes)<input name="duration" type="number" min="0" step="1" value="${+e.duration || 0}"></label>
      <label class="field">Place<input name="location" placeholder="room, temple, outdoors…" value="${esc(e.location)}"></label>
    </div>

    <h3 class="jh">What this session needed <span class="sub">tick what was used</span></h3>
    <div class="checks needs" id="j-needs">${needsHTML(e)}</div>
    <label class="field">Other materials<input name="materialsOther" placeholder="e.g. sandalwood incense, violet candle" value="${esc(e.materialsOther)}"></label>
    <label class="field">Tools used<input name="tools" placeholder="wand, cup, tarot card, pointing hand…" value="${esc(e.tools)}"></label>
    <div class="row2">
      <label class="field">Physical &amp; mental state before<input name="state" placeholder="sleep, food, mood, sobriety" value="${esc(e.state)}"></label>
      <label class="field">Conditions<input name="conditions" placeholder="moon phase, planetary day, weather" value="${esc(e.conditions)}"></label>
    </div>

    <h3 class="jh">Protection</h3>
    <div class="checks">${PROTECTION_STEPS.map(s => `<label class="toggle"><input type="checkbox" name="protection" value="${s.key}" ${e.protection.includes(s.key) ? "checked" : ""}> ${esc(s.label)}</label>`).join("")}</div>

    <h3 class="jh">Spoken word</h3>
    <label class="field">Intention stated<textarea name="intention" rows="2">${esc(e.intention)}</textarea></label>
    <label class="field">Names and words vibrated<textarea name="words" rows="2">${esc(e.words)}</textarea></label>

    <h3 class="jh">Visualization</h3>
    <label class="field">Visualizations built<textarea name="visual" rows="2">${esc(e.visual)}</textarea></label>
    <label class="field">What was met, and how it answered the Sign<textarea name="met" rows="2" placeholder="figures, animals, voices; did they stand steady under the letter?">${esc(e.met)}</textarea></label>
    <label class="field">The journey<textarea name="experience" rows="4" placeholder="What did you see, hear, feel? In order, as it happened.">${esc(e.experience)}</textarea></label>
    <label class="field">What was given<input name="gift" placeholder="object, word, image, feeling" value="${esc(e.gift)}"></label>

    <h3 class="jh">Afterwards</h3>
    <div class="row2">
      <label class="field">Mood before${scale("moodBefore", e.moodBefore, "low", "high")}</label>
      <label class="field">Mood after${scale("moodAfter", e.moodAfter, "low", "high")}</label>
    </div>
    <label class="field">Difficulty / intensity${scale("difficulty", e.difficulty, "gentle", "overwhelming")}</label>
    <label class="field">Body afterwards<input name="body" placeholder="warm, cold, tired, shaky, light-headed, steady…" value="${esc(e.body)}"></label>
    <label class="toggle"><input type="checkbox" name="grounded" ${e.grounded ? "checked" : ""}> Grounded fully (food, drink, stamp, name) before leaving the room</label>

    <h3 class="jh">Effects in reality <span class="sub">add in the days that follow</span></h3>
    <div class="effects" id="j-effects">${e.effects.map((f, i) => `<div class="effect"><span class="ef-date">${fmtDay(f.date)}</span><span class="ef-kind">${esc(f.kind)}</span><span class="ef-text">${esc(f.text)}</span><button type="button" class="ef-del" data-i="${i}" aria-label="Remove">×</button></div>`).join("") || `<p class="note">Nothing recorded yet. Dreams, moods, coincidences, health, money, relationships, work: the path shows itself in the week after.</p>`}</div>
    <div class="ef-add">
      <input type="date" id="ef-date" value="${new Date().toISOString().slice(0, 10)}">
      <select id="ef-kind">${kindOptions(e._lastKind)}</select>
      <input id="ef-text" placeholder="What happened">
      <button class="btn" type="button" id="ef-plus">+</button>
    </div>

    <h3 class="jh">Results by category <span class="sub">how each area went in the days after</span></h3>
    <div class="results" id="j-results">${resultsHTML(e)}</div>

    <h3 class="jh">Integration · ${esc(SEPH_BY_KEY[p.from].name)}</h3>
    <p class="note">Virtue: <em>${esc(INTEGRATION.virtues[p.from].virtue)}</em> · Vice: <em>${esc(INTEGRATION.virtues[p.from].vice)}</em></p>
    <label class="field">Where the virtue showed in ordinary life<input name="virtue" value="${esc(e.virtue)}"></label>
    <label class="field">Where the vice showed, and what I did<input name="vice" value="${esc(e.vice)}"></label>
    <label class="toggle"><input type="checkbox" name="ready" ${e.ready ? "checked" : ""}> Ready to proceed: the temple of arrival builds instantly, daily life is more orderly, the vice has been faced</label>

    <div class="transport">
      <button class="btn btn-gold btn-wide" type="button" id="j-save">Save entry</button>
      ${e.saved ? '<button class="btn btn-danger" type="button" id="j-delete">Delete</button>' : ""}
    </div>`;
  $(".close", ed).addEventListener("click", () => { jEditing = null; ed.hidden = true; });
  ["experience", "met", "intention", "words", "visual"].forEach(k => micFor($(`[name=${k}]`, ed)));
  $$(".scale button", ed).forEach(b => b.addEventListener("click", () => { const sc = b.closest(".scale"); $$("button", sc).forEach(x => x.classList.toggle("on", x === b)); }));
  $("select[name=path]", ed).addEventListener("change", ev => { const n = ev.target.value === "mp" ? "mp" : +ev.target.value; const pi = PINFO(n); scene.setLit(isMP(n) ? MP_CENTRES.map(c => c.key) : [pi.from, pi.to], isMP(n) ? [] : [n]); journalCollect(e); $("#j-needs", ed).innerHTML = needsHTML(e); bindNeeds(); });
  const needsCount = () => { const all = $$("#j-needs .needs-group:not(:last-child) [name=materials]", ed); $(".needs-count", ed).textContent = `${all.filter(c => c.checked).length}/${all.length} used`; };
  const bindNeeds = () => {
    $("#needs-all", ed)?.addEventListener("click", () => { $$("#j-needs [name=materials]", ed).forEach(c => (c.checked = true)); needsCount(); });
    $$("#j-needs [name=materials]", ed).forEach(c => c.addEventListener("change", needsCount));
  };
  bindNeeds();
  $("#ef-kind", ed).addEventListener("change", ev => {
    const v = ev.target.value;
    if (v === "__add") { const name = prompt("New category for effects in reality (e.g. Creativity, Sleep, Family):"); addEffectKind(name); e._lastKind = name && name.trim(); journalCollect(e); journalEdit(e); }
    else if (v === "__manage") {
      const custom = store.get("effectKinds", []);
      if (!custom.length) { toast("Only the default categories exist; add one first"); ev.target.value = effectKinds()[0]; return; }
      const name = prompt(`Your added categories:\n${custom.join(", ")}\n\nType one to take it off the list, or leave blank to keep all:`);
      if (name && custom.includes(name.trim())) { dropEffectKind(name.trim()); toast(`Category “${name.trim()}” taken off the list`); }
      journalCollect(e); journalEdit(e);
    } else e._lastKind = v;
  });
  $$(".r-state", ed).forEach(b => b.addEventListener("click", () => { const row = b.closest(".result-row"); const on = b.classList.contains("on"); $$(".r-state", row).forEach(x => (x.className = "r-state")); if (!on) b.classList.add("on", b.dataset.s); }));
  $("#ef-plus", ed).addEventListener("click", () => {
    const text = $("#ef-text", ed).value.trim(); if (!text) return;
    const kind = $("#ef-kind", ed).value; if (kind.startsWith("__")) return;
    e.effects.push({ date: $("#ef-date", ed).value || new Date().toISOString().slice(0, 10), kind, text });
    journalCollect(e); journalEdit(e);
  });
  $$(".ef-del", ed).forEach(b => b.addEventListener("click", () => { e.effects.splice(+b.dataset.i, 1); journalCollect(e); journalEdit(e); }));
  $("#j-save", ed).addEventListener("click", () => {
    journalCollect(e); e.saved = true;
    const list = journalAll(); const i = list.findIndex(x => x.id === e.id);
    if (i >= 0) list[i] = e; else list.push(e);
    journalSave(list); jEditing = null; ed.hidden = true; journalRender(); renderReadiness(); toast("Entry saved on this device");
  });
  $("#j-delete", ed)?.addEventListener("click", () => {
    if (!confirm("Delete this journal entry? This cannot be undone.")) return;
    journalSave(journalAll().filter(x => x.id !== e.id)); jEditing = null; ed.hidden = true; journalRender(); renderReadiness();
  });
  scene.setLit(isMP(e.path) ? MP_CENTRES.map(c => c.key) : [p.from, p.to], isMP(e.path) ? [] : [+e.path]);
  ed.scrollIntoView({ block: "start", behavior: "smooth" });
}
function journalCollect(e) {
  const ed = $("#j-editor");
  for (const k of ["date", "location", "materialsOther", "tools", "state", "conditions", "intention", "words", "visual", "met", "experience", "gift", "body", "virtue", "vice"]) { const el = $(`[name=${k}]`, ed); if (el) e[k] = el.value; }
  { const v = $("[name=path]", ed).value; e.path = v === "mp" ? "mp" : +v; } e.duration = +$("[name=duration]", ed).value || 0;
  e.materials = $$("[name=materials]:checked", ed).map(x => x.value);
  e.results = {};
  $$(".result-row", ed).forEach(row => { const on = $(".r-state.on", row); const note = $(".r-note", row).value.trim(); if (on || note) e.results[row.dataset.kind] = { state: on ? on.dataset.s : "", note }; });
  e.protection = $$("[name=protection]:checked", ed).map(x => x.value);
  e.grounded = $("[name=grounded]", ed).checked; e.ready = $("[name=ready]", ed).checked;
  for (const k of ["moodBefore", "moodAfter", "difficulty"]) { const on = $(`.scale[data-name=${k}] button.on`, ed); e[k] = on ? +on.dataset.v : null; }
}
function journalRender() {
  let list = journalAll().slice();
  const f = jFilter.value; if (f) list = list.filter(e => String(e.path) === f);
  const s = jSort.value;
  list.sort((a, b) => s === "oldest" ? (a.date < b.date ? -1 : 1) : s === "path" ? (b.path - a.path || (a.date < b.date ? 1 : -1)) : (a.date < b.date ? 1 : -1));
  const all = journalAll();
  const worked = new Set(all.map(e => +e.path));
  const lastAny = all.map(e => e.date).sort().pop();
  $("#j-summary").innerHTML = `
    <div class="j-stat"><b>${all.length}</b><span>entries</span></div>
    <div class="j-stat"><b>${worked.size}</b><span>of 22 paths</span></div>
    <div class="j-stat"><b>${lastAny ? Math.floor((Date.now() - new Date(lastAny).getTime()) / 864e5) : "—"}</b><span>days since last</span></div>
    <div class="j-paths">${SERPENT_ORDER.map(n => `<span class="jp ${worked.has(n) ? "on" : ""}" style="--pc:${PATH_BY_N[n].color}" title="Path ${n} ${PATH_BY_N[n].name}${worked.has(n) ? " · worked" : ""}">${n}</span>`).join("")}</div>`;
  const box = $("#j-list");
  if (!list.length) { box.innerHTML = `<p class="note center">No entries${f ? " for this path" : ""} yet. Finish a guided pathworking and press “Log this session”, or add one by hand.</p>`; return; }
  box.innerHTML = list.map(e => {
    const p = PINFO(e.path);
    const prot = PROTECTION_STEPS.filter(s => e.protection?.includes(s.key)).length;
    return `<article class="j-entry" data-id="${e.id}">
      <div class="j-row"><span class="dot" style="background:${p.color}"></span><strong>${isMP(e.path) ? "Middle Pillar" : `Path ${e.path} · ${esc(p.name)}`} <span class="heb">${esc(p.letter)}</span></strong><span class="j-date">${fmtDate(e.date)}</span></div>
      <div class="j-meta">${e.duration ? `${e.duration} min · ` : ""}protection ${prot}/${PROTECTION_STEPS.length}${e.grounded ? " · grounded" : ""}${e.moodBefore && e.moodAfter ? ` · mood ${e.moodBefore}→${e.moodAfter}` : ""}${e.effects?.length ? ` · ${e.effects.length} effect${e.effects.length === 1 ? "" : "s"}` : ""}${e.ready ? ' · <span class="ok">ready</span>' : ""}</div>
      ${e.experience ? `<p class="j-text">${esc(e.experience).slice(0, 220)}${e.experience.length > 220 ? "…" : ""}</p>` : ""}
      ${e.results && Object.keys(e.results).length ? `<div class="j-results">${Object.entries(e.results).filter(([, v]) => v.state).map(([k, v]) => `<span class="rs ${v.state}">${esc(k)} ${v.state === "better" ? "▲" : v.state === "worse" ? "▼" : "•"}</span>`).join("")}</div>` : ""}
      ${e.effects?.length ? `<div class="j-effects">${e.effects.slice(-3).map(f => `<span><b>${esc(f.kind)}</b> ${fmtDay(f.date)}: ${esc(f.text).slice(0, 90)}</span>`).join("")}</div>` : ""}
    </article>`;
  }).join("");
  $$(".j-entry", box).forEach(a => a.addEventListener("click", () => { const e = journalAll().find(x => x.id === a.dataset.id); if (e) journalEdit(structuredClone(e)); }));
}
$("#j-new").addEventListener("click", () => journalEdit(blankEntry()));
$("#g-log").addEventListener("click", () => { const e = entryFromGuide(); setMode("journal"); journalEdit(e); });

function download(name, text, type) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("#j-export").addEventListener("click", () => download(`pathworking-journal-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: "pathworking", version: 1, exported: new Date().toISOString(), entries: journalAll() }, null, 2), "application/json"));
$("#j-export-md").addEventListener("click", () => {
  const md = ["# Pathworking journal"].concat(journalAll().sort((a, b) => a.date < b.date ? -1 : 1).map(e => {
    const p = PINFO(e.path);
    const L = [`## ${fmtDate(e.date)} — ${isMP(e.path) ? "Middle Pillar exercise" : `Path ${e.path} · ${p.letter} ${p.name} (${SEPH_BY_KEY[p.to].name} → ${SEPH_BY_KEY[p.from].name})`}`, ""];
    if (e.duration) L.push(`- Duration: ${e.duration} min`);
    if (e.location) L.push(`- Place: ${e.location}`);
    if (e.state) L.push(`- State before: ${e.state}`);
    if (e.conditions) L.push(`- Conditions: ${e.conditions}`);
    if (e.materials?.length || e.materialsOther) L.push(`- Materials: ${[...e.materials, e.materialsOther].filter(Boolean).join("; ")}`);
    if (e.tools) L.push(`- Tools: ${e.tools}`);
    L.push(`- Protection: ${PROTECTION_STEPS.filter(s => e.protection?.includes(s.key)).map(s => s.label).join("; ") || "none recorded"}`);
    if (e.intention) L.push(`- Intention: ${e.intention}`);
    if (e.words) L.push(`- Words vibrated: ${e.words}`);
    if (e.visual) L.push(`- Visualizations: ${e.visual}`);
    if (e.met) L.push(`- Met: ${e.met}`);
    if (e.gift) L.push(`- Given: ${e.gift}`);
    if (e.moodBefore) L.push(`- Mood: ${e.moodBefore} → ${e.moodAfter} · intensity ${e.difficulty}`);
    if (e.body) L.push(`- Body afterwards: ${e.body}`);
    L.push(`- Grounded: ${e.grounded ? "yes" : "no"} · Ready to proceed: ${e.ready ? "yes" : "no"}`);
    if (e.experience) L.push("", "### The journey", "", e.experience);
    if (e.effects?.length) L.push("", "### Effects in reality", "", ...e.effects.map(f => `- ${f.date} · ${f.kind}: ${f.text}`));
    if (e.results && Object.keys(e.results).length) L.push("", "### Results by category", "", ...Object.entries(e.results).map(([k, v]) => `- ${k}: ${v.state || "—"}${v.note ? ` — ${v.note}` : ""}`));
    if (e.virtue || e.vice) L.push("", "### Integration", "", e.virtue ? `- Virtue showed: ${e.virtue}` : "", e.vice ? `- Vice faced: ${e.vice}` : "");
    return L.filter(x => x !== undefined).join("\n");
  })).join("\n\n");
  download(`pathworking-journal-${new Date().toISOString().slice(0, 10)}.md`, md, "text/markdown");
});
$("#j-import").addEventListener("change", async ev => {
  const file = ev.target.files?.[0]; if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const incoming = Array.isArray(data) ? data : data.entries;
    if (!Array.isArray(incoming)) throw new Error("not a journal export");
    const list = journalAll(); const ids = new Set(list.map(e => e.id)); let added = 0;
    for (const e of incoming) { if (e && e.id && e.date && e.path && !ids.has(e.id)) { list.push(e); ids.add(e.id); added++; } }
    journalSave(list); journalRender(); renderReadiness(); toast(`Imported ${added} new entr${added === 1 ? "y" : "ies"}`);
  } catch { toast("That file is not a Pathworking journal export"); }
  ev.target.value = "";
});

guideLoad(+guideSel.value);
journalRender();

/* ───────────── HISTORY tab ───────────── */
{
  $("#app-version").textContent = `v${APP_VERSION}`;
  $("#hist-version").textContent = `v${APP_VERSION} · ${CHANGELOG[0].date}`;
  const hf = $("#hist-filter");
  const render = () => {
    const f = hf.value;
    $("#hist-list").innerHTML = CHANGELOG.map(r => {
      const items = r.items.filter(i => !f || i.type === f);
      if (!items.length) return "";
      const counts = Object.keys(TYPE_LABELS).map(t => [t, r.items.filter(i => i.type === t).length]).filter(([, n]) => n);
      return `<article class="hist-rel${r.version === APP_VERSION ? " current" : ""}">
        <div class="hist-head"><span class="hist-ver">v${esc(r.version)}</span><strong>${esc(r.title)}</strong><span class="hist-date">${esc(r.date)}</span></div>
        <div class="hist-counts">${counts.map(([t, n]) => `<span class="tag tag-${t}">${n} ${esc(TYPE_LABELS[t].toLowerCase())}</span>`).join("")}</div>
        <ul class="hist-items">${items.map(i => `<li><span class="tag tag-${i.type}">${esc(TYPE_LABELS[i.type])}</span><span>${esc(i.text)}</span></li>`).join("")}</ul>
      </article>`;
    }).join("") || `<p class="note center">Nothing of that kind yet.</p>`;
  };
  hf.addEventListener("change", render);
  render();
}

/* ───────────── share / install / offline ───────────── */
$("#share-btn").addEventListener("click", async () => {
  const url = location.href.split("#")[0];
  const data = { title: "Pathworking — Tree of Life", text: "A 3D Tree of Life for Kabbalistic pathworking: Lightning Flash, Serpent of Wisdom, and the 72 Names.", url };
  try {
    if (navigator.share) { await navigator.share(data); return; }
  } catch (err) { if (err?.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("Link copied — send it to anyone"); }
  catch { prompt("Copy this link:", url); }
});

let installPrompt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; $("#install-btn").hidden = false; });
$("#install-btn").addEventListener("click", async () => {
  if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; $("#install-btn").hidden = true; return; }
  toast("In Safari: Share → Add to Home Screen");
});
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
if (isIOS && !standalone) { $("#install-btn").hidden = false; }

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* ───────────── start ───────────── */
applyLayout();
setMode(store.get("mode", "tree"));
if (!isWide() && !store.get("seen", false)) {
  // first visit on a phone: start with the sheet lowered so the Tree is visible
  setCollapsed(true);
  store.set("seen", true);
}
gripHint();
updateViewport();
