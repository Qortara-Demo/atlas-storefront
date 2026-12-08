# Storefront architecture

`src/server.mjs` serves fixed assets and proxies catalog/quote requests to the local API. `src/cart.mjs` owns cart operations; `src/app.mjs` renders the catalog and requests server-priced quotes. No remote production hosting or credentials. See companion atlas-commerce-api contract.
