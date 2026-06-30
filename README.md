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
