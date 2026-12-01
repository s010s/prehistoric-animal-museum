// Extend the two native arrival fields in the same Manhattan-distance rings.
// A shore cell can receive values only from earlier rings. Keep the original
// left, right, north, south sum order and Float32 rounding at each ring.
export function extendShoreArrivals(arrivals, res, shoreRings, beachRings, beachIncrement) {
  const shore = arrivals.slice(), beach = arrivals.slice();
  const count = arrivals.length;
  const distance = new Uint8Array(count), queue = new Int32Array(count);
  let head = 0, tail = 0;
  for (let k = 0; k < count; k++) {
    if (Number.isFinite(arrivals[k])) continue;
    const x = k % res;
    if ((x > 0 && Number.isFinite(arrivals[k - 1])) ||
        (x + 1 < res && Number.isFinite(arrivals[k + 1])) ||
        (k >= res && Number.isFinite(arrivals[k - res])) ||
        (k + res < count && Number.isFinite(arrivals[k + res]))) {
      distance[k] = 1;
      queue[tail++] = k;
    }
  }
  const lastRing = Math.max(shoreRings, beachRings);
  for (let ring = 1; ring <= lastRing && head < tail; ring++) {
    const end = tail;
    while (head < end) {
      const k = queue[head++], x = k % res;
      let shoreSum = 0, beachSum = 0, neighbours = 0;
      function visit(index) {
        if (distance[index] === 0 && !Number.isFinite(arrivals[index])) {
          if (ring < lastRing) {
            distance[index] = ring + 1;
            queue[tail++] = index;
          }
        } else if (distance[index] < ring) {
          shoreSum += shore[index];
          beachSum += beach[index];
          neighbours++;
        }
      }
      if (x > 0) visit(k - 1);
      if (x + 1 < res) visit(k + 1);
      if (k >= res) visit(k - res);
      if (k + res < count) visit(k + res);
      if (ring <= shoreRings) shore[k] = shoreSum / neighbours;
      if (ring <= beachRings) beach[k] = beachSum / neighbours + beachIncrement;
    }
  }
  return {shore, beach};
}
