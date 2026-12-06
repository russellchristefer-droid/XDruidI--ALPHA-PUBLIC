# Security

XDruid I is an alpha browser game. The playable yard is client-side. Treat the repository and any hosted copy as a public game, not a place for secrets. Features and save layout can change without a migration.

## Reporting

Report a security problem privately to russell.christefer@gmail.com. The company is XDruid-I ALPHA LLC. Use GitHub private security reporting on this repository if it is enabled. Do not open a public issue that includes a working exploit, a stolen token, or step-by-step attack instructions.

Say what you tried, what you expected, and what happened. Allow a reasonable time to fix it before you describe it in public.

## What this project does not want in git

- Passwords, API keys, session cookies, or `.env` files with real secrets
- Private player saves
- Copies of third-party art packaged so other people can reuse the raw files on their own

## What you should expect

- The homestead save lives in your browser. Anyone who can use that browser profile can open the save. Use a device you trust.
- Sign-in, if the host turns it on, uses a session cookie. Do not paste that cookie into chat or issues.
- Assets are loaded from the same site as the game. The game runs in a desktop browser on a personal computer. A phone or a tablet is asked to open the address there. A link that a phone tries to open as an application is the wrong kind of link.

## Hosting

The live site is [xdruidi.grok.me](https://xdruidi.grok.me). Cloudflare is the edge in front of that host. The page is not kept in that cache (`no-store`; Cloudflare reports DYNAMIC). This project is not a Cloudflare Worker, Pages app, or tunnel. Do not add one, and do not point a second address at the game. `stun:stun.cloudflare.com` is only a WebRTC address, not the host.

## Hardening already in the client

- Sprite and sound loads that fail do not freeze the title. The game continues without that one file.
- Phones draw the yard at a lower pixel ratio and load pictures in a smaller queue so the page can start.
- Portal, rock, sky, and island plates are drawn once and reused, instead of rebuilding them every frame.
