// 講稿工具：{代號} 會換成隊員名字（名單版）或職責（網站版）。say 給語音念，sub 是字幕。
export const fill = (s, n) => s.replace(/\{(\w+)\}/g, (_, k) => n[k] ?? k);
export function build(RAW, names, phases) {
  const est = s => (s.match(/[\u4e00-\u9fff]/g) || []).length / 4.5 + (s.match(/[A-Za-z]+/g) || []).length * .5 + (s.match(/[，。、：]/g) || []).length * .3 + .7;
  let t = .8; const LINES = RAW.map(([id, title, say, sub]) => { say = fill(say, names); sub = fill(sub || say, names); const d = est(say), o = { id, title, say, sub, a: t, b: t + d }; t += d; return o; });
  const L = Object.fromEntries(LINES.map(l => [l.id, l]));
  return { LINES, DUR: t + 2.5, PHASES: phases.map(([id, n, d]) => ({ i: RAW.findIndex(r => r[0] === id), n, d })), at: (id, f = 0) => L[id].a + (L[id].b - L[id].a) * f };
}
