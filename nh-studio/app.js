"use strict";
const KEY = "nh-studio-v1";
const STATUSES = ["Ide","Storyboard","Render","QC","Menunggu Persetujuan","Terjadwal","Tayang"];
/* Didefinisikan di atas: renderAntrean() sudah dipanggil render() sebelum
   bagian Antrean di bawah — kalau const ini di bawah, skrip berhenti
   (ReferenceError) dan tombol-tombol sesudahnya tidak pernah terdaftar. */
const YT_COLORS=["#2563eb","#7c3aed","#db2777","#0f766e","#ea580c","#0891b2"];
const SEED = {
  jobs: [
    {id:1,judul:"Adel Ep5 — Adi Demam di Malam Hujan",channel:"NH_chanel",tanggal:"2026-12-21",jam:"16:00",jenis:"Cerita",status:"Terjadwal",link:"https://youtu.be/1jsLqkj-vFw"},
    {id:2,judul:"Adel Ep6 — Tetangga yang Menuduh",channel:"NH_chanel",tanggal:"2026-12-22",jam:"16:00",jenis:"Cerita",status:"Render",link:""},
    {id:3,judul:"Adel Ep7 — Pilihan Terberat Ibu",channel:"NH_chanel",tanggal:"2026-12-23",jam:"16:00",jenis:"Cerita",status:"Storyboard",link:""},
    {id:4,judul:"Uang untuk Ibu, Sampainya ke Mana?",channel:"NH_chanel + FB Muhsin",tanggal:"2026-12-25",jam:"18:00",jenis:"Cerita",status:"Terjadwal",link:"https://youtu.be/MStpSZdhq4E"},
    {id:5,judul:"Air Susu Dibalas Air Tuba",channel:"NH_chanel + FB Muhsin",tanggal:"2026-12-26",jam:"18:00",jenis:"Cerita",status:"Terjadwal",link:"https://youtu.be/l8klRTnBFEQ"},
    {id:6,judul:"Kuis Cepat — Kenapa Langit Biru?",channel:"Hasna + NH Cari Info",tanggal:"2026-12-29",jam:"19:30",jenis:"Kuis",status:"Terjadwal",link:"https://youtu.be/J_wrJ5-gkXI"},
    {id:7,judul:"Bola Nusantara — Bendera Kita Kembar?!",channel:"Hasna + NH Cari Info",tanggal:"2026-12-30",jam:"19:30",jenis:"Edukasi",status:"Terjadwal",link:"https://youtu.be/2nebDyhr7vU"},
    {id:8,judul:"Sebulan Aku Diam",channel:"NH_chanel + FB Muhsin",tanggal:"2026-12-27",jam:"18:00",jenis:"Cerita",status:"Menunggu Persetujuan",link:""},
    {id:9,judul:"Toples di Bawah Meja Warung",channel:"NH_chanel + FB Muhsin",tanggal:"2026-12-28",jam:"18:00",jenis:"Cerita",status:"Menunggu Persetujuan",link:""},
    {id:10,judul:"Sistem NH Studio (edukasi kreator)",channel:"FB Muhsin",tanggal:"2026-12-31",jam:"19:30",jenis:"Sistem/Edukasi Kreator",status:"Storyboard",link:""}
  ],
  ideas: [
    {ide:"Satu Video, Lima Rumah — alur distribusi NH",niche:"Sistem Kreator"},
    {ide:"Kenapa Jadwal Saya Tidak Pernah Kosong",niche:"Sistem Kreator"},
    {ide:"Storyboard Dulu, Render Kemudian",niche:"Sistem Kreator"},
    {ide:"Bola Nusantara: bendera yang tidak persegi panjang",niche:"Edukasi Hasna"},
    {ide:"Charger HP kenapa panas?",niche:"Edukasi Hasna"}
  ]
};
const CHANNELS = [
  ["NH_chanel","Cerita 16.00 • Quote 18.00","YouTube"],
  ["Hasna","Edukasi saja 19.30","YouTube"],
  ["NH Cari Info","Reels edukasi 19.30","Facebook Page"],
  ["Facebook Muhsin","Quote 18.00 • Cerita/Edukasi 19.30","Facebook Pribadi"],
  ["TikTok Affiliate","Produk + keranjang kuning 19.45","TikTok via Buffer"],
  ["Instagram","Watermark & arsip visual","Instagram"]
];
const ENGINES = [
  "ClipMaster — 5 mode produksi + 221 skill terdaftar",
  "Manajemen Konten — dashboard, kalender Sheet, pengingat cek",
  "Clipper Mode 4 — video panjang sendiri jadi klip",
  "Kloning suara lokal — suara Muhsin, tanpa daftar platform",
  "Library Gaya Motion + Desain Hidup — visual bervariasi",
  "Konsistensi gambar→render — keyframe sebelum Flow",
  "Hemat token — log dipadatkan, satu kerja selesai dulu",
  "QC nol kesalahan — cacat dibuka, Muhsin yang memutuskan"
];
let state = load();
function load(){ try{ const s=JSON.parse(localStorage.getItem(KEY)); if(s&&s.jobs) return s; }catch(e){} return structuredClone(SEED); }
function save(){ localStorage.setItem(KEY, JSON.stringify(state)); }
function esc(s){ return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
/* Kirim perintah ke Muse lewat WhatsApp.
   Perbaikan 2026-12-20: tombol lama berupa tautan wa.me/?text= (tanpa nomor)
   dengan target="_blank" — di PWA HP ketukannya tidak membuka apa pun,
   Muhsin melaporkan "tombol RENDER tidak bisa ditekan".
   Sekarang: tombol <button> besar, navigasi tab yang sama ke
   api.whatsapp.com/send (pemilih kontak WhatsApp), perintah juga disalin
   sebagai cadangan. */
window.kirimKeMuse=(teks,btn)=>{
  const asli=btn?btn.textContent:"";
  if(btn){ btn.disabled=true; btn.textContent="Membuka WhatsApp…"; }
  try{ const c=navigator.clipboard&&navigator.clipboard.writeText(teks); if(c&&c.catch)c.catch(()=>{}); }catch(e){}
  setTimeout(()=>{ window.location.href="https://api.whatsapp.com/send?text="+encodeURIComponent(teks); },80);
  setTimeout(()=>{ if(btn){ btn.disabled=false; btn.textContent=asli; } },5000);
};
window.kirimDariTombol=btn=>{ window.kirimKeMuse(decodeURIComponent(btn.dataset.teks||""),btn); };
function badge(status){ const m={"Terjadwal":"green","Tayang":"blue","Menunggu Persetujuan":"red"}; return `<span class="badge ${m[status]||""}">${esc(status)}</span>`; }
function jobRow(j){ return `<div class="row"><div><b>${esc(j.judul)}</b><div class="meta">${esc(j.tanggal)} ${esc(j.jam)} WIB • ${esc(j.channel)} • ${esc(j.jenis)}${j.link?` • <a href="${esc(j.link)}" target="_blank" rel="noopener">tautan</a>`:""}</div></div>${badge(j.status)}</div>`; }

function render(){
  const jobs=[...state.jobs].sort((a,b)=>(a.tanggal+a.jam).localeCompare(b.tanggal+b.jam));
  const need=jobs.filter(j=>j.status==="Menunggu Persetujuan");
  const scheduled=jobs.filter(j=>j.status==="Terjadwal");
  document.getElementById("stats").innerHTML=[
    [jobs.length,"Total produksi di sistem"],[need.length,"Menunggu persetujuan Muhsin"],
    [scheduled.length,"Terjadwal siap tayang"],[state.ideas.length,"Ide di bank ide"],
    ["221","Skill ClipMaster"],["6","Rumah distribusi"]
  ].map(([n,l])=>`<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
  document.getElementById("needApproval").innerHTML=need.length?need.map(jobRow).join(""):'<p class="empty">Tidak ada yang menunggu. Semua bersih.</p>';
  document.getElementById("nextAir").innerHTML=scheduled.length?scheduled.slice(0,5).map(jobRow).join(""):'<p class="empty">Belum ada jadwal.</p>';
  document.getElementById("calendar").innerHTML=jobs.map(jobRow).join("")||'<p class="empty">Kosong.</p>';

  document.getElementById("kanban").innerHTML=STATUSES.map(st=>{
    const col=jobs.filter(j=>j.status===st);
    return `<div class="col"><h3>${st} (${col.length})</h3>${col.map(j=>`
      <div class="job"><b>${esc(j.judul)}</b>
      <div class="meta">${esc(j.tanggal)} ${esc(j.jam)} • ${esc(j.channel)}</div>
      <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
        ${st!=="Tayang"?`<button class="btn small primary" onclick="advance(${j.id})">${st==="Menunggu Persetujuan"?"Setujui Persis → Jadwal":"Maju →"}</button>`:""}
        ${st!=="Ide"?`<button class="btn small" onclick="back(${j.id})">← Mundur</button>`:""}
        <button class="btn small danger" onclick="delJob(${j.id})">Hapus</button>
      </div></div>`).join("")||'<p class="empty">—</p>'}</div>`;
  }).join("");

  document.getElementById("channels").innerHTML=CHANNELS.map(([n,d,p])=>{
    const count=jobs.filter(j=>j.channel.includes(n.split(" ")[0])).length;
    return `<div class="card"><h2>${esc(n)}</h2><p class="meta">${esc(p)}<br>${esc(d)}<br>${count} item di pipeline</p></div>`;
  }).join("");
  document.getElementById("ideas").innerHTML=state.ideas.map((x,i)=>`<div class="row"><div><b>${esc(x.ide)}</b><div class="meta">${esc(x.niche)}</div></div><button class="btn small" onclick="ideaToJob(${i})">Jadikan Produksi</button></div>`).join("")||'<p class="empty">Bank ide kosong.</p>';
  document.getElementById("engines").innerHTML=ENGINES.map(e=>`<li>${esc(e)}</li>`).join("");
  save();
}
window.advance=id=>{ const j=state.jobs.find(x=>x.id===id); if(!j)return;
  if(j.status==="Menunggu Persetujuan" && !confirm("Setujui persis video, caption, tujuan, dan jam tayang item ini?")) return;
  j.status=STATUSES[Math.min(STATUSES.indexOf(j.status)+1,STATUSES.length-1)]; render(); };
window.back=id=>{ const j=state.jobs.find(x=>x.id===id); if(j) j.status=STATUSES[Math.max(STATUSES.indexOf(j.status)-1,0)]; render(); };
window.delJob=id=>{ if(confirm("Hapus item ini dari pipeline?")){ state.jobs=state.jobs.filter(x=>x.id!==id); render(); } };
window.ideaToJob=i=>{ const x=state.ideas[i]; state.jobs.push({id:Date.now(),judul:x.ide,channel:"NH_chanel",tanggal:new Date().toISOString().slice(0,10),jam:"19:30",jenis:"Cerita",status:"Ide",link:""}); render(); alert("Ide masuk pipeline. Berikutnya: storyboard dinilai dulu."); };

document.getElementById("tabs").addEventListener("click",e=>{
  const b=e.target.closest("button[data-tab]"); if(!b)return;
  document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("active",x===b));
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id==="tab-"+b.dataset.tab));
});
document.getElementById("formJob").addEventListener("submit",e=>{
  e.preventDefault(); const f=new FormData(e.target);
  state.jobs.push({id:Date.now(),judul:f.get("judul"),channel:f.get("channel"),tanggal:f.get("tanggal"),jam:f.get("jam"),jenis:f.get("jenis"),status:"Ide",link:""});
  e.target.reset(); render();
});
document.getElementById("formIdea").addEventListener("submit",e=>{
  e.preventDefault(); const f=new FormData(e.target); const ide=String(f.get("ide")).trim();
  const dup=state.ideas.some(x=>x.ide.toLowerCase()===ide.toLowerCase())||state.jobs.some(j=>j.judul.toLowerCase()===ide.toLowerCase());
  document.getElementById("ideaMsg").textContent=dup?"Ide ini sudah ada (anti-dobel).":"Ide tersimpan.";
  if(!dup){ state.ideas.unshift({ide,niche:f.get("niche")}); e.target.reset(); render(); }
});
function normalisasiTautan(raw){
  /* Terima tempelan apa adanya: teks share berisi judul+tautan, tanpa https://,
     youtu.be / youtube.com/shorts / watch / live / m.youtube — semua dibaca. */
  let s=String(raw||"").trim();
  const m=s.match(/(https?:\/\/[^\s]+|(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch|tiktok\.com)\/[^\s]*)/i);
  if(m) s=m[1].replace(/[)\].,]+$/,"");
  if(s && !/^https?:\/\//i.test(s)) s="https://"+s;
  let u=null; try{ u=new URL(s); }catch(e){}
  if(!u||!/^https?:$/.test(u.protocol)||!u.hostname.includes(".")) return null;
  return u;
}
function youtubeId(u){
  const host=u.hostname.replace(/^(www\.|m\.|music\.)/,"");
  if(host==="youtu.be") return (u.pathname.split("/")[1]||"").slice(0,20)||null;
  if(host.endsWith("youtube.com")){
    if(u.pathname==="/watch") return u.searchParams.get("v");
    const m=u.pathname.match(/^\/(shorts|live|embed|v)\/([\w-]{6,})/);
    if(m) return m[2];
  }
  return null;
}
document.getElementById("btnClip").addEventListener("click",()=>{
  const len=Math.min(90,Math.max(15,+document.getElementById("clipLen").value||35));
  const maks=Math.min(20,Math.max(1,+document.getElementById("clipMax").value||10));
  const box=document.getElementById("clipResult");
  const parsed=normalisasiTautan(document.getElementById("clipUrl").value);
  if(!parsed){
    box.innerHTML=`<p class="note"><b>Tautan belum terbaca.</b> Tempel tautan video publik milik sendiri, mis. youtu.be/… atau youtube.com/shorts/… (boleh tanpa https://, boleh teks share utuh).</p>`; return;
  }
  const host=parsed.hostname.replace(/^www\.|^m\./,"");
  const platform=/youtube|youtu\.be/.test(host)?"YouTube":/facebook|fb\.watch/.test(host)?"Facebook":/tiktok/.test(host)?"TikTok":host;
  const vid=platform==="YouTube"?youtubeId(parsed):null;
  if(platform==="YouTube"&&!vid){
    box.innerHTML=`<p class="note"><b>Tautan YouTube belum lengkap</b> — tidak ada ID videonya. Buka videonya, ketuk Bagikan → Salin tautan, lalu tempel di sini.</p>`; return;
  }
  const url=vid?`https://youtu.be/${vid}`:parsed.href;
  document.getElementById("clipUrl").value=url;
  const perintah=`Clipper dari tautan ini, video milik sendiri: ${url}\nLangsung jadi ${maks} klip vertikal terbaik, ±${len} detik/klip, lengkap skor hook + headline + SRT + kontak QC + ZIP. Jangan posting/jadwal sebelum aku setujui persis.`;
  if(!state.jobs.some(j=>j.link===url&&j.status==="Render"))
    state.jobs.push({id:Date.now(),judul:`Clipper ${platform} — ${url}`,channel:"NH_chanel",
      tanggal:new Date().toISOString().slice(0,10),jam:"19:30",jenis:"Cerita",status:"Render",link:url});
  render();
  const pratinjau=vid?`<div style="max-width:200px;margin:8px auto"><div style="position:relative;padding-top:177.78%;border-radius:12px;overflow:hidden;background:#000">
      <iframe src="https://www.youtube-nocookie.com/embed/${esc(vid)}?rel=0" title="Pratinjau video" loading="lazy"
        allow="accelerometer;encrypted-media;picture-in-picture" allowfullscreen
        style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div></div>`:"";
  box.innerHTML=`<p><b>✓ Video ${esc(platform)} terbaca.</b> Ketuk tombol hijau besar ini: WhatsApp terbuka, pilih chat Muse, kirim — mesin mengunduh dari tautan itu & memotongnya. Kamu tidak unggah file apa pun.</p>
    <button type="button" class="btn big render-wa" id="btnRenderClip" data-teks="${encodeURIComponent(perintah)}" onclick="kirimDariTombol(this)">▶ RENDER SEKARANG — Kirim ke Muse</button>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
      <button type="button" class="btn" id="btnCopyClip">Salin Perintah</button>
    </div>
    ${pratinjau}
    <textarea id="clipCmd" rows="4" readonly style="width:100%;margin-top:8px">${esc(perintah)}</textarea>
    <p class="note">Kenapa render tidak langsung di HP: browser HP dilarang platform mengunduh video YouTube/Facebook (CORS/aturan platform), jadi yang merender mesin Muse dari tautan ini — hasil klip + kontak QC kembali ke WhatsApp untuk persetujuan persis sebelum jadwal. Item juga sudah masuk Pipeline (status Render).</p>`;
  const btnRender=document.getElementById("btnRenderClip");
  if(btnRender) btnRender.scrollIntoView({behavior:"smooth",block:"center"});
  document.getElementById("btnCopyClip").addEventListener("click",async()=>{
    const t=document.getElementById("clipCmd"); t.select();
    try{ await navigator.clipboard.writeText(perintah); }catch(e){ document.execCommand("copy"); }
    document.getElementById("btnCopyClip").textContent="✓ Tersalin";
  });
});
document.getElementById("btnExport").addEventListener("click",()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));
  a.download="nh-studio-data.json"; a.click(); URL.revokeObjectURL(a.href);
});
document.getElementById("fileImport").addEventListener("change",async e=>{
  const file=e.target.files[0]; if(!file)return;
  try{ const s=JSON.parse(await file.text()); if(!s.jobs) throw new Error("format"); state=s; render(); alert("Data NH Studio terimpor."); }
  catch(err){ alert("File tidak valid."); }
});
document.getElementById("btnReset").addEventListener("click",()=>{
  if(confirm("Reset ke data contoh awal?")){ state=structuredClone(SEED); render(); }
});
const tick=()=>{ document.getElementById("clock").textContent=new Date().toLocaleString("id-ID",{timeZone:"Asia/Jakarta",weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})+" WIB"; }; tick(); setInterval(tick,1000);
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
render();

