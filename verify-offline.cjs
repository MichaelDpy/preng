// Test the inline script directly from disk with a deliberately minimal simulated DOM.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
// repo has output/…, extracted ZIP has the file at the package root
const html=fs.readFileSync(process.argv[2]||['output/preng-2.1-offline.html','preng-2.1-offline.html'].find(p=>fs.existsSync(p))||'output/preng-2.1-offline.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const updated=html.includes('id="previewHelp"');
if(updated){
 assert.ok(html.includes('<div id="activeEditor" hidden>'));
 assert.ok(html.includes('Template siap salin'));
}
for(const activeStorage of [true,false]){
 const nodes={},storage=new Map();
 class Element{
  constructor(){
   this.value='';this.children=[];this.dataset={};this.classList={toggle(){},contains(){return false}};
  }
  append(...args){this.children.push(...args)}
  replaceChildren(...args){this.children=args}
  insertAdjacentHTML(){}
  setAttribute(k,v){this[k]=v}
  setCustomValidity(){}
  scrollIntoView(){}
  focus(){}
 }
 for(const match of html.matchAll(/<[^>]+?\bid="([^"]+)"[^>]*>/g)){
  const el=nodes[match[1]]=new Element();el.hidden=match[0].includes(' hidden');
 }
 const modes=[0,1,2].map(i=>{const b=new Element();b.dataset.mode=String(i);return b});
 const document={getElementById:k=>nodes[k],querySelectorAll:q=>q==='[data-mode]'?modes:[],
 createElement:()=>new Element(),documentElement:new Element(),addEventListener(){}};
 const sandbox={atob,TextEncoder,document,window:{addEventListener(){}},navigator:{onLine:false},location:{protocol:'file:'},
 Option:Element,matchMedia:()=>({matches:false}),setTimeout(){},clearTimeout(){},
 get localStorage(){if(!activeStorage)throw Error('storage blocked');
 return {getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}}};
 vm.runInNewContext(script,sandbox,{timeout:7000});
 if(updated){assert.ok(nodes.previewHelp.hidden);assert.equal(nodes.activeEditor.hidden,false)}
 nodes.example.onclick();nodes.form.onsubmit({preventDefault(){}});
 assert.match(nodes.text.value,/Python/);assert.equal(nodes.copy.disabled,false);
 const middle=nodes.text.value.length;modes[0].onclick();
 assert.ok(nodes.text.value.length<middle);modes[2].onclick();
 assert.ok(nodes.text.value.length>middle);nodes.save.onclick();
 if(activeStorage)assert.equal(JSON.parse(storage.get('preng.saved')).length,1);
 console.log('PASS offline inline script, storage',activeStorage?'enabled':'blocked');
}
