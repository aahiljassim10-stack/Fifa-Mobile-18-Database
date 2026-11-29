(() => {
"use strict";

const $ = s => document.querySelector(s);
const db = () => typeof players !== "undefined" && Array.isArray(players) ? players : [];
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem("fm18x-" + key)) ?? fallback; }
  catch { return fallback; }
};
const save = (key, value) => localStorage.setItem("fm18x-" + key, JSON.stringify(value));
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));
const findPlayer = id => db().find(p => String(p.id) === String(id));
const playerInfo = p => `${p.name} · ${p.ovr ?? "?"} OVR · ${p.pos ?? "?"}`;
const playerImage = p => p?.card
  ? `<img src="${esc(p.card)}" alt="" loading="lazy" style="width:48px;height:62px;object-fit:contain">`
  : "";
const playerCard = p => `<div class="fx-card fx-player">${playerImage(p)}<div><b>${esc(p.name)}</b><small>${esc(playerInfo(p))}</small></div></div>`;

const style = document.createElement("style");
style.textContent = `
#fm18FeatureNav{margin-top:14px}
#fm18FeaturePanel{display:none;padding:20px 0 36px}
#fm18FeaturePanel.active{display:block}
.fx-head{margin-bottom:18px}.fx-head h2{font-size:25px;margin:0 0 5px}
.fx-muted{font-size:11px;color:var(--muted,#8995a8)}
.fx-card{background:var(--panel,#101827);border:1px solid var(--line,#253146);border-radius:10px;padding:14px;margin-bottom:12px}
.fx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
.fx-row{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.fx-btn,.fx-input,.fx-select{box-sizing:border-box;background:var(--panel2,#151f30);border:1px solid var(--line,#253146);color:var(--text,#eef3fb);border-radius:7px;padding:10px;font:12px Arial;min-height:38px}
.fx-btn{cursor:pointer;font-weight:700}.fx-btn.primary{border-color:var(--cyan,#52d6e8);color:var(--cyan,#52d6e8)}
.fx-input,.fx-select{width:100%;min-width:0}.fx-player{display:flex;align-items:center;gap:10px}
.fx-player b{display:block;font-size:12px}.fx-player small{display:block;font-size:10px;color:var(--muted,#8995a8)}
.fx-tile{padding:16px;border:1px solid var(--line,#253146);border-radius:9px;cursor:pointer;background:var(--panel,#101827)}
.fx-tile b{display:block;font-size:16px;margin-bottom:5px}.fx-tile span{font-size:11px;color:var(--muted,#8995a8)}
.fx-slots{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.fx-slot{padding:9px;text-align:center;border:1px dashed #52647a;border-radius:8px}
.fx-slot strong{display:block;color:var(--cyan,#52d6e8);font-size:17px}
.fx-slot input{width:100%;box-sizing:border-box;background:transparent;color:var(--text,#fff);border:0;border-bottom:1px solid #52647a;padding:7px 0;font-size:10px;outline:none}
.fx-table{width:100%;border-collapse:collapse;font-size:11px}.fx-table td,.fx-table th{padding:8px;border-bottom:1px solid var(--line,#253146);text-align:left}
@media(max-width:600px){.fx-slots{grid-template-columns:repeat(2,1fr)}}
`;
document.head.appendChild(style);

const nav = document.createElement("div");
nav.id = "fm18FeatureNav";
nav.innerHTML = `<div class="side-label">FM18 TOOLS</div>` + [
  ["home","⌂","Home hub"],["all","▦","All players"],["compare","⇄","Compare players"],
  ["favorites","☆","Favourites"],["squad","⚽","Squad builder"],["events","✦","Events archive"],
  ["filters","☷","Advanced filters"],["calculator","＋","OVR calculator"],
  ["random","⚄","Random player"],["recent","◷","Recently viewed"]
].map(([id,icon,label]) => `<button class="nav fx-nav" data-fx="${id}"><span>${icon}</span>${label}</button>`).join("");

