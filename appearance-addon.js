(() => {
  const fonts = {
    inter: "Inter, Arial, sans-serif",
    barlow: "'Barlow Condensed', Arial, sans-serif",
    roboto: "Roboto, Arial, sans-serif",
    rajdhani: "Rajdhani, Arial, sans-serif"
  };
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=Rajdhani:wght@400;500;600;700&family=Roboto:wght@400;500;700;900&display=swap');
    .appearance-controls{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    .appearance-controls select,.appearance-controls button{height:34px;max-width:150px;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:7px;padding:0 9px;font:11px var(--site-font,Inter,Arial,sans-serif)}
    .appearance-controls button{cursor:pointer;font-weight:700}
    body{font-family:var(--site-font,Inter,Arial,sans-serif)}
    body[data-theme="original"]{--bg:#101820;--panel:#202d38;--panel2:#293945;--line:#465966;--muted:#b4c0c9;--text:#f3f5f5;--cyan:#e7bd55;--gold:#e7bd55;background:var(--bg)}
    body[data-theme="original"] .sidebar{background:#17232d;border-color:#465966}
    body[data-theme="original"] .topbar,body[data-theme="original"] .hero,body[data-theme="original"] footer{border-color:#465966}
    body[data-theme="original"] .nav:hover,body[data-theme="original"] .nav.active{background:#30424e}
    body[data-theme="original"] .nav.active{box-shadow:inset 2px 0 #e7bd55}
    body[data-theme="original"] .hero h1 em,body[data-theme="original"] .eyebrow span,body[data-theme="original"] .boost-tag{color:#e7bd55}
    body[data-theme="original"] .eyebrow span{background:#e7bd55}
    body[data-theme="original"] .search-wrap,body[data-theme="original"] select,body[data-theme="original"] .view-switch button{background:#202d38;border-color:#465966}
    body[data-theme="light"]{--bg:#edf2f7;--panel:#fff;--panel2:#e4ebf2;--line:#cbd5df;--muted:#64748b;--text:#172333;--cyan:#087f9b;--gold:#b7791f;background:var(--bg);color:var(--text)}
    body[data-theme="light"] .sidebar{background:#fff;border-color:#d5dee8}
    body[data-theme="light"] .topbar,body[data-theme="light"] .hero,body[data-theme="light"] footer{border-color:#d5dee8}
    body[data-theme="light"] .crumb b,body[data-theme="light"] .hero-stat strong,body[data-theme="light"] .player-name{color:#172333}
    body[data-theme="light"] .nav{color:#526174}
    body[data-theme="light"] .nav:hover,body[data-theme="light"] .nav.active{background:#e7eff5;color:#172333}
    body[data-theme="light"] .search-wrap,body[data-theme="light"] .toolbar select,body[data-theme="light"] .view-switch button{background:#fff;border-color:#cbd5df;color:#334155}
    body[data-theme="light"] .search-wrap input{color:#172333}
    body[data-theme="light"] .art-wrap{background:radial-gradient(ellipse at 50% 60%,#d8e2eb,#f5f8fb)}
    body[data-theme="light"] .player-grid.list .player-card{background:#fff;border-color:#d5dee8}
    body[data-theme="light"] .rarity-tag{background:#edf2f7;border-color:#d5dee8;color:#475569}
    body[data-theme="light"] .modal{background:#fff;border-color:#cbd5df}
    body[data-theme="light"] .stat{border-color:#d5dee8;color:#526174}
    body[data-theme="light"] .stat b{color:#172333}
    @media(max-width:520px){.appearance-controls{gap:5px}.appearance-controls select,.appearance-controls button{max-width:125px;font-size:10px}}
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function mount() {
    const top = document.querySelector(".top-right");
    if (!top || document.querySelector(".appearance-controls")) return;
    const wrap = document.createElement("div");
    wrap.className = "appearance-controls";
    wrap.innerHTML = `
      <select id="fm18Theme" aria-label="Choose theme" title="Choose theme">
        <option value="original">Original FM18</option>
        <option value="modern">Modern Dark</option>
        <option value="light">Light</option>
      </select>
      <select id="fm18Font" aria-label="Choose font" title="Choose font">
        <option value="inter">Inter</option>
        <option value="barlow">Barlow Condensed</option>
        <option value="roboto">Roboto</option>
        <option value="rajdhani">Rajdhani</option>
      </select>`;
    top.prepend(wrap);

    const theme = document.getElementById("fm18Theme");
    const font = document.getElementById("fm18Font");
    const savedTheme = localStorage.getItem("fm18-theme") || "original";
    const savedFont = localStorage.getItem("fm18-font") || "inter";
    theme.value = ["original","modern","light"].includes(savedTheme) ? savedTheme : "original";
    font.value = fonts[savedFont] ? savedFont : "inter";

    function applyTheme(value) {
      document.body.dataset.theme = value;
      localStorage.setItem("fm18-theme", value);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content",
        value === "light" ? "#edf2f7" : value === "original" ? "#101820" : "#080d18");
    }
    function applyFont(value) {
      document.documentElement.style.setProperty("--site-font", fonts[value] || fonts.inter);
      localStorage.setItem("fm18-font", value);
    }
    theme.addEventListener("change", () => applyTheme(theme.value));
    font.addEventListener("change", () => applyFont(font.value));
    applyTheme(theme.value);
    applyFont(font.value);

    // Theme music starts only when a visitor presses the music button.
    const audio = new Audio("assets/FIFA-MOBILE-18-SnapYT.App.mp3");
    audio.loop = true;
    audio.preload = "none";
    const music = document.createElement("button");
    music.id = "fm18MusicToggle";
    music.type = "button";
    music.textContent = "♫ Play music";
    music.setAttribute("aria-pressed", "false");
    music.addEventListener("click", async () => {
      if (audio.paused) {
        try {
          await audio.play();
          music.textContent = "♫ Pause music";
          music.setAttribute("aria-pressed", "true");
        } catch (err) {
          music.textContent = "Music unavailable";
          console.error("FM18 theme music could not play:", err);
        }
      } else {
        audio.pause();
        music.textContent = "♫ Play music";
        music.setAttribute("aria-pressed", "false");
      }
    });
    wrap.appendChild(music);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
/* FM18 FIX: return-to-database navigation */
(()=>{
  const $=s=>document.querySelector(s);

  function restoreDatabase(){
    ['.toolbar','.results-head','#grid','.pagination'].forEach(s=>{
      const e=$(s);
      if(e)e.style.display='';
    });
    const p=$('#fm18FeaturePanel');
    if(p)p.style.display='none';
    document.querySelectorAll('[data-fx]').forEach(b=>b.classList.remove('active'));
    window.scrollTo({top:0,behavior:'smooth'});
  }

  document.addEventListener('click',e=>{
    const b=e.target.closest('#fm18BackToDatabase');
    if(b){
      e.preventDefault();
      restoreDatabase();
    }
  });

  const panel=$('#fm18FeaturePanel');
  if(panel){
    new MutationObserver(()=>{
      const head=panel.querySelector('.fx-head');
      if(!head||head.querySelector('#fm18BackToDatabase'))return;
      const back=document.createElement('button');
      back.id='fm18BackToDatabase';
      back.type='button';
      back.textContent='← Back to Database';
      back.style.cssText='padding:9px 14px;border-radius:9px;border:1px solid var(--border,#555);background:transparent;color:inherit;cursor:pointer;margin:8px 0';
      head.prepend(back);
    }).observe(panel,{childList:true,subtree:true});
  }
})();
