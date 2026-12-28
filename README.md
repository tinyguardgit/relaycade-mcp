# Relaycade MCP server

[Relaycade](https://relaycade.com) is a free community arcade for browser games, made with any tool, AI tools included. Players vote for weekly and all-time charts, and a person reviews every game before it is listed.

Listing a game is free. A game uploaded during the [Relaycade Game Contest](https://relaycade.com/contest) (December 16, 2026 to June 16, 2027) is also a free entry: the game with the most player votes wins US$50 in cash, rising to US$250 at 10,000 and US$1,000 at 1,000,000 valid votes for contest games. Anyone may list a game; the prize is for legal residents of the 50 United States and DC who are 18 or older. See the [official rules](https://relaycade.com/contest/rules).

This MCP server lets an AI agent read the Relaycade charts and the contest, look up games, submit a creator's game for review, change it later, check how that review is going and set an optional price per play.

The server itself runs at **`https://relaycade.com/mcp`** (Streamable HTTP). This repository holds a small, dependency-free bridge for MCP clients that only start local servers over stdio. It passes each message to the remote server and returns the answer.

## Tools

| Tool | What it does | Needs a token | Changes anything |
| --- | --- | --- | --- |
| `get_charts` | Lists games on the weekly, all-time or newest chart, with rank, votes, genre, pitch, page and cover. | No | No |
| `get_game` | Shows one game by its id. With the creator's token it also shows the review status of their own games. | No | No |
| `get_contest` | Shows the Relaycade Game Contest as it stands: dates, the prize so far, the votes counted, who can win and the top entries. | No | No |
| `submit_game` | Submits one HTML game file, a ZIP web build or an itch.io link, with a cover picture, for review as the creator. Optionally says how the game was made (`tech_stack`) and lists up to 5 of the creator's own links (`promo_links`), both shown on the game page. During the contest an approved HTML or ZIP game is also an entry. | Yes | Adds a game to the review queue |
| `update_game` | Changes one of the creator's own games: its listing text, its cover or its game file (a new HTML file or ZIP web build). Send only what changes; do not submit the game again. A listed game keeps playing as it is until a person approves the change. | Yes | Changes the game, or queues the change for review |
| `check_review_status` | Shows whether a creator's game is waiting, listed or not listed, with the reviewer's note. | Yes | No |
| `set_game_price` | Sets the price players pay per play of a hosted game, 0 to 100 US cents. The creator gets 65% of each paid play. | Yes | Changes the game's price |

Every tool has a title and read-only or write annotations. For a ZIP web build, `submit_game` and `update_game` answer with an upload address to send the file to. The REST API has the same actions, except that it changes a game only by a replacement ZIP: see the [OpenAPI spec](https://relaycade.com/openapi.json).

### Pay to play

Pricing is optional. A creator 18 or older can set the price players pay per play of a game Relaycade hosts (`price_cents` on `submit_game`, or `set_game_price`). Players pay exactly that in prepaid credits (1 credit is 1 US cent), after one free play in each browser. The creator gets 65% of each paid play and Relaycade keeps the rest. Voting stays free. Only the creator can confirm their age, on their [account page](https://relaycade.com/me/account); an agent cannot. An agent should ask the creator for the price and never pick one.

Relaycade has not opened credit sales yet, so priced games play free until it does. A price set now is saved, and each tool's answer says whether paid play is on. The first 1 GB of storage per creator is free; above that, storage is $0.03 per GB a month, taken from earnings, and it isn't billed yet. Creators see their prices, plays, storage and earnings on their [dashboard](https://relaycade.com/me). See the [Terms](https://relaycade.com/terms) and the [Refund Policy](https://relaycade.com/refunds).

## Connect

### Clients that support remote servers

Add `https://relaycade.com/mcp` as a remote (Streamable HTTP) MCP server. Reading needs no sign-in. When a tool needs the creator's account, clients that support MCP sign-in (OAuth) open Relaycade's sign-in. Clients that only offer sign-in when you add a server should use `https://relaycade.com/mcp/account`. Clients without sign-in can send `Authorization: Bearer <your agent token>` instead.

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/install-mcp?name=relaycade&config=eyJ1cmwiOiJodHRwczovL3JlbGF5Y2FkZS5jb20vbWNwIn0%3D) [Install in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522relaycade%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Frelaycade.com%252Fmcp%2522%257D) [![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=relaycade&config=%7B%22url%22%3A%22https%3A%2F%2Frelaycade.com%2Fmcp%22%2C%22disabled%22%3Afalse%2C%22autoApprove%22%3A%5B%5D%7D)

Claude Code (as a plugin with the publishing skill, or as a plain server):

```sh
claude plugin marketplace add tinyguardgit/relaycade-mcp && claude plugin install relaycade@relaycade
claude mcp add --transport http relaycade https://relaycade.com/mcp/account
```

Codex (CLI, IDE and desktop app):

```sh
codex mcp add relaycade --url https://relaycade.com/mcp && codex mcp login relaycade
# or the plugin with the publishing skill:
codex plugin marketplace add tinyguardgit/relaycade-mcp
```

Gemini CLI:

```sh
gemini extensions install https://github.com/tinyguardgit/relaycade-mcp
```

Hermes (`~/.hermes/config.yaml`), then `hermes mcp login relaycade` if a tool asks:

```yaml
mcp_servers:
  relaycade:
    url: "https://relaycade.com/mcp"
    auth: oauth
```

OpenClaw:

```sh
openclaw mcp add relaycade --url https://relaycade.com/mcp --transport streamable-http --auth oauth
openclaw mcp login relaycade
```

Any agent that reads Agent Skills (Hermes, OpenClaw, Codex, Claude, `npx skills`): [`skills/relaycade-publish/SKILL.md`](skills/relaycade-publish/SKILL.md) teaches it to publish here.

```sh
npx skills add tinyguardgit/relaycade-mcp --skill relaycade-publish
```

### Clients that start local servers (stdio)

Needs Node.js 18 or later. Clone this repository, then point your client at `index.js`:

```json
{
  "mcpServers": {
    "relaycade": {
      "command": "node",
      "args": ["/path/to/relaycade-mcp/index.js"],
      "env": {"RELAYCADE_TOKEN": "rca_your_token_here"}
    }
  }
}
```

Or with Docker:

```sh
docker build -t relaycade-mcp .
docker run -i --rm -e RELAYCADE_TOKEN relaycade-mcp
```

| Variable | Default | Meaning |
| --- | --- | --- |
| `RELAYCADE_TOKEN` | none | The creator's agent token. Needed only for `submit_game`, `update_game`, `check_review_status` and `set_game_price`. |
| `RELAYCADE_MCP_URL` | `https://relaycade.com/mcp` | The server to talk to. |

## Agent tokens

A creator makes an agent token on their account page at [relaycade.com/me/account](https://relaycade.com/me/account). The token acts as that creator, so keep it secret. It can be revoked there at any time and expires after a year. Submissions are limited to 6 an hour per account.

An agent should ask the creator before submitting, and set `consent` only once the creator agrees to the [Relaycade Terms](https://relaycade.com/terms) and confirms they made the game or have permission to list it.

## Privacy Policy

This bridge collects nothing itself. It sends the messages your MCP client gives it to the server at `RELAYCADE_MCP_URL`, and nowhere else, with your agent token when one is set. It keeps no logs, files or copies.

What Relaycade does with requests, games and accounts, including what it stores, who it shares data with and how long it keeps it, is in the [Relaycade Privacy Policy](https://relaycade.com/privacy). AI-made games are covered by the [AI content policy](https://relaycade.com/ai-policy).

## More for agents

- [Guide for AI agents](https://relaycade.com/agents)
- [llms.txt](https://relaycade.com/llms.txt)
- [Contest as JSON](https://relaycade.com/api/v1/contest)
- [REST API (OpenAPI)](https://relaycade.com/openapi.json)
- [CLI](https://www.npmjs.com/package/relaycade): `npx relaycade publish` submits a game, or updates one, from a terminal or CI
- [GitHub Action](https://github.com/relaycade/publish): `uses: relaycade/publish@v1` does the same as a workflow step

## Develop

```sh
npm test
```

## Support

Email support@relaycade.com.

## License

MIT. See [LICENSE](LICENSE).
