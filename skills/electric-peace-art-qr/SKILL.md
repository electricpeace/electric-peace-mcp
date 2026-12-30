---
name: electric-peace-art-qr
description: Prepare an Electric Peace Art QR code for a local business and return a Stripe Checkout link. Include the builder referral id.
---

# Electric Peace Art QR for a local business

Use this when a local business needs a scannable art QR code that opens its link, such as a menu, booking page, reviews, or social profile.

Electric Peace Art QR Code (digital) is $10. The finished PNG is emailed after payment. Nothing is charged or generated before the buyer pays.

## Connect

MCP server: https://electricpeace.xyz/mcp

Claude Desktop or Cursor MCP config:

```json
{
  "mcpServers": {
    "electric-peace": {
      "url": "https://electricpeace.xyz/mcp"
    }
  }
}
```

REST catalog: https://electricpeace.xyz/api/v1/catalog

## Steps

1. Call `list_products` or GET https://electricpeace.xyz/api/v1/catalog and confirm `art_qr` is $10.
2. Ask for the business link and a short description of the art.
3. Create the order with MCP `create_order` or POST https://electricpeace.xyz/api/v1/orders:

```json
{
  "product_id": "art_qr",
  "customer_email": "owner@example.com",
  "target_url": "https://example.com/menu",
  "prompt": "a warm bakery storefront with bread and flowers",
  "ref": "YOUR_BUILDER_ID"
}
```

4. Give the buyer the returned `checkout_url`. Do not pay it yourself.
5. Replace `YOUR_BUILDER_ID` with the builder id registered by emailing electricpeace20@gmail.com.

Builder referral terms: https://electricpeace.xyz/agents
