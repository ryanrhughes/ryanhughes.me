# Tiny Trouble · Snow Day v0.2.3

Game design by Emma. A pixel platformer with 14 pets, 104 replayable levels, hints and ten Classic replays. Play solo, share a keyboard or touch screen with a friend, or invite up to seven friends on their own devices. Turn phones sideways.

## Buddy Pack

Select Solo + Pal or Two Players from Buddy Pack. Online hosts can choose Levels, then Buddy Pack.

- 101 Tippy Timber. Keep the plank level for 12 seconds while the snowball rolls.
- 102 Bullseye. One pet aims and fires. Their friend steers in flight.
- 103 Hide & Seek. Look away while the other player hides. Start the 30-second clock when ready.
- 104 Star Swap. Flip crosses of stars to light both boards. Switch places every 30 seconds.

## Play together

1. Open **/games/tiny-trouble/** on every device. Choose **Friends**.
2. The host chooses **Create Room**, picks a pet and skin, then presses **Create Room** again. Send the six-character code privately to friends you know.
3. Each friend chooses **Join Room**, picks a pet, taps **Enter Code**, types the code and taps **Join**.
4. Once the pets appear, the host picks a level and presses **Play**. Keep the host screen awake with the game open. Other players can come back using the same code while the host stays connected. Closing or refreshing the host tab ends the room.

Use the arrows, Jump and Use on screen. On a keyboard move with A/D or the arrows, jump with Space and use E. Press H for a hint, C for Quick Chat or Esc for the room menu. The game keeps running during online menus. Quick Chat offers eight preset phrases. Stars, best times, pet and sound preferences stay in browser storage for this site. Copies on other domains have their own saves and room codes.

## Hosting

The site build connects to the existing Cloudflare Worker on the same origin. A new **TINY_TROUBLE_ROOMS** binding maps each six-character code to a **TinyTroubleRoom** Durable Object. The new router delegates existing pages and the Lights Out relay to the original handler. Keep the Lights Out migration and apply the additional **tiny-trouble-rooms-v1** migration in order. Deploy the assets and Worker together. The hosted client uses no external signaling service, peer connection, microphone or camera.

The host runs physics and uploads each frame once. The relay forwards it to the other players. Guests send only input counters, directions and bounded choices. The host is trusted. Anyone with the code can join a running room. There is no public matchmaking, free-text chat or account system. The room code is in the WebSocket path and may appear in infrastructure logs. The game writes no message history to a database. Room traffic uses Worker and Durable Object resources. Review usage, request limits and available edge rate limits before opening the site to a large audience.

## Build and verify

From the site root, use Node alone to build this game or run the normal site build. Generated HTML is ignored by Git.

```sh
npm run build:tiny-trouble
node --test workers/lights-out.test.mjs workers/tiny-trouble.test.mjs
```

For a deployment rehearsal, install the site's locked dependencies and run the full build, Wrangler dry run and local preview.

```sh
npm ci
npm run build
npm run deploy:check
npx wrangler dev --local
```

Open the local address at **/games/tiny-trouble/** on two clients. Check the live count, simultaneous movement, Quick Chat, room exit and rejoin. Check the existing home page, a 404 and Lights Out. After deployment, **/tt-room/health** should report **TT023**. Test one phone on cellular and the other on Wi-Fi. A successful health response alone doesn't verify the socket upgrade.

### Optional game tests

From this folder, make `@napi-rs/canvas` and `ws` available to Node for the test harness. They are unnecessary for the production build. For example, install them in a temporary local directory with `npm install --prefix ./dist/test-tools --no-save @napi-rs/canvas ws`, then set `NODE_PATH` to the absolute path of `dist/test-tools/node_modules`.

```sh
node build.mjs --standalone
node test/routes.cjs
node test/milestones.cjs
node test/interactions.cjs
node test/online.cjs
# With Wrangler running on 127.0.0.1:8787 in another terminal
node test/online.cjs --worker
```

The Worker unit tests double the platform APIs. The optional `--worker` client test opens real sockets to local Wrangler and exercises eight clients, a ninth join attempt, shared goals, rejoining, score saves, the safe, tag and guessing turns. Use `TT_TEST_PORT` to override the local Wrangler port.

For a separate standalone copy, `node build.mjs --standalone` writes **dist/index.html**. Use `node server.cjs --lan` on trusted home Wi-Fi for the optional local relay. Standalone static copies can still try PeerJS over WebRTC. The site build excludes both transports.

## Release history

- **0.2.3** adds Buddy Pack and directional laser beams with a visible warning before the computer fires. Deploy the TT023 client and Worker together.
- **0.2.2** adds Glitz, Peach, Bean, Mochi, Misty and Sunny.
- **0.2.1** adds the site build, games listing, server-relayed rooms and tests. A host changing direction now leaves other players' held directions intact.
- **0.2.0** added ten Specials including the level 10 safe, rising lava, laser tag, mystery items and a holiday elf, plus Quick Chat, bonk sounds and Classic replays.
- **0.1.0** introduced the pets, movement, music, platform puzzles and shared play, building on Lights Out.

The earlier standalone release is independent. To roll back a site deployment, restore the previous working Worker and assets together. Preserve applied migration history for any subsequent deployment.
