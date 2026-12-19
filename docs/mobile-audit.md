# Audit mobile

Chromium con emulazione touch, DPR 2 richiesto e limitazione CPU a 4×. Misure in pixel CSS.

| Viewport | Scenario in gioco prima | Scenario in gioco dopo | Altezza pagina prima → dopo |
| --- | --- | --- | --- |
| 360 × 640 | 339 × 544 | 360 × 640 | 1511 → 640 |
| 390 × 844 | 369 × 748 | 390 × 844 | 1632 → 844 |
| 412 × 915 | 391 × 768 | 412 × 915 | 1631 → 915 |
| 844 × 390 | 810 × 496 | 844 × 390 | 1030 → 390 |

Prima, la guida era sotto la scena, in orizzontale la scena superava l’altezza disponibile e il modulo 3D veniva richiesto all’apertura. Dopo, nessuno scorrimento orizzontale o verticale durante il gioco nei quattro viewport; la versione classica continua a scorrere. I controlli di gioco misurano almeno 44 × 44 px e non si sovrappongono. La guida e i contenuti usano pannelli in basso con chiusura visibile; la minimappa si può nascondere. Il modulo 3D arriva solo dopo «Esplora l’isola».

Il profilo leggero dei telefoni parte con DPR 1,25 anziché 1,5; al viewport 390 × 844, con animazioni attive, il DPR è sceso a 1,1. Il campionamento di `requestAnimationFrame` in emulazione non misura direttamente i fotogrammi WebGL mostrati né la fluidità su telefoni reali.

## Lighthouse 13.9.0, mobile headless

Misura dell’apertura della pagina, prima di toccare «Esplora».

| Metrica | Prima | Dopo |
| --- | ---: | ---: |
| Performance | 70 | 99 |
| Accessibilità | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 92 | 92 |
| LCP | 0,75 s | 1,21 s |
| TBT | 146.706 ms | 113 ms |
| CLS | 0 | 0 |

Il report iniziale segnala un timeout («The page loaded too slowly to finish within the time limit»): i valori iniziali possono essere incompleti. La nuova misura non ha questo avviso. Il poster è visibile all’apertura, ma il suo uso non ha ridotto l’LCP misurato in queste due esecuzioni.
