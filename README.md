# Zip Lab — everyday mechanics studio

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

Original, interactive educational browser app built for Pollinations quest [#24040](https://github.com/pollinations/pollinations/issues/24040). No external code, build step or app/server key. [Play Zip Lab](https://suraj7450.github.io/zip-lab/).

## Play

Open via a local static HTTP server (`python -m http.server 8080` in this folder), or host the app and bundled fonts at an HTTPS static website. Move the range slider; separate the assembly; lift the slider cover; inspect all four parts. Then diagnose three curated simulated faults. Offline rehearsal makes no API calls.

AI mode uses the visitor’s own Pollinations Pay PKCE connection. The consent screen pre-fills GPT-5.4 Nano, a $1 remaining key budget and seven-day expiry (editable, not a hard final-charge cap). No extra account scopes are needed. Quest-only keys retain the exact model and budget/expiry restrictions; ordinary keys may have broader model scope or unlimited remaining budget/expiry if the visitor approves them at Pollinations. Ordinary keys use the visitor’s Quest balance first and may use the visitor’s Paid balance when Quest is insufficient; **every ordinary-key generation needs a fresh explicit confirmation** in Zip Lab. No developer or server key is used.

The callback validates the key without generating, and each AI request re-checks the pinned model's current Quest eligibility and the key’s permissions, validity, spending policy and remaining budget. A changed balance policy aborts without generation. Actual costs vary; Pollinations checks estimated cost against the key budget but the final charge may exceed it. Only one explicit request can curate a diagnostic run. It uses a small JSON selection from authored case/hint IDs; model output cannot add facts, code, HTML or arbitrary content. Duplicate case/part categories and unknown IDs are rejected. No automatic model fallback, retries or generation during OAuth. The token is held in memory and cleared on disconnect/reload; PKCE pending state is temporarily in sessionStorage and removed on callback. Users can revoke keys in the Pollinations dashboard. Offline rehearsal requires no API calls or credits.

- Official [Pollinations Pay guide](https://github.com/pollinations/pollinations/blob/main/BRING_YOUR_OWN_POLLEN.md)
- [Pollinations model catalogue](https://gen.pollinations.ai/models)

## Factual basis

The original simplified SVG and curated case studies are based on these manufacturer explanations, paraphrased, not copied:
- [YKK: Structure of a zipper and Y-shaped tunnel](https://www.ykk.com/english/ykk/tech/01.html)
- [YKK Americas: The Structure of a Zipper](https://ykkamericas.com/the-structure-of-a-zipper/)

This is a simplified closed-end zipper diagram, not to scale; it illustrates the three broad functional components plus the internal guide in the slider. Cases are fictional conceptual examples, not repair or electrical instructions. No YKK imagery or trademarks used in artwork.

## Validation

Local Chromium tests intercept Pollinations and all external traffic; no model calls or user data. Real account consent UI, model quality and a public deployment have not been exercised by these tests.

Typography: bundled unmodified Inter and Lora fonts under SIL OFL 1.1; see licenses in fonts/. No external typography request.
