'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createQuote} = require('./quote.cjs');
const line = (overrides={}) => ({serviceId:'id-package',name:'ID package',unitPriceCentavos:12550,quantity:2,...overrides});
test('exact PHP centavo totals across multiple services', () => {
  const q=createQuote([line(),line({serviceId:'extra',unitPriceCentavos:99,quantity:3})]);
  assert.equal(q.currency,'PHP');assert.equal(q.totalCentavos,25397);assert.equal(q.items[0].subtotalCentavos,25100);
});
test('quote snapshots are immutable and independent of input',()=>{const input=line();const q=createQuote([input]);input.unitPriceCentavos=1;assert.equal(q.items[0].unitPriceCentavos,12550);assert.throws(()=>{q.items[0].quantity=5});assert.throws(()=>q.items.push(input));});
test('zero-price service is explicit',()=>assert.equal(createQuote([line({unitPriceCentavos:0})]).totalCentavos,0));
test('reject invalid price and quantity',()=>{for(const value of [-1,0.1,Infinity,NaN,'100',Number.MAX_SAFE_INTEGER+1]) assert.throws(()=>createQuote([line({unitPriceCentavos:value})]));for(const quantity of [0,-1,0.5,10001,'2'])assert.throws(()=>createQuote([line({quantity})]));});
test('reject monetary overflow in multiplication and addition',()=>{assert.throws(()=>createQuote([line({unitPriceCentavos:Number.MAX_SAFE_INTEGER})]));assert.throws(()=>createQuote([line({unitPriceCentavos:Number.MAX_SAFE_INTEGER,quantity:1}),line({serviceId:'extra',unitPriceCentavos:1,quantity:1})]));});
test('reject duplicates, malformed identities and empty quotes',()=>{assert.throws(()=>createQuote([]));assert.throws(()=>createQuote([line(),line()]));assert.throws(()=>createQuote([line({serviceId:'../x'})]));assert.throws(()=>createQuote([line({name:' '})]));assert.throws(()=>createQuote([null]));});
test('reject sparse quote lines',()=>assert.throws(()=>createQuote(new Array(1))));
