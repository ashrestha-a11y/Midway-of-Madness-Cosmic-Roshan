# Install in the existing React project
Copy app.jsx into the folder containing package.json, replacing the older app.jsx. Merge the included public folder into that folder. Check that public/icons/items/ballista.png exists. Keep your .env.local, cloud.jsx and catalog.json. Refresh the app and include public/icons when deploying.

Dota 2 artwork belongs to Valve. Sources include https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/ (items and heroes) and https://dota2-midway.vercel.app/images/items/dark_carnival_game_mode/ (event artwork, referenced by https://dota2-midway.vercel.app/data/items_and_recipes.json). This unofficial reference is unaffiliated with Valve.

For the complete package, run node icons-test.mjs against the guest preview on 127.0.0.1:4173 with CHROME_PATH set.