const sidebar = $(".sidebar");
if (sidebar) sidebar.appendChild(nav);
const panel = document.createElement("section");
panel.id = "fm18FeaturePanel";
const main = $(".main");
if (main) main.insertBefore(panel, $(".toolbar"));

const titles = {
  home:"FM18 HOME HUB", all:"ALL PLAYERS", compare:"PLAYER COMPARISON",
  favorites:"FAVOURITE PLAYERS", squad:"SQUAD BUILDER", events:"EVENTS ARCHIVE",
  filters:"ADVANCED FILTERS", calculator:"OVR CALCULATOR",
  random:"RANDOM PLAYER", recent:"RECENTLY VIEWED"
};
let current = "home";
let squad = read("squad", {});
let compareIds = read("compare", []);

function layout(subtitle, html) {
  panel.innerHTML = `<div class="fx-head"><h2>${titles[current]}</h2><div class="fx-muted">${subtitle}</div></div>${html}`;
}
function tile(id, title, description) {
  return `<div class="fx-tile" data-go="${id}"><b>${title}</b><span>${description}</span></div>`;
}
function show(name) {
  current = name;
  panel.classList.add("active");
  [".hero",".toolbar",".results-head","#grid",".pagination","footer"].forEach(selector => {
    const el = $(selector);
    if (el) el.style.display = "none";
  });
  document.querySelectorAll(".fx-nav").forEach(b => b.classList.toggle("active", b.dataset.fx === name));
  render();
}
function showDatabase() {
  panel.classList.remove("active");
  [".hero",".toolbar",".results-head","#grid",".pagination","footer"].forEach(selector => {
    const el = $(selector);
    if (el) el.style.display = "";
  });
  const allButton = $('[data-tab="all"]');
  if (allButton) allButton.click();
}
function home() {
  layout("Your FIFA Mobile 18 database command centre.", `
    <div class="fx-card"><div class="fx-muted">PLAYERS IN DATABASE</div>
      <div style="font-size:38px;font-weight:900;color:var(--cyan)">${db().length.toLocaleString()}</div>
    </div>
    <div class="fx-grid">
      ${tile("all","All players","Return to the complete player database")}
      ${tile("compare","Compare players","Compare two player cards")}
      ${tile("squad","Squad builder","Build and save your starting XI")}
      ${tile("favorites","Favourites","Your saved players")}
      ${tile("events","Events archive","Browse event cards")}
      ${tile("filters","Advanced filters","Find players by their attributes")}
      ${tile("calculator","OVR calculator","Estimate an average rating")}
      ${tile("random","Random player","Discover a player")}
      ${tile("recent","Recently viewed","See recently opened players")}
    </div>`);
  panel.querySelectorAll("[data-go]").forEach(b => b.onclick = () => b.dataset.go === "all" ? showDatabase() : show(b.dataset.go));
}
function compare() {
  const oldA = findPlayer(compareIds[0]), oldB = findPlayer(compareIds[1]);
  layout("Enter two exact player names, then compare their ratings.", `
    <div class="fx-card fx-grid">
      <input class="fx-input" id="fxCompareA" placeholder="First player" value="${esc(oldA?.name || "")}">
      <input class="fx-input" id="fxCompareB" placeholder="Second player" value="${esc(oldB?.name || "")}">
    </div>
    <button class="fx-btn primary" id="fxCompareRun">Compare</button><div id="fxCompareResult" style="margin-top:12px"></div>`);
  $("#fxCompareRun").onclick = () => {
    const a = db().find(p => p.name.toLowerCase() === $("#fxCompareA").value.trim().toLowerCase());
    const b = db().find(p => p.name.toLowerCase() === $("#fxCompareB").value.trim().toLowerCase());
    if (!a || !b) { $("#fxCompareResult").textContent = "Player not found. Enter the exact player names."; return; }
    compareIds = [a.id,b.id]; save("compare",compareIds);
    const stats = ["pace","shooting","passing","dribbling","defending","physical"];
    $("#fxCompareResult").innerHTML = `<div class="fx-grid">${playerCard(a)}${playerCard(b)}</div>
      <div class="fx-card"><table class="fx-table"><tr><th>STAT</th><th>${esc(a.name)}</th><th>${esc(b.name)}</th></tr>
      <tr><td>OVR</td><td>${a.ovr ?? "—"}</td><td>${b.ovr ?? "—"}</td></tr>
      ${stats.map(k=>`<tr><td>${k.toUpperCase()}</td><td>${a.stats?.[k] ?? "—"}</td><td>${b.stats?.[k] ?? "—"}</td></tr>`).join("")}</table></div>`;
  };
}
function favorites() {
  const list = read("favorites",[]).map(findPlayer).filter(Boolean);
  layout(`${list.length} saved players.`, `<div class="fx-grid">${list.length ? list.map(p=>`
    <div class="fx-card">${playerCard(p)}<button class="fx-btn" data-remove="${esc(p.id)}">Remove</button></div>`).join("")
    : `<div class="fx-card fx-muted">No favourites saved yet. Open a player card and use Add to favourites.</div>`}</div>`);
  panel.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{
    save("favorites",read("favorites",[]).filter(id=>String(id)!==b.dataset.remove)); favorites();
  });
}
const formations = {
  "4-3-3":["GK","LB","CB","CB","RB","CM","CM","CM","LW","ST","RW"],
  "4-4-2":["GK","LB","CB","CB","RB","LM","CM","CM","RM","ST","ST"],
  "4-2-3-1":["GK","LB","CB","CB","RB","CDM","CDM","LM","CAM","RM","ST"],
  "3-5-2":["GK","CB","CB","CB","LM","CM","CDM","CM","RM","ST","ST"]
};
function updateAverage() {
  const selected = Object.values(squad).map(findPlayer).filter(Boolean);
  const average = selected.length ? Math.round(selected.reduce((sum,p)=>sum+(Number(p.ovr)||0),0)/selected.length) : "—";
  if ($("#fxSquadAverage")) $("#fxSquadAverage").textContent = `Squad average: ${average} · ${selected.length}/11 players`;
}
function squadPage() {
  const formation = read("formation","4-3-3"), positions = formations[formation] || formations["4-3-3"];
  layout("Choose a formation and enter exact player names. Your squad is saved on this device.", `
    <div class="fx-card fx-row"><select class="fx-select" id="fxFormation" style="max-width:160px">
      ${Object.keys(formations).map(f=>`<option ${f===formation?"selected":""}>${f}</option>`).join("")}
    </select><button class="fx-btn" id="fxClearSquad">Clear squad</button></div>
    <div class="fx-slots">${positions.map((pos,i)=>{const p=findPlayer(squad[i]);return `
      <div class="fx-slot"><strong>${pos}</strong><input data-slot="${i}" placeholder="Player name" value="${esc(p?.name||"")}">
      <small>${p?esc(p.ovr+" OVR"):"Empty"}</small></div>`;}).join("")}</div>
    <div class="fx-card" id="fxSquadAverage" style="margin-top:12px"></div>`);
  $("#fxFormation").onchange=()=>{save("formation",$("#fxFormation").value);squad={};save("squad",squad);squadPage();};
  panel.querySelectorAll("[data-slot]").forEach(input=>input.onchange=()=>{
    const p=db().find(x=>x.name.toLowerCase()===input.value.trim().toLowerCase());
    if(p) squad[input.dataset.slot]=p.id; else delete squad[input.dataset.slot];
    save("squad",squad);
    input.nextElementSibling.textContent=p?`${p.ovr} OVR`:"No match";
    updateAverage();
  });
  $("#fxClearSquad").onclick=()=>{squad={};save("squad",squad);squadPage();};
  updateAverage();
}
function events() {
  const groups = {};
  db().forEach(p=>{if(p.event) groups[p.event]=(groups[p.event]||0)+1;});
  const entries = Object.entries(groups).sort((a,b)=>a[0].localeCompare(b[0]));
  layout(`${entries.length} events found in the database.`, `<div class="fx-grid">${entries.length ? entries.map(([name,count])=>`
    <div class="fx-card"><b>${esc(name)}</b><p class="fx-muted">${count} cards</p><button class="fx-btn" data-event="${esc(name)}">View cards</button></div>`).join("")
    : `<div class="fx-card fx-muted">No event information found in the player data.</div>`}</div><div id="fxEventResults" class="fx-grid"></div>`);
  panel.querySelectorAll("[data-event]").forEach(b=>b.onclick=()=>{
    $("#fxEventResults").innerHTML=db().filter(p=>p.event===b.dataset.event).slice(0,100).map(playerCard).join("");
  });
}
function filters() {
  const keys=["event","club","boost","pos","rarity"];
  layout("Filter the database by player details and OVR.", `<div class="fx-card fx-grid">
    ${keys.map(k=>`<div><label class="fx-muted">${k.toUpperCase()}</label><select class="fx-select" id="fx_${k}"><option value="">Any</option>
      ${[...new Set(db().map(p=>p[k]).filter(Boolean))].sort().map(v=>`<option>${esc(v)}</option>`).join("")}</select></div>`).join("")}
    <div><label class="fx-muted">MIN OVR</label><input class="fx-input" type="number" id="fx_min"></div>
    <div><label class="fx-muted">MAX OVR</label><input class="fx-input" type="number" id="fx_max"></div>
  </div><div class="fx-row"><button class="fx-btn primary" id="fxFilterRun">Apply filters</button><button class="fx-btn" id="fxFilterReset">Reset</button></div>
  <div id="fxFilterResults" class="fx-grid" style="margin-top:12px"></div>`);
  $("#fxFilterRun").onclick=()=>{
    const result=db().filter(p=>keys.every(k=>!$("#fx_"+k).value||String(p[k]||"")===$("#fx_"+k).value)
      &&(!$("#fx_min").value||(Number(p.ovr)||0)>=Number($("#fx_min").value))
      &&(!$("#fx_max").value||(Number(p.ovr)||0)<=Number($("#fx_max").value)));
    $("#fxFilterResults").innerHTML=`<div class="fx-muted" style="grid-column:1/-1">${result.length.toLocaleString()} matches · showing up to 100</div>`+result.slice(0,100).map(playerCard).join("");
  };
  $("#fxFilterReset").onclick=()=>{panel.querySelectorAll("select,input").forEach(el=>el.value="");$("#fxFilterResults").innerHTML="";};
}
function calculator() {
  const stats=["pace","shooting","passing","dribbling","defending","physical"];
  layout("Enter attributes to calculate their average. This is an estimate, not EA's official OVR formula.", `
    <div class="fx-card fx-grid">${stats.map(k=>`<div><label class="fx-muted">${k.toUpperCase()}</label><input class="fx-input" type="number" min="1" max="200" id="fxstat_${k}" placeholder="Rating"></div>`).join("")}</div>
    <div class="fx-card"><div class="fx-muted">ESTIMATED AVERAGE</div><div id="fxCalcResult" style="font-size:35px;font-weight:900;color:var(--cyan)">—</div>
    <button class="fx-btn primary" id="fxCalculate">Calculate</button> <button class="fx-btn" id="fxCalcClear">Clear</button></div>`);
  $("#fxCalculate").onclick=()=>{
    const values=stats.map(k=>$("#fxstat_"+k).value).filter(v=>v!=="").map(Number).filter(Number.isFinite);
    $("#fxCalcResult").textContent=values.length?`${Math.round(values.reduce((a,b)=>a+b,0)/values.length)} OVR (estimate)`:"Enter at least one stat";
  };
  $("#fxCalcClear").onclick=()=>{stats.forEach(k=>$("#fxstat_"+k).value="");$("#fxCalcResult").textContent="—";};
}
function randomPlayer() {
  layout("Discover a random player from the full database.", `<div class="fx-card"><div id="fxRandomResult" class="fx-muted" style="min-height:75px">Press the button to pick a player.</div>
    <button class="fx-btn primary" id="fxPickRandom">Pick random player</button></div>`);
  $("#fxPickRandom").onclick=()=>{
    const p=db()[Math.floor(Math.random()*db().length)];
    $("#fxRandomResult").innerHTML=p?playerCard(p):"No players loaded.";
  };
}
function recent() {
  const list=read("recent",[]).map(findPlayer).filter(Boolean);
  layout(`${list.length} recently viewed players.`, `<div class="fx-grid">${list.length?list.map(playerCard).join(""):`<div class="fx-card fx-muted">Open player cards to build your history.</div>`}</div>
    <button class="fx-btn" id="fxClearRecent">Clear history</button>`);
  $("#fxClearRecent").onclick=()=>{save("recent",[]);recent();};
}
const views={home,compare,favorites,squad:squadPage,events,filters,calculator,random:randomPlayer,recent};
function render() {
  if(!db().length){layout("Waiting for players.json to load.",`<div class="fx-card fx-muted">The tools will appear when the player database has loaded.</div>`);return;}
  (views[current]||home)();
}
nav.addEventListener("click",e=>{
  const b=e.target.closest("[data-fx]");
  if(!b)return;
  if(b.dataset.fx==="all")showDatabase();else show(b.dataset.fx);
});

