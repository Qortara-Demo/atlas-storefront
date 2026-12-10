import {test} from 'node:test';
import assert from 'node:assert/strict';
import {filterProducts,updateCart} from '../src/cart.mjs';
const products=Object.freeze([Object.freeze({id:'atlas-mug',name:'Atlas ceramic mug'}),Object.freeze({id:'atlas-notebook',name:'Atlas field notebook'}),Object.freeze({id:'atlas-tote',name:'Atlas canvas tote'})]);
test('text search is case-insensitive, matches all terms and handles whitespace',()=>{assert.deepEqual(filterProducts(products,'  ATLAS ceramic  '),[products[0]]);assert.deepEqual(filterProducts(products,'atlas-tote'),[products[2]]);assert.deepEqual(filterProducts(products,'mug tote'),[]);});
test('clearing search restores catalog and filtering preserves cart',()=>{const cart=updateCart({},'atlas-mug',2,24);assert.deepEqual(filterProducts(products,'notebook'),[products[1]]);assert.deepEqual(filterProducts(products,'   '),products);assert.deepEqual(cart,{'atlas-mug':2});assert.equal(products.length,3);});
