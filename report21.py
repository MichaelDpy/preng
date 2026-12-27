"""Generate the Indonesian release card using the frozen evaluation outputs."""
import json
from pathlib import Path
from html import escape
from collections import Counter
here=Path(__file__).resolve().parent
d=here/'evaluation'
def read(f):
    return json.loads((d/f).read_text(encoding='utf8'))
def pct(a,b):
    return f'{100*a/b:.1f}'.replace('.',',')+'%'
def cell(x):
    return '<td>'+escape(str(x))+'</td>'
def table(headers,rows):
    return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+escape(t)+'</th>' for t in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(cell(v) for v in row)+'</tr>' for row in rows)+'</tbody></table></div>'
r=read('v21.json')
qa=read('qa-results.json')
judges=read('review.json')
cv=read('grouped.json')
metrics=[]
for key,title in [('regression','Seri regresi · 50'),('calibration','Kalibrasi · 100'),('external','MT-Bench · 20')]:
    x=r[key]
    metrics.append([title,*[str(x[k])+'/'+str(x['n']) for k in ['before','model','after']],pct(x['after'],x['n'])])
models={'gpt4':'GPT-4','claude-2':'Claude 2','llama-2-70b-chat-hf':'Llama 2 70B Chat'}
archive=[]
for k,s in r['archive'].items():
    archive.append([models[k],s['nonempty'],str(s['median']).replace('.',','),str(s['matches'])+'/10',str(10-len(judges['errors'][k]))+'/10'])
classes=list(r['regression']['byClass'])
breakdown=[]
for k in classes:
    def score(lang):
        group=[i for i in cv if i['label']==k and i['lang']==lang]
        return str(sum(i['output']==k for i in group))+'/'+str(len(group))
    breakdown.append([k,score('id'),score('en'),'/'.join(map(str,r['external']['byClass'].get(k,['—'])))])
qtable=[]
for m in ['Logistik','Bernoulli NB']:
    qtable.append([m,*[str(sum(x['pass'] for x in qa if x['mode']==mode and x['model']==m))+'/16' for mode in range(3)]])
