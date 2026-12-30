/* Cloud and security line art, drawn as inline SVG in the page's theme colours */
(function () {
  const P = (x, y, z) => [+((x - y) * .866).toFixed(1), +((x + y) * .5 - z).toFixed(1)];
  const path = (p, close = true) => 'M' + p.join(' L') + (close ? ' Z' : '');
  const el = (d, cls = '') => `<path d="${d}" class="${cls}"/>`;
  const g = (cls, body, style = '') => `<g class="${cls}" style="${style}">${body}</g>`;
  const box = (x, y, z, a, b, h, c = '') => {
    const q = (...p) => path(p.map(i => P(...i)));
    return el(q([x,y,z+h],[x+a,y,z+h],[x+a,y+b,z+h],[x,y+b,z+h]), c) +
      el(q([x,y+b,z],[x+a,y+b,z],[x+a,y+b,z+h],[x,y+b,z+h]), c) +
      el(q([x+a,y,z],[x+a,y+b,z],[x+a,y+b,z+h],[x+a,y,z+h]), c);
  };
  // sweep a flat outline through depth to make a solid
  const solid = (outline, x, y, z, s, depth, c = '') => {
    const face = dy => path(outline.map(([u, v]) => P(x + u * s, y + dy, z + v * s)));
    const layers = Array.from({ length: depth + 1 }, (_, i) => face(i - depth));
    return layers.map(d => el(d, c + ' edge')).join('') + layers.map(d => el(d, c + ' none')).join('') + el(face(0), c);
  };
  const arc = (cx, cz, r, a, b) => Array.from({ length: 25 }, (_, i) => {
    const t = (a + (b - a) * i / 24) * Math.PI / 180;
    return [cx + r * Math.cos(t), cz + r * Math.sin(t)];
  });
  const CLOUD = [[18,0],[102,0],...arc(100,26,26,-90,75),...arc(68,50,34,25,160),...arc(30,32,24,95,200),...arc(20,20,20,170,270)];
  const SHIELD = [[0,92],[40,104],[80,92],[78,48],[66,24],[40,0],[14,24],[2,48]];
  const cloud = (x, y, z, s = 1) => solid(CLOUD, x, y, z, s, 16);
  const shield = (x, y, z, s = 1) => solid(SHIELD, x, y, z, s, Math.round(12 * s) + 2, 'ac') +
    el(path([...arc(40,60,9,-60,240),[34,34],[46,34]].map(([u, v]) => P(x + u * s, y, z + v * s))), 'ac');
  const link = (a, b) => el(path([P(...a), P(...b)], false), 'ac flow');
  const bars = t => [[-62,12],[-36,20],[-10,14],[16,30],[42,18]].map(([x, h], i) =>
    box(x, 8, 8, 16, 16, +(h + Math.sin(t / 600 + i * 1.7) * 8).toFixed(1), i === 3 ? 'ac' : '')).join('');

  const art = {
    pipeline: ['-190 -225 420 360', () =>
      box(-150,0,-10,300,50,10) + box(-22,-12,0,8,8,92) +
      [-140,-90,-40,10,60].map((x, i) => g('belt' + (i ? '' : ' first'), box(x,12,0,26,26,22))).join('') +
      box(-22,56,0,8,8,92) + box(-22,-12,92,8,76,8,'ac') +
      g('float', shield(-48,66,104,.55)) + g('rise', box(110,12,0,26,26,22,'ac')) +
      link([123,25,30],[133,25,108]) + g('float', cloud(75,25,110,1.05))],
    shield: ['-110 -130 220 200', () => box(-60,-40,-12,120,80,12) + g('lift', g('float', shield(-40,8,12)))],
    iac: ['-130 -150 270 240', () =>
      box(-90,-20,0,56,70,6) + [[-8,36],[4,26],[16,40],[28,20],[40,30]].map(([y, w]) => el(path([P(-82,y,7), P(-82+w,y,7)], false))).join('') +
      link([-30,15,10],[20,15,60]) + g('float', cloud(0,15,62,.85)) +
      [14,46,78].map((x, i) => g('appear', box(x,0,0,24,24,24), `animation-delay:${i * .5}s`)).join('')],
    cluster: ['-150 -110 300 220', () => {
      let s = box(-80,-50,-10,160,110,10);
      for (const y of [-36,8]) for (const x of [-60,-14,32]) s += box(x,y,0,36,36,30);
      s += box(-38,-36,34,36,36,30) + box(8,-36,34,36,36,30) + box(-38,8,34,36,36,30);
      return s + g('lift', g('float', box(8,8,34,36,36,30,'ac')));
    }],
    monitor: ['-120 -170 250 250', () => g('float', cloud(-70,0,50,1.1)) + box(-80,-20,0,150,60,8) + g('bars', bars(0))],
  };

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-art]').forEach(node => {
    const [view, draw] = art[node.dataset.art];
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', node.dataset.label);
    node.innerHTML = `<svg viewBox="${view}" aria-hidden="true">${draw()}</svg>`;
    const b = node.querySelector('.bars');
    if (b && !still) (function tick(t) { b.innerHTML = bars(t); requestAnimationFrame(tick); })(0);
  });
})();
