// Nivåstyrning: uppskattar spelarens rating och väljer problem med cirka 90 % chans att lösas.
// Allt räknas fram ur historiken, en lista med [problemindex, 1 = rätt, 0 = miss].
const Niva = (() => {
  const MAL = 0.9;                                   // önskad andel rätt
  const GAP = 400 * Math.log10(MAL / (1 - MAL));     // 382 poäng under spelaren ger 90 % enligt Elo
  const G = Array.from({ length: 125 }, (_, i) => 200 + i * 25);
  const chans = (spelare, problem) => 1 / (1 + 10 ** ((problem - spelare) / 400));

  function ny(start) {
    return { p: norm(G.map(g => Math.exp(-(((g - start) / 300) ** 2) / 2))), just: 0 };
  }
  function norm(a) { const s = a.reduce((x, y) => x + y, 0); return a.map(x => x / s); }
  function rating(s) { return s.p.reduce((x, p, i) => x + p * G[i], 0); }
  function svar(s, problem, ratt) {
    let p = norm(s.p.map((x, i) => x * (ratt ? chans(G[i], problem) : 1 - chans(G[i], problem))));
    // lite osäkerhet läggs till varje gång, så att nivån följer med när spelaren utvecklas
    p = norm(p.map((x, i) => 0.8 * x + 0.1 * (p[i - 1] ?? x) + 0.1 * (p[i + 1] ?? x)));
    // finjustering mot den verkliga andelen rätt
    const just = Math.max(-500, Math.min(400, s.just + 30 * ((ratt ? 1 : 0) - MAL)));
    return { p, just };
  }
  const mal = s => rating(s) - GAP + s.just;
  // historik: problemindex i tur och ordning. Nya problem går före, men ett gammalt får
  // komma tillbaka efter 40 problem om de nya ligger mer än 100 poäng sämre till.
  function valj(s, ratings, historik, slump = Math.random) {
    const m = mal(s), sedda = new Set(historik), nyss = new Set(historik.slice(-40));
    const fria = ratings.map((r, i) => [Math.abs(r - m) + (sedda.has(i) ? 100 : 0), i])
      .filter(x => !nyss.has(x[1])).sort((a, b) => a[0] - b[0]);
    return fria[Math.floor(slump() * 5)][1];
  }
  return { ny, svar, rating, mal, valj, chans };
})();
if (typeof module !== 'undefined') module.exports = Niva;
