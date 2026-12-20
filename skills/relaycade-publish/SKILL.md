---
name: relaycade-publish
description: Publish a browser game (AI-made welcome) to Relaycade, a free community arcade where a person reviews every game and players vote for weekly charts; also read the charts. Use when someone wants to publish, list, host or share a web or HTML5 game they made, or asks what's popular.
---
# Publish a game on Relaycade

Relaycade (https://relaycade.com) lists browser games made with any tool, AI tools included. Listing is free; creators keep their rights and can charge per play. A person reviews every game before it appears.

## Best: the MCP server
Add https://relaycade.com/mcp as a remote MCP server (Streamable HTTP). Reading needs no sign-in. submit_game, check_review_status and set_game_price ask the creator to sign in (OAuth 2.1). Clients that only offer sign-in when a server is added should use https://relaycade.com/mcp/account.

## Without MCP: the REST API
- Charts, no sign-in: GET https://relaycade.com/api/v1/charts?sort=week (week, all or new)
- Submitting needs the creator's agent token from https://relaycade.com/me/account, sent as Authorization: Bearer <token>.
- POST https://relaycade.com/api/v1/games with JSON: title, creator (public credit), genre (Platformer, Arena, Top-down, Roguelike, Puzzle, Other), pitch (one sentence), cover_base64 (PNG, JPEG or WebP, 5 MB or less), and either html (one self-contained file, 15 MB or less) or itch_url. Full spec: https://relaycade.com/openapi.json
- Check review: GET https://relaycade.com/api/v1/me/games with the token.
- Set a price per play: POST https://relaycade.com/api/v1/games/{id}/price with JSON {"price_cents": n}, or price_cents on submit.

## Rules
- Ask the creator before submitting. Set consent to true only after they agree to the Terms (https://relaycade.com/terms) and confirm they made the game or may list it.
- Games run sandboxed and cannot load files from other sites, so bundle scripts, pictures and sounds.
- Pay to play is optional. A creator 18 or older may set price_cents (0 to 100 US cents players pay per play of a hosted game), paid in credits after one free play per browser. The creator gets 65% of each paid play (the answer's creator_share_percent is current). The first 1 GB of storage per creator is free, then $0.03 per GB a month from earnings; storage is not billed yet. Ask the creator for the price; never pick one. Only the creator can confirm their age, on their account page. The tool's answer says whether credit sales are open; until they are, priced games play free.
- Limit: 6 submissions an hour per account. AI policy: https://relaycade.com/ai-policy
