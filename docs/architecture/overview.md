# Atlas Storefront architecture

Status: observed source baseline; design acceptance remains NOT_ESTABLISHED.
Baseline: `91c37b86ce9376ccc4d72b6f105930bd1cbfb3ac`. Scope: fictional local browser storefront, not a deployed commerce system.

## Runtime and responsibilities

`src/server.mjs` serves fixed HTML, CSS and JavaScript assets on 127.0.0.1:4200 when run directly. The browser app in `src/app.mjs` renders catalog and cart state; `src/cart.mjs` implements quantity bounds and quote item serialization. The server proxies only GET /api/products and POST /api/quotes to the companion [Atlas Commerce API](https://github.com/Qortara-Demo/atlas-commerce-api) at the local default 127.0.0.1:4100. The upstream owns prices and quote validation.

The browser has no payment, order persistence, account or remote credential path. Proxy requests have a 16 KiB body bound, three-second fetch timeout and redirect refusal; the server serves fixed assets with a restrictive content security policy. See [ADR-0001](../adr/0001-local-demo.md).

## Security and qualification

A quote is a demonstration total, not a purchase or stock reservation. Stale asynchronous quote responses after cart changes remain an open defect. The existing `test/storefront.test.mjs` covers cart bounds and HTTP proxy behavior using a fixture upstream, not full browser acceptance or the cross-repository contract. Run `npm test`. The public GitHub qualification workflow uses a standard Node 22 runner. A passing application suite does not establish Qortara governance or production readiness.

Future behavior is tracked in [backlog](../backlog.md) and live [issues](https://github.com/Qortara-Demo/atlas-storefront/issues). Update this page, owning ADRs and the root README when architecture or behavior changes; preserve exact evidence in the approved runtime.
