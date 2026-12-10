export function updateCart(cart,id,delta,stock){if(!Number.isInteger(delta)||!Number.isInteger(stock)||stock<0)throw new Error('invalid quantity');const next={...cart};const n=Math.max(0,Math.min(stock,(next[id]||0)+delta));if(n)next[id]=n;else delete next[id];return next;}
export function quoteItems(cart){return Object.entries(cart).map(([id,quantity])=>({id,quantity}));}

/** Only the latest request for the current cart may publish a result. */
export function createQuoteTracker() {
  let generation = 0;
  let pending = false;
  return {
    get pending() { return pending; },
    invalidate() { generation++; pending = false; },
    async request(load, publish) {
      if (pending) return;
      const current = ++generation;
      pending = true;
      try {
        const quote = await load();
        if (current === generation) publish({ quote });
      } catch {
        if (current === generation) publish({ error: true });
      } finally {
        if (current === generation) pending = false;
      }
    }
  };
}
