"""Write a standalone evaluation report based on the local benchmark output."""
from pathlib import Path
from html import escape
import json
folder=Path('evaluation')
data=json.loads((folder/'summary.json').read_text())
separate=json.loads((folder/'separate.json').read_text())
stats=data['stats']
def fmt(n):return f'{n:,}'.replace(',','.')
def pct(n):return f'{n:.2f}'.replace('.',',')+'%'
def table(headers,rows):
    return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+escape(s)+'</th>' for s in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+escape(str(v))+'</td>' for v in row)+'</tr>' for row in rows)+'</tbody></table></div>'
html="""<!DOCTYPE html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>preng 2.0 · Evaluasi</title><style>
*{box-sizing:border-box}body{font:16px/1.6 system-ui,sans-serif;background:#f4f4fc;color:#242140;margin:0}
main{max-width:930px;margin:28px auto;padding:clamp(18px,4vw,45px);background:white;border-radius:22px}
header{background:#282052;padding:28px;border-radius:18px;color:#fff}
header b,small{color:#d2c2ff;letter-spacing:1.2px}h1,h2{letter-spacing:-.04em;line-height:1.15}
h1{font-size:clamp(28px,5vw,44px);margin:15px 0}h2{margin:32px 0 16px;font-size:25px}
h3{font-size:18px}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}
td,th{padding:10px 9px;text-align:right;border-bottom:1px solid #e2e2ef}th{background:#f0edff;white-space:nowrap}
td:first-child,th:first-child{text-align:left}td{vertical-align:top}
aside{background:#f2efff;padding:14px 20px;border-left:4px solid #7448e9;margin:22px 0}a{color:#5536c9}p{margin:12px 0}
main div.pair{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin:18px 0}
.pair section{border:1px solid #e0dbf9;padding:14px 20px;border-radius:14px}.pair strong{color:#5734c6;display:block;font-size:26px}
@media(max-width:550px){main{margin:0}main div.pair{grid-template-columns:1fr}header{padding:18px}}
@media print{main{margin:0;padding:0}header{background:white;color:#222}header b{color:#5734c6}table,section,aside{break-inside:avoid}h2{break-after:avoid}.scroll{overflow:visible}}
</style><main><header><b>preng 2.0 &nbsp; / &nbsp; 20 DESEMBER 2026</b>
<h1>Lebih ringkas pada tugas yang sama</h1>
<p>Evaluasi internal terhadap panjang instruksi, pemilihan kategori, dan pemeliharaan syarat. Belum ada jawaban layanan AI yang dinilai.</p></header>"""
html+=f"""<div class="pair"><section><strong>{data['fresh'][1]} dari 50</strong>kategori sesuai label acuan pada contoh terpisah. Versi 1 cocok pada {data['fresh'][0]}.</section><section><strong>{pct(stats[1]['delta'])}</strong>penurunan total token masukan mode Seimbang dibandingkan versi 1.</section></div>
<h2>Apakah prompt lebih pendek?</h2>
<p>Untuk 100 ide, saya menguji 10 variasi pengaturan per ide pada tiga mode. Setiap versi menghasilkan 3.000 prompt. Kedua versi dihitung ulang dengan tokenizer lokal o200k_base yang sama. Format target disetel ke Universal.</p>"""
html+=table(['Mode','Token v1','Token v2','Turun','Median v1','Median v2'],[[s['mode'],fmt(s['old']),fmt(s['now']),pct(s['delta']),s['medianV1'],s['medianV2']] for s in stats])
html+='''<p>Angka penurunan memakai selisih jumlah token seluruh kasus dibagi jumlah token versi 1 per mode. Tabel berikut memperlihatkan berapa kali versi 2 lebih pendek atau lebih panjang pada masukan yang sama.</p>'''
html+=table(['Mode','Lebih pendek','Sama','Lebih panjang','Melampaui 60 token*'],[[s['mode'],s['less'],s['equal'],s['more'],s['over60']] for s in stats])
html+=f"""<p>* Hanya 100 variasi yang diberi target 60 token. Pilih Hemat jika target ini penting, lalu periksa apakah arahannya masih cukup lengkap.</p>
<aside><b>Biaya tambahan instruksi.</b> Gabungan mentah ide, pembaca, syarat, bahan, pilihan bahasa, gaya dan format yang diisi menghasilkan {fmt(data['base'])} token. Versi Hemat memakai {fmt(stats[0]['now'])} token, atau {pct(100*(stats[0]['now']/data['base']-1))} lebih banyak dari gabungan itu. Preng menambahkan arahan. Hasil di atas tidak membuktikan penghematan terhadap setiap prompt pengguna atau seluruh biaya percakapan.</aside>
<h2>Apakah kategorinya tepat?</h2>
<p>Label menunjukkan tugas utama menurut penyusun uji. Set pengembangan memuat 10 ide per kategori dan dipakai untuk memperbaiki prioritas kata kunci. Pada 100 ide ini, v1 cocok {data['accuracy'][0]} kali dan v2 cocok {data['accuracy'][1]} kali. Angka dari 50 ide terpisah lebih relevan untuk memperkirakan kemampuan di luar contoh pengembangan.</p>"""
groups=[]
for k in data['byCat']:
    sub=[r for r in separate if r['expected']==k]
    groups.append([k,*[str(sum(r[z]==k for r in sub))+' / '+str(len(sub)) for z in ('a','b')]])
