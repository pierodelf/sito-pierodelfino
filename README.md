# L’isola di Piero

Versione statica ed esplorabile di [pierodelfino.it](https://pierodelfino.it/), realizzata con Three.js e Vite. Non richiede WordPress, account o API a runtime.

```sh
npm ci
npm run test
npm run build
npm run preview -- --host 0.0.0.0 --port 4173 --strictPort
```

Apri http://localhost:4173/. Per lo sviluppo usa `npm run dev`.

Usa WASD, le frecce o il joystick per muoverti. Trascina lo scenario o usa i pulsanti per ruotare la visuale. Avvicinati a una porta e premi E o scegli «Entra». All’interno puoi camminare, interagire con gli oggetti allo stesso modo e uscire dalla porta, con il pulsante «Esci dal locale» o con Esc. Il pulsante «Animazioni ambientali» ferma mare, barche e gabbiani.

Le cinque tappe sono accessibili direttamente dalla guida di bordo e dalla versione classica. Quest’ultima funziona anche senza JavaScript e si apre per impostazione predefinita con la preferenza di movimento ridotto.

Dal borgo puoi raggiungere il mercato del pesce e il molo a sud, la spiaggia a est, la piazza con campanile a ovest e il belvedere seguendo il sentiero in salita. Gli abitanti pescano, rammendano reti, remano, camminano e si ritrovano in piazza. Avvicinati per leggere i consigli su alcune tappe. «Animazioni ambientali» ferma anche i movimenti degli abitanti.

| Tappa | Contenuto |
| --- | --- |
| Officina | Servizi per il web |
| Galleria | Selezione di progetti dal portfolio |
| Casa di Piero | Profilo e collaborazioni |
| Faro | Contatti, indirizzo e partita IVA |
| Biblioteca | Selezione di articoli da «Risorse utili» |

Testi riassunti e link verificati sulle pagine pubbliche del sito e negli endpoint WordPress `/wp-json/wp/v2/pages` e `/wp-json/wp/v2/posts`. Per le schede complete, il modulo di contatto e gli archivi si segue il link al sito originale. Il logo e i metadati social sono quelli della home; i colori corallo e borgogna sono ripresi dalla palette del sito originale. Scenario, interni e personaggio sono generati nel progetto senza modelli 3D esterni. I tre quadri della galleria mostrano immagini tratte dalle corrispondenti schede del portfolio, ridotte e salvate localmente in WebP.