/* ===== NH Studio lengkap: otomasi, caption, evaluasi, slot, clipper manual, bank ide terkoneksi ===== */
function queueHtml(list){ return list.length?list.map(jobRow).join(""):'<p class="empty">Tidak ada item.</p>'; }
function renderExtra(){
  const jobs=[...state.jobs].sort((a,b)=>(a.tanggal+a.jam).localeCompare(b.tanggal+b.jam));
  const yt=jobs.filter(j=>/NH_chanel|Hasna/.test(j.channel)&&j.status!=="Tayang");
  const fb=jobs.filter(j=>/FB|Facebook|Cari Info/.test(j.channel)&&j.status!=="Tayang");
  const tt=jobs.filter(j=>/TikTok/.test(j.channel)&&j.status!=="Tayang");
  const gate=jobs.filter(j=>j.status==="Menunggu Persetujuan");
  const set=(id,html)=>{const el=document.getElementById(id); if(el) el.innerHTML=html;};
  set("ytQueue",queueHtml(yt.slice(0,6))); set("fbQueue",queueHtml(fb.slice(0,6)));
  renderAntrean(jobs);
  set("ttQueue",queueHtml(tt.slice(0,6))); set("gateQueue",queueHtml(gate));
  const today=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Jakarta"});
  const evals=jobs.filter(j=>j.status==="Terjadwal"||j.status==="Tayang").map(j=>{
    const d=new Date(j.tanggal+"T"+j.jam+":00+07:00");
    const h24=new Date(d.getTime()+24*3600e3), h72=new Date(d.getTime()+72*3600e3);
    const f=x=>x.toLocaleString("id-ID",{timeZone:"Asia/Jakarta",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
    return `<div class="row"><div><b>${esc(j.judul)}</b><div class="meta">tayang ${esc(j.tanggal)} ${esc(j.jam)} • nilai 24 jam: ${f(h24)} • 72 jam: ${f(h72)} WIB</div></div>${badge(j.status)}</div>`;
  }).join("");
  set("evalList",evals||'<p class="empty">Belum ada item terjadwal.</p>');
  // Bank Ide terkoneksi: tombol kirim ke Muse per ide
  const box=document.getElementById("ideas");
  if(box) box.innerHTML=state.ideas.map((x,i)=>{
    const teks=`Ide baru dari Bank Ide NH Studio: ${x.ide} (niche: ${x.niche}). Buat storyboard + karakter dulu untuk kunilai, jangan langsung render/jadwal.`;
    return `<div class="row"><div><b>${esc(x.ide)}</b><div class="meta">${esc(x.niche)}${x.terkirim?" • ✓ terkirim ke Muse":""}</div></div>
    <span style="display:flex;gap:6px;flex-wrap:wrap">
      <button type="button" class="btn small primary" data-teks="${encodeURIComponent(teks)}" onclick="markIdeaSent(${i});kirimDariTombol(this)">Kirim ke Muse</button>
      <button class="btn small" onclick="ideaToJob(${i})">Jadikan Produksi</button>
    </span></div>`;
  }).join("")||'<p class="empty">Bank ide kosong.</p>';
}
window.markIdeaSent=i=>{ if(state.ideas[i]){ state.ideas[i].terkirim=true; save(); setTimeout(renderExtra,300); } };
const _render0=render; render=function(){ _render0(); renderExtra(); };

document.getElementById("btnSlot").addEventListener("click",()=>{
  const jam=document.getElementById("slotJam").value;
  const taken=new Set(state.jobs.filter(j=>j.jam===jam&&["Terjadwal","Tayang"].includes(j.status)).map(j=>j.tanggal));
  const d=new Date(); d.setDate(d.getDate()+1);
  for(let k=0;k<60;k++){ const s=d.toLocaleDateString("en-CA",{timeZone:"Asia/Jakarta"});
    if(!taken.has(s)){ document.getElementById("slotResult").innerHTML=
      `Slot kosong berikutnya jam <b>${jam} WIB</b>: <b>${d.toLocaleDateString("id-ID",{timeZone:"Asia/Jakarta",weekday:"long",day:"numeric",month:"long",year:"numeric"})}</b>. Yang sudah terjadwal tidak digeser.`;
      return; }
    d.setDate(d.getDate()+1); }
});

document.getElementById("btnCaption").addEventListener("click",()=>{
  const topik=document.getElementById("capTopic").value.trim();
  const jenis=document.getElementById("capJenis").value;
  const box=document.getElementById("captionResult");
  if(!topik){ box.innerHTML='<p class="note"><b>Tulis topiknya dulu.</b></p>'; return; }
  const T=topik.replace(/\s+/g," ");
  const judul=T.charAt(0).toUpperCase()+T.slice(1);
  const tags={"Cerita Keluarga":"#ceritakeluarga #ibu #kartuntempel #fypシ #foryou #foryoupage",
    "Edukasi":"#edukasi #kenapabisa #fypシ #foryou #foryoupage",
    "Quote":"#quotes #renungan #fypシ #foryou #foryoupage",
    "Sistem Kreator":"#kontenkreator #fbpropemula #youtubeshorts #fypシ"}[jenis];
  const cta={"Cerita Keluarga":"Di keluargamu, pernah mengalami hal seperti ini?",
    "Edukasi":"Kamu baru tahu, atau sudah lama tahu? Jawab di komentar ya!",
    "Quote":"Bagian mana yang paling kena di hatimu?",
    "Sistem Kreator":"Bagian produksi mana yang paling melelahkan buatmu?"}[jenis];
  const paket=
`JUDUL: ${judul}?! ${tags}

CAPTION:
${judul}… kadang yang terlihat sepele, menyimpan cerita yang dalam.
${cta}
Ikuti NH untuk cerita berikutnya.

(English) ${judul} — sometimes the smallest thing carries the deepest story. Has this happened in your family?

THUMBNAIL: teks kuning besar 2 baris "${judul.toUpperCase().slice(0,34)}?!" + wajah emosi besar + lingkaran merah & panah ke benda kunci.`;
  box.innerHTML=`<textarea id="capOut" rows="11" readonly style="width:100%">${esc(paket)}</textarea>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
      <button class="btn small primary" id="btnCopyCap">Salin Paket</button>
      <button type="button" class="btn small" data-teks="${encodeURIComponent("Paket teks NH Studio, tolong nilai & sempurnakan:\n"+paket)}" onclick="kirimDariTombol(this)">Kirim ke Muse</button>
    </div>`;
  document.getElementById("btnCopyCap").addEventListener("click",async()=>{
    try{ await navigator.clipboard.writeText(paket); }catch(e){ document.getElementById("capOut").select(); document.execCommand("copy"); }
    document.getElementById("btnCopyCap").textContent="✓ Tersalin";
  });
});

/* Clipper manual: potong file dari HP langsung di browser, vertikal 9:16 */
let clipObjectUrl=null;
document.getElementById("clipFile").addEventListener("change",e=>{
  const f=e.target.files[0]; const v=document.getElementById("clipPreview");
  if(!f){ v.style.display="none"; return; }
  if(clipObjectUrl) URL.revokeObjectURL(clipObjectUrl);
  clipObjectUrl=URL.createObjectURL(f); v.src=clipObjectUrl; v.style.display="block";
  document.getElementById("clipFileResult").innerHTML=`<p class="note">File siap: <b>${esc(f.name)}</b>. Atur mulai & durasi, lalu potong.</p>`;
});
document.getElementById("btnClipFile").addEventListener("click",async()=>{
  const f=document.getElementById("clipFile").files[0];
  const box=document.getElementById("clipFileResult");
  if(!f){ box.innerHTML='<p class="note"><b>Pilih video dari HP dulu.</b></p>'; return; }
  const start=Math.max(0,+document.getElementById("clipStart").value||0);
  const dur=Math.min(90,Math.max(5,+document.getElementById("clipDur").value||35));
  const v=document.getElementById("clipPreview");
  if(!window.MediaRecorder||!v.captureStream){ box.innerHTML='<p class="note"><b>Browser ini tidak mendukung potong langsung.</b> Pakai cara tautan, atau kirim file-nya ke Muse.</p>'; return; }
  box.innerHTML=`<p class="note">Memotong ${dur} detik mulai ${start}… jangan tutup halaman.</p>`;
  try{
    await new Promise((res,rej)=>{ v.onloadedmetadata=res; v.onerror=rej; if(v.readyState>=1) res(); });
    const canvas=document.createElement("canvas"); canvas.width=540; canvas.height=960;
    const ctx=canvas.getContext("2d");
    const draw=()=>{ const vw=v.videoWidth,vh=v.videoHeight; if(!vw) return;
      const sw=Math.min(vw,vh*9/16), sx=(vw-sw)/2;
      ctx.drawImage(v,sx,0,sw,vh,0,0,540,960); };
    const stream=canvas.captureStream(30);
    try{ const vs=v.captureStream(); vs.getAudioTracks().forEach(t=>stream.addTrack(t)); }catch(e){}
    const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")?"video/webm;codecs=vp9,opus":"video/webm";
    const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4_000_000});
    const chunks=[]; rec.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
    const done=new Promise(res=>{ rec.onstop=res; });
    v.currentTime=start;
    await new Promise(res=>{ v.onseeked=res; setTimeout(res,1500); });
    let raf; const loop=()=>{ draw(); raf=requestAnimationFrame(loop); };
    rec.start(500); loop(); await v.play();
    await new Promise(res=>setTimeout(res,dur*1000));
    v.pause(); cancelAnimationFrame(raf); rec.stop(); await done;
    const blob=new Blob(chunks,{type:"video/webm"});
    const url=URL.createObjectURL(blob);
    state.jobs.push({id:Date.now(),judul:`Klip manual — ${f.name.slice(0,40)}`,channel:"NH_chanel",
      tanggal:new Date().toISOString().slice(0,10),jam:"19:30",jenis:"Cerita",status:"QC",link:""});
    render();
    box.innerHTML=`<p><b>Klip selesai</b> (${(blob.size/1048576).toFixed(1)} MB, vertikal 540×960).</p>
      <video src="${url}" controls playsinline style="max-width:260px;width:100%;border-radius:12px"></video>
      <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
        <a class="btn small primary" href="${url}" download="klip-nh-studio.webm">Unduh Klip</a>
      </div>
      <p class="note">Item masuk Pipeline status QC. Kirim klipnya ke Muse untuk subtitle/watermark + persetujuan persis sebelum jadwal.</p>`;
  }catch(err){ box.innerHTML=`<p class="note"><b>Gagal memotong:</b> ${esc(err.message||err)}. Coba file lain atau cara tautan.</p>`; }
});
render();

