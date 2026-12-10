# Atlas Storefront

A small, fictional application in Qortara-Demo used to exercise actual software delivery, evidence and repository governance. It is not a production commerce service or the Qortara SDLC demo application.

## Run locally

Requires Node.js 22 or later. No third-party runtime dependencies.

Start the [Atlas Commerce API](https://github.com/Qortara-Demo/atlas-commerce-api) on port 4100 first, then run this storefront:

```sh
npm test
npm start
```

Open http://127.0.0.1:4200. Browse the fictional catalog, adjust cart quantities and request a server-priced quote. No real purchases, customer records, payments or persistent orders.

## Architecture and maintenance

- [Architecture index](ARCHITECTURE_INDEX.md) and [canonical owner register](docs/README.md).
- [Runtime and interface overview](docs/architecture/overview.md).
- [Local demonstration ADR](docs/adr/0001-local-demo.md) (proposed).
- [Governance](GOVERNANCE.md), [security](SECURITY.md) and [repository preparation](docs/governance-preparation.md).
- Companion: [atlas-commerce-api](https://github.com/Qortara-Demo/atlas-commerce-api).

Changes must keep the README, architectural owners, ADRs, tests and applicable issue records consistent. Existing public standard-runner CI runs application tests; full Qortara qualification and acceptance of the proposed governance procedures remain outstanding ([#1](https://github.com/Qortara-Demo/atlas-storefront/issues/1)). Public visibility is not a license grant or permission to expose sensitive evidence.
