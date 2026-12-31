// Nivåstyrning som en bubbla i en sorterad lista. Problemen ligger från lättast till svårast
// och spelaren har en plats i listan. Rätt svar bubblar uppåt, en miss bubblar nedåt.
//
// Fas 1, skattning: tre frågor med start i mitten och halverade kliv (250, 125, 63 platser).
// Fas 2, träning: platsen flyttas ned till där chansen att klara problemet är cirka 90 %,
// och därefter väger en miss nio gånger så tungt som ett rätt svar. Det ger jämvikt vid 90 %.
const Niva = (() => {
  const SKATTNING = 3, MITT = 500, GAP = 382;   // 382 ratingpoäng = 90 % enligt Elo
  const RATT = 1, SVAR = 2;                     // 0 = miss, SVAR = "För svår"
  const klam = x => Math.max(0, Math.min(999, x));

  const ny = (plats = MITT, n = 0) => ({ plats, n });

  function svar(s, r, ratings) {
    const upp = r === RATT, n = s.n + 1;
    if (n <= SKATTNING) {
      const steg = 500 / 2 ** n;
      let plats = klam(s.plats + (upp ? steg : r === SVAR ? -1.5 * steg : -steg));
      if (n === SKATTNING) {
        const mal = ratings[Math.round(plats)] - GAP;
        plats = Math.max(0, ratings.findIndex(x => x >= mal));
      }
      return { plats, n };
    }
    // klivet krymper från 12 till 3 platser under de första trettio träningsproblemen
    const steg = Math.max(3, 12 * 0.95 ** (n - SKATTNING - 1));
    return { plats: klam(s.plats + (upp ? steg : r === SVAR ? -13 * steg : -9 * steg)), n };
  }

  // historik: problemindex i tur och ordning. Närmaste grannen i listan väljs, helst en ny.
  // Ett gammalt problem får komma tillbaka tidigast efter 40 andra.
  function valj(s, antal, historik, slump = Math.random) {
    const sedda = new Set(historik), nyss = new Set(historik.slice(-40));
    const fria = Array.from({ length: antal }, (_, i) => [Math.abs(i - s.plats) + (sedda.has(i) ? 50 : 0), i])
      .filter(x => !nyss.has(x[1])).sort((a, b) => a[0] - b[0]);
    return fria[Math.floor(slump() * 5)][1];
  }
  return { ny, svar, valj, SKATTNING, SVAR };
})();
if (typeof module !== 'undefined') module.exports = Niva;