/* ===== Antrean YouTube Automation NH ===== */
function ytJobs(jobs){ return jobs.filter(j=>/NH_chanel|Hasna/.test(j.channel)&&j.status!=="Tayang"); }
function ytStatus(j){
  if(j.status==="Terjadwal") return ["✓ TERJADWAL","ok",100,"Siap tayang"];
  if(j.status==="Menunggu Persetujuan") return ["MENUNGGU PERSETUJUAN","wait",85,"Siap tayang, menunggu setuju persis"];
  return [j.status.toUpperCase(),"work",50,"Sedang disiapkan"];
}
function antreanTeks(){
  const jobs=[...state.jobs].sort((a,b)=>(a.tanggal+a.jam).localeCompare(b.tanggal+b.jam));
  const list=ytJobs(jobs);
  const lines=list.map((j,i)=>`${String(i+1).padStart(2,"0")}. ${j.judul} — ${j.channel} — ${j.tanggal} ${j.jam} WIB — ${j.status}${j.link?" — "+j.link:""}`);
  return "Antrean YouTube Automation NH, proses dari antrean ini tanpa aku login berulang:\n"+lines.join("\n")+
    "\nUpload + pasang thumbnail/label AI + jadwalkan hanya yang sudah kusetujui persis (video, caption, channel, jam). Yang belum disetujui jangan diupload. Pengingat cek 30 menit sebelum tayang.";
}
function renderAntrean(jobs){
  const box=document.getElementById("ytAntrean"); if(!box) return;
  const list=ytJobs(jobs);
  box.innerHTML=list.length?list.map((j,i)=>{
    const [label,cls,pct,sub]=ytStatus(j);
    const d=new Date(j.tanggal+"T12:00:00+07:00");
    const tgl=d.toLocaleDateString("id-ID",{timeZone:"Asia/Jakarta",weekday:"short",day:"numeric",month:"short"});
    const cmd=`Upload & jadwalkan dari Antrean YouTube NH: "${j.judul}" ke ${j.channel}, ${j.tanggal} ${j.jam} WIB. Ini persetujuan persisku untuk video, caption, channel, dan jam itu. Pasang thumbnail + label AI, pengingat cek 30 menit sebelum tayang. Aku tidak login berulang, pakai konektor resmi.`;
    return `<div class="yt-row">
      <span class="yt-play" style="background:${YT_COLORS[i%YT_COLORS.length]}">▶</span>
      <div class="yt-main"><b>Video ${String(i+1).padStart(2,"0")} — ${esc(j.judul)}</b>
        <div class="meta">${esc(sub)} • ${esc(j.channel)} • ${esc(j.jenis)}${j.link?` • <a href="${esc(j.link)}" target="_blank" rel="noopener">tautan</a>`:""}</div>
        <div class="yt-bar"><i style="width:${pct}%"></i></div>
        ${j.status==="Menunggu Persetujuan"?`<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
          <button class="btn small primary" onclick="advance(${j.id})">Setujui Persis → Jadwal</button>
          <button type="button" class="btn small" data-teks="${encodeURIComponent(cmd)}" onclick="kirimDariTombol(this)">Kirim ke Muse</button></div>`:""}
      </div>
      <div class="yt-when"><div class="jam">◷ ${esc(j.jam.replace(":", "."))}</div>
        <div class="meta">${esc(tgl)} WIB</div>
        <div class="yt-status ${cls}">${label}</div></div>
    </div>`;
  }).join(""):'<p class="empty">Antrean kosong. Masukkan video siap tayang lewat formulir di bawah.</p>';
}
document.getElementById("formAntrean").addEventListener("submit",e=>{
  e.preventDefault(); const f=new FormData(e.target);
  state.jobs.push({id:Date.now(),judul:f.get("judul"),channel:f.get("channel"),tanggal:f.get("tanggal"),
    jam:f.get("jam"),jenis:f.get("jenis"),status:"Menunggu Persetujuan",link:""});
  e.target.reset();
  document.getElementById("antreanMsg").textContent="Masuk antrean. Berikutnya: setujui persis, lalu kirim antrean ke Muse.";
  render();
});
document.getElementById("btnKirimAntrean").addEventListener("click",e=>{
  window.kirimKeMuse(antreanTeks(),e.currentTarget);
});
document.getElementById("btnSalinAntrean").addEventListener("click",async()=>{
  try{ await navigator.clipboard.writeText(antreanTeks()); }catch(e){}
  document.getElementById("btnSalinAntrean").textContent="✓ Antrean Tersalin";
});
render();
