const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('jenis ambigu dipilih untuk ide saja, termasuk Lainnya dan pembatalan',()=>{
 const html=fs.readFileSync('output/preng-2.1-offline.html','utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes={},storage=new Map();
 class Element{
  constructor(){this.value='';this.children=[];this.dataset={};this.style={};this.classList={toggle(){},contains(){return false}}}
  append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} insertAdjacentHTML(){} setAttribute(k,v){this[k]=v} setCustomValidity(){} scrollIntoView(){} focus(){} closest(){return {scrollTop:0}}
 }
 for(const m of html.matchAll(/<[^>]+?\bid="([^"]+)"[^>]*>/g)){const e=nodes[m[1]]=new Element();e.hidden=m[0].includes(' hidden')}
 const modes=[0,1,2].map(i=>{const b=new Element();b.dataset.mode=String(i);return b});
 const document={getElementById:k=>nodes[k],querySelectorAll:q=>q==='[data-mode]'?modes:[],createElement:()=>new Element(),documentElement:new Element(),body:new Element(),addEventListener(){}};
 const sandbox={atob,TextEncoder,document,window:{addEventListener(){}},navigator:{onLine:false},location:{protocol:'file:'},Option:Element,matchMedia:()=>({matches:false}),setTimeout(){},clearTimeout(){},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};
 vm.runInNewContext(script,sandbox,{timeout:7000});
 const click=(items,label)=>{const b=items.find(x=>x.textContent===label);assert.ok(b,label);b.onclick()};
 click(nodes.categories.children,'Otomatis');nodes.idea.value='kopi';nodes.form.oninput({target:nodes.idea});nodes.form.onsubmit({preventDefault(){}});
 assert.equal(nodes.modalTitle.textContent,'Ide ini untuk apa?');assert.equal(nodes.text.value,'');
 click(nodes.dialogBody.children,'Lainnya…');assert.equal(nodes.modalTitle.textContent,'Pilih jenis tugas');click(nodes.dialogBody.children,'Koding');
 assert.ok(nodes.text.value);assert.equal(JSON.parse(storage.get('preng.draft')).kind,'Otomatis');assert.equal(JSON.parse(storage.get('preng.draft')).ideaChoice,'Koding');assert.equal(storage.has('preng.prefs'),false);
 nodes.form.onsubmit({preventDefault(){}});assert.equal(nodes.shade.hidden,true);assert.equal(JSON.parse(storage.get('preng.draft')).ideaChoice,'Koding');
 nodes.idea.value='  KOPI  ';nodes.form.oninput({target:nodes.idea});nodes.form.onsubmit({preventDefault(){}});assert.equal(nodes.shade.hidden,true);assert.equal(JSON.parse(storage.get('preng.draft')).ideaChoice,'Koding');
 nodes.idea.value='teh';nodes.form.oninput({target:nodes.idea});assert.equal(JSON.parse(storage.get('preng.draft')).ideaChoice,null);
 nodes.idea.value='kopi';nodes.form.oninput({target:nodes.idea});nodes.form.onsubmit({preventDefault(){}});assert.equal(nodes.modalTitle.textContent,'Ide ini untuk apa?');nodes.close.onclick();assert.equal(nodes.shade.hidden,true);
});
