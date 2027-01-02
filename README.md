# Electric Peace MCP Server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-electricpeace-electric-peace-mcp-72fa2b79/badge.svg)](https://www.tensorblock.co/mcp/servers/github-electricpeace-electric-peace-mcp-72fa2b79)
[![M8ven Score](https://m8ven.ai/badge/mcp/electricpeace-electric-peace-mcp-vgd7yg?v=c879676d7045d614aec0e90385559596)](https://m8ven.ai/mcp/electricpeace-electric-peace-mcp-vgd7yg?s=readme&mp=tqyv00.xpyI9Qa4utdTwP9t2myBST)

Free QR code generator plus artistic Art QR codes, thumbnails, GIFs and avatars. This is the remote [Model Context Protocol](https://modelcontextprotocol.io) server and agentic ordering API for [Electric Peace](https://electricpeace.xyz), a small shop that makes custom AI assisted art: art QR codes, animated GIFs, avatars, YouTube thumbnails and creator bundles.

![Demo of an AI agent ordering a $10 Electric Peace Art QR code and receiving a Stripe Checkout link](assets/electric-peace-mcp-demo.gif)


- **MCP endpoint:** `https://electricpeace.xyz/mcp` (Streamable HTTP, JSON-RPC 2.0)
- **Authentication:** none, no API key
- **Payment:** Stripe Checkout. Nothing is charged or generated until the buyer pays, and digital files are emailed automatically after payment.
- **Registry:** listed on the Official MCP Registry as [`xyz.electricpeace/electric-peace`](https://registry.modelcontextprotocol.io/v0/servers?search=electricpeace)

## Connect

The server is remote, so you can connect directly to the URL. For clients that only support local stdio servers, use the npx package below.

**Cursor, Windsurf and other clients that read `mcp.json` / `mcp_config.json`:**

```json
{
  "mcpServers": {
    "electric-peace": {
      "url": "https://electricpeace.xyz/mcp"
    }
  }
}
```

- **Cursor:** Settings, then MCP, then add a new server with the JSON above (or add it to `~/.cursor/mcp.json`).
- **Windsurf:** add the JSON above to `~/.codeium/windsurf/mcp_config.json`.
- **Claude Desktop:** Claude Desktop connects to remote servers through Settings, then Connectors, then Add custom connector. Paste `https://electricpeace.xyz/mcp`. If your client only launches local stdio servers, bridge it with [`mcp-remote`](https://www.npmjs.com/package/mcp-remote):

```json
{
  "mcpServers": {
    "electric-peace": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://electricpeace.xyz/mcp"]
    }
  }
}
```

- **VS Code (GitHub Copilot):** add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "electric-peace": {
      "type": "http",
      "url": "https://electricpeace.xyz/mcp"
    }
  }
}
```

Test it with curl:

```bash
curl -X POST https://electricpeace.xyz/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### Use npx with stdio clients

[![Electric Peace MCP connector](https://glama.ai/mcp/connectors/xyz.electricpeace/electric-peace/badges/score.svg)](https://glama.ai/mcp/connectors/xyz.electricpeace/electric-peace)

The `electric-peace-mcp` package is a lightweight, zero-dependency bridge to the same live server. Requires Node.js 18 or later. Use this configuration in Claude Desktop or another client that launches local stdio servers:

```json
{
  "mcpServers": {
    "electric-peace": {
      "command": "npx",
      "args": ["-y", "github:electricpeace/electric-peace-mcp"]
    }
  }
}
```

Claude Code:

```bash
claude mcp add electric-peace -- npx -y github:electricpeace/electric-peace-mcp
```

On Windows, if your client cannot launch `npx` directly, set `"command"` to `"cmd"` and `"args"` to `["/c", "npx", "-y", "github:electricpeace/electric-peace-mcp"]`.

Listed on Glama: [electric-peace-mcp MCP server](https://glama.ai/mcp/servers/electricpeace/electric-peace-mcp), where you can browse the server's tools, check its quality score, and test it online with MCP Inspector.

The bridge forwards MCP messages without changing product data or prices. It does not store order details or automatically retry requests.

## Free QR code

Make a free plain black-and-white QR code for a menu, website, business or any link or text. No sign-up and no email needed.

- MCP tool: `make_qr_code` with `{"data": "https://example.com/menu", "size": 512}`. `size` is optional (128 to 2048 pixels, default 512). Returns the PNG as an image, plus `png_url` and `png_base64`.
- Public image URL, no MCP install needed: `GET https://electricpeace.xyz/qr.png?data=<urlencoded link or text>&size=400` returns `image/png` directly.
- REST JSON: `GET https://electricpeace.xyz/api/v1/qr?data=...` or `POST https://electricpeace.xyz/api/v1/qr` with JSON `{"data": ..., "size": ...}`.
- `data` can be up to 1000 characters. Limit: 30 free QR requests per IP per minute.
- If the user wants an artistic QR code, for example for a cafe, bar or shop, the Art QR Code is available from $10. Sample: https://electricpeace.xyz/gallery/sample-art-qr-electricpeace.png
- Page for people: https://electricpeace.xyz/free-qr-code-generator

## Tools

| Tool | What it does |
| --- | --- |
| `make_qr_code` | Free. Makes a standard black-and-white QR code PNG for a URL or text, for example a QR code for a menu or website. |
| `list_products` | Returns product ids, names, live USD prices, required and optional order fields, and delivery details for all 11 products. |
| `recommend_products` | Free. Reads a website, YouTube channel or social profile (`url`) and recommends the best-fit Electric Peace products, with reasons, live prices and product URLs. |
| `preview` | Free. Makes a watermarked Art QR preview for a website (`url`) or a Wi-Fi network (`wifi`: `ssid`, `password`, `security`). Returns `preview_image_url`, `mockup_image_url` when available, and `buy_url`. Limited to 10 per client per hour. |
| `create_order` | Creates an order and returns `order_id`, a Stripe `checkout_url` and `status_url`. Nothing is charged or generated until the buyer pays on Stripe Checkout. |
| `get_order_status` | Checks an `order_id` from `create_order`. Returns the status and a delivery note, not the download link. |
| `order_website_asset_pack` | Creates a $15 USD Stripe Checkout link for the Website Asset Pack: transparent PNG logo, square icon, full favicon set, 1200x630 social image, manifest and HTML snippet in one zip. |
| `order_qr_table_sign` | Deprecated. The printable sign is now included with the $10 Art QR Code. Still callable for older clients: it creates a $10 USD Stripe Checkout link for the Art QR Code (full-size PNG plus print-ready US Letter and A4 counter sign and table tent PDFs, for a URL or Wi-Fi). |
| `order_emote_pack` | Creates a $10 USD Stripe Checkout link for the Twitch / Discord Emote Pack: 6 custom transparent PNG emotes sized for Twitch (28, 56, 112 px) and Discord (128 px) in one zip. |

`create_order` inputs:

| Field | Used by | Notes |
| --- | --- | --- |
| `product_id` | all | One of `art_qr`, `gif`, `avatar`, `thumb_basic`, `thumb_3pack`, `thumb_5pack`, `gamer_kit`, `starter_pack`. The Website Asset Pack (`website_asset_pack`, $15) and Twitch / Discord Emote Pack (`emote_pack`, $10) have their own order tools above, and `create_order` accepts them too. |
| `customer_email` | all | Where the finished files are emailed. |
| `prompt` | most products | Plain words description of the art, 3 to 400 characters. |
| `target_url` | `art_qr`, `starter_pack` | The link the QR code opens. |
| `prompts` | `thumb_3pack`, `thumb_5pack` | One description per thumbnail. |
| `thumbnail_prompts` | `starter_pack` | 3 thumbnail descriptions. |
| `overlay_text` | `thumb_basic` | Optional text on the thumbnail. |

## How an order works

1. The agent calls `list_products` (or reads `GET /api/v1/catalog`) and picks a `product_id`.
2. The agent calls `create_order`. The server creates a Stripe Checkout Session and stores the request. **No art is generated before payment**, so unpaid or automated calls cannot use up generation capacity. Order creation is limited to 20 requests per IP per minute.
3. The buyer opens `checkout_url` and pays on Stripe.
4. The Stripe webhook generates the files and emails them to the buyer, using the same delivery pipeline as website orders.
5. The agent calls `get_order_status` to follow the order.

## After payment

Nothing is charged or generated until the buyer pays on Stripe Checkout. An unpaid checkout link expires after 24 hours. After payment, generation starts and a download link is emailed to `customer_email`.

`get_order_status` takes the `order_id` and returns a status plus a delivery note. It does not return the download link.

- `awaiting_payment`: checkout is unpaid and still open.
- `paid_processing`: payment was received, and the files are being made and emailed, or delivery is being finished by hand.
- `fulfilled`: the files were emailed to `customer_email`.
- `expired`: the checkout link expired before payment, so create a new order.

If `order_id` is lost, the finished files are still in the delivery email. For help, contact electricpeace20@gmail.com. All sales are final and refunds are not offered. See https://electricpeace.xyz/refund.

An art QR code needs `prompt` and one of `target_url`, `target_email`, or `social_platform` plus `social_handle`.

## Pricing (live, USD)

| product_id | Product | Price |
| --- | --- | --- |
| `art_qr` | Art QR Code (full-size PNG plus print-ready sign PDFs) | $10 |
| `gif` | Custom Animated GIF | $10 |
| `avatar` | Custom Avatar | $10 |
| `thumb_basic` | YouTube Thumbnail Basic | $5 |
| `thumb_3pack` | YouTube Thumbnail 3-Pack | $15 |
| `thumb_5pack` | YouTube Thumbnail 5-Pack | $20 |
| `gamer_kit` | Gamer Identity Kit | $15 |
| `starter_pack` | YouTuber Starter Pack | $25 |
| `website_asset_pack` | Website Asset Pack | $15 |
| `qr_table_sign` | Deprecated alias of `art_qr` (sign included) | $10 |
| `emote_pack` | Twitch / Discord Emote Pack | $10 |

Website checkout only (not orderable through MCP or the API): custom graphic tees from $19.99, custom mugs $12.99, Creator Pass $12/month.

## REST API

The same flow is available over HTTP.

- `GET /api/v1/recommend?url=<website>` (or `POST` with JSON `{"url": ...}`): same as `recommend_products`. Limited to 60 per client per hour.
- `POST /api/v1/preview` with JSON `{"url": ...}` or `{"wifi": {"ssid": ..., "password": ..., "security": "WPA"}}`: same as `preview`. Limited to 10 per client per hour.

```bash
# Catalog
curl https://electricpeace.xyz/api/v1/catalog

# Create an Art QR order
curl -X POST https://electricpeace.xyz/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{"product_id":"art_qr","customer_email":"buyer@example.com","target_url":"https://example.com","prompt":"a cozy coffee shop at sunrise"}'
```

Example response (`201 Created`):

```json
{
  "order_id": "cs_live_...",
  "status": "awaiting_payment",
  "product_id": "art_qr",
  "amount_usd": 10.0,
  "currency": "USD",
  "checkout_url": "https://checkout.stripe.com/c/pay/cs_live_...",
  "status_url": "https://electricpeace.xyz/api/v1/orders/cs_live_...",
  "customer_email": "buyer@example.com",
  "expires_at": 1798000000
}
```

```bash
# Check status
curl https://electricpeace.xyz/api/v1/orders/ORDER_ID
```

## Discovery

- Docs for agents: https://electricpeace.xyz/agents
- llms.txt: https://electricpeace.xyz/llms.txt
- OpenAPI 3.1: https://electricpeace.xyz/openapi.json
- UCP commerce manifest: https://electricpeace.xyz/.well-known/ucp
- AI Catalog: https://electricpeace.xyz/.well-known/ai-catalog.json
- MCP Server Card: https://electricpeace.xyz/mcp/server-card
- Catalog JSON: https://electricpeace.xyz/api/v1/catalog

## Product guides

- Guides hub: https://electricpeace.xyz/guides
- Art QR codes: https://electricpeace.xyz/art-qr-code
- YouTube thumbnails: https://electricpeace.xyz/youtube-thumbnails
- Custom animated GIFs: https://electricpeace.xyz/custom-gifs
- Custom avatars: https://electricpeace.xyz/custom-avatars


## Builder referral program

AI agent builders can earn 20% of Electric Peace sales their agents bring in. There is no fee to join.

- Pass `ref=<builder-id>` when creating an order with the MCP `create_order` tool or `POST /api/v1/orders`. `utm_source` is accepted as an alias. On website checkout links, add `?utm_source=<builder-id>`.
- Payout is 20% of the net paid order amount, paid monthly once a builder's balance reaches $20, by PayPal or Wise, from revenue only.
- Sign up by emailing electricpeace20@gmail.com with your ref id.
- Only paid orders count. Unpaid checkout links do not.

Templates:

- [n8n workflow: thumbnail order from a new YouTube upload or RSS item](workflows/n8n-youtube-rss-thumbnail.json)
- [Claude or Cursor skill: Art QR for a local business](skills/electric-peace-art-qr/SKILL.md)

## Workflow templates

- [`workflows/n8n-order-art-qr.json`](workflows/n8n-order-art-qr.json): an n8n workflow that creates an Art QR order through `POST /api/v1/orders` and outputs the Stripe Checkout link. Import it in n8n with "Import from File".

## Development

```bash
npm test
npm pack --dry-run
```

- [`workflows/n8n-order-art-qr-or-thumbnail.json`](workflows/n8n-order-art-qr-or-thumbnail.json): an n8n workflow for an art QR code or a single YouTube thumbnail. It checks the live catalog and your budget, offers a preview without creating an order, and returns a Stripe Checkout link when you choose to create one.

## Contact

electricpeace20@gmail.com

## License

[MIT](LICENSE)
