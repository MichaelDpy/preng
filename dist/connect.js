'use strict';
const Net=(()=>{
 const web=location.protocol!=='file:';
 async function call(path,text,models){
  if(!web||!navigator.onLine)throw Error('offline');
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),models?68000:6500);
  try{
   const res=await fetch('/api/'+path,{cache:'no-store',signal:ctrl.signal,...(text===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,...(models?{models,confirm:true}:{})})})});
   if(!res.ok)throw Error('api');
   return await res.json();
  }finally{clearTimeout(timer)}
 }
 let seq=0;
 function reset(){seq++;$('responseAI').hidden=true}
 async function analyze(){
  if(!web||!$('onlineAI').checked)return;
  const stamp=++seq,idea=$('idea').value,box=$('responseAI');
  box.hidden=false;box.textContent='Memeriksa jenis tugas…';
  if(Engine.audit({...initial,idea}).issues.some(x=>x.label==='Privasi')){
   box.textContent='Pemeriksaan tetap lokal. Hapus dulu informasi sensitif dari ide.';return;
  }
  try{
   const r=await call('analyze',idea);
   if(seq!==stamp||idea!==$('idea').value)return;
   if(!r.category)throw Error();
   box.textContent='API preng · '+r.category+(r.uncertain?' · Periksa jenis tugas. '+(r.model!==r.category?'Model statistik memilih '+r.model+'.':'Petunjuknya terbatas.'):' · Prediksi konsisten.')+(kind!=='Otomatis'?' Pilihanmu tetap '+kind+'.':'');
  }catch{if(seq===stamp)box.textContent='API tidak terjangkau. Prompt tetap dibuat di perangkat.'}
 }
 async function addReview(controls,raw,status,revision){
  if(!web)return;
  const hint=para('Memeriksa ketersediaan model…');controls.splice(0,0,hint);
  try{
   const {models}=await call('status');
   if(!models?.length){hint.textContent='LLM belum terhubung. Tinjauan manual tetap tersedia.';return}
   const model=models[0];
   hint.textContent='Kirim prompt lengkap ke '+model.type+' / '+model.id+(model.type==='openai'?' dengan biaya API.':' di komputer ini.');
   const run=button('Tinjau otomatis',async()=>{
    run.disabled=true;status.textContent='Menunggu model…';
    try{
     const x=await call('review',raw,models);
     if(!x.text||$('text').value!==raw)throw Error();
     revision.value=x.text;revision.oninput();
    }catch{status.textContent='Tinjauan gagal atau prompt sudah berubah. Suntinganmu tetap aman.'}finally{run.disabled=false}
   },'spark');
   hint.after(run);
  }catch{hint.textContent='API tidak terjangkau. Gunakan tinjauan manual.'}
 }
 function lab(host){
  const left=panel('Lintas model','Bandingkan jawaban untuk satu prompt. Model ekstraksi membaca kolom berbentuk nama = nilai.'),
  right=panel('Jawaban dan acuan','Masukkan acuan singkat untuk memeriksa kecocokan persis. Spasi tepi diabaikan.');
  const [box,task]=field('Prompt bersama','Tulis tugas dan bahan',true),[label,gold]=field('Jawaban acuan','Opsional');
  const sample=()=>{task.value='Tugas: Balas hanya kota asal.\n\nBahan: kota tujuan = Malang; kota asal = Medan; tanggal = Senin';gold.value='Medan'};sample();
  const results=node('div','','runResults'),guide=para(''),terms=para(''),opt=node('input');opt.type='checkbox';
  const agreement=node('label','','autoCheck');agreement.append(opt,node('span','Kirim prompt ini ke API preng untuk ekstraksi.'));agreement.hidden=!web;
  let models=[],generation=0;
  const run=async llm=>{
   const text=task.value.trim(),ref=gold.value.trim(),tick=++generation;
   if(!text)return toast('Isi prompt terlebih dahulu.');
   results.replaceChildren(para('Menjalankan model…'));small.disabled=true;large.disabled=true;
   let rows,origin;
   try{
    if(llm){
     if(models.length<2)return;
     rows=(await call('compare',text,models)).rows;origin='LLM';
    }else{
     if(opt.checked&&web){
      try{rows=(await call('extract',text)).rows;origin='API preng'}catch{origin='API gagal, diproses lokal'}
     }
     if(!rows){rows=Extract.run(text);origin=origin||'Perangkat ini'}
    }
    if(tick!==generation)return;
    results.replaceChildren(para(origin));
    for(const r of rows){
     const verdict=r.error?'Gagal terhubung':!r.answer?'Tidak ada kolom terbaca':!ref?'Tanpa acuan':r.answer.trim()===ref?'Sesuai':'Berbeda';
     const card=node('div','','modelRow');card.append(sub(r.model),node('div',r.answer||'—'),para(verdict));results.append(card);
    }
   }catch{results.replaceChildren(para('Gagal menghubungi model. Periksa server dan coba lagi.'))}
   finally{small.disabled=false;large.disabled=models.length<2}
  };
  const small=button('Uji dua model ekstraksi',()=>run(false),'balance','wide primary');
  const large=button('Kirim ke semua LLM',()=>run(true),'spark','wide');large.disabled=true;large.hidden=true;
  const clear=()=>{generation++;results.replaceChildren()};task.oninput=gold.oninput=clear;
  left.append(box,button('Pakai hasil editor',()=>{if(!$('text').value)return toast('Buat prompt terlebih dahulu.');task.value=$('text').value;gold.value='';clear()},'copy','link'),button('Muat contoh',()=>{sample();clear()},'dice','link'),label,agreement,small,guide,large);
  right.append(results,sub('Hasil pengujian 2.1'),para('Seri uji lama 50/50 · MT-Bench 17/20. Dua model ekstraksi masing-masing benar 14/16 per mode. Keduanya kesulitan dengan sinonim dan larangan.'),para('Arsip AlpacaEval memuat 804 instruksi bersama. Pada 10 soal pilihan, penilaian jawaban inti menghasilkan GPT-4 10/10, Claude 2 9/10 dan Llama 2 70B 8/10. Sampel kecil ini tidak mengukur peningkatan karena preng.'),terms);
  host.append(left,right);
  guide.textContent='Model ekstraksi hanya memilih nilai dari kolom. Untuk uji LLM lokal, jalankan server preng dengan dua model Ollama.';
  if(web)call('status').then(x=>{
   if(x.models?.length>=2){
    models=x.models;guide.textContent='Prompt lengkap akan dikirim ke '+models.map(m=>m.type+'/'+m.id).join(', ')+'.'+(models.some(m=>m.type==='openai')?' Panggilan OpenAI berbayar.':'');
    large.hidden=false;large.disabled=false;
   }
  }).catch(()=>{terms.textContent='Server belum terjangkau. Model ekstraksi tersedia di perangkat.'});
 }
 return {lab,analyze,addReview,reset,web};
})();
