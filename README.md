# RetroPixel

Browser-based Game Boy Advance emulator MVP built with Next.js, TypeScript, Tailwind CSS, Zustand, and an mGBA WebAssembly adapter.

## MVP Features

- Upload local `.gba` ROM files up to 100 MB.
- Run the emulator in a 240 x 160 canvas with 1x, 2x, 3x, and fit scaling.
- Run ROMs through a bundled GBA.js fallback core when mGBA WASM assets are not present.
- Keyboard controls: W/A/S/D, J/K, U/I, Enter, and Space.
- Mobile touch controls for d-pad, face, shoulder, Start, and Select buttons.
- Local SRAM save/load through IndexedDB.
- 10 local save-state slots through IndexedDB.
- Recent ROM library stored locally.

## mGBA WASM Adapter

Place the compiled mGBA browser artifacts in `public/`:

```text
public/mgba.js
public/mgba.wasm
public/bios.bin
```

The loader in `src/services/mgbaService.ts` expects `public/mgba.js` to define:

```ts
window.createMgbaCore = async ({ canvas, audioContext, onFrame }) => ({
  async loadRom(data) {},
  start() {},
  pause() {},
  reset() {},
  destroy() {},
  pressButton(button) {},
  releaseButton(button) {},
  exportSram() {},
  importSram(data) {},
  saveState() {},
  loadState(data) {},
});
```

When the adapter is missing, the app runs the ROM with `react-gbajs` / GBA.js so games are playable while the mGBA WASM build is being prepared.

## Development

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Analytics

Google Analytics 4 is wired through `NEXT_PUBLIC_GA_MEASUREMENT_ID`.

```text
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-38WS44G1JK
```

Google Search Console ownership is verified through the domain provider / DNS record for `retropixel.cc`.

## GBA Game Library Sync

RetroPixel can build its own GBA library from the EmulatorGamer popular GBA list, enrich each game with original SEO content, and store the result in Cloudflare D1. The `/games` directory and `/games/[slug]` detail pages read from D1 when the `DB` binding is configured, with the bundled seed games used as a local fallback.

Create the D1 database and copy its database id into `wrangler.jsonc`:

```bash
npx wrangler d1 create retropixel-games
```

Create the R2 bucket used for mirrored library images:

```bash
npx wrangler r2 bucket create retropixel-assets
```

`wrangler.jsonc` binds that bucket as `ASSET_BUCKET`. Configure the public asset base URL to match the custom domain attached to the bucket:

```text
ASSET_PUBLIC_BASE_URL=https://assets.retropixel.cc
```

For production, add `assets.retropixel.cc` as the R2 custom domain for `retropixel-assets` in Cloudflare so stored objects are available at URLs such as `https://assets.retropixel.cc/gba/covers/example-game.jpg`.

Create the PRD tables:

```bash
npx wrangler d1 execute retropixel-games --local --file docs/gba-library-schema.sql
npx wrangler d1 execute retropixel-games --remote --file docs/gba-library-schema.sql
```

```text
games
game_screenshots
game_faqs
sync_logs
```

Configure production secrets:

```text
CRON_SECRET=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

`OPENAI_API_KEY` is optional. Without it, the sync service writes original fallback storyline, gameplay, tips, and FAQ content.

Run a manual sync from this machine directly into the remote D1 database:

```bash
npm run sync:games -- --limit=20
```

Run the same sync into the local Wrangler D1 database:

```bash
npm run sync:games -- --local --limit=20
```

During sync, cover art and screenshots are downloaded from the source site, uploaded to R2, and stored in D1 as first-party URLs:

```text
gba/covers/{slug}.{ext}
gba/screenshots/{slug}-{index}.{ext}
```

Use a different bucket or public domain when needed:

```bash
ASSET_PUBLIC_BASE_URL=https://assets.retropixel.cc npm run sync:games -- --limit=20
npm run sync:games -- --asset-bucket=retropixel-assets --asset-base-url=https://assets.retropixel.cc --limit=20
```

If an image download or R2 upload fails, the sync logs a warning and keeps the original source URL for that image so the game row can still be written. Use `--skip-assets` to write source image URLs without mirroring.

## Cloudflare Deployment Cache

In Cloudflare, enable compression for the zone:

```text
Brotli
Gzip
```

Static runtime assets are configured with long-lived browser cache headers:

```text
Cache-Control: public, max-age=31536000, immutable
```

This applies to `public/mgba.wasm`, `public/mgba.js`, `public/bios.bin`, fonts, images, CSS, JS, and hashed Next.js build assets. The mGBA WASM runtime is therefore downloaded once by returning users unless the asset URL changes or their browser cache is cleared.

When replacing non-hashed files such as `public/mgba.wasm`, use a new filename or purge the Cloudflare cache after deployment so existing users do not keep the old immutable asset.
