import {updateCart,quoteItems,createQuoteTracker} from './cart.mjs';
const list=document.querySelector('#products'), bag=document.querySelector('#cart'), status=document.querySelector('#status'), btn=document.querySelector('#quote');
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);let cart={},products=[];
const tracker=createQuoteTracker();
const syncQuoteButton=()=>{btn.disabled=tracker.pending||!Object.keys(cart).length;};
function render(){list.replaceChildren();for(const p of products){const a=document.createElement('article'),h=document.createElement('h3'),price=document.createElement('p'),controls=document.createElement('div');h.textContent=p.name;price.textContent=money(p.priceCents);controls.className='controls';for(const [label,delta] of [['−',-1],['+',1]]){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label',(delta===1?'Add ':'Remove ')+p.name);b.disabled=delta===-1?!cart[p.id]:(cart[p.id]||0)>=p.stock;b.onclick=()=>{cart=updateCart(cart,p.id,delta,p.stock);tracker.invalidate();status.textContent='';render();const replacement=[...list.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')===b.getAttribute('aria-label')&&!x.disabled);(replacement||btn).focus();};controls.append(b);}a.append(h,price,controls);list.append(a);}bag.textContent=Object.values(cart).reduce((a,b)=>a+b,0)+' items selected';syncQuoteButton();}
btn.onclick=async()=>{
  const items=quoteItems(cart);
  if(!items.length||tracker.pending)return;
  const pending=tracker.request(async()=>{
    const r=await fetch('/api/quotes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items})});
    if(!r.ok)throw Error();
    return r.json();
  },result=>{
    status.textContent=result.error?'Quote unavailable. Try again.':'Demo quote: '+money(result.quote.totalCents)+' (no payment taken)';
  });
  syncQuoteButton();
  await pending;
  syncQuoteButton();
};
try{const r=await fetch('/api/products');if(!r.ok)throw Error();products=(await r.json()).products;render();}catch{status.textContent='Catalog unavailable. Start the demo API.';}
