const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../public/wedding/assets/wishes.js','utf8');
const ctx={window:{},document:{querySelector:()=>null},fetch:()=>{throw Error('must not fetch without the list element')}};
vm.runInNewContext(source,ctx);
const parse=ctx.window.parseWishes;
const shipped=parse(fs.readFileSync(__dirname+'/../public/wedding/wishes.yaml','utf8'));
assert.ok(Array.isArray(shipped),'wishes.yaml must parse');
const wishes=parse(`# comment
- title: Kaffemaskine
  note: "Gerne en Moccamaster"
  link: https://eksempel.dk/kaffe#sort
  reserved: false

- title: 'Picnickurv'
  reserved: true
  link: https://eksempel.dk/kurv
- note: no title, dropped
- title: Bad link
  link: javascript:alert(1)
  reserved: ja
`);
assert.equal(JSON.stringify(wishes),JSON.stringify([
 {title:'Kaffemaskine',note:'Gerne en Moccamaster',link:'https://eksempel.dk/kaffe#sort',reserved:false},
 {title:'Picnickurv',note:'',link:'https://eksempel.dk/kurv',reserved:true},
 {title:'Bad link',note:'',link:'',reserved:true}]));
// The starter list: 6–10 placeholder wishes, each with a shop link, none reserved.
assert.ok(shipped.length>=6&&shipped.length<=10,`wishes.yaml should hold 6–10 starter wishes, has ${shipped.length}`);
assert.ok(shipped.every(w=>w.link&&!w.reserved),'every starter wish needs an https link and reserved: false');
assert.equal(new Set(shipped.map(w=>w.title)).size,shipped.length,'wish titles must be unique: a reservation is stored by title');
// Reservation state: guest reservations come from the script; reserved: true in the YAML always wins.
const state=ctx.window.wishState,open={title:'A',link:'https://x.dk/a',reserved:false},own={title:'B',link:'https://x.dk/b',reserved:true};
const view=(w,t,l)=>JSON.stringify(state(w,new Set(t),l));
assert.equal(view(open,[],true),JSON.stringify({reserved:false,linked:true,action:'reserve'}));
assert.equal(view(open,['A'],true),JSON.stringify({reserved:true,linked:false,action:'unreserve'}));
assert.equal(view(open,['A'],false),JSON.stringify({reserved:true,linked:false,action:''}));
assert.equal(view(open,[],false),JSON.stringify({reserved:false,linked:true,action:''}),'no service: no buttons, list still shown');
assert.equal(view(own,[],true),JSON.stringify({reserved:true,linked:false,action:''}),'guests cannot unreserve what Stefan marked');
const endpoint=ctx.window.wishesEndpoint;
assert.equal(endpoint({wishesEndpoint:'https://script.google.com/macros/s/AKfycbTESTtestTESTtestTEST/exec'}),'https://script.google.com/macros/s/AKfycbTESTtestTESTtestTEST/exec');
for(const bad of ['','https://example.com/exec','http://script.google.com/macros/s/AKfycbTESTtestTESTtestTEST/exec'])assert.equal(endpoint({wishesEndpoint:bad}),'');
assert.equal(endpoint(undefined),'');
console.log(`PASS: wishes.yaml parses (${shipped.length} wishes); quotes, comments, reserved flags, missing titles and non-https links handled; reservation state and endpoint check.`);