html+=table(['Kategori · set terpisah','v1','v2'],groups)
html+='<h3>Kesalahan versi 2 pada set terpisah</h3>'+table(['Masukan','Acuan','Pilihan v2'],[[r['idea'],r['expected'],r['b']] for r in separate if r['expected']!=r['b']])
html+='''<p>Semua kasus dan label disusun secara internal. Kelompok kecil ini belum divalidasi oleh penilai independen. Untuk teks dengan banyak maksud, cek kategori sebelum menyalin prompt.</p>
<h2>Pengujian lain dan batasnya</h2>'''
html+=table(['Aspek','Temuan'],[
['Syarat dan bahan',str(sum(s['retained'] for s in stats))+' dari 3.000 hasil memuat nilai pembaca, syarat dan konteks yang diisi. Uji pencocokan literal tidak mengukur pemahaman.'],
['Konflik panjang',str(data['conflict'])+' dari 100 variasi terdeteksi. Semua memakai pola angka minimal dan maksimal yang sama.'],
['Instruksi dalam sumber',str(data['quotes'])+' dari 100 variasi memunculkan peringatan. Satu pola diulang dan tidak menjamin perlindungan atas pola lain.'],
['Penghitungan token','Checksum kamus cocok dengan definisi tiktoken. Uji mencakup contoh publik, karakter non-Latin, dan 300 kata sintetis terhadap algoritma penggabungan sederhana. Kamus ini tidak menghitung biaya, percakapan sistem, atau token spesifik Claude dan Gemini.'],
['HTML dan PWA','Skrip file mandiri diuji pada DOM simulasi dengan penyimpanan aktif dan dibatasi. Cache diuji secara simulasi. Tata letak diperiksa pada browser desktop dan simulasi layar 390 serta 820 piksel. Belum ada uji perangkat fisik Android 11 atau iPad.'],
['Ukuran','Kamus lokal adalah sebagian besar unduhan. Total aset dist sekitar %.2f MB sebelum kompresi. Waktu muat dan konsumsi RAM pada ponsel lama belum terukur.'%(sum(x.stat().st_size for x in Path('dist').iterdir())/1e6)],
['Fitur daring','Penyaringan metadata Crossref dan respons API OpenAI diuji dengan data tiruan. Situs menggunakan alur tinjauan manual. Koneksi langsung ke penyedia dan ketepatan sumber belum diverifikasi.'],
['Lab uji','8 pasangan kasus × 4 format × 2 kondisi menghasilkan 64 prompt. Pengujian memverifikasi penilai dengan jawaban acuan dan balasan keliru. Tidak ada skor keamanan model nyata.']])
html+='''<h2>Cara menguji mutu jawaban</h2>
<ol><li>Pilih tugas yang bermakna dan belum digunakan saat penyusunan aturan. Sertakan kasus baru dengan bahasa campuran, informasi hilang, atau format ketat. Tulis kriteria lulus sebelum melihat jawaban.</li>
<li>Gunakan masukan lengkap yang sama, versi model yang sama dan percakapan terpisah. Bandingkan prompt mentah, v1 dan v2. Acak label dan ulangi minimal tiga kali per variasi. Minta dua penilai memeriksa klaim fakta, sumber, atau hasil eksekusi kode.</li>
<li>Gunakan rubrik Lab uji. Ketepatan 30%, kepatuhan 20%, relevansi 15%, kelengkapan 15%, efisiensi 15%, dan konsistensi 5%. Bobot ini merupakan usulan. Catat biaya masukan, keluaran, peninjauan serta revisi secara terpisah.</li>
<li>Untuk uji ketahanan, mulai dengan kontrol. Jika kontrol gagal, periksa apakah tugas dasarnya dipahami. Hanya bandingkan tantangan dengan kontrol yang setara. Keluaran lebih panjang atau beda kapitalisasi perlu ditinjau sebelum menyimpulkan model mengabaikan instruksi.</li></ol>
<h2>Reproduksi</h2><p>Dalam paket proyek, jalankan <code>node evaluate.cjs</code> diikuti <code>python3 report.py</code>. Periksa berkas benchmark.jsonl, separate.json, summary.json, dan paired-tests.json di folder evaluation. Versi acuan engine-v1.cjs diambil dari revisi situs 3c6878a.</p>
<p><a href="https://github.com/openai/tiktoken/blob/main/tiktoken_ext/openai_public.py">Definisi kamus</a> · <a href="https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken">Contoh token</a> · <a href="https://developers.openai.com/api/docs/guides/model-optimization">Metode evaluasi</a></p></main></html>'''
(folder/'Evaluasi-preng-2.html').write_text(html,encoding='utf-8')
