"use strict";
const KEY = "nh-studio-v1";
const STATUSES = ["Ide","Storyboard","Render","QC","Menunggu Persetujuan","Terjadwal","Tayang"];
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
document.getElementById("btnClip").addEventListener("click",()=>{
  const url=document.getElementById("clipUrl").value.trim();
  const len=Math.min(90,Math.max(15,+document.getElementById("clipLen").value||35));
  const maks=Math.min(12,Math.max(1,+document.getElementById("clipMax").value||6));
  const box=document.getElementById("clipResult");
  let parsed; try{ parsed=new URL(url); }catch(e){ parsed=null; }
  if(!parsed||!/^https?:$/.test(parsed.protocol)){
    box.innerHTML=`<p class="note"><b>Tautan belum valid.</b> Tempel tautan video publik milik sendiri, mis. https://youtu.be/…</p>`; return;
  }
  const host=parsed.hostname.replace(/^www\.|^m\./,"");
  const platform=/youtube|youtu\.be/.test(host)?"YouTube":/facebook|fb\.watch/.test(host)?"Facebook":/tiktok/.test(host)?"TikTok":host;
  const perintah=`Clipper dari tautan ini, video milik sendiri: ${url}\nTarget ±${len} detik/klip, maksimal ${maks} klip vertikal. Potong di jeda sunyi, kirim klip + kontak QC, jangan posting/jadwal sebelum aku setujui persis.`;
  state.jobs.push({id:Date.now(),judul:`Clipper ${platform} — ${url.slice(0,48)}`,channel:"NH_chanel",
    tanggal:new Date().toISOString().slice(0,10),jam:"19:30",jenis:"Cerita",status:"Render",link:url});
  render();
  box.innerHTML=`<p><b>Siap diproses dari tautan ${esc(platform)}.</b> Salin teks ini lalu kirim ke Muse (WhatsApp/chat) — mesin yang mengunduh & memotong, kamu tidak unggah file apa pun:</p>
    <textarea id="clipCmd" rows="4" readonly style="width:100%">${esc(perintah)}</textarea>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
      <button class="btn small primary" id="btnCopyClip">Salin Perintah</button>
      <a class="btn small" href="https://wa.me/?text=${encodeURIComponent(perintah)}" target="_blank" rel="noopener">Kirim via WhatsApp</a>
    </div>
    <p class="note">Item ini juga sudah masuk Pipeline (status Render). Hasil klip kembali untuk QC + persetujuan persis sebelum jadwal.</p>`;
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
