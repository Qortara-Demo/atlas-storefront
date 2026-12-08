export function updateCart(cart,id,delta,stock){if(!Number.isInteger(delta)||!Number.isInteger(stock)||stock<0)throw new Error('invalid quantity');const next={...cart};const n=Math.max(0,Math.min(stock,(next[id]||0)+delta));if(n)next[id]=n;else delete next[id];return next;}
export function quoteItems(cart){return Object.entries(cart).map(([id,quantity])=>({id,quantity}));}
