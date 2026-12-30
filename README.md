# L’isola di Piero

Versione statica ed esplorabile di [pierodelfino.it](https://pierodelfino.it/), realizzata con Three.js e Vite. Non richiede WordPress, account o API a runtime.

```sh
npm ci
npm run test
npm run build
npm run preview -- --host 0.0.0.0 --port 4173 --strictPort
```

Apri http://localhost:4173/. Per lo sviluppo usa `npm run dev`.

Usa WASD, le frecce o il joystick per muoverti. Trascina lo scenario o usa i pulsanti per ruotare la visuale. Avvicinati a una porta e premi E o scegli «Entra». All’interno puoi camminare, interagire con gli oggetti allo stesso modo e uscire dalla porta, con il pulsante «Esci dal locale» o con Esc. Con Spazio salti, con Maiusc corri e con M apri la mappa.

«Mappa» porta subito a una pagina del sito o a un luogo dell’isola. «Menu» raccoglie luce (giorno, tramonto, notte), suoni, etichette, animazioni ambientali, ombre, minimappa, foto, guida e versione classica. I suoni sono spenti finché non li attivi.

Sull’isola ci sono 20 mattoncini d’oro da raccogliere. Mattoncini, pagine visitate e preferenze restano salvati nel browser (`localStorage`) e si possono azzerare dal menu. Le posizioni sono in `src/adventure.js`; i test controllano che siano tutte raggiungibili.

Le ombre sono attive su computer e si spengono da sole se la scena rallenta; su telefono si attivano dal menu.

Per lo zoom usa i pulsanti + e −, due dita sulla visuale o, con la visuale attiva, la rotella, il trackpad o i tasti + e −. Il porto e ogni interno conservano il proprio livello di zoom durante la visita.

Le cinque tappe sono accessibili direttamente dalla guida di bordo e dalla versione classica. Quest’ultima funziona anche senza JavaScript e si apre per impostazione predefinita con la preferenza di movimento ridotto.

Su mobile, «Esplora l’isola» carica la scena 3D. Tocca e trascina a sinistra per il joystick, trascina a destra per ruotare e spingi il joystick fino in fondo per correre. La guida è nel menu. Alle porte usa il pulsante in basso a destra oppure tocca due volte lo scenario sul lato destro. Vedi anche l’[audit mobile](docs/mobile-audit.md).

Il borgo è un porto mediterraneo immaginario all’epoca dei pirati. A sud trovi il mercato delle spezie, la taverna, il fortino e tre velieri all’ormeggio. Al mercato si contratta, passano facchini e le guardie inseguono un borseggiatore. Avvicinati per leggere le grida dei mercanti e i consigli su alcune tappe. «Animazioni ambientali» ferma anche i movimenti degli abitanti. Restano esplorabili la spiaggia, la piazza e il belvedere.

Il mercato si allarga con nuove merci, una chiromante, un suonatore, un giocoliere e un’asta. Dalla spiaggia a est o dall’uliveto a ovest, segui la costa fino alle passerelle dei due trabocchi, ispirati a quelli abruzzesi. Verso nord trovi la cala del relitto e la torre in rovina; a nord-est, il vigneto terrazzato e il mulino.

Al centro della piazza, le frecce del palo segnaletico indicano edifici e luoghi da esplorare. L’osteria con pergola è a sud-ovest della piazza; la taverna dei marinai è a ovest del mercato. In entrambe si può entrare dalla porta.

| Tappa | Contenuto |
| --- | --- |
| Officina del maestro d’ascia | Servizi per il web |
| Galleria delle carte nautiche | Selezione di progetti dal portfolio |
| Casa di Piero | Profilo e collaborazioni |
| Faro | Contatti, indirizzo e partita IVA |
| Biblioteca e archivio nautico | Selezione di articoli da «Risorse utili» |

Testi riassunti e link verificati sulle pagine pubbliche del sito e negli endpoint WordPress `/wp-json/wp/v2/pages` e `/wp-json/wp/v2/posts`. Per le schede complete, il modulo di contatto e gli archivi si segue il link al sito originale. Il logo e i metadati social sono quelli della home; i colori corallo e borgogna sono ripresi dalla palette del sito originale. Scenario, interni e personaggio sono generati nel progetto senza modelli 3D esterni. I tre quadri della galleria mostrano immagini tratte dalle corrispondenti schede del portfolio, ridotte e salvate localmente in WebP.

## Pubblicazione su GitHub Pages

Esegui `npm run deploy:pages` per preparare il sito e caricarlo sul ramo `gh-pages` del repository, senza modificare la build locale.

La prima volta, su GitHub apri **Settings → Pages**, scegli **Deploy from a branch**, seleziona **gh-pages** e **/ (root)**, poi salva. Il sito sarà disponibile all’[indirizzo GitHub Pages dell’isola](https://pierodelf.github.io/sito-pierodelfino/). Dopo ogni aggiornamento che vuoi pubblicare, esegui di nuovo lo stesso comando.
