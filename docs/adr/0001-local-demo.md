# ADR-0001: Local demonstration baseline

Status: proposed pending owner acceptance.

Use Node 22 built-in modules, no paid infrastructure, no real customer data, no dependencies and a manually dispatched qualification workflow. Demo services bind to loopback. No production, identity, payment or persistent-order claim.


2026-12-08 configuration clarification: the initial manually dispatched workflow description is historical. After the owner changed repository visibility to public, the actual qualification workflow was expanded to main pushes, pull requests targeting main and manual dispatch on standard Node 22 runners. No production deployment or governance acceptance follows. Runtime details are owned by [architecture overview](../architecture/overview.md).
