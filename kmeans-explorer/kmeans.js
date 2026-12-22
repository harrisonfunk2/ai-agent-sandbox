/* The numerical core is independent of the browser so it can be tested with Node. */
(function (root) {
  'use strict';
  const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  function seed(points, k, random = Math.random) {
    const available = points.map((_, i) => i);
    const centers = [];
    for (let i = 0; i < k; i++) {
      const index = Math.floor(random() * available.length);
      const point = points[available.splice(index, 1)[0]];
      centers.push({ x: point.x, y: point.y });
    }
    return centers;
  }
  function assign(points, centers) {
    let inertia = 0;
    const assignments = points.map(point => {
      let nearest = 0, best = distance2(point, centers[0]);
      for (let i = 1; i < centers.length; i++) {
        const distance = distance2(point, centers[i]);
        if (distance < best) { best = distance; nearest = i; }
      }
      inertia += best;
      return nearest;
    });
    return { assignments, inertia };
  }
  function move(points, centers, assignments) {
    const sums = centers.map(() => ({ x: 0, y: 0, count: 0 }));
    points.forEach((point, i) => { const sum = sums[assignments[i]]; sum.x += point.x; sum.y += point.y; sum.count++; });
    // An empty cluster stays where it is; this keeps every iteration well-defined.
    return sums.map((sum, i) => sum.count ? { x: sum.x / sum.count, y: sum.y / sum.count } : { ...centers[i] });
  }
  const api = { distance2, seed, assign, move };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KMeans = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
