/* ==========================================================================
   ShinobiRadar — gráfico radar (aranha) em SVG puro, sem dependências.

   Uso:
     const radar = ShinobiRadar.create({
       svg: document.getElementById('radarChart'),
       axes: [{ id:'chakra', name:'CHAKRA', kanji:'チャクラ' }, ...],
       thresholds: [0, 10, 25, 50, 120, 250, 1000],   // cada anel = início de um rank
       ringLabels: ['D 10', 'C 25', 'B 50', 'A 120', 'SS 250', 'MÁX 1000']
     });
     radar.update({ chakra: 37, taijutsu: 120, ... });  // valores por id

   Os nós (.sh-node) são criados aqui; quem usa o módulo liga os eventos de clique.
   ========================================================================== */
(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.append(n);
    return n;
  };
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function create({ svg, axes, thresholds, ringLabels = [], cx = 350, cy = 280, radius = 215 }) {
    const n = axes.length;
    const steps = thresholds.length - 1;               // número de anéis
    const angle = i => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const point = (i, r) => [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))];

    // Escala por faixas: cada anel representa um limite de rank, então o polígono
    // cresce visivelmente no início e continua legível até 1.000 pontos.
    function radiusFor(v) {
      const max = thresholds[steps];
      v = Math.max(0, Math.min(max, Number(v) || 0));
      let i = 0;
      while (i < steps - 1 && v >= thresholds[i + 1]) i++;
      return (radius * (i + (v - thresholds[i]) / (thresholds[i + 1] - thresholds[i]))) / steps;
    }

    svg.replaceChildren();

    // ---------- gradiente branco → vermelho (translúcido) ----------
    const defs = el('defs', {}, svg);
    const grad = el('radialGradient', { id: 'shRadarFill', gradientUnits: 'userSpaceOnUse', cx, cy, r: radius }, defs);
    el('stop', { offset: '0', 'stop-color': '#ffffff', 'stop-opacity': '.55' }, grad);
    el('stop', { offset: '.5', 'stop-color': '#ff6b6b', 'stop-opacity': '.5' }, grad);
    el('stop', { offset: '1', 'stop-color': '#d4121c', 'stop-opacity': '.6' }, grad);

    // ---------- anéis concêntricos ----------
    const gRings = el('g', { class: 'sh-rings', 'aria-hidden': 'true' }, svg);
    for (let k = steps; k >= 1; k--) {   // do maior para o menor, para o fundo não cobrir os anéis internos
      el('circle', { cx, cy, r: (radius * k) / steps, class: k === steps ? 'sh-ring sh-ring-outer' : 'sh-ring' }, gRings);
    }
    // rótulos dos anéis, na bissetriz entre o 1º e o 2º eixo (longe dos nós)
    const midAngle = angle(0) + Math.PI / n;
    for (let k = 1; k <= steps; k++) {
      if (!ringLabels[k - 1]) continue;
      const r = (radius * k) / steps;
      const t = el('text', { x: cx + r * Math.cos(midAngle) + 4, y: cy + r * Math.sin(midAngle) - 2, class: 'sh-ring-label' }, gRings);
      t.textContent = ringLabels[k - 1];
    }

    // ---------- eixos ----------
    const gAxes = el('g', { class: 'sh-axes', 'aria-hidden': 'true' }, svg);
    const axisEls = {};
    axes.forEach((a, i) => {
      const [x, y] = point(i, radius);
      axisEls[a.id] = el('line', { x1: cx, y1: cy, x2: x, y2: y, class: 'sh-axis' }, gAxes);
    });

    // ---------- kanji central (decorativo) ----------
    const kanji = el('text', { x: cx, y: cy + 11, class: 'sh-center-kanji', 'aria-hidden': 'true' }, svg);
    kanji.textContent = '忍';

    // ---------- figura poligonal ----------
    const area = el('polygon', { class: 'sh-radar-area', fill: 'url(#shRadarFill)', points: axes.map(() => `${cx},${cy}`).join(' ') }, svg);
    const vertices = axes.map(() => el('circle', { cx, cy, r: 3.5, class: 'sh-radar-vertex' }, svg));

    // ---------- nós clicáveis nas pontas dos eixos ----------
    axes.forEach((a, i) => {
      const [px, py] = point(i, radius);
      const c = Math.cos(angle(i)), s = Math.sin(angle(i));
      let anchor, x, ys;
      if (Math.abs(c) < 0.5) {             // topo e base: texto centralizado, fora do círculo
        anchor = 'middle'; x = px;
        ys = s < 0 ? [py - 52, py - 35, py - 20] : [py + 32, py + 50, py + 66];
      } else {                             // laterais
        anchor = c > 0 ? 'start' : 'end'; x = px + (c > 0 ? 26 : -26);
        ys = [py - 6, py + 13, py + 31];
      }
      const g = el('g', { class: 'sh-node', 'data-id': a.id, role: 'button', tabindex: '0' }, svg);
      el('circle', { cx: px, cy: py, r: 24, class: 'sh-hit' }, g);
      el('circle', { cx: px, cy: py, r: 7, class: 'sh-dot' }, g);
      const t1 = el('text', { x, y: ys[0], 'text-anchor': anchor }, g); t1.textContent = a.name;
      const t2 = el('text', { x, y: ys[1], 'text-anchor': anchor, class: 'sh-kanji' }, g); t2.textContent = a.kanji || '';
      const t3 = el('text', { x, y: ys[2], 'text-anchor': anchor, class: 'sh-rank' }, g); t3.textContent = 'RANK E · 0';

      const hot = on => axisEls[a.id].classList.toggle('is-hot', on);
      g.addEventListener('mouseenter', () => hot(true));
      g.addEventListener('mouseleave', () => hot(false));
      g.addEventListener('focus', () => hot(true));
      g.addEventListener('blur', () => hot(false));
    });

    // ---------- desenho e animação ----------
    let current = axes.map(() => 0), raf = 0;
    function draw(radii) {
      const pts = radii.map((r, i) => point(i, r));
      area.setAttribute('points', pts.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' '));
      pts.forEach((p, i) => { vertices[i].setAttribute('cx', p[0].toFixed(2)); vertices[i].setAttribute('cy', p[1].toFixed(2)); });
    }
    function update(values) {
      const target = axes.map(a => radiusFor(values[a.id]));
      cancelAnimationFrame(raf);
      if (reduceMotion()) { current = target; draw(target); return; }
      const from = current.slice(), t0 = performance.now(), D = 650;
      const step = now => {
        const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);   // ease-out cúbico
        current = from.map((f, i) => f + (target[i] - f) * e);
        draw(current);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    draw(current);
    return { update, radiusFor };
  }

  window.ShinobiRadar = { create };
})();
