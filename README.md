# Enable automatic saves

1. Create a project at https://supabase.com/dashboard. In SQL Editor choose New query. Paste the entire setup.sql file and click Run. This creates the progress table with per-account row security.
2. Open the project's Connect dialog. Copy the Project URL and publishable key. Never use a secret or service_role key. Leave email login enabled.
3. Import this folder into Vercel as a Vite project. Under Settings > Environment Variables add VITE_SUPABASE_URL (Project URL) and VITE_SUPABASE_PUBLISHABLE_KEY (publishable key) for Production. Deploy or redeploy after setting them. Use the same names in .env.local for development.
4. In Supabase Authentication > URL Configuration set Site URL to your production address, e.g. https://your-app.vercel.app. Add that address with a trailing slash to Redirect URLs. Save. For local testing also allow http://localhost:5173/.
5. Visit the deployed URL. Use Sign up and confirm your email if requested. Sign in with email and password on each browser. Existing users can choose Set password while signed in, or request a password link from the sign-in page. The default email service may restrict recipients or rate-limit requests. Configure custom SMTP for public use.
6. Guest saves stay in the browser. To transfer clears, use Heroes > Transfer clears before signing in and enter that code after signing in.

Guest mode uses browser storage. Cloud mode reads on startup, on focus and every 15 seconds while visible. Each change saves immediately. Concurrent edits to the same hero's build use the last successful write. Sign out on shared devices. Cloud saves need connectivity. The transfer code only includes clears.

## Validation
Run node permissions.mjs to test the SQL policies with local PostgreSQL emulation. Run the regular UI test below without cloud variables. For sync-test.mjs use a separate test build with VITE_SUPABASE_URL=http://127.0.0.1:4173 and VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_test and preview on that address. This mocks the database and sign-in sessions. Never deploy the mock settings.

# Midway of Madness • React + Vite

Extract the zip. Open the folder containing package.json in VS Code. With Node 24 installed, run npm ci then npm run dev for local development.

## Deploy to Vercel
From this folder run npx vercel --prod and sign in when prompted. Alternatively push these files to GitHub and import the repository in Vercel. Choose Vite, npm run build and dist. No environment variables required.

## Test
Run npm run build then npm run preview. With the preview at http://127.0.0.1:4173/ run npm test in another terminal with CHROME_PATH set to your Chromium executable.

The snapshot in catalog.json uses the interactive item cards at https://midwaymadness.org/antiques and the roster at https://midwaymadness.org/hero (7.42a, checked December 18, 2026). Live cards take precedence over older summary counts. Both Tranquil Boots entries are included. Hero pools come from https://dota2-midway.vercel.app/data/hero_item_pools.json (December 19, 2026). Each pool includes the direct entries and their recursively reachable catalog components. A recipe component is a crafting option, not a guaranteed shop roll. Basic materials remain visible inside recipes. Unwavering Condition is event-only and absent from all hero pools. Saved out-of-pool picks can still be removed. Prices reflect recipe totals, not discounts. Shard and Unwavering Condition are unpriced. Blink price is inferred from Arcane Blink. Components without catalog entries are shown as ingredients. Routes are separated by / and components by +. The planner totals individual slots and does not deduct owned materials. It saves one plan per hero in local storage when available.

Unofficial fan reference. Dota 2 belongs to Valve. Artwork is served locally from public/icons. See ICONS.md for attribution.

Click the circle beside any hero in the planner to toggle a Puppet King win without switching heroes.

## Item details
The panel uses base values and condensed English gameplay descriptions. Sources include https://dota2-midway.vercel.app/data/items_and_recipes.json and https://midwaymadness.org/antiques. Arcane Blink includes the derived Intelligence bonuses from the provided reference screenshot. Other items show direct bonuses. In-run upgrades, augments and hero modifiers can change actual numbers. Unknown costs sort last in both price orders. Use node sort-test.mjs against the guest preview for sorting and panel tests.

## Recipe tree
Hover an item, focus it with the keyboard or tap Recipe tree beside the selected item. Click a linked item to open its details. Switch between alternate routes and press Escape to dismiss. Upgrade links reflect the full catalog. Run node tree-test.mjs with the same settings as the guest tests.

## Item Suggestions
Select an item and click Add to suggestions. Manage suggestions lets you copy a pick into My Build or remove it. Guest saves use browser storage. Cloud saves use two six-entry build rows per hero with keys suggested:1:Hero and suggested:2:Hero. Both are saved independently of the regular build. No schema change required.
