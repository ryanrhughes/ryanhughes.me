# ryanhughes.me

Personal Astro site, deployed as static assets to the `personal-website` Cloudflare Worker.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

## Games

The [games index](https://ryanhughes.me/games/) is built from `src/pages/games.astro`.

`npm run dev` and `npm run build` run `npm run build:games` to install any locked dependencies
and build the games into `public` before Astro runs. The generated files are ignored by Git.

[Tiny Trouble](games/tiny-trouble/README.md) at `/games/tiny-trouble/` uses Node alone.
Run `npm run build:tiny-trouble` to rebuild it. Online rooms use the site's Worker at
`/tt-room/*`. See the game README for local multiplayer tests and deployment.

[Lights Out](games/lights-out/README.md) at `/games/lights-out/` uses Node alone.
Run `npm run build:lights-out` to rebuild its standalone HTML and copy it into the site.

The coin pusher at `/coin-pusher-astra/` lives in `games/coin-pusher-astra/`.
Use `npm run build:game` to rebuild it or `npm run dev --prefix games/coin-pusher-astra`
for interactive development after the first site build.

[Milo on Guard!](games/milo/README.md) lives in `games/milo/`. Its build creates
the standalone `games/milo/index.html` and copies it to `public/games/milo/index.html`
for the site at `/games/milo/`. From the site root, rebuild and test it with

```sh
npm run build:milo
npm test --prefix games/milo
npm run playtest --prefix games/milo
```

[Milo on Guard 3D](games/milo-3d/README.md) uses the same standalone build
process for `/games/milo-3d/`. Its browser playthrough requires WebGL 2.

```sh
npm run build:milo-3d
npm test --prefix games/milo-3d
npm run playtest --prefix games/milo-3d
```

Both playthroughs use Chromium. Set `CHROMIUM_PATH` if Chrome or Chromium is installed in a custom location.

## Deployment

```sh
npm run deploy:check
npm run deploy
```

Deployment uses the checked-in account, Worker, and existing custom domain from
`wrangler.jsonc`. It requires Wrangler authentication for the personal Cloudflare account.
