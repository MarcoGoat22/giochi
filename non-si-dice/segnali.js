// I disegni del gioco: segnali stradali, tutti in SVG.
const SEGNALI = (() => {
  const RO = '#d0202e', BLU = '#1450a0', NE = '#16181c', BI = '#fff', GI = '#ffc400';
  // fumetto barrato: il divieto di dire
  const fumetto = c => `<path d="M-34-26H34Q46-26 46-14V14Q46 26 34 26H4L-16 44V26H-34Q-46 26-46 14V-14Q-46-26-34-26Z" fill="${c}"/>`;
  const divieto = (r = 100) => `<g transform="scale(${r / 100})"><circle r="100" fill="${BI}"/><circle r="89" fill="none" stroke="${RO}" stroke-width="20"/><g transform="translate(0 -4) scale(1.08)">${fumetto(NE)}<g fill="${BI}"><circle cx="-20" r="6"/><circle r="6"/><circle cx="20" r="6"/></g></g><path d="M-60-60L60 60" stroke="${RO}" stroke-width="18"/></g>`;
  // il tempo: un limite di velocità col bordo che si consuma
  const tempo = () => `<svg class="limite" viewBox="-60 -60 120 120" aria-hidden="true"><circle r="58" fill="${BI}"/><circle r="49" fill="none" stroke="#e9d3d5" stroke-width="14"/><circle id="bordo" r="49" fill="none" stroke="${RO}" stroke-width="14" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90)"/></svg>`;
  // carta d'oro: il rombo della strada con precedenza
  const rombo = t => `<svg class="rombo" viewBox="-60 -60 120 120" role="img" aria-label="Vale ${t}"><rect x="-40" y="-40" width="80" height="80" rx="9" transform="rotate(45)" fill="${BI}" stroke="${NE}" stroke-width="3"/><rect x="-30" y="-30" width="60" height="60" rx="5" transform="rotate(45)" fill="${GI}"/><text y="13" text-anchor="middle" font-size="36" font-weight="900" fill="${NE}">×${t}</text></svg>`;
  const stop = t => `<svg class="stop" viewBox="-62 -62 124 124" aria-hidden="true"><path d="M-25-60H25L60-25V25L25 60H-25L-60 25V-25Z" fill="${BI}"/><path d="M-22.500-54H22.500L54-22.500V22.500L22.500 54H-22.500L-54 22.500V-22.500Z" fill="${RO}"/><text y="14" text-anchor="middle" font-size="38" font-weight="900" fill="${BI}">${t}</text></svg>`;
  // copertina: il cartello col gatto sopra; y = dove comincia il titolo, il disegno sta tutto sopra
  const copertina = (w, h, y) => {
    const su = 58, terra = y - 14, alto = terra - su, r = Math.min(w * .37, alto / 2.95, 210), k = r / 100, cx = w / 2, cy = terra - r - alto * .06;
    return `<svg viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${BLU}"/><path d="M0 ${terra - 34}Q${w * .25} ${terra - 74} ${w * .55} ${terra - 34}T${w} ${terra - 52}V${h}H0Z" fill="#1d5fb8"/>
<rect x="${cx - 6 * k}" y="${cy}" width="${12 * k}" height="${terra + 20 - cy}" fill="#c3cad3"/><rect x="${cx + k}" y="${cy}" width="${5 * k}" height="${terra + 20 - cy}" fill="#96a1af"/><g class="dondola" style="transform-origin:${cx}px ${terra}px"><g transform="translate(${cx + 4 * k} ${cy - r * .965}) scale(${k * .74})">${K.gatto('su')}</g><g transform="translate(${cx} ${cy})">${divieto(r)}</g></g>
<path d="M0 ${terra - 8}Q${w * .4} ${terra - 22} ${w} ${terra + 2}V${h}H0Z" fill="#0f3f86"/></svg>`;
  };
  return { divieto, tempo, rombo, stop, copertina, fumetto, RO, BLU, NE, BI, GI };
})();
