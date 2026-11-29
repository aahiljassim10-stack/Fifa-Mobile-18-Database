/* FIFA MOBILE 18 CARD CREATOR */
(() => {
"use strict";
if(window.__FM18CC__)return;
window.__FM18CC__=true;

const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const db=()=>{try{return typeof players!=="undefined"&&Array.isArray(players)?players:[]}catch(e){return[]}};
const state={list:[],selected:"",bg:null,render:null,x:50,y:46,scale:1,drag:null};
const REPO="https://api.github.com/repos/aahiljassim10-stack/Fifa-Mobile-18-Database/git/trees/main?recursive=1";

const css=`
#fm18CCOpen{width:100%;margin-top:8px;text-align:left}
#fm18CC{display:none;position:fixed;inset:0;z-index:999999;overflow:auto;background:#080e19;color:#f3f6fb;font-family:inherit}
#fm18CC.open{display:block}#fm18CC *{box-sizing:border-box}
#fm18CC .cc-shell{max-width:1200px;margin:auto;padding:15px}
#fm18CC .cc-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
#fm18CC h2{font-size:23px;margin:0}#fm18CC .cc-muted{font-size:11px;color:#9aabc0;line-height:1.5}
#fm18CC .cc-layout{display:grid;grid-template-columns:minmax(260px,350px) minmax(260px,1fr);gap:15px;align-items:start}
#fm18CC .cc-panel{background:#111c2c;border:1px solid #2b3c52;border-radius:11px;padding:12px;margin-bottom:11px}
#fm18CC label{display:block;color:#aebbd0;font-size:11px;margin:9px 0 5px}
#fm18CC input,#fm18CC select,#fm18CC button{font:inherit}
#fm18CC input,#fm18CC select{width:100%;min-height:37px;padding:8px;background:#0a1422;color:#f3f6fb;border:1px solid #354963;border-radius:7px}
#fm18CC button{padding:9px 11px;background:#1b2b41;color:#f3f6fb;border:1px solid #405673;border-radius:7px;font-weight:700;cursor:pointer}
#fm18CC button.primary{background:#08778e;border-color:#20b6cf}
#fm18CC .cc-row{display:flex;gap:7px;align-items:center}
#fm18CC .cc-row>*{flex:1;min-width:0}
#fm18CC .cc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-height:240px;overflow:auto;margin-top:8px}
#fm18CC .cc-tile{padding:4px!important;background:#091321!important;min-width:0}
#fm18CC .cc-tile img{width:100%;height:75px;object-fit:contain;display:block}
#fm18CC .cc-tile small{display:block;font-size:9px;color:#9aabc0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#fm18CC .cc-tile.sel{outline:2px solid #22bad2}
#fm18CC .cc-stage{display:flex;justify-content:center;padding:12px;background:#050b13;border:1px solid #26384e;border-radius:11px;min-height:480px}
#fm18CC canvas{width:min(100%,390px);height:auto;object-fit:contain;touch-action:none;background:#142033;border-radius:6px}
#fm18CC .cc-note{font-size:10px;color:#9aabc0;line-height:1.5;margin-top:7px}
@media(max-width:760px){#fm18CC .cc-layout{grid-template-columns:1fr}#fm18CC .cc-stage{min-height:0}#fm18CC canvas{width:min(100%,350px)}}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

function mount(){
 const side=$(".sidebar");
 if(side&&!$("#fm18CCOpen")){
  const b=document.createElement("button");
  b.id="fm18CCOpen";b.className="nav";
  b.innerHTML="<span>✎</span> Card Creator";
  b.onclick=open;side.appendChild(b);
 }
 if($("#fm18CC"))return;
 const root=document.createElement("div");root.id="fm18CC";
 root.innerHTML=`
 <div class="cc-shell">
 <div class="cc-head"><div><h2>FIFA MOBILE 18 · CARD CREATOR</h2><div class="cc-muted">Create your own custom FIFA Mobile 18 card.</div></div><button id="ccClose">✕ CLOSE</button></div>
 <div class="cc-layout"><div>
 <section class="cc-panel"><b>1 · CARD BACKGROUND</b>
 <label>Search database card artwork</label><input id="ccSearch" placeholder="Search player, event, folder or ID">
 <div class="cc-note" id="ccCount">Loading artwork…</div><div class="cc-grid" id="ccTiles"></div></section>
 <section class="cc-panel"><b>2 · PLAYER RENDER</b>
 <label>Choose a database player</label><select id="ccPlayer"><option value="">Select player…</option></select>
 <div class="cc-note">Upload a separate transparent render to position it independently.</div>
 <label>Add your own render (PNG / JPG / WEBP)</label><input id="ccUpload" type="file" accept="image/png,image/jpeg,image/webp">
 <label>Or use an image URL</label><div class="cc-row"><input id="ccUrl" placeholder="Image URL"><button id="ccUseUrl">ADD</button></div>
 <label>Render size</label><input id="ccScale" type="range" min=".25" max="1.8" step=".01" value="1">
 <div class="cc-row"><button id="ccCenter">CENTER</button><button id="ccRemove">REMOVE RENDER</button></div>
 </section>
 <section class="cc-panel"><b>3 · EDIT CARD DETAILS</b>
 <div class="cc-row"><div><label>OVR</label><input id="ccOvr" type="number" min="1" max="199" value="99"></div><div><label>Position</label><input id="ccPos" value="ST" maxlength="5"></div></div>
 <label>Player name</label><input id="ccName" value="YOUR PLAYER" maxlength="28">
 <label>Club</label><input id="ccClub" list="ccClubList" placeholder="Choose or type club"><datalist id="ccClubList"></datalist>
 <label>Country</label><input id="ccCountry" list="ccCountryList" placeholder="Choose or type country"><datalist id="ccCountryList"></datalist>
 <label>Event label</label><input id="ccEvent" placeholder="CUSTOM CARD">
 <div class="cc-row" style="margin-top:12px"><button class="primary" id="ccDownload">DOWNLOAD PNG</button><button id="ccReset">RESET</button></div>
 </section></div>
 <div><div class="cc-stage"><canvas id="ccCanvas" width="700" height="980"></canvas></div>
 <div class="cc-note">Drag the render around the preview. The creator keeps your site's selected font and does not change your theme.</div></div>
 </div></div>`;
 document.body.appendChild(root);bind();
}

function addAsset(path,label){
 if(!path||state.list.some(x=>x.path===path))return;
 state.list.push({path,label:label||path.split("/").pop()});
}
async function loadAssets(){
 db().forEach(p=>addAsset(p.card,p.name||p.event||p.id));
 try{
  const res=await fetch(REPO);
  if(!res.ok)throw Error();
  const tree=await res.json();
  tree.tree.filter(x=>x.type==="blob"&&/^assets\/(cards_full|events_cards)\/.*\.(webp|png|jpg|jpeg)$/i.test(x.path))
  .forEach(x=>addAsset(x.path,x.path.split("/").slice(-2).join(" · ")));
 }catch(e){}
 state.list.sort((a,b)=>a.label.localeCompare(b.label));
 $("#ccCount").textContent=state.list.length.toLocaleString()+" card images found";
 drawTiles();
}
function populate(){
 const ps=db(),sel=$("#ccPlayer");
 if(!sel||sel.options.length>1)return;
 ps.forEach((p,i)=>sel.add(new Option(`${p.name||"Unknown"} · ${p.ovr??"?"} OVR · ${p.pos||""}`,String(i))));
 const clubs=[...new Set(ps.map(p=>p.club).filter(Boolean))].sort();
 const countries=[...new Set(ps.map(p=>p.country||p.nation||p.nationality).filter(Boolean))].sort();
 $("#ccClubList").innerHTML=clubs.map(v=>`<option value="${esc(v)}">`).join("");
 $("#ccCountryList").innerHTML=countries.map(v=>`<option value="${esc(v)}">`).join("");
}
function drawTiles(){
 const q=($("#ccSearch")?.value||"").toLowerCase(),host=$("#ccTiles");if(!host)return;
 const matches=state.list.filter(x=>(x.label+" "+x.path).toLowerCase().includes(q));
 $("#ccCount").textContent=`Showing ${Math.min(matches.length,600)} of ${state.list.length} card images`;
 host.innerHTML=matches.slice(0,600).map(x=>`<button class="cc-tile ${state.selected===x.path?"sel":""}" data-path="${esc(x.path)}"><img loading="lazy" src="${esc(x.path)}"><small>${esc(x.label)}</small></button>`).join("")||"<div class='cc-note'>No matching artwork.</div>";
 host.querySelectorAll("[data-path]").forEach(b=>b.onclick=()=>choose(b.dataset.path));
}
function img(src){return new Promise((ok,no)=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=no;i.src=src;});}
async function choose(path){
 state.selected=path;drawTiles();
 try{state.bg=await img(path);draw();}
 catch(e){alert("Could not load that background. Try another card.");}
}
async function setRender(src){
 try{state.render=await img(src);state.x=50;state.y=47;state.scale=1;$("#ccScale").value=1;draw();}
 catch(e){alert("Could not load that render. Try PNG, JPG or WEBP.");}
}
const val=id=>$("#"+id)?.value||"";
function draw(){
 const c=$("#ccCanvas");if(!c)return;
 const x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);
 x.fillStyle="#17263a";x.fillRect(0,0,c.width,c.height);
 if(state.bg)x.drawImage(state.bg,0,0,c.width,c.height);
 else{const g=x.createLinearGradient(0,0,700,980);g.addColorStop(0,"#d8b45d");g.addColorStop(.55,"#75512c");g.addColorStop(1,"#171c2a");x.fillStyle=g;x.fillRect(0,0,700,980);x.strokeStyle="#e8cf8c";x.lineWidth=8;x.strokeRect(18,18,664,944);}
 if(state.render){const im=state.render,ratio=Math.min(520/im.width,650/im.height)*state.scale,w=im.width*ratio,h=im.height*ratio;x.drawImage(im,700*state.x/100-w/2,980*state.y/100-h/2,w,h);}
 const font=getComputedStyle(document.body).fontFamily||"Arial";
 x.fillStyle="#fff";x.shadowColor="#000";x.shadowBlur=5;x.textAlign="left";
 x.font=`900 76px ${font}`;x.fillText(val("ccOvr")||"99",42,135);
 x.font=`800 30px ${font}`;x.fillText(val("ccPos").toUpperCase(),46,178);
 x.textAlign="center";x.font=`900 38px ${font}`;x.fillText((val("ccName")||"YOUR PLAYER").toUpperCase(),350,820,610);
 x.font=`700 24px ${font}`;x.fillText(val("ccClub"),350,858,610);
 x.font=`700 22px ${font}`;x.fillText(val("ccCountry"),350,892,610);
 x.font=`700 20px ${font}`;x.fillText(val("ccEvent").toUpperCase(),350,934,610);x.shadowBlur=0;
}
function bind(){
 $("#ccClose").onclick=()=>$("#fm18CC").classList.remove("open");
 $("#ccSearch").oninput=drawTiles;
 ["ccOvr","ccPos","ccName","ccClub","ccCountry","ccEvent"].forEach(id=>$("#"+id).oninput=draw);
 $("#ccScale").oninput=e=>{state.scale=Number(e.target.value);draw();};
 $("#ccCenter").onclick=()=>{state.x=50;state.y=47;draw();};
 $("#ccRemove").onclick=()=>{state.render=null;draw();};
 $("#ccPlayer").onchange=e=>{
  const p=db()[Number(e.target.value)];if(!p)return;
  $("#ccName").value=p.name||"";$("#ccOvr").value=p.ovr??99;$("#ccPos").value=p.pos||"";
  $("#ccClub").value=p.club||"";$("#ccCountry").value=p.country||p.nation||p.nationality||"";$("#ccEvent").value=p.event||"";
  if(p.card)choose(p.card);draw();
 };
 $("#ccUpload").onchange=e=>{
  const f=e.target.files?.[0];if(!f)return;
  if(!/^image\/(png|jpeg|webp)$/.test(f.type)){alert("Choose PNG, JPG or WEBP.");return;}
  setRender(URL.createObjectURL(f));
 };
 $("#ccUseUrl").onclick=()=>{if(val("ccUrl").trim())setRender(val("ccUrl").trim());};
 $("#ccDownload").onclick=()=>{
  try{const a=document.createElement("a");a.download="fm18-custom-card.png";a.href=$("#ccCanvas").toDataURL("image/png");a.click();}
  catch(e){alert("Export blocked by an image host. Try a same-site background or upload your render.");}
 };
 $("#ccReset").onclick=()=>{
  state.selected="";state.bg=null;state.render=null;state.x=50;state.y=47;state.scale=1;
  ["ccName","ccClub","ccCountry","ccEvent","ccUrl"].forEach(id=>$("#"+id).value="");
  $("#ccOvr").value=99;$("#ccPos").value="ST";$("#ccScale").value=1;$("#ccPlayer").value="";$("#ccUpload").value="";
  drawTiles();draw();
 };
 const c=$("#ccCanvas");
 c.onpointerdown=e=>{
  if(!state.render)return;
  const r=c.getBoundingClientRect();
  state.drag={x:e.clientX,y:e.clientY,px:state.x,py:state.y};
  c.setPointerCapture(e.pointerId);
 };
 c.onpointermove=e=>{
  if(!state.drag)return;
  const r=c.getBoundingClientRect();
  state.x=Math.max(0,Math.min(100,state.drag.px+(e.clientX-state.drag.x)/r.width*100));
  state.y=Math.max(0,Math.min(100,state.drag.py+(e.clientY-state.drag.y)/r.height*100));
  draw();
 };
 ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>c.addEventListener(ev,()=>state.drag=null));
}
function open(){$("#fm18CC").classList.add("open");populate();draw();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
let attempts=0;
const timer=setInterval(()=>{
 if(db().length){populate();loadAssets();clearInterval(timer);}
 if(++attempts>80)clearInterval(timer);
},250);
})();