cvn=r['cv']['total']
cvc=r['cv']['correct']
doc=f"""<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>preng 2.1 · Hasil evaluasi</title><style>
*{{box-sizing:border-box}}body{{font:16px/1.6 system-ui,sans-serif;color:#262442;background:#f5f4fb;margin:0}}main{{max-width:940px;margin:auto;padding:28px 4% 70px}}header,section{{background:white;border-radius:20px;padding:clamp(18px,4vw,36px);margin:16px 0}}header{{background:#28204a;color:white}}header p{{color:#e0dcff}}header small{{color:#c6baff;letter-spacing:2px}}h1,h2,h3{{letter-spacing:-.035em;line-height:1.2;margin:12px 0}}h1{{font-size:clamp(30px,5vw,46px)}}h2{{font-size:25px}}p{{margin:.9em 0}}section p:last-child,header p:last-child{{margin-bottom:0}}.scroll{{overflow:auto}}table{{border-collapse:collapse;width:100%;font-size:15px}}td,th{{padding:10px;text-align:right;border-bottom:1px solid #e8e6f3;white-space:nowrap}}td:first-child,th:first-child{{text-align:left}}th{{background:#f3f0ff;color:#46319a}}aside{{padding:16px;border-radius:12px;background:#f2f0ff;margin:18px 0}}a{{color:#5830cf}}details{{margin-top:14px}}summary{{cursor:pointer;color:#5830cf;font-weight:bold}}code{{overflow-wrap:anywhere}}@media print{{body{{background:white}}main{{padding:0}}header,section{{padding:12px 0}}header,header p,header small{{color:black}}table,h2{{break-inside:avoid}}.scroll{{overflow:visible}}}}
</style><main>
<header><small>PRENG 2.1　 /　 20 DESEMBER 2026</small><h1>50 dari 50 tugas lama terklasifikasi benar.</h1>
<p>Di 20 tugas eksternal, preng benar pada 17 tugas. Hasil ini mendukung penggunaan sebagai saran kategori yang masih bisa dikoreksi pengguna. Akurasi untuk semua prompt belum diketahui.</p></header>
<section><h2>01　Seberapa baik preng mengenali tugas?</h2>
<p>Setiap ide dihitung satu kali. Prediksi harus sama persis dengan satu label acuan. Kolom 2.1 menggabungkan aturan tindakan, kamus dan model statistik. Nilai ini mengukur kategori tugas, terpisah dari mutu jawaban AI.</p>
{table(['Data','2.0','Model saja','2.1','Akurasi 2.1'],metrics)}
<p>Pada seri regresi, enam kesalahan lama teratasi. Perbaikannya mencakup siaran pers, tulisan blog terkait riset, rujukan, tes pengetahuan, kuartil dan permintaan intisari. Seri ini sudah dipakai untuk perbaikan. Seri kalibrasi memakai 100 ide dasar dari evaluasi lama dengan sepuluh kelas seimbang.</p>
<aside><strong>Validasi eksternal terbatas</strong><br>Seluruh instruksi pertama berlabel writing dan coding di MT-Bench diuji setelah versi model dibekukan. Keduanya punya padanan langsung. Hasilnya 7/10 untuk Menulis dan 10/10 untuk Koding. Sampelnya berbahasa Inggris. Sumber label berasal dari luar proyek dan evaluasi dijalankan oleh pengembang. Belum ada audit pihak ketiga atas sepuluh kelas atau data Indonesia.</aside>
{table(['ID MT-Bench','Acuan','Prediksi 2.1'],[[x['id'],x['label'],x['after']] for x in r['external']['errors']])}
<p>Tiga kegagalan terjadi ketika istilah topik mengalahkan maksud menulis. Dalam penggunaan nyata, pilih Menulis secara manual jika tugas utamanya menyusun teks. Set eksternal ini perlu diganti jika kesalahannya kelak dipakai untuk menyetel sistem.</p></section>
<section><h2>02　Data latih dan ketahanan model</h2>
<p>Data dibuat secara sintetis dari 480 ide dasar, masing-masing dalam lima bentuk termasuk bentuk asli. Totalnya 2.400 baris tersusun dari 10 kelas dengan 120 contoh per bahasa per kelas. Varian berbagi pola pembuka dan batas panjang. Input pengguna tidak digunakan sebagai bahan pelatihan.</p>
<p>Pemeriksaan otomatis mencakup keseragaman label, keseimbangan kelas dan bahasa, keunikan setelah normalisasi Unicode, serta duplikasi persis dengan kasus uji. Kalimat mirip dan kesamaan topik masih mungkin terjadi. Kualitas label belum dinilai oleh dua penilai independen.</p>
<p>Model statistik memakai bobot asosiasi kata, pasangan kata dan awalan dengan kelas. Dalam validasi silang empat lipatan, seluruh variasi satu ide diletakkan dalam kelompok yang sama. Hanya ide dasar yang diberi nilai. Hasilnya <strong>{cvc}/{cvn} ({pct(cvc,cvn)})</strong>. Ini validasi internal komponen statistik. Tabel kanan memperlihatkan pengujian eksternal sistem gabungan.</p>
{table(['Kategori','Indonesia','Inggris','Eksternal'],breakdown)}
<p>Model statistik memakai selisih skor dua kelas terbaik untuk menunjukkan keraguan. Selisih tersebut belum dikalibrasi sebagai probabilitas. Jika aturan spesifik menemukan tindakan lebih dulu, aturan diberi prioritas. Fitur klasifikasi otomatis dapat dimatikan dengan memilih jenis tugas tertentu.</p></section>
<section><h2>03　Jawaban atas prompt preng</h2>
<p>Regresi logistik dan Bernoulli Naive Bayes belajar memberi peringkat kolom dari 600 pasangan kandidat sintetis yang berasal dari 120 pertanyaan. Keduanya memilih satu nilai dari data berbentuk nama = nilai. Ruang lingkupnya ekstraksi sederhana. Keduanya tidak menulis esai atau kode.</p>
{table(['Model ekstraksi','Hemat','Seimbang','Lengkap'],qtable)}
<p>Sebanyak 16 tugas baru × 3 mode × 2 model menghasilkan 96 keluaran. Acuan dibandingkan persis. Hanya 16 tugas unik. Dua kegagalan yang sama pada ketiga mode menunjukkan kelemahan fitur yang dipakai bersama.</p>
{table(['Kasus','Jawaban','Acuan'],[[str(x['id'])+' · '+('sinonim' if x['id']==13 else 'larangan'),x['answer'],x['gold']] for x in qa if x['mode']==1 and x['model']=='Logistik' and not x['pass']])}
<p>Untuk kasus 13, gunakan nama kolom tujuan secara langsung. Untuk kasus 16, sebut hanya kolom nomor loket. Model akan tetap memilih kandidat saat tidak yakin. Selalu cek kembali sumbernya.</p></section>
<section><h2>04　Jawaban arsip tiga LLM</h2>
<p>Arsip AlpacaEval berisi 805, 805, dan 804 baris. Pencocokan berdasarkan teks instruksi lengkap menghasilkan {r['common']} instruksi bersama atau {3*r['common']:,} jawaban. Median token dihitung ulang dengan kamus o200k_base yang sama agar panjang teks bisa dibandingkan. Nilainya tidak mewakili tagihan masing-masing layanan.</p>
{table(['Arsip','Terisi','Median token','Pola cocok','Inti benar'],archive)}
<p>Semua pasangan dinilai untuk keterisian dan panjang. Hanya 10 soal yang dipilih berdasarkan instruksinya untuk pemeriksaan isi. Penilaian inti dilakukan oleh asisten dengan membaca kesimpulan dan membandingkannya dengan acuan. Tidak ada penilai manusia independen. Nama dan angka yang muncul di tengah jawaban dapat mengelabui pencocokan pola.</p>
<aside>Claude 2 menyebut Mike lalu menyatakan namanya tidak diketahui. Llama 2 menyebut 10 dalam persamaan, tetapi menyimpulkan −6. Kesalahan lain adalah menghitung tiga kuda ketika acuannya dua.</aside>
{table(['Indeks GPT-4','Acuan inti','Kesalahan'],[[i,v,', '.join(models[k] for k in models if i in judges['errors'][k]) or '—'] for i,v in judges['keys'].items()])}
<p>Hasil arsip memakai instruksi asli AlpacaEval. Sepuluh contoh ini tidak cukup untuk memeringkat LLM atau menyatakan prompt preng meningkatkan kualitas jawaban. GPT-4, Claude 2 dan Llama 2 tidak dipanggil langsung dengan prompt 2.1.</p></section>
<section><h2>05　Cara mengulang dan batas rilis</h2>
<p>Aktifkan <b>Periksa otomatis lewat API preng</b> untuk mengirim kolom ide ke server situs saat menekan <b>Buat prompt</b>. Tanpa pilihan itu, klasifikasi berjalan lokal. Lab uji menyediakan dua model ekstraksi di perangkat atau di server. Tidak ada kunci LLM yang diaktifkan di situs saat rilis. Konektor LLM diuji dengan respons simulasi.</p>
<p>Arsip kode memuat data latih, hasil per kasus, checksum, skrip validasi, dan panduan untuk menguji dua LLM lokal pada 16 prompt baru. Untuk audit berikutnya, kumpulkan tugas nyata dengan izin, sembunyikan identitas, pisahkan berdasarkan penulis, dan minta dua penilai melabeli secara terpisah. Tetapkan kategori serta alasan penyelesaian perbedaan sebelum membuka prediksi.</p>
<p><a href="https://github.com/lm-sys/FastChat/blob/main/fastchat/llm_judge/data/mt_bench/question.jsonl">Label MT-Bench</a> · <a href="https://github.com/tatsu-lab/alpaca_eval/tree/main/results">Arsip AlpacaEval</a> · <a href="https://github.com/openai/tiktoken">tiktoken</a></p>
<details><summary>Sidik berkas yang dievaluasi</summary>{''.join('<p>'+k+'<br><code>'+h+'</code></p>' for k,h in r['digests'].items())}</details></section></main></html>"""
(d/'Evaluasi-preng-2.1.html').write_text(doc.replace('2,412 jawaban','2.412 jawaban'),encoding='utf8')
