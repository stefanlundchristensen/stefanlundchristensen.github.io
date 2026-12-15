const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../public/wedding/assets/wishes.js','utf8');
const ctx={window:{},document:{querySelector:()=>null},fetch:()=>{throw Error('must not fetch without the list element')}};
vm.runInNewContext(source,ctx);
const parse=ctx.window.parseWishes;
const shippedText=fs.readFileSync(__dirname+'/../public/wedding/wishes.yaml','utf8');
const shipped=parse(shippedText);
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
// Invariants for a real list. A reservation is stored by title, so titles are the ids.
// A link is optional; when present it must be https. reserved is true or false, either is valid.
function rawWishes(text){
 const items=[];
 for(const raw of text.split(/\r?\n/)){
  if(!raw.trim()||raw.trim().startsWith('#'))continue;
  const m=raw.match(/^(\s*-\s+|\s+)([A-Za-z_]+)\s*:\s*(.*)$/);
  if(!m)continue;
  if(m[1].includes('-'))items.push({});
  const item=items[items.length-1];
  if(!item)continue;
  item[m[2]]=m[3].trim().replace(/^(["'])(.*)\1$/,'$2');
 }
 return items;
}
function issues(text){
 const out=[],titles=new Set();
 for(const w of rawWishes(text)){
  if(!w.title){out.push('each wish needs a title');continue}
  if(titles.has(w.title))out.push(`duplicate title: ${w.title}`);
  titles.add(w.title);
  if(w.link&&!/^https:\/\/\S+$/.test(w.link))out.push(`link must be an https URL when present: ${w.link}`);
  if('reserved' in w&&!/^(true|false)$/i.test(w.reserved))out.push(`reserved must be true or false: ${w.reserved}`);
 }
 for(const w of parse(text)){
  if(typeof w.title!=='string'||typeof w.note!=='string'||typeof w.link!=='string'||typeof w.reserved!=='boolean')out.push('parsed wish has the wrong shape');
 }
 return out;
}
assert.deepEqual(issues(shippedText),[],`wishes.yaml: ${issues(shippedText).join('; ')}`);
const hits=(text,needle)=>assert.ok(issues(text).some(p=>p.includes(needle)),`expected “${needle}” from:\n${text}`);
hits('- title: A\n  link: https://x.dk/a\n- title: A\n  link: https://x.dk/b','duplicate title');
hits('- title: A\n  link: javascript:alert(1)','https');
hits('- title: A\n  reserved: ja','reserved');
assert.deepEqual(issues('- title: A\n  reserved: true\n- title: B\n  note: uden link\n  reserved: false'),[]);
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
console.log(`PASS: wishes.yaml (${shipped.length} wishes) has unique titles, https links when present, and boolean reserved flags; parser, reservation state and endpoint check.`);