// Restore the database view before the original app.js tab handler runs.
document.addEventListener("click",e=>{
  const tab=e.target.closest("[data-tab]");
  if(tab && panel.classList.contains("active")){
    panel.classList.remove("active");
    [".hero",".toolbar",".results-head","#grid",".pagination","footer"].forEach(s=>{const el=$(s);if(el)el.style.display="";});
  }
},true);

// Track recently opened players and add a favourite action to the player modal.
const modalContent=$("#modalContent");
function addModalTools(){
  const modal=$("#modal");
  if(!modal || !modal.classList.contains("show") || !modalContent)return;
  const heading=modalContent.querySelector("h2");
  if(!heading || modalContent.querySelector(".fx-modal-tools"))return;
  const p=db().find(x=>x.name===heading.textContent);
  if(!p)return;
  const history=read("recent",[]).filter(id=>String(id)!==String(p.id));
  history.unshift(p.id);save("recent",history.slice(0,30));
  const tools=document.createElement("div");
  tools.className="fx-modal-tools fx-row";
  tools.style.marginTop="12px";
  tools.innerHTML=`<button class="fx-btn primary" id="fxModalFav">${read("favorites",[]).some(id=>String(id)===String(p.id))?"★ Remove favourite":"☆ Add to favourites"}</button>
    <button class="fx-btn" id="fxModalCompare">Add to comparison</button>`;
  const target=modalContent.querySelector(".detail>div:last-child")||modalContent;
  target.appendChild(tools);
  $("#fxModalFav").onclick=()=>{
    let list=read("favorites",[]);
    list=list.some(id=>String(id)===String(p.id))?list.filter(id=>String(id)!==String(p.id)):[p.id,...list];
    save("favorites",list);
    $("#fxModalFav").textContent=list.some(id=>String(id)===String(p.id))?"★ Remove favourite":"☆ Add to favourites";
  };
  $("#fxModalCompare").onclick=()=>{
    compareIds=[...compareIds.filter(id=>String(id)!==String(p.id)),p.id].slice(-2);
    save("compare",compareIds);
    $("#fxModalCompare").textContent="Added to comparison";
  };
}
if(modalContent)new MutationObserver(addModalTools).observe(modalContent,{childList:true,subtree:true});

show("home");
const wait=setInterval(()=>{
  if(db().length){clearInterval(wait);render();}
},250);
setTimeout(()=>clearInterval(wait),20000);
})();
(() => {
  const removeEvents = () => {
    document.querySelectorAll('[data-fx="events"], [data-go="events"]')
      .forEach(el => el.remove());
  };
  removeEvents();
  new MutationObserver(removeEvents).observe(document.body, {
    childList: true,
    subtree: true
  });
})();
