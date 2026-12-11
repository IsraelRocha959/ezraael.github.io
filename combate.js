/* Painel de combate: aparece no modo "Pronto". Dados salvos em state.combat (junto com a ficha). */
const CombatHud = (() => {
  const RK = ["E","D","C","B","A","S","SS"];
  // Ordem dos ícones abaixo da barra de débitos (ids de ELEMENT_GROUPS)
  const ICON_ORDER = ["basicElements","chakraElements","advancedNature","kekkeiGenkai","dojutsu"];
  const DEF = () => ({hp:1000, hpMax:1000, ch:1000, chMax:1000, sel:"E",
    cost:{E:{hp:10,ch:15},D:{hp:25,ch:30},C:{hp:50,ch:60},B:{hp:80,ch:100},A:{hp:120,ch:150},S:{hp:200,ch:250},SS:{hp:300,ch:400}}});
  const g = id => document.getElementById(id);
  const n = (v, min) => { v = Math.floor(Number(v)); return Math.max(min, isFinite(v) ? v : 0); };

  function data(){
    const d = DEF(), c = state.combat;
    if(c && typeof c === "object"){
      ["hp","hpMax","ch","chMax"].forEach(k => { if(isFinite(c[k])) d[k] = c[k]; });
      if(RK.includes(c.sel)) d.sel = c.sel;
      RK.forEach(r => { if(c.cost && c.cost[r]) d.cost[r] = {hp:n(c.cost[r].hp,0), ch:n(c.cost[r].ch,0)}; });
    }
    d.hpMax = n(d.hpMax,1); d.chMax = n(d.chMax,1);
    d.hp = Math.min(n(d.hp,0), d.hpMax); d.ch = Math.min(n(d.ch,0), d.chMax);
    state.combat = d;
    return d;
  }

  function subtitle(){
    const f = formFields(), type = g("ninjaType"), t = type.value ? type.options[type.selectedIndex].text : "";
    return [f[0].value.trim(), f[4].value, t].filter(Boolean).join(" - ").toUpperCase();
  }

  function icons(){
    const on = new Set(state.elements || []);
    const groups = ICON_ORDER.map(id => ELEMENT_GROUPS.find(x => x.id === id)).filter(Boolean)
      .map(gr => gr.items.filter(it => on.has(it.id)).map(it =>
        `<img src="icones/${gr.dir}/${it.file}" alt="${esc(it.name)}" title="${esc(it.sub ? it.name+" ("+it.sub+")" : it.name)}">`).join(""))
      .filter(Boolean);
    return groups.join('<span class="sep"></span>');
  }

  function render(){
    if(!g("combatHud")) return;
    const d = data();
    g("hudSub").textContent = subtitle();
    g("hudSub").hidden = !g("hudSub").textContent;
    g("hudPortrait").style.backgroundImage = state.portrait ? `url("${state.portrait}")` : "none";
    g("hudHpFill").style.width = `calc((100% - 12px) * ${d.hp/d.hpMax})`;
    g("hudChFill").style.width = `calc((100% - 12px) * ${d.ch/d.chMax})`;
    g("hudHpTxt").textContent = `${d.hp} / ${d.hpMax}`;
    g("hudChTxt").textContent = `${d.ch} / ${d.chMax}`;
    RK.forEach(r => {
      const b = g("hrk"+r); b.classList.toggle("on", d.sel === r);
      b.querySelector(".k").textContent = `-${d.cost[r].hp} / -${d.cost[r].ch}`;
      b.title = `${r}: -${d.cost[r].hp} HP (clique) · -${d.cost[r].ch} Chakra (botão direito)`;
    });
    const ic = g("hudIcons"); ic.innerHTML = icons(); ic.hidden = !ic.innerHTML;
  }
  function sync(){
    const d = data();
    g("hfHp").value = d.hp; g("hfHpMax").value = d.hpMax; g("hfCh").value = d.ch; g("hfChMax").value = d.chMax;
    RK.forEach(r => { g("hch"+r).value = d.cost[r].hp; g("hcc"+r).value = d.cost[r].ch; });
  }
  function hit(r, kind){
    const d = data();
    if(kind === "hp") d.hp = Math.max(0, d.hp - d.cost[r].hp); else d.ch = Math.max(0, d.ch - d.cost[r].ch);
    d.sel = r; persist(); render(); g("hfHp").value = d.hp; g("hfCh").value = d.ch;
    const f = g(kind === "hp" ? "hudHpFill" : "hudChFill"); f.classList.add("hit"); setTimeout(() => f.classList.remove("hit"), 140);
  }

  // Botões de rank (E–SS): esquerdo = HP, direito (ou segurar no celular) = Chakra
  const rk = g("hudRanks"), cfg = g("hudCfg");
  RK.forEach(r => {
    const b = document.createElement("button"); b.type = "button"; b.className = "hud-rank"; b.id = "hrk"+r;
    b.innerHTML = `<span class="l">${r}</span><span class="k"></span>`;
    let lp = false, t = null;
    b.addEventListener("click", () => { if(lp){ lp = false; return; } hit(r, "hp"); });
    b.addEventListener("contextmenu", e => { e.preventDefault(); if(lp){ lp = false; return; } hit(r, "ch"); });
    b.addEventListener("touchstart", () => { lp = false; t = setTimeout(() => { lp = true; hit(r, "ch"); }, 550); }, {passive:true});
    ["touchend","touchmove","touchcancel"].forEach(ev => b.addEventListener(ev, () => clearTimeout(t), {passive:true}));
    rk.appendChild(b);
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r}</td><td><input type="number" min="0" id="hch${r}"></td><td><input type="number" min="0" id="hcc${r}"></td>`;
    cfg.appendChild(tr);
  });

  // Área do administrador
  const bind = (id, fn) => g(id).addEventListener("input", e => { fn(data(), e.target.value); persist(); render(); });
  bind("hfHp", (d,v) => d.hp = n(v,0));       bind("hfHpMax", (d,v) => d.hpMax = n(v,1));
  bind("hfCh", (d,v) => d.ch = n(v,0));       bind("hfChMax", (d,v) => d.chMax = n(v,1));
  RK.forEach(r => { bind("hch"+r, (d,v) => d.cost[r].hp = n(v,0)); bind("hcc"+r, (d,v) => d.cost[r].ch = n(v,0)); });
  g("hudToggle").addEventListener("click", function(){
    const o = g("hudAdmin").classList.toggle("open"); this.classList.toggle("open", o); if(o) sync();
  });
  g("hudFull").addEventListener("click", () => { const d = data(); d.hp = d.hpMax; d.ch = d.chMax; persist(); render(); sync(); });
  g("hudReset").addEventListener("click", function(){
    if(this.dataset.arm !== "1"){ this.dataset.arm = "1"; this.textContent = "Clique de novo para confirmar";
      setTimeout(() => { this.dataset.arm = ""; this.textContent = "Resetar combate"; }, 3000); return; }
    this.dataset.arm = ""; this.textContent = "Resetar combate";
    state.combat = DEF(); persist(); render(); sync(); g("hudMsg").textContent = "Painel de combate voltou ao padrão.";
  });
  // Imagem do personagem: usa o mesmo retrato da ficha
  g("hudImg").addEventListener("change", e => {
    const file = e.target.files[0]; e.target.value = ""; if(!file) return;
    if(file.type === "image/gif" && file.size > GIF_MAX_BYTES){ g("hudMsg").textContent = "GIF grande demais (máximo " + (GIF_MAX_BYTES/1048576) + " MB)."; return; }
    const rd = new FileReader();
    rd.onload = () => {
      const done = src => { state.portrait = src; setPortrait(src); persist(); render(); g("hudMsg").textContent = "Imagem atualizada."; };
      file.type === "image/gif" ? done(rd.result) : shrinkImage(rd.result, done);
    };
    rd.readAsDataURL(file);
  });

  return {render, sync};
})();
CombatHud.render(); CombatHud.sync();
