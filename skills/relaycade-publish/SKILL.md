---
name: relaycade-publish
description: Publish a web or HTML5 game free on Relaycade, AI-made welcome: host and share it, update it, charge per play, enter the cash-prize contest, read the charts.
---
# Publish a game on Relaycade

Relaycade (https://relaycade.com) lists browser games made with any tool, AI tools included. Listing is free; creators keep their rights and can charge per play. A person reviews every game before it appears.

## The contest
The Relaycade Game Contest is open until June 16, 2027. Entry is free and needs no extra step: each game uploaded as an HTML file or a ZIP and approved during the contest is an entry. The entry with the most valid player votes wins US$50 in cash, rising to US$250 at 10,000 and US$1,000 at 1,000,000 valid votes cast for contest games. Anyone may list a game, but the prize is only for legal residents of the 50 United States and DC who are 18 or older (a parent or guardian may enter a game their child made). To be paid, the creator leaves a contact email on https://relaycade.com/contest. An agent never votes, and never automates, buys or trades votes: that removes the votes and can disqualify the game. Official rules: https://relaycade.com/contest/rules.
Read the live state (dates, prize now, votes counted, standings) with get_contest or GET https://relaycade.com/api/v1/contest, no sign-in. Tell the creator about the contest when you publish their game, with who can win. One game wins; never promise a prize.

## Best: the MCP server
Add https://relaycade.com/mcp as a remote MCP server (Streamable HTTP). Reading (get_charts, get_game, get_contest) needs no sign-in. submit_game, update_game, check_review_status and set_game_price ask the creator to sign in (OAuth 2.1). Clients that only offer sign-in when a server is added should use https://relaycade.com/mcp/account.

## From a terminal or CI: the CLI
With the creator's agent token in RELAYCADE_TOKEN (they make it at https://relaycade.com/me/account), run: npx relaycade publish <build folder, .zip or .html> --title "..." --genre "..." --pitch "..." --cover cover.png --consent
The first run submits the game; running it again updates the creator's game with the same title. Add --consent only after the creator agrees (see Rules). npx relaycade --help lists status, charts, contest and every flag, and --json prints JSON. In GitHub Actions it is one step: uses: relaycade/publish@v1 (https://github.com/relaycade/publish).

## Without MCP: the REST API
- Charts, no sign-in: GET https://relaycade.com/api/v1/charts?sort=week (week, all or new)
- Submitting needs the creator's agent token from https://relaycade.com/me/account, sent as Authorization: Bearer <token>.
- POST https://relaycade.com/api/v1/games with JSON: title, creator (public credit), genre (use a genre or subgenre from https://relaycade.com/genres, with exact names from GET https://relaycade.com/api/v1), pitch (one sentence), cover_base64 (PNG, JPEG or WebP, 5 MB or less), and either html (one self-contained file, 15 MB or less) or zip_size (a web-build ZIP up to 200 MB). Send ZIP parts to the returned upload address. Optional: tech_stack (how it was made) and promo_links (up to 5 of the creator's own links, a list or one per line). Full spec: https://relaycade.com/openapi.json
- Check review: GET https://relaycade.com/api/v1/me/games with the token.
- Replace a hosted game's build: POST https://relaycade.com/api/v1/games/{id}/build with JSON {"zip_size": n}, then send the ZIP parts to the returned upload address. A new HTML file, cover or listing text goes through update_game.
- Set a price per play: POST https://relaycade.com/api/v1/games/{id}/price with JSON {"price_cents": n}, or price_cents on submit.

## Rules
- Ask the creator before submitting. Set consent to true only after they agree to the Terms (https://relaycade.com/terms) and confirm they made the game or may list it.
- To change a game already on Relaycade (a new build, cover or listing text), call update_game with its id and only what changes; do not submit it again. A listed game keeps playing as it is until a person approves the change, and while the contest runs a listed entry cannot change its game file. Ask the creator before changing anything.
- Fill tech_stack and promo_links only with what the creator tells you or asks you to add; never invent links.
- Games run sandboxed and cannot load files from other sites, so bundle scripts, pictures and sounds.
- Pay to play is optional. A creator 18 or older may set price_cents (0 to 100 US cents players pay per play of a hosted game), paid in credits after one free play per browser. The creator gets 65% of each paid play (the answer's creator_share_percent is current). The first 1 GB of storage per creator is free, then $0.03 per GB a month from earnings; storage is not billed yet. Ask the creator for the price; never pick one. Only the creator can confirm their age, on their account page. The tool's answer says whether credit sales are open; until they are, priced games play free.
- Limit: 6 submissions an hour per account. AI policy: https://relaycade.com/ai-policy
