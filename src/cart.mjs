export function updateCart(cart,id,delta,stock){if(!Number.isInteger(delta)||!Number.isInteger(stock)||stock<0)throw new Error('invalid quantity');const next={...cart};const n=Math.max(0,Math.min(stock,(next[id]||0)+delta));if(n)next[id]=n;else delete next[id];return next;}
export function quoteItems(cart){return Object.entries(cart).map(([id,quantity])=>({id,quantity}));}

/** Match all whitespace-separated search terms against catalog names and IDs. */
export function filterProducts(products, query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter(product => {
    const haystack = (product.name + ' ' + product.id).toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
}
