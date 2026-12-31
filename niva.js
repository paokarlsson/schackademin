// Nivåstyrning som en bubbla i en sorterad lista. Problemen ligger från lättast till svårast
// och spelaren har en plats i listan. Rätt svar bubblar uppåt, en miss bubblar nedåt.
//
// Fas 1, skattning: tre frågor med start i mitten och halverade kliv (250, 125, 63 platser).
// Fas 2, träning: platsen ligger där chansen att klara problemet är cirka 90 %.
// I snitt ligger 6 av 10 problem på platsen, 3 är lättare och 1 är svårare. Varje problem slumpas.
const Niva = (() => {
  const SKATTNING = 3, MITT = 500, GAP = 382;   // 382 ratingpoäng = 90 % enligt Elo
  const RATT = 1, SVAR = 2;                     // 0 = miss, SVAR = "För svår"
  // avstånd i ratingpoäng från spelarens plats, slumpas inom spannet
  const SPANN = { niva: [-75, 75], latt: [-500, -150], svar: [150, 450] };
  const klam = x => Math.max(0, Math.min(999, x));

  const ny = (plats = MITT, n = 0) => ({ plats, n });

  function svar(s, r, ratings, index) {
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
    // Flytten beror på hur väntat resultatet var: ett löst lätt problem ger nästan inget,
    // en miss på ett svårt problem kostar lite. På platsen ger det 1 upp mot 9 ned.
    const chans = 1 / (1 + 10 ** ((ratings[index] - ratings[Math.round(s.plats)] - GAP) / 400));
    const k = Math.max(30, 120 * 0.95 ** (n - SKATTNING - 1));
    return { plats: klam(s.plats + k * (upp ? 1 - chans : -chans * (r === SVAR ? 1.4 : 1))), n };
  }

  const typ = (slump = Math.random) => { const x = slump(); return x < 0.6 ? 'niva' : x < 0.9 ? 'latt' : 'svar'; };

  // historik: problemindex i tur och ordning. Ett problem får komma tillbaka
  // tidigast efter 40 andra, och bara om inget nytt ligger nästan lika bra till.
  function valj(s, ratings, historik, sort = 'niva', slump = Math.random) {
    const [a, b] = SPANN[sort], skattar = s.n < SKATTNING;
    const mal = ratings[Math.round(s.plats)] + (skattar ? 0 : a + (b - a) * slump());
    const sedda = new Set(historik), nyss = new Set(historik.slice(-40));
    const fria = ratings.map((r, i) => [Math.abs(r - mal) + (sedda.has(i) ? 60 : 0), i])
      .filter(x => !nyss.has(x[1])).sort((p, q) => p[0] - q[0]);
    return fria[Math.floor(slump() * 5)][1];
  }
  return { ny, svar, typ, valj, SKATTNING, SVAR };
})();
if (typeof module !== 'undefined') module.exports = Niva;
