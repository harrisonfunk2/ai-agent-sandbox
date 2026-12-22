'use strict';
const $ = id => document.getElementById(id);
const canvas = $('chart'), ctx = canvas.getContext('2d');
const colors = ['#e87455', '#547bc4', '#d6a137', '#65a28b', '#a579b4', '#cb7e9d'];
let points = [], centers = [], assignments = null, iteration = 0, phase = 'assign', running = false, timer = null, animation = null, generation = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function normal() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }
function makeData() {
  const anchors = [[.22,.27],[.70,.23],[.39,.70],[.78,.72]];
  return Array.from({ length: 150 }, (_, i) => { const a = anchors[i % anchors.length]; return { x: Math.max(.04, Math.min(.96, a[0] + normal() * .105)), y: Math.max(.05, Math.min(.95, a[1] + normal() * .105)) }; });
}
function stop() { running = false; clearTimeout(timer); if (animation) cancelAnimationFrame(animation); animation = null; generation++; $('play-label').textContent = 'Run clustering'; $('play-icon').textContent = '▶'; }
function reset(newData = false) {
  stop(); if (newData) points = makeData();
  centers = KMeans.seed(points, Number($('clusters').value)); assignments = null; iteration = 0; phase = 'assign';
  $('iteration').textContent = '00'; $('inertia').textContent = '—'; setStatus('Ready to explore', 'Press run or step to begin'); draw();
}
function setStatus(title, detail) { $('status').textContent = title; $('status-detail').textContent = detail; }
function draw(displayCenters = centers) {
  const rect = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
  const w = rect.width, h = rect.height, pad = 24, x = v => pad + v * (w - pad * 2), y = v => h - pad - v * (h - pad * 2);
  ctx.strokeStyle = '#e8ebe4'; ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) { const xx = x(i / 5), yy = y(i / 5); ctx.beginPath(); ctx.moveTo(xx,y(0)); ctx.lineTo(xx,y(1)); ctx.moveTo(x(0),yy); ctx.lineTo(x(1),yy); ctx.stroke(); }
  points.forEach((p,i) => { ctx.beginPath(); ctx.arc(x(p.x),y(p.y),4.2,0,Math.PI*2); ctx.fillStyle = assignments ? colors[assignments[i]] : '#aab6ae'; ctx.globalAlpha = .78; ctx.fill(); }); ctx.globalAlpha = 1;
  displayCenters.forEach((c,i) => { const cx=x(c.x), cy=y(c.y); ctx.beginPath(); ctx.arc(cx,cy,13,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle=colors[i]; ctx.lineWidth=2; ctx.stroke(); ctx.strokeStyle=colors[i]; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx-6,cy); ctx.lineTo(cx+6,cy); ctx.moveTo(cx,cy-6); ctx.lineTo(cx,cy+6); ctx.stroke(); });
}
function delay() { return [1100, 650, 250][Number($('speed').value)-1]; }
function advance() {
  if (phase === 'done') return;
  if (phase === 'assign') {
    const result = KMeans.assign(points, centers); assignments = result.assignments; $('inertia').textContent = (result.inertia * 10000).toFixed(0); phase = 'move';
    setStatus('Points assigned', 'Each point joins its nearest centroid'); draw(); if (running) timer = setTimeout(advance, delay());
  } else {
    const old = centers, next = KMeans.move(points, centers, assignments); const stable = next.every((c,i) => KMeans.distance2(c,old[i]) < 1e-12); centers = next; iteration++; $('iteration').textContent = String(iteration).padStart(2,'0');
    const token = generation, start = performance.now(), duration = reducedMotion.matches ? 0 : Math.min(500, delay());
    function frame(now) {
      if (token !== generation) return;
      const t = duration ? Math.min(1,(now-start)/duration) : 1, ease = 1 - (1-t)**3;
      draw(old.map((c,i) => ({x:c.x+(next[i].x-c.x)*ease,y:c.y+(next[i].y-c.y)*ease})));
      if (t < 1) { animation = requestAnimationFrame(frame); return; }
      animation = null;
      if (stable) { phase = 'done'; const result = KMeans.assign(points, centers); assignments = result.assignments; $('inertia').textContent = (result.inertia * 10000).toFixed(0); stop(); setStatus('Clusters settled', 'Centroids no longer move'); draw(); }
      else { phase = 'assign'; setStatus('Centroids moved', 'Each center is now at its group mean'); if (running) timer = setTimeout(advance, delay()); }
    }
    setStatus('Moving centroids', 'Finding the center of each group'); animation = requestAnimationFrame(frame);
  }
}
$('play').addEventListener('click', () => { if (running) { running = false; clearTimeout(timer); $('play-label').textContent = 'Run clustering'; $('play-icon').textContent = '▶'; setStatus('Paused', 'Continue when you are ready'); return; } if (phase === 'done') reset(); running = true; $('play-label').textContent = 'Pause'; $('play-icon').textContent = 'Ⅱ'; if (!animation) advance(); });
$('step').addEventListener('click', () => { if (running || animation || phase === 'done') return; advance(); });
$('restart').addEventListener('click', () => reset()); $('regenerate').addEventListener('click', () => reset(true));
$('clusters').addEventListener('input', e => { $('cluster-value').textContent = e.target.value; reset(); });
$('speed').addEventListener('input', e => { $('speed-value').textContent = ['Slow','Normal','Fast'][Number(e.target.value)-1]; });
window.addEventListener('resize', () => draw());
reset(true);
