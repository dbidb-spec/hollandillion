# Ketelkoorts
## Lokaal spelen
Installeer Node.js 22 of nieuwer (https://nodejs.org). Dubbelklik daarna op `start.bat` (Windows)
of voer `bash start.sh` uit (Mac/Linux). Stoppen: Ctrl+C. Ratings staan in `data/ratings.json`.

## Met vrienden via internet
Dubbelklik op `online.bat` (Windows) of voer `bash online.sh` uit (Mac/Linux). In het venster verschijnt
een adres dat eindigt op `trycloudflare.com`: open dat zelf en stuur het naar je vrienden.
Het adres is bij elke start anders en werkt zolang het venster open is.

Nederlands categoriespel voor meerdere spelers: geef de ketel door voordat hij overkookt.

    npm install
    npm run dev        # http://localhost:3000
    npm test           # spelregels
    npm run build && npm start

- `src/game/vragen*.ts`: vragen en antwoorden per wereld (uitleg over de opmaak: `src/game/vraagtype.ts`)
- `src/game/personages.ts`: personages en kleuren (tekeningen in `src/components/personage.tsx`)
- `src/components/speeltafel.tsx` en `onthulling.tsx`: de speeltafel en de animatie na een antwoord; bewegingen onderaan `src/styles.css`
- `src/game/themas.ts`: teksten per wereld; tekeningen in `src/components/`, kleuren in `src/styles.css`
- `src/game/constants.ts`: harten, punten, tafelgroottes
- `src/game/engine.ts`: spelregels
- `src/routes/` en `src/styles.css`: pagina's en kleuren
- `src/lib/party.server.ts`: verzoeken; `src/lib/store.server.ts`: opslag

## Database (alleen nodig voor Lovable/serverless)
1. Voer `supabase/migrations/20261226000000_ketelkoorts.sql` uit in de database.
2. Zet op de server de variabelen `SUPABASE_URL` en `SUPABASE_SERVICE_ROLE_KEY`.
   Die sleutel is geheim: nooit met een `VITE_`-voorvoegsel, nooit in de code.

Zonder deze variabelen draait het spel lokaal, zonder database.

## In een bestaand Lovable-project (TanStack Start)
Kopieer `src/game`, `src/game-client`, `src/lib/party.functions.ts`, `src/lib/party.server.ts`,
`src/lib/store.server.ts`, `src/routes/index.tsx`, `src/routes/kamer.$code.tsx` en de migratie.
Behoud je eigen `__root.tsx`, `router.tsx`, `styles.css`, `vite.config.ts` en `components/ui`.
De root moet een `QueryClientProvider` bevatten.

## Het Dagtreksel
De dagelijkse modus per wereld (`/nederland/dag`, `/games/dag`, `/film/dag`, `/muziek/dag`): zes vragen, voor iedereen dezelfde, nieuw om middernacht (Nederlandse tijd).
Aantal vragen, tijd en punten staan in `src/game/constants.ts`. Voortgang en statistieken staan in de browser.
Een vraag toevoegen of verwijderen verandert ook de vragen van vandaag; doe dat dus liefst laat op de avond.
