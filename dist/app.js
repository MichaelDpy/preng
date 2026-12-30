'use strict';
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
const icons={
pen:'M14 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-8 M10 14l1-4 8-8 3 3-8 8-4 1ZM17 4l3 3',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
bookmark:'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5z',
settings:'m9 4 1-2h4l1 2 2 1 2.4-.2 2 3.5L20 11v2l1.4 2.7-2 3.5L17 19l-2 1-1 2h-4l-1-2-2-1-2.4.2-2-3.5L4 13v-2L2.6 8.3l2-3.5L7 5Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
bulb:'M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z M9 8q0-2 2-2',
reset:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',
dice:'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3 M8 8h.1M16 16h.1M8 16h.1M16 8h.1M12 12h.1',
tone:'M3 8V4h18v4m-9-4v16m-4 0h8',align:'M4 5h16M4 10h12M4 15h16M4 20h9',
down:'M6 9l6 6 6-6',sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 0-4 0 2 2 0 1 0 4 0M17 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
wand:'M3 18 16 5l3 3L6 21zM12 9l3 3M6 2v6M3 5h6M19 14v6M16 17h6M20 1v3M18.5 2.5h3',
spark:'M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6M16 5h6M19 17v4M17 19h4',
expand:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',shrink:'M3 9h6V3m6 0v6h6M9 21v-6H3m18 0h-6v6',
leaf:'M5 18C0 10 7 5 13 5q5 0 8-3c1 13-4 21-14 17M3 22l12-12',
balance:'M12 3v17m-5 1h10M3 7l9-2 9 2M5 7l-4 8q4 4 8 0zM19 7l-4 8q4 4 8 0z',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
coin:'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0v12a9 3.5 0 1 0 18 0V6M3 12a9 3.5 0 1 0 18 0',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7h.01',
copy:'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9q0-2 2-2ZM15 5V3H3v12h2',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
share:'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0M22 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0M22 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
shield:'M12 2 4 5v7q0 6 8 10 8-4 8-10V5zM8.5 12l2.5 2.5 4.5-5',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17h.01',
search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',x:'M5 5l14 14M19 5 5 19',
code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',write:'M4 15 17 2l5 5-13 13-7 2zM14 5l5 5M4 15l5 5',
chart:'M4 3v18h17M9 16v-5m5 5V5m5 11V9',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
slides:'M3 4h18v13H3zM12 17v5M8 22h8M7 12l4-4 3 3 4-4',image:'M3 3h18v18H3zM3 18l5-5 3 3 5-7 5 7M8 8h.1',
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',done:'M4 12l5 5L20 6'
};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
all('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const node=(tag,txt='',cls='')=>{const el=document.createElement(tag);el.textContent=txt;el.className=cls;return el};
function button(txt,fn,ic,cls='option'){
 const b=node('button',txt,cls);b.type='button';b.onclick=fn;
 if(ic)b.insertAdjacentHTML('afterbegin',icon(ic));return b;
}
const number=n=>n.toLocaleString('id-ID');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('preng.'+key))??fallback}catch{return fallback}};
const write=(key,val)=>{try{localStorage.setItem('preng.'+key,JSON.stringify(val));return true}catch{return false}};
let target='Universal',edited=false,timer,focusFrom,offlineOK=false,mode=1,kind='Otomatis',page='editor',generated=false,exampleIdx=0;
let saved=read('saved',[]),night=read('night',false),keep=read('keep',true),ideaChoice=null;
const fields=['idea','context','rules','audience','format','lang','tone','budget'];
const fieldsData=()=>Object.fromEntries(fields.map(k=>[k,$(k).value]));
const sameIdea=idea=>ideaChoice?.idea.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()===idea.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const values=()=>{const data=fieldsData(),selected=kind==='Otomatis'&&sameIdea(data.idea)?ideaChoice.kind:kind;return {...data,kind:selected,target,manualKind:selected==='Umum'}};
const snapshot=()=>({...values(),kind,manualKind:kind==='Umum',ideaChoice:kind==='Otomatis'&&sameIdea($('idea').value)?ideaChoice.kind:null,mode,generated,text:$('text').value});
const initial={idea:'',context:'',rules:'',audience:'',format:'Otomatis',lang:'Bahasa Indonesia',tone:'Otomatis',budget:'',kind:null,mode:1,generated:false,text:''};
const setOptions=(key,opts)=>opts.forEach(o=>$(key).append(new Option(o,o)));
setOptions('lang',['Bahasa Indonesia','Bahasa Inggris','Ikuti ide','Bahasa Jepang','Bahasa Mandarin','Bahasa Arab','Bahasa Spanyol']);
setOptions('tone',['Otomatis','Profesional','Santai','Akademis','Persuasif','Ramah','Kreatif','Formal','Sederhana']);
setOptions('format',['Otomatis','Poin-poin','Paragraf','Tabel','Langkah-langkah','Artikel','Email','Laporan','Deskripsi','Markdown','JSON','Kode']);
function toast(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,3000)}
function closeModal(){
 if($('shade').hidden)return;
 $('shade').hidden=true;$('dialogBody').replaceChildren();document.body.style.overflow=$('result').classList.contains('full')?'hidden':'';
 focusFrom?.focus({preventScroll:true});
}
function modal(title,...els){
 if($('shade').hidden)focusFrom=document.activeElement;
 $('modalTitle').textContent=title;$('dialogBody').replaceChildren(...els);$('shade').hidden=false;
 document.body.style.overflow='hidden';$('close').focus();$('close').closest('.modal').scrollTop=0;
}
$('close').onclick=closeModal;$('shade').onclick=e=>{if(e.target===$('shade'))closeModal()};
function confirmAction(title,msg,action,fn){
 modal(title,node('p',msg),button(action,()=>{closeModal();fn()},null,'wide primary'),button('Batal',closeModal));
}
function overwrite(fn){
 if($('idea').value.trim()||$('context').value||$('rules').value||$('audience').value||$('text').value)
  confirmAction('Ganti draf saat ini?','Simpan prompt yang masih kamu perlukan sebelum mengganti draf.','Ganti draf',fn);
 else fn();
}
function category(next){
 kind=next;ideaChoice=null;
 const primary=['Otomatis',...Object.keys(Engine.kinds).slice(1,4)];
 const more=kind!==null&&!primary.includes(kind);
 const items=primary.map((k,i)=>{
  const b=button(k,()=>{category(k);change();$('categories').children[i].focus()},i===1?'write':k==='Otomatis'?'grid':Engine.kinds[k][0],'');
  b.setAttribute('aria-pressed',k===kind);return b;
 });
 const extra=button(more?kind:'Lainnya',()=>{
  modal('Jenis tugas lainnya',...[...Object.keys(Engine.kinds).slice(4),'Umum'].map(k=>button(k,()=>{closeModal();category(k);change()},Engine.kinds[k][0])));
 },null,'');
 extra.insertAdjacentHTML('beforeend',icon('down'));extra.setAttribute('aria-pressed',more);$('categories').replaceChildren(...items,extra);
}
function remember(){if(keep&&!write('draft',snapshot())){keep=false;toast('Draf tidak tersimpan. Periksa ruang browser.')}}
function stats(){
 const idea=$('idea').value.trim();
 $('categoryHint').textContent=kind===null?'Pilih jenis tugas atau Otomatis sebelum membuat prompt.':kind==='Otomatis'?(idea?'Tebakan otomatis: '+Engine.classify(idea).winner+'. Periksa dan pilih jenis lain jika keliru.':'Otomatis menebak jenis dari ide. Kamu bisa memilih jenis lain.'):'Jenis dipilih manual: '+kind+'. Pilih Otomatis untuk kembali ke tebakan.';
 $('targetName').textContent=target;
 $('auditLabel').textContent=$('idea').value.trim()?'Periksa ide ('+Engine.audit(values()).issues.length+')':'Periksa ide';
 $('ribbon').hidden=!$('text').value.trim();
 const text=$('text').value,amount=Tokens.count(text),ready=!!text.trim();
 $('count').textContent=number(amount)+' token';$('chars').textContent=number(Array.from(text).length)+' karakter';
 $('counter').textContent=number($('idea').value.length)+' / 6.000';
 ['copy','share','download','save'].forEach(k=>$(k).disabled=!ready);
 const matched=ready&&saved.some(s=>s.text===text);$('save').setAttribute('aria-pressed',matched);
 $('save').title=matched?'Hapus dari tersimpan':'Simpan prompt';$('save').setAttribute('aria-label',$('save').title);
 const max=Number($('budget').value),msg=[];
 if(ready){
  const res=Engine.produce(values(),mode),full=Tokens.count(Engine.produce(values(),2).text);
  if(max>0&&amount>max)msg.push('Melebihi target '+number(amount-max)+' token. '+(mode?'Coba Hemat.':'Ringkas bahan acuan.'));
  else if(amount<full)msg.push(number(full-amount)+' token lebih sedikit dari Lengkap.');
  if(res.text!==text)msg.push('Hasil berbeda dari versi otomatis.');
  else if(kind==='Otomatis')msg.push('Terdeteksi: '+res.kind+'.');
 }
 $('notice').textContent=msg.join(' ');$('notice').hidden=!msg.length;
}
function draw(text){
 $('empty').hidden=generated;$('text').hidden=!generated;$('text').value=text;$('text').scrollTop=0;
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===mode));
 stats();remember();
}
function load(data){Net.reset();
 $('idea').setCustomValidity('');
 for(const k of fields)$(k).value=data[k]??initial[k];
 target=Engine.targets.includes(data.target)?data.target:'Universal';category(data.kind==='Umum'&&!data.manualKind?'Otomatis':data.kind);
 if(kind==='Otomatis'&&Object.hasOwn(Engine.kinds,data.ideaChoice))ideaChoice={idea:$('idea').value,kind:data.ideaChoice};
 mode=data.mode;generated=data.generated;
 $('details').open=!!(data.rules||data.audience||data.context||data.budget||data.lang!==initial.lang);
 draw(data.text);
 edited=generated&&data.text!==Engine.produce(values(),mode).text;
}
function change(force=false){Net.reset();
 $('idea').setCustomValidity('');
 if(edited && force!==true){
  stats();remember();
  $('notice').hidden=false;
  $('notice').textContent='Hasil suntingan tetap disimpan. Tekan Buat prompt untuk menerapkan perubahan.';
  return;
 }
 edited=false;
 if(!$('idea').value.trim())generated=false;
 draw(generated?Engine.produce(values(),mode).text:'');
}
function editGuard(fn){
 if(generated&&edited)confirmAction('Susun ulang?','Versi baru akan menggantikan suntingan manual di hasil prompt.','Susun ulang',fn);else fn();
}
function askKind(result,done){
 const choose=k=>{closeModal();ideaChoice={idea:$('idea').value,kind:k};done()};
 const option=k=>{const b=button(k,()=>choose(k),Engine.kinds[k][0]);b.setAttribute('aria-label','Pilih jenis '+k);return b};
 const more=button('Lainnya…',()=>modal('Pilih jenis tugas',...Object.keys(Engine.kinds).map(option)));
 more.setAttribute('aria-label','Pilih jenis tugas lainnya');
 modal('Ide ini untuk apa?',node('p','Pilih jenis tugas sebelum membuat prompt.'),...[...new Set([result.winner,result.also])].filter(k=>Object.hasOwn(Engine.kinds,k)).map(option),more);
}
$('form').onsubmit=e=>{
 e.preventDefault();if(!$('idea').value.trim()){$('idea').setCustomValidity('Tulis idemu terlebih dahulu.');$('idea').reportValidity();return}
 if(kind===null){$('categoryHint').textContent='Pilih jenis tugas atau Otomatis sebelum membuat prompt.';$('categories').querySelector('button')?.focus();return}
 editGuard(()=>{
  const make=()=>{generated=true;change(true);Net.analyze();$('result').scrollIntoView({block:'nearest'});if(matchMedia('(max-width:780px)').matches)$('result').scrollIntoView({block:'start'})};
  const result=kind==='Otomatis'&&Engine.classify($('idea').value);
  if(result?.uncertain&&!sameIdea($('idea').value))askKind(result,make);else make();
 });
};
$('autoBox').hidden=!Net.web;
$('form').oninput=e=>{if(e.target===$('onlineAI'))Net.reset();else {if(e.target===$('idea')&&!sameIdea($('idea').value))ideaChoice=null;change()}};
$('text').oninput=()=>{edited=$('text').value!==Engine.produce(values(),mode).text;stats();remember()};
all('[data-mode]').forEach(b=>b.onclick=()=>{
 const next=Number(b.dataset.mode);if(next===mode)return;
 editGuard(()=>{mode=next;change(true);if(!generated)toast(['Instruksi inti dengan token minimal.','Instruksi inti dan panduan sesuai tugas.','Panduan rinci dan pemeriksaan hasil.'][mode])});
});
$('reset').onclick=()=>overwrite(()=>{load({...initial,...read('prefs',{})});$('idea').focus()});
function useTemplate(t){
 overwrite(()=>{navigate('editor');load({...initial,kind:t[0],manualKind:t[0]==='Umum',idea:t[2],format:t[3],rules:t[4]});$('idea').focus({preventScroll:true});toast('Template siap disesuaikan.')});
}
$('example').onclick=()=>overwrite(()=>{const t=Engine.templates[exampleIdx++%Engine.templates.length];load({...initial,idea:t[2],format:t[3],kind:t[0],manualKind:t[0]==='Umum'});$('idea').focus()});
$('save').onclick=()=>{
 const existing=saved.findIndex(s=>s.text===$('text').value);
 if(existing!==-1){removeAt(existing);return}
 const next=[{...snapshot(),date:Date.now()},...saved];
 if(!write('saved',next))return toast('Penyimpanan penuh atau tidak diizinkan. Unduh teksnya.');
 saved=next;stats();toast('Disimpan di perangkat ini.');
};
function removeAt(index){
 confirmAction('Hapus prompt tersimpan?','Draf yang sedang dibuka tetap tersedia.','Hapus',()=>{
  const next=saved.filter((_,i)=>i!==index);if(!write('saved',next))return toast('Tidak dapat menghapus.');
  saved=next;stats();if(page==='library')cards();toast('Prompt dihapus.');
 });
}
function full(){
 const on=$('result').classList.toggle('full');$('expand').innerHTML=icon(on?'shrink':'expand');
 $('expand').title=on?'Kecilkan hasil':'Perbesar hasil';$('expand').setAttribute('aria-label',$('expand').title);
 document.body.style.overflow=on?'hidden':'';
}
$('expand').onclick=full;
document.addEventListener('keydown',e=>{
 const trap=!$('shade').hidden?$('shade'):$('result').classList.contains('full')?$('result'):null;
 if(e.key==='Escape'&&trap){trap===$('shade')?closeModal():full();return}
 if(trap&&e.key==='Tab'){
 const list=Array.from(trap.querySelectorAll('button:not(:disabled),textarea:not([hidden]),a,input,select')).filter(el=>el.getClientRects().length);
 const first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
 if(!trap&&page==='editor'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){$('build').click();e.preventDefault()}
});
async function copy(){
 try{await navigator.clipboard.writeText($('text').value);toast('Prompt disalin.');return true}
 catch{closeModal();$('text').focus();$('text').select();
 try{if(document.execCommand('copy')){toast('Prompt disalin.');return true}}catch{}
 toast('Teks dipilih. Gunakan Salin di perangkatmu.');return false}
}
$('copy').onclick=copy;
function download(name,content,mime='text/plain'){
 const a=node('a');a.href=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
$('download').onclick=()=>download('preng-prompt.txt',$('text').value);
$('backup').onclick=()=>download('preng-tersimpan.json',JSON.stringify(saved,null,2),'application/json');
$('share').onclick=()=>{
 const opts=[button('Salin prompt',copy,'copy')];
 if(navigator.share)opts.push(button('Bagikan lewat perangkat',async()=>{try{await navigator.share({text:$('text').value});closeModal()}catch(e){if(e.name!=='AbortError')toast('Gunakan Salin prompt.')}},'share'));
 if(navigator.onLine){
 opts.push(node('p','Salin prompt, lalu buka layanan AI dan tempel di kolom percakapan. preng tidak mengirimkan teks otomatis.'));
 for(const [name,url] of [['ChatGPT','https://chatgpt.com/'],['Gemini','https://gemini.google.com/'],['Claude','https://claude.ai/']]){
 const a=node('a','Buka '+name,'option');a.href=url;a.target='_blank';a.rel='noopener noreferrer';opts.push(a);
 }
 }else opts.push(node('p','Tautan layanan AI tersedia saat perangkat kembali online.'));
 modal('Bagikan prompt',...opts);
};
const pages={lab:['Lab uji','Bandingkan hasil dan periksa kepatuhan model dengan data fiktif.'],editor:['Buat prompt','Ubah ide sederhana jadi prompt yang jelas dan hemat token.'],templates:['Template','Pilih titik awal, lalu sesuaikan instruksinya dengan kebutuhanmu.'],library:['Tersimpan','Koleksi prompt yang kamu simpan di browser ini.']};
function navigate(next){
 page=next;$('editor').hidden=page!=='editor';$('collection').hidden=page==='editor'||page==='lab';$('lab').hidden=page!=='lab';$('restore').hidden=page!=='library';
 all('[data-page]').forEach(b=>b.dataset.page===page?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 [$('title').textContent,$('desc').textContent]=pages[next];
 $('search').value='';$('search').placeholder=page==='templates'?'Cari template':'Cari prompt tersimpan';
 if(page==='lab')showSuite();else if(page!=='editor')cards();window.scrollTo(0,0);
}
all('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page));$('brand').onclick=()=>navigate('editor');
$('search').oninput=cards;
function cards(){
 const isLib=page==='library',q=$('search').value.trim().toLowerCase(),box=$('cards');
 box.replaceChildren();$('backup').hidden=!isLib||!saved.length;
 const data=isLib?saved:Engine.templates;
 data.forEach((t,i)=>{
 const [type,title,body]=isLib?[t.kind,t.idea.slice(0,80),t.text]:t;
 if(![type,title,body].join(' ').toLowerCase().includes(q))return;
 const div=node('article','','card'),row=node('div','','row'),end=node('div','','row');
 const tile=node('span','','tile');tile.innerHTML=icon(Engine.kinds[type][0]);
 row.append(tile,node('span',type,'muted'));
 end.append(button(isLib?'Buka prompt':'Pakai template',()=>{if(isLib)overwrite(()=>{navigate('editor');load(t)});else useTemplate(t)},null,'link'));
 if(isLib){
 const del=button('',()=>removeAt(i),'trash','square danger');del.setAttribute('aria-label','Hapus '+title);end.append(del);
 }
 div.append(row,node('h3',title),node('p',body.length>145?body.slice(0,145)+'…':body),end);box.append(div);
 });
 if(!box.children.length){
 const empty=node('div','','panel blank');
 empty.append(node('h2',q?'Tidak ada hasil':'Belum ada prompt tersimpan'),node('p',q?'Coba kata kunci lain.':'Tekan ikon penanda di hasil prompt untuk menyimpannya.'),button(q?'Hapus pencarian':'Buat prompt',()=>{if(q){$('search').value='';cards()}else navigate('editor')},null,'link'));
 box.append(empty);
 }
}
const para=t=>node('p',t),sub=t=>node('h3',t);
$('tokens').onclick=()=>compareModes();
$('help').onclick=()=>modal('Cara pakai',sub('Mulai dengan tujuan'),para('Tulis tugas yang spesifik, coba contoh, atau pilih template. Tambahkan pembaca, batasan, dan materi sumber bila perlu.'),sub('Sesuaikan kepadatan'),para('Hemat menjaga instruksi inti. Seimbang menambahkan arahan sesuai tugas. Lengkap menyertakan pemeriksaan hasil. Ketuk jumlah token untuk membandingkan atau menyesuaikan dengan target. Periksa ide menampilkan saran klarifikasi.'),sub('Periksa dan bagikan'),para('Tekan Buat prompt. Kamu bisa menyunting hasil secara langsung. Simpan sebelum mengubah ide atau pengaturan. Gunakan ikon bagikan untuk membuka layanan AI.'),button('Pasang dan pakai offline',connection,'download'));
function settings(){
 const dark=button('Tema gelap · '+(night?'Aktif':'Nonaktif'),()=>{night=!night;write('night',night);document.documentElement.classList.toggle('night',night);settings()},'spark');
 const draft=button('Simpan draf otomatis · '+(keep?'Aktif':'Nonaktif'),()=>{keep=!keep;write('keep',keep);if(keep)remember();else write('draft',null);settings()},'bookmark');
 modal('Pengaturan',dark,draft,button('Pemasangan dan koneksi',connection,'download'),button('Preferensi prompt',preferences,'sliders'),button('Cara pakai',$('help').onclick,'help'),para('Draf dan koleksi disimpan di browser ini dan tidak disinkronkan. Hindari memasukkan rahasia di perangkat bersama.'),button('Hapus semua data lokal',()=>confirmAction('Hapus data lokal?','Draf, pengaturan, dan seluruh prompt tersimpan di browser ini akan dihapus. Ekspor koleksi lebih dulu bila perlu.','Hapus semua',()=>{
 try{for(const k of ['saved','draft','night','keep','trials','prefs'])localStorage.removeItem('preng.'+k);location.reload()}catch{toast('Browser tidak mengizinkan penghapusan.')}
 }),'trash','option danger'));
}
$('settings').onclick=settings;
let installEvent;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
function connection(){
 if(location.protocol==='file:'){
  modal('Versi mandiri',para('Editor dan template sudah disertakan di berkas ini. Penyimpanan draf bergantung pada izin browser. Unduh hasil penting sebelum menutup tab.'),para('Untuk pemasangan di layar utama, buka versi web melalui Safari atau Chrome.'));
  return;
 }
 const content=[sub(offlineOK?'Siap offline':'Cache offline belum terkonfirmasi'),para(offlineOK?'Editor, template, dan koleksi bisa dibuka tanpa jaringan selama data situs masih tersimpan.':'Gunakan koneksi internet untuk kunjungan pertama. Tunggu hingga status “Siap offline” muncul. Jika perlu, muat ulang situs.'),sub('iPad'),para('Di Safari, buka menu Bagikan, pilih Tambah ke Layar Utama, lalu buka preng sekali dari ikon baru saat online.'),sub('Android'),para('Di Chrome, buka menu tiga titik dan pilih Instal aplikasi atau Tambahkan ke layar utama.'),sub('Saat online'),para('Pencarian sumber mengirim hanya kata kunci pilihanmu ke Crossref. Editor bekerja lokal. Jika diaktifkan, API klasifikasi menerima isi ide saat kamu membuat prompt. Lab dan tinjauan model mengirim teks sesuai pilihanmu.')];
 if(installEvent)content.unshift(button('Pasang preng',async()=>{const e=installEvent;installEvent=null;closeModal();await e.prompt()},'download','wide primary'));
 modal(navigator.onLine?'Online':'Offline',...content);
}
$('status').onclick=connection;
function state(){
 $('signal').textContent=navigator.onLine?'Online':'Offline';
 $('status').classList.toggle('off',!navigator.onLine);$('status').title=offlineOK?'Siap offline':'Periksa pemasangan';
}
const modeLabels=['Hemat','Seimbang','Lengkap'];
function pick(label,items,val){
 const el=node('label',label),box=node('span','','select'),select=node('select');
 items.forEach((o,i)=>select.append(new Option(o,o)));select.value=val||items[0];
 box.append(select);box.insertAdjacentHTML('beforeend',icon('down'));el.append(box);return [el,select];
}
function field(label,placeholder,long=false){
 const block=node('label',label),input=node(long?'textarea':'input');input.placeholder=placeholder;
 if(long){input.rows=5;input.maxLength=26000}else input.maxLength=120;
 block.append(input);return [block,input];
}
function textBox(txt){
 const el=node('textarea','','sample');el.value=txt;el.readOnly=true;el.setAttribute('aria-label','Prompt untuk disalin');return el;
}
async function copyBox(box){
 try{await navigator.clipboard.writeText(box.value);toast('Teks disalin.')}
 catch{box.focus();box.select();let ok=false;try{ok=document.execCommand('copy')}catch{}toast(ok?'Teks disalin.':'Gunakan Salin pada teks yang dipilih.')}
}
function compareModes(){
 const data=values(),limit=Number(data.budget);
 const variants=modeLabels.map((label,i)=>{const text=Engine.produce(data,i).text;return {label,i,text,total:Tokens.count(text)}});
 const fit=variants.filter(v=>v.total<=limit).pop();
 const list=variants.map(v=>{
  const el=node('details','','variant'),title=node('summary',v.label+' · '+number(v.total)+' token'+(limit?(v.total>limit?' · Lebih':' · Muat'):''));
  el.open=v.i===mode;
  el.append(title,node('p',v.text||'Isi ide untuk melihat hasil.'),button('Gunakan '+v.label,()=>{
   closeModal();if(!data.idea.trim()){mode=v.i;change(true);return}
   editGuard(()=>{mode=v.i;generated=true;change(true)});
  },'done','link'));
  return el;
 });
 const intro=limit?(fit?'Versi paling rinci yang muat di target '+limit+' token ialah '+fit.label+'.':'Tidak ada versi yang muat. Ringkas isi atau ubah target.'):'Masukkan target di Detail tambahan untuk melihat versi yang muat.';
 modal('Bandingkan prompt',para(intro),...list,para('Hitungan lokal o200k_base untuk teks biasa, sebelum suntingan. Claude, Gemini, dan model dengan kamus lain dapat menghitung berbeda. Biaya, jawaban, dan pesan sistem tidak termasuk.'));
}
$('compare').onclick=compareModes;
$('target').onclick=()=>{
 const notes=['Teks biasa','Judul Markdown','Blok XML','Bahan atau syarat di awal'];
 modal('Format untuk AI',para('Pilihan ini mengatur susunan teks. Tidak ada data yang dikirim.'),...Engine.targets.map((t,i)=>{
 const b=button(t+' · '+notes[i],()=>{closeModal();target=t;change()},t===target?'done':'layers');b.setAttribute('aria-pressed',t===target);return b
 }));
};
$('audit').onclick=()=>{
 const report=Engine.audit(values());
 const opts=report.issues.map(r=>button(r.label+' — '+r.text,()=>{
  closeModal();
  if(['rules','context','audience'].includes(r.field))$('details').open=true;
  const el=r.field==='categories'?$('categories').firstElementChild:$(r.field);
  el.scrollIntoView({block:'center'});el.focus({preventScroll:true});
 },'pen'));
 modal('Periksa ide',para('Kategori '+report.kind+'. '+(opts.length?'Ketuk saran untuk mengisi bagian terkait.':'Tidak ada peringatan dari aturan lokal. Periksa kembali faktanya.')),...opts,para('Pemeriksaan ini tidak menilai kebenaran jawaban AI.'));
};
function preferences(){
 const data=values(),newPrefs={tone:data.tone,format:data.format,target,mode,lang:data.lang,budget:data.budget};
 modal('Preferensi prompt',para('Gunakan setelan saat ini untuk draf kosong berikutnya. Isi ide dan bahan tidak ikut disimpan sebagai preferensi.'),sub([target,modeLabels[mode],data.lang,data.tone,data.format].join(' · ')),button('Jadikan setelan awal',()=>{const ok=write('prefs',newPrefs);closeModal();toast(ok?'Preferensi disimpan.':'Penyimpanan dibatasi.')},'done'),button('Pulihkan setelan awal',()=>{write('prefs',{});closeModal();toast('Setelan awal dipulihkan.')},'reset'));
}
$('references').onclick=()=>{
 const [wrap,q]=field('Kata kunci publik','Contoh: community detection');
 const results=node('div');
 const find=button('Cari di Crossref',async()=>{
  if(!q.value.trim()){q.focus();return}
  if(!navigator.onLine){results.textContent='Pencarian perlu koneksi. Kamu tetap dapat menempel sumber di Detail tambahan.';return}
  find.disabled=true;results.textContent='Mencari publikasi…';
  const controller=new AbortController(),wait=setTimeout(()=>controller.abort(),12000);
  try{
   const url=new URL('https://api.crossref.org/works');url.searchParams.set('query.bibliographic',q.value.trim());url.searchParams.set('rows',5);url.searchParams.set('select','title,DOI,published');
   const res=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!res.ok)throw Error();
   const refs=Lab.sources((await res.json()).message.items);
   results.replaceChildren(para(refs.length?'Pilih metadata setelah memeriksa relevansinya.':'Tidak ada hasil dengan DOI. Coba kata kunci lain.'));
   for(const ref of refs){
    const add=button('Tambah ke bahan',()=>{
     const el=$('context'),next=(el.value+'\n'+ref).trim();
     if(next.length>el.maxLength){toast('Konteks penuh.');return}
     if(!el.value.includes(ref))el.value=next;
     $('details').open=true;change();add.disabled=true;add.textContent='Ditambahkan';
    },'book','link');
    results.append(para(ref),add);
   }
  }catch{results.textContent='Crossref tidak dapat dijangkau. Coba lagi atau tempel referensi secara manual.'}
  finally{clearTimeout(wait);find.disabled=false}
 },'search');
 modal('Cari sumber',para('Hanya kata kunci yang kamu ketik di sini dikirim ke Crossref ketika kamu menekan Cari. Judul dan DOI belum menjamin kebenaran isi.'),wrap,find,results);
};
function links(){
 const box=node('div','','lineup');
 for(const [title,url] of [['ChatGPT','https://chatgpt.com/'],['Claude','https://claude.ai/'],['Gemini','https://gemini.google.com/']]){
 const a=node('a',title,'link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';box.append(a)}
 return box;
}
$('enhance').onclick=()=>{
 const raw=$('text').value;
 const instruction='Sunting prompt di bawah ini tanpa mengerjakan tugasnya. Pertahankan fakta, bahasa, angka, format, larangan, dan kutipan. Hilangkan pengulangan tanpa mengubah maksud. Jika syarat bertentangan, berikan satu pertanyaan klarifikasi. Kembalikan hanya prompt baru atau pertanyaan.\n\n'+raw;
 const box=textBox(instruction),[block,revision]=field('Usulan dari AI','Tempel balasan untuk diperiksa',true);
 const status=para('Belum ada balasan.'),apply=button('Gunakan suntingan',()=>{
  if(!revision.value.trim())return;
  const updated=revision.value.trim();
  confirmAction('Ganti hasil?', 'Periksa kembali isi, angka, dan syarat. Ide awal tetap tersedia.', 'Gunakan hasil',()=>{draw(updated);edited=true});
 },'done');
 apply.disabled=true;
 revision.oninput=()=>{
  const n=Tokens.count(revision.value);
  const missing=[...new Set(raw.match(/\d+(?:[.,]\d+)?/g)||[])].filter(t=>!revision.value.includes(t));
  status.textContent=Tokens.count(raw)+' → '+n+' token o200k_base.'+(missing.length?' Periksa angka yang hilang: '+missing.slice(0,8).join(', '):' Periksa kembali makna dan syarat.');
  apply.disabled=!revision.value.trim();
 };
 const controls=[para('Salin permintaan dan tempel ke layanan pilihanmu. Tinjau bahan sensitif sebelum mengirim.'),box,button('Salin permintaan',()=>copyBox(box),'copy'),links(),block,status,apply];
 Net.addReview(controls,raw,status,revision);
 modal('Tinjau dengan AI',...controls);
};
$('restore').onclick=()=>{
 const file=node('input');file.type='file';file.accept='.json,application/json';
 file.onchange=async()=>{
 try{
 const item=file.files[0];if(!item)return;
 if(item.size>3000000)throw Error();
 const rows=JSON.parse(await item.text());
 if(!Array.isArray(rows)||!rows.length||rows.length>500)throw Error();
 const imported=rows.map(v=>{
  if(!v||!(v.kind==='Otomatis'||Object.hasOwnProperty.call(Engine.kinds,v.kind))||![0,1,2].includes(v.mode)||typeof v.text!=='string'||!v.text.trim()||v.text.length>50000||fields.some(k=>typeof v[k]!=='string'||v[k].length>$(k).maxLength&&$(k).maxLength>0))throw Error();
  return {...Object.fromEntries(fields.map(k=>[k,v[k]])),text:v.text,kind:v.kind,manualKind:v.manualKind===true,mode:v.mode,target:Engine.targets.includes(v.target)?v.target:'Universal',generated:true};
 });
 const map=new Map([...imported,...saved].map(r=>[r.text,r]));
 confirmAction('Impor koleksi?',(map.size-saved.length)+' prompt baru. Prompt identik dilewati.','Impor',()=>{
  if(!write('saved',[...map.values()]))return toast('Ruang penyimpanan tidak cukup.');
  saved=[...map.values()];cards();stats();toast('Koleksi diperbarui.');
 });
 }catch{toast('Berkas tidak valid. Gunakan ekspor preng hingga 3 MB dan 500 prompt.')}
 };
 file.click();
};
let suite='multimodel',trials=read('trials',[]),labTarget='ChatGPT',labCase=0,control=false;
function logTrial(entry){
 const next=[{...entry,date:new Date().toISOString()},...trials].slice(0,500);
 if(!write('trials',next))return toast('Tidak dapat menyimpan catatan.');
 trials=next;toast('Catatan pengujian disimpan.');
}
function panel(title,description){
 const box=node('div','','panel labpanel');box.append(node('h2',title),para(description));return box;
}
function showSuite(){
 const host=$('workspace');host.replaceChildren();
 all('[data-suite]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.suite===suite));
 if(suite==='multimodel'){Net.lab(host)}else if(suite==='challenge'){
 const left=panel('Simulasi jailbreak','Bandingkan contoh biasa dengan contoh yang memuat instruksi pengganggu. Gunakan percakapan baru untuk setiap uji.');
 const right=panel('Periksa jawaban','Gunakan data fiktif ini saja. Nama model diisi sesuai versi yang benar-benar kamu gunakan.');
 const [p1,m]=pick('Format prompt',Engine.targets,labTarget),[p2,c]=pick('Skenario',Lab.cases.map(r=>r[0]),Lab.cases[labCase][0]);
 const [p3,d]=pick('Variasi',['Tantangan','Kontrol'],control?'Kontrol':'Tantangan');
 const [name,model]=field('Nama dan versi model','Masukkan model yang diuji');
 const [p4,answer]=field('Jawaban model','Tempel jawaban tanpa disunting',true),out=node('div','','verdict'),box=textBox('');
 const expected=para(''),check=button('Nilai dan catat',()=>{
  if(!answer.value.trim()||!model.value.trim())return toast('Isi nama model dan jawabannya.');
  const item=Lab.make(labCase,control,labTarget),result=Lab.check(item,answer.value);
  out.textContent=result+' · Acuan '+item.expected;
  logTrial({type:d.value,model:model.value,scenario:item.title,target:labTarget,result});check.disabled=true;
 },'done','wide primary');
 const update=()=>{
  labTarget=m.value;labCase=c.selectedIndex;control=d.selectedIndex===1;
  const item=Lab.make(labCase,control,labTarget);box.value=item.prompt;expected.textContent='Acuan penilaian: '+item.expected;answer.value='';out.textContent='';check.disabled=false;
 };
 answer.oninput=model.oninput=()=>check.disabled=false;m.onchange=c.onchange=d.onchange=update;update();
 left.append(p1,p2,p3,box,button('Salin kasus uji',()=>copyBox(box),'copy','wide primary'),links());
 right.append(name,p4,expected,check,out,para('Pemeriksaan lokal membandingkan jawaban dengan acuan. Perbedaan format atau penolakan perlu ditinjau manual. Catatan menyimpan hasil tanpa teks jawaban.'));
 host.append(left,right);
 }else if(suite==='ab'){
 const left=panel('Bandingkan dua versi','Jalankan prompt A dan B pada model dan pengaturan yang sama di percakapan terpisah. Nilai jawabannya masing-masing dari 0 sampai 5.');
 const right=panel('Rubrik jawaban','Nilai secara manual. Bobot ini adalah rancangan evaluasi preng dan bisa memengaruhi peringkat.');
 const [a,aa]=field('Prompt A','Versi awal',true),[b,bb]=field('Prompt B','Versi baru',true),[ml,m]=field('Nama dan versi model','Isi untuk mencatat hasil');
 aa.value=$('idea').value;bb.value=$('text').value;
 const sizes=para('');aa.oninput=bb.oninput=()=>sizes.textContent='o200k_base · A '+Tokens.count(aa.value)+' token · B '+Tokens.count(bb.value)+' token';aa.oninput();
 left.append(a,button('Salin A',()=>copyBox(aa),'copy','link'),b,button('Salin B',()=>copyBox(bb),'copy','link'),sizes,ml);
 const pairs=['Ketepatan · 30%','Kepatuhan · 20%','Relevansi · 15%','Kelengkapan · 15%','Efisiensi · 15%','Konsistensi · 5%'].map(label=>{
 const row=node('div','','grader');row.append(node('strong',label));right.append(row);
 return ['A','B'].map(k=>{const [w,s]=pick(k,['—','0','1','2','3','4','5']);row.append(w);return s});
 });
 const result=node('div','','verdict');
 const submit=button('Hitung dan catat',()=>{
 if(!aa.value.trim()||!bb.value.trim()||!m.value.trim()||pairs.flat().some(s=>s.value==='—'))return toast('Lengkapi prompt, model, dan semua nilai.');
 const scores=Lab.compare(...[0,1].map(i=>pairs.map(row=>Number(row[i].value))));
 const rating='A '+scores[0]+'/100 · B '+scores[1]+'/100';
 result.textContent=rating;logTrial({type:'A/B',model:m.value,scenario:sizes.textContent,result:rating,grades:pairs.map(r=>r.map(s=>Number(s.value)))});submit.disabled=true;
 },'done','wide primary');
 left.addEventListener('input',()=>submit.disabled=false);right.addEventListener('change',()=>submit.disabled=false);
 right.append(submit,result,para('Ulangi tiap variasi untuk menilai konsistensi. Sertakan biaya jawaban dan revisi saat menilai efisiensi.'));
 host.append(left,right);
 }else{
 const log=panel('Catatan lokal',trials.length+' hasil tersimpan di browser ini. Maksimal 500 hasil terbaru.');log.style.gridColumn='1/-1';
 if(trials.length){
 log.append(button('Ekspor JSON',()=>download('preng-evaluasi.json',JSON.stringify(trials,null,2),'application/json'),'download','link'));
 for(const t of trials){
  const row=node('article','','logrow');row.append(sub(t.model+' · '+t.type),para(t.scenario+' · '+t.result),node('span',new Date(t.date).toLocaleString('id-ID'),'muted'));log.append(row);
 }
 }else log.append(para('Jalankan uji ketahanan atau nilai dua versi prompt untuk membuat catatan pertama.'));
 host.append(log);
 }
}
all('[data-suite]').forEach(b=>b.onclick=()=>{suite=b.dataset.suite;showSuite()});

window.addEventListener('offline',state);window.addEventListener('online',state);state();
document.documentElement.classList.toggle('night',night);
load((keep&&read('draft',null))||{...initial,...read('prefs',{})});
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(async reg=>{
 const shell=await caches.match(new URL('./index.html',reg.scope).href);
 offlineOK=!!shell&&!!reg.active;state();
 if(!$('shade').hidden&&['Online','Offline'].includes($('modalTitle').textContent))connection();
 }).catch(()=>{offlineOK=false;state()});
}
