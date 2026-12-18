# Relaycade MCP server

[Relaycade](https://relaycade.com) is a free community arcade for browser games, made with any tool, AI tools included. Players vote for weekly and all-time charts, and a person reviews every game before it is listed.

This MCP server lets an AI agent read the Relaycade charts, look up games, submit a creator's game for review and check how that review is going.

The server itself runs at **`https://relaycade.com/mcp`** (Streamable HTTP). This repository holds a small, dependency-free bridge for MCP clients that only start local servers over stdio. It passes each message to the remote server and returns the answer.

## Tools

| Tool | What it does | Needs a token | Changes anything |
| --- | --- | --- | --- |
| `get_charts` | Lists games on the weekly, all-time or newest chart, with rank, votes, genre, pitch, page and cover. | No | No |
| `get_game` | Shows one game by its id. With the creator's token it also shows the review status of their own games. | No | No |
| `submit_game` | Submits one HTML game file, or an itch.io link, with a cover picture, for review as the creator. | Yes | Adds a game to the review queue |
| `check_review_status` | Shows whether a creator's game is waiting, listed or not listed, with the reviewer's note. | Yes | No |

Every tool has a title and read-only or write annotations. ZIP web builds go through the REST API instead: see the [OpenAPI spec](https://relaycade.com/openapi.json).

## Connect

### Clients that support remote servers

Add `https://relaycade.com/mcp` as a remote (Streamable HTTP) MCP server. To submit games, also send the header `Authorization: Bearer <your agent token>`.

Claude Code:

```sh
claude mcp add --transport http relaycade https://relaycade.com/mcp --header "Authorization: Bearer $RELAYCADE_TOKEN"
```

Leave out `--header` to use only the read tools.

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
| `RELAYCADE_TOKEN` | none | The creator's agent token. Needed only for `submit_game` and `check_review_status`. |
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
- [REST API (OpenAPI)](https://relaycade.com/openapi.json)

## Develop

```sh
npm test
```

## Support

Email support@relaycade.com.

## License

MIT. See [LICENSE](LICENSE).
