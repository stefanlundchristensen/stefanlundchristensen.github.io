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
console.log(`PASS: wishes.yaml parses (${shipped.length} wishes); quotes, comments, reserved flags, missing titles and non-https links handled.`);
