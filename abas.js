/* Abas: só mostram/escondem seções, sem mover campos (os dados salvos não mudam). */
(() => {
  const nav = document.createElement("nav");
  nav.className = "tabs";
  nav.setAttribute("aria-label", "Seções da ficha");
  const tabs = { personagem: "Personagem", habilidades: "Habilidades", inventario: "Inventário", config: "Configurações" };
  for (const [id, label] of Object.entries(tabs)) {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.tab = id; b.textContent = label;
    b.onclick = () => id === "config" ? document.getElementById("openPanel").click() : show(id);
    nav.append(b);
  }
  function show(id) {
    document.body.dataset.tab = id;
    nav.querySelectorAll("button:not([data-tab=config])").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === id));
  }
  document.querySelector(".topbar").after(nav);
  show("personagem");
})();

/* barra da ficha no final, com o botão "Pronto" no lugar do aviso de salvamento */
(() => {
  const bar = document.querySelector(".sheetbar");
  document.querySelector(".sheet > footer").before(bar);
  document.getElementById("saveStatus").before(document.getElementById("finishButton"));
})();

/* no modo "Pronto", o radar vai para baixo do retrato no painel de combate */
(() => {
  const wrap = document.querySelector(".chart-wrap"), panel = wrap.parentElement, next = wrap.nextElementSibling;
  const place = () => {
    const viewing = document.body.classList.contains("viewing");
    if (viewing && wrap.parentElement === panel) document.querySelector(".hud").append(wrap);
    else if (!viewing && wrap.parentElement !== panel) panel.insertBefore(wrap, next);
  };
  new MutationObserver(place).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  place();
})();

/* retrato com a mesma moldura do painel de combate */
(() => {
  const p = document.querySelector(".portrait");
  for (const n of [1, 2, 3, 4]) {
    const i = document.createElement("i");
    i.className = `p-node p${n}`;
    p.append(i);
  }
})();

/* cada coluna empilha por conta própria (linhas de 1px), sem vãos e sem mover os campos */
(() => {
  const $q = s => document.querySelector(s), sheet = $q(".sheet");
  const top = [".topbar", ".tabs"];
  const cols = {
    personagem: [[".identity", "#backstoryPanel"], [".portrait", ".origin", ".chart-panel", ".points-card:not(.ryo-card)"]],
    habilidades: [[".identity", ".lists-column"], [".origin"]]
  };
  const all = [...new Set(Object.values(cols).flat(2).concat(".sheetbar", ".sheet > footer"))].map($q);
  const wide = matchMedia("(min-width:951px)");
  const layout = () => {
    const c = cols[document.body.dataset.tab];
    if (!c || !wide.matches || document.body.classList.contains("viewing")) {
      all.forEach(el => { el.style.gridRow = ""; el.style.alignSelf = ""; });
      sheet.style.gridTemplateRows = sheet.style.gridAutoRows = "";
      return;
    }
    sheet.style.gridTemplateRows = "auto ".repeat(top.length).trim();
    sheet.style.gridAutoRows = "1px";
    const place = (selector, line) => {
      const el = $q(selector);
      el.style.alignSelf = "start";
      if (!el.offsetHeight) return line;
      const s = getComputedStyle(el);
      const h = Math.ceil(el.offsetHeight + parseFloat(s.marginTop) + parseFloat(s.marginBottom));
      el.style.gridRow = `${line} / span ${h}`;
      return line + h;
    };
    let end = Math.max(...c.map(col => col.reduce((line, s) => place(s, line), top.length + 1)));
    [".sheetbar", ".sheet > footer"].forEach(s => { end = place(s, end); });
  };
  let frame = 0;
  const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(layout); };
  const ro = new ResizeObserver(schedule);
  all.forEach(el => ro.observe(el));
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ["class", "data-tab"] });
  wide.addEventListener("change", schedule);
  layout();
})();
