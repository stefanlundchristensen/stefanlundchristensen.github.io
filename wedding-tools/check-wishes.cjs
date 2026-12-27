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
  if('quantity' in w&&!/^[1-9]\d*$/.test(w.quantity))out.push(`quantity must be a positive whole number: ${w.quantity}`);
  if(/ · \d+$/.test(w.title))out.push(`title must not end in " · <number>", the form reserved pieces are stored under: ${w.title}`);
  if('drawing' in w&&!fs.existsSync(`${__dirname}/../public/wedding/assets/oensker/${w.drawing}.svg`))out.push(`no such drawing in assets/oensker: ${w.drawing}`);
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
for(const bad of ['0','-1','2.5','syv',''])hits(`- title: A\n  quantity: ${bad}`,'quantity');
hits('- title: A\n  drawing: findes-ikke','no such drawing');
assert.equal(parse('- title: A\n  drawing: kagefad')[0].drawing,'kagefad');
assert.equal('drawing' in parse('- title: A\n  drawing: ../x')[0],false);
hits('- title: A · 1','title must not end');
assert.deepEqual(issues('- title: A\n  quantity: 7'),[]);
assert.deepEqual(issues('- title: A\n  reserved: true\n- title: B\n  note: uden link\n  reserved: false'),[]);
// Reservation state: guest reservations come from the script; reserved: true in the YAML always wins.
const state=ctx.window.wishState,open={title:'A',link:'https://x.dk/a',reserved:false},own={title:'B',link:'https://x.dk/b',reserved:true};
const view=(w,t,l)=>JSON.stringify(state(w,new Set(t),l));
assert.equal(view(open,[],true),JSON.stringify({reserved:false,linked:true,action:'reserve'}));
assert.equal(view(open,['A'],true),JSON.stringify({reserved:true,linked:false,action:'unreserve'}));
assert.equal(view(open,['A'],false),JSON.stringify({reserved:true,linked:false,action:''}));
assert.equal(view(open,[],false),JSON.stringify({reserved:false,linked:true,action:''}),'no service: no buttons, list still shown');
assert.equal(view(own,[],true),JSON.stringify({reserved:true,linked:false,action:''}),'guests cannot unreserve what Stefan marked');
// Quantity wishes: one stored title per reserved piece ("A · 1"); a plain title still means all of it.
const [plates]=parse('- title: A\n  link: https://x.dk/a\n  quantity: 3');
assert.equal(plates.quantity,3);
const some=(w,t,l=true)=>{const s=ctx.window.quantityState(w,new Set(t),l);return [s.count,s.free,s.reserved,s.linked,s.action,s.canReserve,s.canUnreserve]};
const eq=(a,b,m)=>assert.equal(JSON.stringify(a),JSON.stringify(b),m);
eq(some(plates,[]),[0,3,false,true,'',true,false]);
eq(some(plates,['A · 1','A · 3','AB · 2','A · x']),[2,1,false,true,'',true,true],'only its own pieces count');
eq(some(plates,['A · 1','A · 2','A · 3']),[3,0,true,true,'',false,true],'full: grey, but the link stays for those who still have to buy');
eq(some(plates,['A']),[3,0,true,false,'unreserve',false,false],'reserved by plain title: all of it');
eq(some({...plates,reserved:true},['A · 1']),[3,0,true,false,'',false,false],'guests cannot unreserve what Stefan marked');
eq(some(plates,['A · 1'],false),[1,2,false,true,'',false,false],'no service: no buttons');
const next=(t,a)=>ctx.window.nextUnit(plates,new Set(t),a);
assert.equal(next([],'reserve'),'A · 1');
assert.equal(next(['A · 1','A · 3'],'reserve'),'A · 2','gaps are filled');
assert.equal(next(['A · 1','A · 2','A · 3'],'reserve'),'');
assert.equal(next(['A · 4','A · 5','A · 6'],'reserve'),'','quantity lowered below what is reserved');
assert.equal(next(['A · 10','A · 9'],'unreserve'),'A · 10','numeric order');
assert.equal(next([],'unreserve'),'');
const endpoint=ctx.window.wishesEndpoint;
assert.equal(endpoint({wishesEndpoint:'https://script.google.com/macros/s/AKfycbTESTtestTESTtestTEST/exec'}),'https://script.google.com/macros/s/AKfycbTESTtestTESTtestTEST/exec');
for(const bad of ['','https://example.com/exec','http://script.google.com/macros/s/AKfycbTESTtestTESTtestTEST/exec'])assert.equal(endpoint({wishesEndpoint:bad}),'');
assert.equal(endpoint(undefined),'');
console.log(`PASS: wishes.yaml (${shipped.length} wishes) has unique titles, https links when present, boolean reserved flags and whole-number quantities; parser, reservation state, partial reservations and endpoint check.`);
