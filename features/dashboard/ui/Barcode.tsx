const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const flip = (s: string) => s.replace(/./g, (c) => (c === '0' ? '1' : '0'));
const R = L.map(flip);
const G = R.map((s) => [...s].reverse().join(''));
const parity = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** EAN-13 as black and white strips, or null when the code is not a valid EAN-13. */
export function ean13(code: string) {
  if (!/^\d{13}$/.test(code)) return null;
  const d = [...code].map(Number);
  if (d.reduce((s, n, i) => s + n * (i % 2 ? 3 : 1), 0) % 10) return null;
  const left = d.slice(1, 7).map((n, i) => (parity[d[0]][i] === 'L' ? L : G)[n]).join('');
  return `101${left}01010${d.slice(7).map((n) => R[n]).join('')}101`;
}
export function Barcode({ code }: { code: string }) {
  const strips = ean13(code);
  if (!strips) return null;
  return (
    <svg viewBox="-9 0 113 30" preserveAspectRatio="none" role="img" aria-label={code} shapeRendering="crispEdges">
      {[...strips].map((s, i) => s === '1' && <path key={i} d={`M${i} 0h1v30h-1z`} />)}
    </svg>
  );
}
// const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
// const flip = (s: string) => s.replace(/./g, (c) => (c === '0' ? '1' : '0'));
// const R = L.map(flip);
// const G = R.map((s) => [...s].reverse().join(''));
// const parity = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

// /** EAN-13 as black and white strips, or null when the code is not a valid EAN-13. */
// export function ean13(code: string) {
//   if (!/^\d{13}$/.test(code)) return null;
//   const d = [...code].map(Number);
//   if (d.reduce((s, n, i) => s + n * (i % 2 ? 3 : 1), 0) % 10) return null;
//   const left = d.slice(1, 7).map((n, i) => (parity[d[0]][i] === 'L' ? L : G)[n]).join('');
//   return `101${left}01010${d.slice(7).map((n) => R[n]).join('')}101`;
// }
// export function Barcode({ code }: { code: string }) {
//   const strips = ean13(code);
//   if (!strips) return null;
//   return (
//     <svg viewBox="-9 0 113 30" preserveAspectRatio="none" role="img" aria-label={code} shapeRendering="crispEdges">
//       {[...strips].map((s, i) => s === '1' && <path key={i} d={`M${i} 0h1v30h-1z`} />)}
//     </svg>
//   );
// }
