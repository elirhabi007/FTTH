<?php require __DIR__ . '/../../auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>FTTH Core</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Archivo+Narrow:wght@500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<style>
/* ============================================================
   FTTH Core — perancang splice serat optik
   Arah desain: panel instrumen telekomunikasi. Chrome gelap
   sebagai badan alat, kanvas terang sebagai lembar kerja.
   Warna aksen diambil dari kode warna core serat optik.
   ============================================================ */
:root{
  --ink:#0B1017; --panel:#141C27; --raise:#1C2735; --raise2:#243244;
  --line:#26364A; --line2:#33475F;
  --text:#E6EDF5; --muted:#7E93AB; --dim:#5A6E86;
  --biru:#2F6BE0; --jingga:#E8862B; --hijau:#1FA37A;
  --merah:#D9455A; --ungu:#8B5CF6; --tosca:#12A594;
  --kertas:#F4F7F6;
  --rail:56px; --bar:58px; --side:268px; --status:26px;
  --f-tam:'Archivo Narrow','Arial Narrow',system-ui,sans-serif;
  --f-tks:'Archivo',system-ui,-apple-system,'Segoe UI',sans-serif;
  --f-dat:'JetBrains Mono','Cascadia Mono',Consolas,ui-monospace,monospace;
}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;background:var(--ink);color:var(--text);font-family:var(--f-tks);
     font-size:13px;overflow:hidden;-webkit-font-smoothing:antialiased}
button{font-family:inherit;color:inherit;border:0;background:none;cursor:pointer}
button:focus-visible,select:focus-visible,input:focus-visible,
[tabindex]:focus-visible{outline:2px solid var(--biru);outline-offset:2px}
select,input,textarea{font-family:inherit;color:var(--text);background:var(--ink);
     border:1px solid var(--line);border-radius:6px;padding:6px 8px;font-size:12px}
.mono{font-family:var(--f-dat);font-variant-numeric:tabular-nums}
.eyebrow{font-family:var(--f-dat);font-size:9.5px;letter-spacing:.16em;
     text-transform:uppercase;color:var(--dim)}

/* ---------- kerangka ---------- */
#app{display:grid;height:100vh;
     grid-template-columns:var(--rail) auto 1fr;
     grid-template-rows:var(--bar) 1fr var(--status);
     grid-template-areas:"rail bar bar" "rail side main" "rail status status"}

/* ---------- rel ikon + tulang pita core ---------- */
#rail{grid-area:rail;background:var(--panel);border-right:1px solid var(--line);
      display:flex;flex-direction:column;align-items:center;padding:9px 0;gap:4px;position:relative}
#rail::after{content:'';position:absolute;right:-1px;top:0;bottom:0;width:2px;
      background:linear-gradient(#0000FF,#FF8C00,#008000,#8B4513,#808080,#c9c9c9,
                 #e60000,#111,#e6c700,#8e44ad,#ff69b4,#16a085);opacity:.55}
.rail-b{width:38px;height:38px;border-radius:9px;display:grid;place-items:center;
      font-size:17px;color:var(--muted);position:relative;transition:.15s}
.rail-b:hover{background:var(--raise);color:var(--text)}
.rail-b.on{background:var(--raise2);color:var(--text)}
.rail-b.on::before{content:'';position:absolute;left:-9px;top:9px;bottom:9px;width:3px;
      border-radius:2px;background:var(--biru)}
.rail-sp{flex:1}

/* ---------- bilah atas ---------- */
#bar{grid-area:bar;background:var(--panel);border-bottom:1px solid var(--line);
     display:flex;align-items:center;gap:10px;padding:0 14px;min-width:0}
/* blok judul: nama alat + penanda tampilan aktif */
#judul{display:flex;align-items:center;margin-right:2px;flex:none}
#judulTeks{display:flex;flex-direction:column;gap:3px;min-width:0}
#judulTeks b{font-family:var(--f-tam);font-size:15.5px;font-weight:700;line-height:1.25;
     letter-spacing:.005em;white-space:nowrap}
#labelTampilan{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;
     font-family:var(--f-dat);font-size:8.5px;font-weight:500;letter-spacing:.14em;
     text-transform:uppercase;line-height:1;padding:3px 7px 3.5px;border-radius:20px;
     color:var(--nada,var(--biru));background:color-mix(in srgb,var(--nada,var(--biru)) 16%,transparent);
     border:1px solid color-mix(in srgb,var(--nada,var(--biru)) 34%,transparent);white-space:nowrap}
#labelTampilan::before{content:'';width:4px;height:4px;border-radius:50%;background:currentColor}
.sep{width:1px;height:24px;background:var(--line);flex:none}
.grup{display:flex;align-items:center;gap:6px;flex:none}
.grup>label{font-family:var(--f-dat);font-size:9px;letter-spacing:.12em;
     text-transform:uppercase;color:var(--dim)}

/* kendali mode: satu deret tersegmen */
#mode{display:flex;background:var(--ink);border:1px solid var(--line);border-radius:8px;padding:2px;flex:none}
#mode button{display:flex;align-items:center;gap:6px;padding:6px 11px;border-radius:6px;
     font-size:12px;font-weight:500;color:var(--muted);white-space:nowrap;transition:.15s}
#mode button:hover{color:var(--text)}
#mode button .no{font-family:var(--f-dat);font-size:9.5px;opacity:.7}
#mode button.active{background:var(--biru);color:#fff}
#mode button.active .no{opacity:.85}
.tbtn{padding:7px 11px;border-radius:7px;background:var(--raise);font-size:12px;
     white-space:nowrap;transition:.15s;border:1px solid transparent}
.tbtn:hover{background:var(--raise2)}
.tbtn.ikon{padding:7px 9px}
.tbtn.bahaya:hover{background:var(--merah);border-color:var(--merah)}
.tbtn:disabled{opacity:.32;cursor:not-allowed}
.kanan{margin-left:auto;display:flex;gap:6px;align-items:center}

/* ---------- sisi kiri ---------- */
#side{grid-area:side;width:var(--side);background:var(--panel);
      border-right:1px solid var(--line);display:flex;flex-direction:column;min-height:0}
#side.tutup{display:none}
.side-h{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}
.side-h .eyebrow{flex:1}
.mini{width:26px;height:24px;border-radius:6px;background:var(--raise);display:grid;
      place-items:center;font-size:12px;color:var(--muted)}
.mini:hover{background:var(--raise2);color:var(--text)}
#side>div{display:flex;flex-direction:column;min-height:0;flex:1}
#side>div[hidden]{display:none}
.side-tab{display:flex;gap:2px;padding:8px 10px 0;flex:none !important;flex-direction:row !important}
.side-tab button{flex:1;padding:7px 0;border-radius:7px 7px 0 0;font-size:11.5px;font-weight:600;
     color:var(--muted);background:var(--ink);border-bottom:2px solid transparent}
.side-tab button:hover{color:var(--text)}
.side-tab button.on{color:var(--text);background:var(--raise);border-bottom-color:var(--biru)}
#tpCari,#odpCari{margin:9px 12px 4px;width:calc(100% - 24px);flex:none}
#odpList{flex:1;overflow-y:auto;padding:6px 10px 10px}
.fchip{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px}
.fc{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:20px;
     font-size:10.5px;font-weight:600;color:var(--muted);background:var(--ink);border:1px solid var(--line)}
.fc:hover{color:var(--text);border-color:var(--line2)}
.fc.on{color:#fff;background:var(--biru);border-color:var(--biru)}
.fc .b{width:8px;height:8px;border-radius:2px}
.tp-feeder-h.tegak{flex-direction:column;align-items:stretch;gap:6px;cursor:default}
.tp-feeder-h.tegak .baris1{display:flex;align-items:center;gap:7px}
.tp-feeder-h.tegak .baris2{display:flex;gap:4px;flex-wrap:wrap}
.tp-feeder-h.tegak .tp-ic{font-size:10px;padding:3px 7px;background:var(--ink);border-radius:5px}
.tp-ic.bahaya:hover{background:var(--merah);color:#fff}
#odpFeeder{margin:9px 12px 0;width:calc(100% - 24px);flex:none}
.od .fbar{width:3px;height:24px;border-radius:2px;background:var(--line);flex:none}
.od{display:flex;align-items:center;gap:8px;padding:7px 9px;margin-bottom:5px;border-radius:8px;
     background:var(--ink);border:1px solid var(--line);cursor:pointer}
.od:hover{background:var(--raise)}
.od.on{border-color:var(--jingga);background:color-mix(in srgb,var(--jingga) 14%,transparent)}
.od .no{font-family:var(--f-dat);font-size:9px;color:var(--dim);flex:none;width:20px}
.od .t{flex:1;min-width:0}
.od .t b{display:block;font-size:11.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.od .t span{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
.od .p{font-family:var(--f-dat);font-size:9px;color:var(--muted);flex:none}
#tpList{flex:1;overflow-y:auto;padding:6px 10px 10px}
.side-f{display:flex;gap:7px;padding:9px 12px;border-top:1px solid var(--line)}
#tpCoreBaru{flex:none;width:62px}
.tp-add{flex:1;background:var(--hijau);border-radius:7px;font-size:12px;font-weight:600;color:#04150F}
.tp-add:hover{filter:brightness(1.1)}

/* pohon feeder > tube > core */
.tp-feeder{margin-bottom:9px;border:1px solid var(--line);border-radius:9px;
      overflow:hidden;background:var(--ink)}
.tp-feeder-h{display:flex;align-items:center;gap:5px;padding:8px 9px;background:var(--raise);cursor:pointer}
.tp-feeder-h:hover{background:var(--raise2)}
.tp-fn{flex:1;font-family:var(--f-tam);font-weight:600;font-size:12.5px;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tp-isi{padding:6px 6px 3px}
.tp-tube{margin-bottom:5px;border:1px solid var(--line);border-radius:7px;overflow:hidden}
.tp-tube-h{display:flex;align-items:center;gap:6px;padding:6px 7px;background:var(--raise);cursor:pointer}
.tp-tube-h:hover{background:var(--raise2)}
.tp-tube-n{flex:1;font-size:11.5px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tp-dot{width:11px;height:11px;border-radius:3px;border:1px solid #ffffff40;flex:none}
.tp-badge{font-family:var(--f-dat);font-size:9px;color:var(--muted);background:var(--ink);
      border:1px solid var(--line);border-radius:20px;padding:1px 7px;white-space:nowrap}
.tp-ic{padding:2px 5px;border-radius:5px;font-size:11px;color:var(--dim)}
.tp-ic:hover{background:var(--line);color:var(--text)}
.tp-cores{padding:3px 4px;background:var(--panel)}
.tp-core{display:flex;align-items:center;gap:7px;padding:3.5px 6px;border-radius:5px;cursor:pointer}
.tp-core:hover{background:var(--raise)}
.tp-core.fokus{background:var(--biru);color:#fff}
.tp-core .n{flex:1;font-size:11px}

.tp-cat{font-style:normal;color:var(--jingga);margin-left:5px;font-size:9px}
.tp-core .s{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
.tp-core.fokus .s{color:#ffffffb0}
.tp-fokus{display:flex;align-items:center;gap:7px;padding:8px 10px;margin-bottom:9px;
      background:var(--jingga);color:#1B1005;border-radius:8px;cursor:pointer}
.tp-fokus:hover{filter:brightness(1.08)}
.tp-fokus .f-n{flex:1;font-size:11.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tp-fokus .f-x{font-family:var(--f-dat);font-size:9px;background:#0003;padding:2px 7px;border-radius:20px;white-space:nowrap}
.kosong{color:var(--dim);font-size:11.5px;padding:14px 6px;line-height:1.6;text-align:center}

/* ---------- utama ---------- */
#main{grid-area:main;position:relative;min-width:0;overflow:hidden;background:var(--kertas)}
#myCanvas{display:block;cursor:grab;background:var(--kertas)}
#myCanvas.panning{cursor:grabbing !important}

/* ---------- bilah status ---------- */
#status{grid-area:status;background:var(--panel);border-top:1px solid var(--line);
     display:flex;align-items:center;gap:14px;padding:0 13px;
     font-family:var(--f-dat);font-size:10px;color:var(--muted)}
#stat{display:flex;gap:14px}
#status .petunjuk{margin-left:auto;color:var(--dim)}

/* ============ PETA LOKASI ============ */
#petaView{position:absolute;inset:0;background:var(--ink);display:none;flex-direction:column}
#petaView.on{display:flex}
#petaBar{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid var(--line);
     background:var(--panel);flex:none}
#petaBar .eyebrow{margin-left:auto}
#petaIsi{flex:1;display:flex;min-height:0}
#petaKanvas{flex:1;position:relative;overflow:hidden;background:#20272f;cursor:grab}
#petaKanvas.seret{cursor:grabbing}
.pt-ubin img.atas{pointer-events:none}
.pt-bar{position:absolute;left:10px;top:10px;z-index:8;display:flex;align-items:center;gap:9px;
     background:#0b1017e8;border:1px solid #ffffff26;border-radius:9px;padding:7px 11px;max-width:calc(100% - 24px)}
.pt-bar b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pt-bar span{font-family:var(--f-dat);font-size:9px;color:var(--muted);white-space:nowrap;
     overflow:hidden;text-overflow:ellipsis}
.pt-bar a{text-decoration:none;flex:none}
.pt-catatan{position:absolute;left:10px;bottom:10px;right:10px;z-index:8;font-size:10px;
     color:#d8e2ee;background:#0b1017d9;border-left:3px solid var(--jingga);
     border-radius:7px;padding:7px 10px;line-height:1.5}
.pt-kosong{position:absolute;inset:0;display:grid;place-items:center;text-align:center;
     color:var(--muted);font-size:12.5px;line-height:1.7;padding:20px}
.pt-ubin img{position:absolute;width:256px;height:256px;user-select:none;pointer-events:none}
.pt-tanda{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;
     align-items:center;gap:2px;padding:0;background:none;z-index:5}
.pt-tanda i{width:15px;height:15px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);
     border:2px solid #fff;box-shadow:0 2px 5px #0007;display:block}
.pt-tanda span{font-family:var(--f-dat);font-size:9.5px;background:#0b1017e0;color:#fff;
     padding:2px 6px;border-radius:20px;white-space:nowrap;border:1px solid #ffffff2b}
.pt-tanda:hover span,.pt-tanda.pilih span{background:var(--biru);border-color:var(--biru)}
.pt-tanda.pilih i{width:19px;height:19px}
.pt-saya{position:absolute;transform:translate(-50%,-50%);width:18px;height:18px;border-radius:50%;
     background:#2F6BE066;border:2px solid #2F6BE0;z-index:6;display:grid;place-items:center}
.pt-saya b{width:7px;height:7px;border-radius:50%;background:#2F6BE0;display:block}
.pt-kredit{position:absolute;right:6px;bottom:4px;font-size:9px;color:#ffffffb0;
     background:#00000063;padding:1px 6px;border-radius:4px;z-index:7}
#petaSisi{width:296px;flex:none;border-left:1px solid var(--line);background:var(--panel);
     display:flex;flex-direction:column;min-height:0}
.pt-judul{font-family:var(--f-dat);font-size:9px;letter-spacing:.14em;text-transform:uppercase;
     color:var(--dim);padding:11px 13px 7px}
.pt-gps{font-size:11px;color:var(--muted);padding:0 13px 10px;line-height:1.6;
     border-bottom:1px solid var(--line)}
#petaDekat{overflow-y:auto;padding:9px 11px 12px;flex:1}
.pd{display:flex;align-items:center;gap:7px;padding:7px 8px;margin-bottom:6px;border-radius:8px;
     background:var(--ink);border:1px solid var(--line)}
.pd:hover{background:var(--raise)}
.pd.on{border-color:var(--biru)}
.pd-no{font-family:var(--f-dat);font-size:9px;color:var(--dim);width:14px;flex:none}
.pd-t{flex:1;min-width:0;cursor:pointer}
.pd-t b{display:block;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pd-t span{font-family:var(--f-dat);font-size:9px;color:var(--dim);display:block;
     white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pd-j{font-family:var(--f-dat);font-size:10px;color:var(--hijau);flex:none}
.pd a.aksi-kecil{text-decoration:none;display:inline-block}
@media(max-width:900px){#petaIsi{flex-direction:column}#petaSisi{width:auto;height:44%;
     border-left:0;border-top:1px solid var(--line)}}

/* ---------- manajemen OLT ---------- */
#oltView{position:absolute;inset:0;background:var(--ink);overflow-y:auto;display:none;padding:22px 26px 40px}
#oltView.on{display:block}
.ol-kepala-hal{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:20px}
#oltList{max-width:960px}
.ol-kartu{border:1px solid var(--line);border-left:3px solid var(--tosca);border-radius:10px;
     padding:10px 12px;margin-bottom:9px;background:var(--ink)}
.ol-kepala{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:7px}
.ol-nama{width:132px;font-family:var(--f-tam);font-weight:600;font-size:13px}
.ol-model{width:124px}
.ol-lokasi{width:100%;margin-bottom:9px;font-size:11.5px}
.ol-tabel td{padding:5px 8px}
.ol-tabel select{width:100%;max-width:190px}
.ol-daya-port{width:56px}
.ol-tabel td i{font-family:var(--f-dat);font-size:9px;color:var(--dim);font-style:normal}
.ol-catatan{width:100%;min-width:140px}
.ol-port{font-family:var(--f-dat);font-size:9.5px;font-weight:700;color:var(--dim);
     border:1px solid var(--line);border-radius:5px;padding:2px 7px;white-space:nowrap}
.ol-port.aktif{background:var(--tosca);border-color:var(--tosca);color:#04150F}


/* ============ RINGKASAN (dasbor) ============ */
#dash{position:absolute;inset:0;background:var(--ink);overflow-y:auto;display:none;padding:22px 26px 40px}
#dash.on{display:block}
.d-judul{font-family:var(--f-tam);font-size:26px;font-weight:700;letter-spacing:-.01em;margin:0 0 3px}
.d-sub{color:var(--muted);font-size:12.5px;margin:0 0 22px}
.d-kartu{display:grid;grid-template-columns:repeat(auto-fit,minmax(158px,1fr));gap:11px;margin-bottom:26px}
.kartu{background:var(--panel);border:1px solid var(--line);border-radius:11px;padding:13px 15px;position:relative;overflow:hidden}
.kartu::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--tone,var(--biru))}
.kartu .eyebrow{margin-bottom:7px}
.kartu .angka{font-family:var(--f-dat);font-size:27px;font-weight:700;line-height:1;letter-spacing:-.02em}
.kartu .ket{font-size:11px;color:var(--muted);margin-top:5px}
.d-bagian{font-family:var(--f-tam);font-size:15px;font-weight:600;margin:0 0 10px;
     display:flex;align-items:center;gap:9px}
.d-bagian::after{content:'';flex:1;height:1px;background:var(--line)}
.d-baris{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}
@media(max-width:1080px){.d-baris{grid-template-columns:1fr}}

/* PITA CORE — elemen khas: tiap chip = satu core sungguhan */
.pita{display:flex;gap:2px;flex-wrap:wrap;margin-top:8px}
.pita i{width:13px;height:15px;border-radius:2px;display:block;position:relative;
     border:1px solid #ffffff26;opacity:.26}
.pita i.pakai{opacity:1;box-shadow:0 0 0 1px #ffffff40 inset}
.pita i.pakai::after{content:'';position:absolute;left:50%;bottom:2px;width:3px;height:3px;
     margin-left:-1.5px;border-radius:50%;background:#fff;opacity:.9}
.pita-ket{font-family:var(--f-dat);font-size:9px;color:var(--dim);margin-top:6px;letter-spacing:.05em}

.tabel{width:100%;border-collapse:collapse;font-size:12px}
.tabel th{font-family:var(--f-dat);font-size:9px;letter-spacing:.13em;text-transform:uppercase;
     color:var(--dim);text-align:left;padding:0 10px 7px;font-weight:500;white-space:nowrap}
.tabel td{padding:9px 10px;border-top:1px solid var(--line);vertical-align:middle}
.tabel tr:hover td{background:var(--panel)}
.tabel .num{font-family:var(--f-dat);font-variant-numeric:tabular-nums;white-space:nowrap}
.tabel .nm{font-weight:600}
.chip{display:inline-flex;align-items:center;gap:5px;font-family:var(--f-dat);font-size:9.5px;
     border:1px solid var(--line);border-radius:20px;padding:2px 8px;color:var(--muted);white-space:nowrap}
.chip .b{width:8px;height:8px;border-radius:2px}
.bar{height:5px;border-radius:3px;background:var(--raise);overflow:hidden;min-width:64px}
.bar i{display:block;height:100%;border-radius:3px;background:var(--hijau)}
.bar.penuh i{background:var(--jingga)}
.aksi-kecil{font-family:var(--f-dat);font-size:9.5px;padding:3px 9px;border-radius:20px;
     background:var(--raise);color:var(--muted)}
.aksi-kecil:hover{background:var(--biru);color:#fff}
.d-kosong{border:1px dashed var(--line2);border-radius:12px;padding:34px 20px;text-align:center}
.d-kosong h3{font-family:var(--f-tam);font-size:17px;margin:0 0 6px}
.d-kosong p{color:var(--muted);font-size:12.5px;margin:0 0 16px;line-height:1.6}
.d-kosong button{background:var(--biru);color:#fff;padding:9px 18px;border-radius:8px;font-size:12.5px;font-weight:600}

/* ---------- menu tindakan feeder ---------- */
#fMenu{position:absolute;display:none;z-index:600;min-width:186px;background:var(--panel);
     border:1px solid var(--line2);border-radius:10px;padding:5px;box-shadow:0 16px 40px #000a}
#fMenu.buka{display:block}
#fMenu .kepala{font-family:var(--f-dat);font-size:9px;letter-spacing:.13em;text-transform:uppercase;
     color:var(--dim);padding:6px 9px 7px;border-bottom:1px solid var(--line);margin-bottom:4px;
     display:flex;align-items:center;gap:6px}
#fMenu .kepala .b{width:9px;height:9px;border-radius:2px;flex:none}
#fMenu .kepala span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fMenu button{display:flex;align-items:center;gap:9px;width:100%;text-align:left;
     padding:7px 9px;border-radius:6px;font-size:12px;color:var(--text)}
#fMenu button:hover{background:var(--raise)}
#fMenu button .ik{width:14px;text-align:center;color:var(--muted);font-size:12px}
#fMenu button.bahaya{color:var(--merah)}
#fMenu button.bahaya:hover{background:var(--merah);color:#fff}
#fMenu button.bahaya:hover .ik{color:#fff}
#fMenu hr{border:0;border-top:1px solid var(--line);margin:4px 0}

/* ---------- popup pengaturan splitter ---------- */
#splitterMenu{position:absolute;display:none;z-index:500;background:var(--panel);
     border:1px solid var(--line2);border-radius:11px;padding:12px;
     width:276px;max-width:calc(100vw - 24px);box-sizing:border-box;
     max-height:calc(100vh - 90px);overflow-y:auto;box-shadow:0 18px 50px #0009}
#splitterMenu .sm-title{font-family:var(--f-tam);font-size:13px;font-weight:700;margin-bottom:2px}
#splitterMenu .sm-sub{font-family:var(--f-dat);font-size:9.5px;color:var(--dim);margin-bottom:10px;
     white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sm-label{display:block;font-family:var(--f-dat);font-size:9px;letter-spacing:.13em;
     text-transform:uppercase;color:var(--dim);margin:10px 0 5px}
#splitterMenu input,#splitterMenu>select{width:100%}
.sm-koor{display:flex;gap:5px}
.sm-koor input{flex:1;min-width:0}
.sm-koor button{flex:none;width:32px;background:var(--raise);border-radius:6px;font-size:12px;color:var(--muted)}
.sm-koor button:hover{background:var(--biru);color:#fff}
#splitterMenu .sm-ok{width:100%;margin-top:7px;background:var(--biru);color:#fff;
     padding:8px 0;border-radius:7px;font-size:12px;font-weight:600}
#splitterMenu .sm-tambah{width:100%;margin-top:4px;background:var(--hijau);color:#04150F;
     padding:7px 0;border-radius:7px;font-size:11.5px;font-weight:600}
#splitterMenu .sm-cancel{width:100%;margin-top:7px;background:var(--raise);
     padding:7px 0;border-radius:7px;font-size:11.5px}
.st-row{display:flex;align-items:center;gap:5px;margin-bottom:5px;background:var(--ink);
     border:1px solid var(--line);border-radius:7px;padding:5px 6px}
.st-no{font-family:var(--f-dat);font-size:9px;font-weight:700;background:var(--biru);
     color:#fff;border-radius:4px;padding:2px 6px;flex:none}
.st-row select{flex:1;min-width:0;padding:4px;font-size:11px}
.st-row .st-r{background:var(--raise);color:var(--dim);padding:3px 7px;font-size:10px;border-radius:5px;flex:none}
.st-row .st-r.on{background:var(--biru);color:#fff}
.st-row .st-x{background:var(--merah);color:#fff;padding:3px 7px;font-size:10px;border-radius:5px;flex:none}
.st-ket{font-family:var(--f-dat);font-size:9px;color:var(--dim);margin:4px 0 6px;
     line-height:1.6;word-break:break-word;overflow-wrap:anywhere}
.st-legenda{display:flex;flex-wrap:wrap;gap:9px;margin:0 0 9px}
.st-legenda span{display:inline-flex;align-items:center;gap:4px;font-family:var(--f-dat);
     font-size:9px;color:var(--muted)}
.st-legenda i{width:9px;height:9px;border-radius:2px;display:block}

/* ---------- panel proyek ---------- */
#pjWrap{position:fixed;inset:0;background:#000000b8;z-index:810;display:none;
     align-items:center;justify-content:center;padding:20px}
#pjWrap.buka{display:flex}
#pjBox{background:var(--panel);border:1px solid var(--line2);border-radius:13px;
     width:min(660px,96vw);max-height:86vh;display:flex;flex-direction:column;overflow:hidden}
#pjHead{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 14px;
     background:var(--raise);font-family:var(--f-tam);font-weight:700;font-size:13px}
#pjList{overflow:auto;padding:11px 13px 14px;flex:1}
.pj{display:flex;align-items:center;gap:9px;padding:10px 11px;margin-bottom:7px;
     border:1px solid var(--line);border-radius:9px;background:var(--ink)}
.pj:hover{background:var(--raise)}
.pj.on{border-color:var(--biru)}
.pj .t{flex:1;min-width:0}
.pj .t b{display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pj .t span{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
.aksi-kecil.bahaya:hover{background:var(--merah)}

/* penanda simpan di bilah status */
#jejak{display:flex;align-items:center;gap:6px}
#jejak .tt{width:7px;height:7px;border-radius:50%;flex:none;background:var(--dim)}
#jejak .tt.aman{background:var(--hijau)}
#jejak .tt.ubah{background:var(--jingga)}
#jejak .tt.simpan{background:var(--biru)}
#jejak .tt.galat{background:var(--merah)}
#otoSimpan{display:flex;align-items:center;gap:5px;cursor:pointer;user-select:none}
#otoSimpan input{width:12px;height:12px;accent-color:var(--biru)}

/* ---------- anggaran daya ---------- */
#agWrap{position:fixed;inset:0;background:#000000b8;z-index:822;display:none;
     align-items:center;justify-content:center;padding:20px}
#agWrap.buka{display:flex}
#agBox{background:var(--panel);border:1px solid var(--line2);border-radius:13px;
     width:min(760px,96vw);max-height:90vh;display:flex;flex-direction:column;overflow:hidden}
#agHead{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 14px;background:var(--raise)}
#agHead b{font-family:var(--f-tam);font-size:14px;display:block}
#agHead span{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
.ag-form{display:flex;flex-wrap:wrap;gap:9px;padding:12px 14px;border-bottom:1px solid var(--line)}
.ag-form label{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--muted)}
.ag-form input{width:66px}

.ag-ket{flex-basis:100%;font-size:10px;color:var(--dim);line-height:1.5}
.ag-form i{font-family:var(--f-dat);font-size:9px;color:var(--dim);font-style:normal}
#agIsi{overflow:auto;padding:11px 14px 16px;flex:1}
.in-daya{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:11px 13px;
     border:1px solid var(--line);border-left-width:4px;border-radius:10px;background:var(--ink);margin-bottom:4px}
.in-daya.kosongdaya{color:var(--muted);font-size:11.5px;border-left-color:var(--dim)}
.dy-kotak{display:flex;flex-direction:column;gap:3px}
.dy-kotak b{font-family:var(--f-dat);font-size:19px;line-height:1}
.dy-kotak b i{font-size:10px;font-style:normal;color:var(--muted)}
.dy-panah{font-family:var(--f-dat);font-size:10px;color:var(--jingga);text-align:center;line-height:1.5}
.dy-panah span{color:var(--dim);font-size:9px}
.dy-mutu{margin-left:auto;font-family:var(--f-dat);font-size:10px;font-weight:700;color:#08110C;
     padding:4px 11px;border-radius:20px}
.dy-port{margin-bottom:8px}
.dy-port>summary{cursor:pointer;font-family:var(--f-dat);font-size:9.5px;letter-spacing:.1em;
     text-transform:uppercase;color:var(--dim);padding:6px 2px}
.dy-port>summary:hover{color:var(--text)}
.dp-grup{border:1px solid var(--line);border-radius:9px;padding:8px 10px;margin-bottom:6px;background:var(--ink)}
.dp-kepala{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:7px}
.dp-tag{font-family:var(--f-dat);font-size:9px;font-weight:700;color:#fff;padding:2px 6px;border-radius:4px}
.dp-kepala b{font-size:12px}
.dp-sumber,.dp-masuk{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
.dp-masuk{margin-left:auto}
.dp-baris{display:flex;flex-wrap:wrap;gap:5px}
.dp-port{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:56px;
     border:1px solid var(--line);border-left-width:3px;border-radius:6px;padding:4px 7px;background:var(--panel)}
.dp-port.pakai{background:var(--raise)}
.dp-port i{font-family:var(--f-dat);font-size:8.5px;color:var(--dim);font-style:normal}
.dp-port b{font-family:var(--f-dat);font-size:11.5px}
.dp-ket{font-size:10px;color:var(--dim);line-height:1.5;margin-top:2px}
.dy-rekap{margin:8px 0 4px}
.dy-rekap>div{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
.dy-rinci{margin-bottom:6px}
.dy-rinci summary{cursor:pointer;font-family:var(--f-dat);font-size:9.5px;color:var(--dim);padding:5px 2px}
.dy-rinci summary:hover{color:var(--text)}
.dy-rinci .tabel td{padding:5px 8px;font-size:11px}

/* ---------- rincian jalur ODP ---------- */
#inWrap{position:fixed;inset:0;background:#000000b8;z-index:818;display:none;
     align-items:center;justify-content:center;padding:20px}
#inWrap.buka{display:flex}
#inBox{background:var(--panel);border:1px solid var(--line2);border-radius:13px;
     width:min(620px,96vw);max-height:88vh;display:flex;flex-direction:column;overflow:hidden}
#inHead{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 14px;background:var(--raise)}
#inHead b{font-family:var(--f-tam);font-size:14px;display:block}
#inHead span{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
#inIsi{overflow:auto;padding:12px 14px 16px;flex:1}
.in-judul{font-family:var(--f-dat);font-size:9px;letter-spacing:.14em;text-transform:uppercase;
     color:var(--dim);margin:14px 0 8px;display:flex;align-items:center;gap:8px}
.in-judul:first-child{margin-top:0}
.in-judul::after{content:'';flex:1;height:1px;background:var(--line)}
.in-rantai{list-style:none;margin:0;padding:0}
.in-rantai li{border:1px solid var(--line);border-left:3px solid var(--tosca);border-radius:9px;
     padding:9px 11px;margin-bottom:8px;background:var(--ink)}
.in-b{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.in-b b{font-size:12.5px}
.in-p{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
.in-panah{font-family:var(--f-dat);font-size:9.5px;color:var(--muted);margin:5px 0 5px 2px}
.in-core{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 9px;margin:5px 0;
     border-radius:7px;background:var(--raise)}
.in-cn{flex:1;min-width:0}
.in-cn b{display:block;font-size:11.5px}
.in-cn span{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
.in-cat{flex-basis:100%;font-size:11px;color:var(--text);background:var(--ink);
     border-left:2px solid var(--jingga);border-radius:5px;padding:6px 9px;margin-top:4px;line-height:1.5}
.in-turun{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;margin-bottom:6px;
     border:1px solid var(--line);border-radius:8px;background:var(--ink)}

/* ---------- pemetaan core join box ---------- */
#jbWrap{position:fixed;inset:0;background:#000000b8;z-index:815;display:none;
     align-items:center;justify-content:center;padding:20px}
#jbWrap.buka{display:flex}
#jbBox{background:var(--panel);border:1px solid var(--line2);border-radius:13px;
     width:min(560px,96vw);max-height:88vh;display:flex;flex-direction:column;overflow:hidden}
#jbHead{display:flex;justify-content:space-between;align-items:center;gap:10px;
     padding:11px 14px;background:var(--raise)}
#jbHead b{font-family:var(--f-tam);font-size:13px;display:block}
#jbHead span{font-family:var(--f-dat);font-size:9px;color:var(--dim)}
#jbIsi{overflow:auto;padding:11px 13px 14px;flex:1}
.jb-row{display:flex;align-items:center;gap:8px;padding:6px 9px;margin-bottom:5px;
     border:1px solid var(--line);border-radius:8px;background:var(--ink)}
.jb-row:hover{background:var(--raise)}
.jb-n{flex:1;font-size:11.5px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jb-p{font-family:var(--f-dat);font-size:11px;color:var(--dim);flex:none}
.jb-row select{flex:1.2;min-width:0;font-size:11px;padding:4px}

/* ---------- hamparan closure ---------- */
#closureWrap{position:fixed;inset:0;background:#000000b8;z-index:800;display:none;
     align-items:center;justify-content:center;padding:20px}
#closureWrap.buka{display:flex}
#closureBox{background:var(--kertas);border-radius:13px;width:min(960px,96vw);max-height:92vh;
     display:flex;flex-direction:column;overflow:hidden;box-shadow:0 26px 70px #000a}
#closureHead{display:flex;justify-content:space-between;align-items:center;padding:11px 15px;
     background:var(--panel);color:var(--text);font-family:var(--f-tam);font-weight:700;font-size:13px}
.cl-btn{padding:6px 13px;font-size:11.5px;background:var(--raise);border-radius:7px;margin-left:6px}
.cl-btn:hover{background:var(--raise2)}
#closureBody{overflow:auto;padding:15px}
#closureBody svg{width:100%;height:auto;display:block}

@media (prefers-reduced-motion:reduce){*{transition:none !important}}
</style>
</head>
<body>

<div id="app">

  <nav id="rail" aria-label="Navigasi utama">
    <button class="rail-b" id="navDash" onclick="pindahTampilan('ringkasan')" title="Ringkasan jaringan">◧</button>
    <button class="rail-b on" id="navDesain" onclick="pindahTampilan('desain')" title="Lembar kerja splice">⌗</button>
    <button class="rail-b" id="navPeta" onclick="pindahTampilan('peta')" title="Peta lokasi ODP">◎</button>
    <button class="rail-b" id="navOlt" onclick="pindahTampilan('olt')" title="Manajemen OLT">▤</button>
    <div class="rail-sp"></div>
    <button class="rail-b" onclick="document.getElementById('side').classList.toggle('tutup')" title="Sembunyikan panel kiri">◫</button>
  </nav>

  <header id="bar">
    <div id="judul">
      <div id="judulTeks">
        <b>FTTH Core</b>
        <span id="labelTampilan">Lembar kerja</span>
      </div>
    </div>

    <div class="sep"></div>

    <div id="mode" role="group" aria-label="Alat">
      <button id="btnCable"   class="active" onclick="setMode('cable')"><span class="no">01</span> Feeder</button>
      <button id="btnBox"     onclick="setMode('box')"><span class="no">02</span> Splitter</button>
      <button id="btnConnect" onclick="setMode('connect')"><span class="no">03</span> Splicing</button>
    </div>

    <div class="grup">
      <label for="coreCount">Core</label>
      <select id="coreCount" onchange="setCoreCount(parseInt(this.value))">
        <option value="2">2</option><option value="4" selected>4</option>
        <option value="6">6</option><option value="8">8</option><option value="12">12</option>
      </select>
    </div>

    <div class="grup">
      <label for="jumperColor">Jumper</label>
      <select id="jumperColor">
        <option value="#D9455A" selected>Merah</option>
        <option value="#111111">Hitam</option>
        <option value="#8B5CF6">Ungu</option>
        <option value="#E6C700">Kuning</option>
        <option value="#12A594">Aqua</option>
      </select>
    </div>

    <div class="grup">
      <label for="tampilODP">Kotak</label>
      <select id="tampilODP" onchange="ubahTampilODP(this.value)" title="Lengkap untuk splicing, Ringkas untuk melihat jalur panjang">
        <option value="lengkap" selected>Lengkap</option>
        <option value="ringkas">Ringkas</option>
      </select>
    </div>

    <div class="grup">
      <label for="skalaJarak">Skala</label>
      <select id="skalaJarak" onchange="ubahSkalaJarak(this.value)" title="Cara menggambar jarak antar ODP">
        <option value="padat" selected>Padat</option>
        <option value="nyata">Sebenarnya</option>
        <option value="seragam">Seragam</option>
      </select>
    </div>

    <div class="kanan">
      <button class="tbtn ikon" onclick="keODP(-1)" title="ODP sebelumnya">‹</button>
      <button class="tbtn" onclick="muatSemua()" title="Tampilkan seluruh jalur">Muat semua</button>
      <button class="tbtn ikon" onclick="keODP(1)" title="ODP berikutnya">›</button>
      <div class="sep"></div>
      <button class="tbtn" onclick="simpanProyek(false)" title="Simpan proyek (Ctrl+S)">Simpan</button>
      <button class="tbtn" onclick="bukaProyekPanel()" title="Daftar proyek tersimpan">Proyek</button>
      <div class="sep"></div>
      <button class="tbtn ikon" id="btnUndo" onclick="undo()" title="Urungkan">↶</button>
      <button class="tbtn ikon" id="btnRedo" onclick="redo()" title="Ulangi">↷</button>
      <button class="tbtn" onclick="bukaAnggaran()" title="Hitung daya optik tiap ODP">Daya optik</button>
      <button class="tbtn" onclick="cleanDuplicateCores()" title="Buang core yang menumpuk">Core dobel</button>
      <button class="tbtn bahaya" onclick="clearCanvas()">Kosongkan</button>
    </div>
  </header>

  <aside id="side" aria-label="Daftar feeder dan core">
    <div class="side-tab">
      <button id="tabCore" class="on" onclick="pindahTab('core')">Core</button>
      <button id="tabOdp" onclick="pindahTab('odp')">ODP</button>
    </div>

    <div id="panelCore">
      <div class="side-h">
        <span class="eyebrow">Feeder · Tube · Core</span>
        <button class="mini" onclick="semuaTube(true)" title="Lipat semua tube">⊟</button>
        <button class="mini" onclick="semuaTube(false)" title="Buka semua tube">⊞</button>
      </div>
      <input id="tpCari" placeholder="Cari core — orange, 7, tube 2" oninput="renderTubePanel()">
      <div id="tpList"></div>
      <div class="side-f">
        <select id="tpCoreBaru" title="Jumlah core per tube">
          <option value="2">2</option><option value="4">4</option><option value="6">6</option>
          <option value="8">8</option><option value="12" selected>12</option>
        </select>
        <button class="tp-add" onclick="tambahFeederUI()">Feeder baru</button>
      </div>
    </div>

    <div id="panelOdp" hidden>
      <select id="odpFeeder" onchange="renderDaftarODP()" title="Saring menurut feeder"></select>
      <input id="odpCari" placeholder="Cari ODP — nama, alamat, nomor" oninput="renderDaftarODP()">
      <div id="odpList"></div>
      <div class="side-f">
        <span class="eyebrow" id="odpJml" style="flex:1;align-self:center"></span>
        <button class="mini" onclick="muatSemua()" title="Tampilkan seluruh jalur">⤢</button>
      </div>
    </div>
  </aside>

  <main id="main">
    <canvas id="myCanvas"></canvas>

    <section id="petaView" aria-label="Peta lokasi ODP">
      <div id="petaBar">
        <button class="tbtn" onclick="cariPosisiSaya()">Posisi saya (GPS)</button>
        <button class="tbtn" onclick="muatPetaKeSemua()">Muat semua ODP</button>
        <div class="grup"><button class="tbtn ikon" onclick="zoomPeta(-1)">−</button>
          <button class="tbtn ikon" onclick="zoomPeta(1)">+</button></div>
        <div class="grup">
          <label for="lapisanPeta">Tampilan</label>
          <select id="lapisanPeta" onchange="gantiLapisan(this.value)">
            <option value="hibrida" selected>Satelit + jalan</option>
            <option value="satelit">Satelit</option>
            <option value="jalan">Peta jalan</option>
          </select>
        </div>
        <button class="tbtn" onclick="unduhKML()" title="Impor ke Google My Maps supaya titik ODP muncul di aplikasi Google Maps">Ekspor KML</button>
        <span id="petaInfo" class="eyebrow"></span>
      </div>
      <div id="petaIsi">
        <div id="petaKanvas"></div>
        <aside id="petaSisi">
          <div class="pt-judul">ODP terdekat</div>
          <div id="petaGpsInfo" class="pt-gps">GPS belum dinyalakan.</div>
          <div id="petaDekat"></div>
        </aside>
      </div>

    </section>

    <section id="oltView" aria-label="Manajemen OLT">
      <div class="ol-kepala-hal">
        <div>
          <h1 class="d-judul">Manajemen OLT</h1>
          <p class="d-sub" id="oltSub">Catat perangkat OLT beserta port PON dan feeder tujuannya.</p>
        </div>
        <button class="tbtn" style="background:var(--tosca);color:#04150F;font-weight:600"
                onclick="tambahOlt()">Tambah OLT</button>
      </div>
      <div id="oltList"></div>
    </section>

    <section id="dash" aria-label="Ringkasan jaringan">
      <h1 class="d-judul">Ringkasan jaringan</h1>
      <p class="d-sub" id="dashSub">Belum ada data.</p>
      <div id="dashIsi"></div>
    </section>
  </main>

  <footer id="status">
    <div id="stat"></div>
    <div id="jejak"><i class="tt kosong"></i>Belum disimpan</div>
    <label id="otoSimpan" title="Simpan otomatis 1,2 detik setelah berhenti mengubah">
      <input type="checkbox" checked onchange="toggleOtomatis(this)"> simpan otomatis
    </label>
    <div class="petunjuk">Spasi + seret = geser &nbsp;·&nbsp; Gulir = zoom &nbsp;·&nbsp; Klik-kanan pada splice = hapus</div>
  </footer>
</div>

<div id="fMenu" role="menu" aria-label="Tindakan feeder"></div>

<div id="splitterMenu" role="dialog" aria-label="Pengaturan splitter">
  <div class="sm-title">Pengaturan splitter</div>
  <div class="sm-sub" id="smSub">ODP-1</div>

  <label class="sm-label" for="smNama">Nama</label>
  <input id="smNama" type="text" maxlength="28" placeholder="MINIMALIST ODP">
  <label class="sm-label" for="smAlamat">Alamat</label>
  <input id="smAlamat" type="text" maxlength="60" placeholder="Perumahan Griya … Blok I 33">
  <label class="sm-label" for="smKoor">Koordinat <span style="color:var(--dim);text-transform:none;letter-spacing:0">— boleh tempel tautan Google Maps</span></label>
  <div class="sm-koor">
    <input id="smKoor" type="text" maxlength="300" placeholder="-6.98582, 107.63471  atau  tempel tautan Maps">
    <button onclick="bukaDiMaps()" title="Buka lokasi di Google Maps">↗</button>
  </div>

  <label class="sm-label" for="smFeeder">Feeder</label>
  <select id="smFeeder" onchange="pindahFeederODP(this.value)"></select>

  <label class="sm-label">Splitter bertingkat</label>
  <div id="smTahap"></div>
  <button class="sm-tambah" onclick="tambahTahap()">Tambah splitter</button>

  <button class="sm-ok" onclick="simpanNama()">Simpan</button>
  <button class="sm-ok" style="background:var(--tosca)" onclick="bukaInfoODP()">Rincian jalur &amp; daya</button>
  <button class="sm-ok" style="background:var(--ungu)" onclick="bukaClosure()">Lihat closure</button>
  <button class="sm-ok" style="background:var(--jingga);color:#1B1005" onclick="fokusBoxMenu()">Fokus ODP ini</button>
  <button class="sm-ok" style="background:var(--merah)" onclick="hapusODPmenu()">Hapus ODP ini</button>
  <button class="sm-cancel" onclick="hideSplitterMenu()">Tutup</button>
</div>

<div id="pjWrap" role="dialog" aria-label="Proyek tersimpan">
  <div id="pjBox">
    <div id="pjHead">
      <span>Proyek tersimpan</span>
      <div>
        <button class="cl-btn" onclick="proyekBaru()">Proyek baru</button>
        <button class="cl-btn" onclick="unduhJSON()">Unduh JSON</button>
        <button class="cl-btn" onclick="document.getElementById('fileJSON').click()">Muat JSON</button>
        <button class="cl-btn" style="background:var(--merah);color:#fff" onclick="tutupProyekPanel()">Tutup</button>
      </div>
    </div>
    <div id="pjList"></div>
  </div>
</div>
<input type="file" id="fileJSON" accept=".json" style="display:none" onchange="unggahJSON(this)">

<div id="agWrap" role="dialog" aria-label="Anggaran daya optik">
  <div id="agBox">
    <div id="agHead">
      <div><b>Anggaran daya optik</b><span>Daya tiap ODP dihitung dari SFP sampai port keluarnya</span></div>
      <button class="cl-btn" style="background:var(--merah);color:#fff" onclick="tutupAnggaran()">Tutup</button>
    </div>
    <div class="ag-form">
      <label>Redaman serat<input id="agSerat" type="number" step="0.01"><i>dB/km</i></label>
      <label>Rugi splice<input id="agSplice" type="number" step="0.01"><i>dB</i></label>
      <label>Rugi konektor<input id="agKonektor" type="number" step="0.05"><i>dB</i></label>
      <label>Konektor sisi OLT<input id="agKonOlt" type="number" step="1" min="0"><i>buah</i></label>
      <label>Jarak OLT → pangkal<input id="agJarakOlt" type="number" step="10" min="0"><i>m</i></label>
      <label>Cadangan<input id="agCadangan" type="number" step="0.5" min="0"><i>dB</i></label>
      <label>Batas baik<input id="agBaik" type="number" step="0.5"><i>dBm</i></label>
      <label>Batas kritis<input id="agKritis" type="number" step="0.5"><i>dBm</i></label>
      <span class="ag-ket">Bawaan: serat 0,35 dB/km (1310 nm) · splice fusi 0,1 dB · konektor/barel SC-APC 0,5 dB.
      Setiap core masuk ke splitter selalu lewat konektor (barel) — tidak ada sambungan core-ke-splitter
      yang bebas rugi, sehingga rugi konektor dihitung di setiap titik masuk ODP, bukan cuma pada kabel jumper.
      Ambang mutu mengikuti GPON kelas B+: baik ≥ −22 dBm, kritis di bawah −27 dBm.
      Isi <b>Cadangan</b> 2–3 dB kalau ingin memperhitungkan penuaan serat dan perbaikan di kemudian hari.
      Daya awal tiap jalur diambil dari <b>port OLT</b> yang ditugaskan ke feedernya — atur di tampilan Manajemen OLT.</span>
      <button class="tbtn" onclick="simpanAnggaran()">Terapkan</button>
    </div>
    <div id="agIsi"></div>
  </div>
</div>

<div id="inWrap" role="dialog" aria-label="Rincian jalur ODP">
  <div id="inBox">
    <div id="inHead">
      <div><b id="inJudul">ODP</b><span id="inSub"></span></div>
      <button class="cl-btn" style="background:var(--merah);color:#fff" onclick="tutupInfoODP()">Tutup</button>
    </div>
    <div id="inIsi"></div>
  </div>
</div>

<div id="jbWrap" role="dialog" aria-label="Pemetaan core join box">
  <div id="jbBox">
    <div id="jbHead">
      <div><b id="jbJudul">Pemetaan core</b><span id="jbSub"></span></div>
      <div>
        <button class="cl-btn" onclick="petaLurus(fMenuId)">Sambung lurus</button>
        <button class="cl-btn" style="background:var(--merah);color:#fff" onclick="tutupPetaJoin()">Tutup</button>
      </div>
    </div>
    <div id="jbIsi"></div>
  </div>
</div>

<div id="closureWrap" role="dialog" aria-label="Diagram closure">
  <div id="closureBox">
    <div id="closureHead">
      <span id="closureTitle">Closure</span>
      <div>
        <button class="cl-btn" onclick="unduhClosure()">Unduh PNG</button>
        <button class="cl-btn" style="background:var(--merah);color:#fff" onclick="tutupClosure()">Tutup</button>
      </div>
    </div>
    <div id="closureBody"></div>
  </div>
</div>

<script>

    const canvas = document.getElementById('myCanvas');
    const ctx = canvas.getContext('2d');

    // Urutan warna core standar 12 (biru, jingga, hijau, coklat, abu, putih,
    // merah, hitam, kuning, ungu, merah muda, tosca)
    const CORE_COLORS = [
        { id: 1,  hex: "#0000FF", nama: "Biru"       }, { id: 2,  hex: "#FF8C00", nama: "Orange"     },
        { id: 3,  hex: "#008000", nama: "Hijau"      }, { id: 4,  hex: "#8B4513", nama: "Coklat"     },
        { id: 5,  hex: "#808080", nama: "Abu-abu"    }, { id: 6,  hex: "#c9c9c9", nama: "Putih"      },
        { id: 7,  hex: "#e60000", nama: "Merah"      }, { id: 8,  hex: "#111111", nama: "Hitam"      },
        { id: 9,  hex: "#e6c700", nama: "Kuning"     }, { id: 10, hex: "#8e44ad", nama: "Ungu"       },
        { id: 11, hex: "#ff69b4", nama: "Pink"       }, { id: 12, hex: "#16a085", nama: "Aqua"       }
    ];

    let mode = 'cable', coreCount = 4;
    let scale = 1.0, offsetX = 40, offsetY = 150;
    let isPanning = false, isDragging = false, dragStart = null, lastMousePos = { x: 0, y: 0 };
    let spacebarPressed = false;
    let hoveredConnectorId = null, hoveredLinkId = null;
    let hoverBoxBody = null, hoverBoxHeader = null;
    let dragBox = null, menuBoxId = null;

    // items.boxes = URUTAN slot (index 0 = ODP-1)
    // items.gaps[i] = jarak center-to-center slot i ke slot i+1
    let items = { cables: [], tubes: [], boxes: [], connectors: [], links: [], gaps: [], originX: 0, baseY: 0, baseCableY: 0, opt: null, olts: [], feeders: [], skalaJarak: 'padat', tampilODP: 'lengkap', feederAktif: null };
    let history = [], historyIndex = -1;

    const INFINITY   = 1000000;
    const ODP_SPACING= 350;
    const CUT_GAP    = 60;
    const PORT_SIZE  = 18;
    const OUT_PITCH  = 26;
    const HEADER_H   = 35;
    const BOX_H      = 110;
    const MIN_GAP    = 34;
    const SNAP       = 5;
    const CORE_W     = 5;     // ketebalan core = ketebalan garis splice
    const RASIO_BAWAAN = 4;   // rasio splitter saat baru dibuat (1:4)
    const SPLICE_GAP = 14;    // putus kecil wajib di tiap titik splice
    const STRAIGHT_TOL = 60;  // lepasan sedekat ini dari port dianggap lurus
    const LANE_OFF   = 20;    // ketinggian jalur belok splice di atas core
    const LINK_LANE  = 26;    // jalur jumper antar ODP, di bawah badan ODP

    let nextCableId = 0, nextBoxId = 0, nextConnectorId = 0, nextLinkId = 0, nextTubeId = 0, nextFeederId = 0, nextOltId = 0;

    /* ==================== GEOMETRI ==================== */

    /* ================= TUBE: LAYOUT & TAMPIL ================= */
    // Core dikelompokkan per tube 12. Tube yang dilipat hanya digambar sebagai
    // SATU garis tebal, jadi 24 core (2 tube) tidak memenuhi layar.

    const TUBE_WARNA = ["#0000FF", "#FF8C00", "#008000", "#8B4513", "#808080", "#c9c9c9"];
    const TUBE_NAMA  = ["Biru", "Orange", "Hijau", "Coklat", "Abu-abu", "Putih"];
    // warna penanda feeder (jalur ke desa berbeda)
    const FEEDER_WARNA = ["#e8000d", "#8e44ad", "#0f766e", "#d35400", "#2c3e50", "#c2185b"];

    let fokusCore = null;      // id core yang disorot (null = semua normal)
    let fokusBox  = null;      // id ODP/splitter yang disorot

    /* --------- FEEDER: satu tingkat di atas tube ---------
       Feeder = kabel utama menuju satu arah/desa. Tiap feeder punya
       tube-nya sendiri, dan tiap tube punya core-nya sendiri:
           Feeder (desa)  ->  Tube  ->  Core
    ------------------------------------------------------ */

    /* ================= JOIN BOX / BRANCHING =================
       Feeder bisa bercabang di sebuah join box: feeder induk berjalan
       sekian meter, lalu sebagian core-nya disambung ke kabel cabang
       yang jumlah core-nya boleh berbeda (12 -> 8, 12 -> 12, dst).

       feeder.indukId   : feeder tempat ia bercabang (null = kabel utama)
       feeder.joinJarak : jarak join box dari awal feeder induk (meter)
       feeder.peta      : [{ i: coreId induk, a: coreId anak }, ...]
    ======================================================== */

    function feederOf(tube) { return items.feeders.find(f => f.id === (tube ? tube.feederId : null)); }
    function feederById(id) { return items.feeders.find(f => f.id === id) || null; }
    function anakFeeder(id) { return items.feeders.filter(f => f.indukId === id); }

    // jarak meter -> piksel, mengikuti pilihan skala yang sama dengan ODP
    function skalaPx(m) {
        const v = Math.max(0, m || 0);
        if (items.skalaJarak === 'seragam') return 340;
        if (items.skalaJarak === 'padat')   return 60 + 220 * Math.log10(1 + v / 120);
        return v;
    }

    // titik mendatar tempat sebuah feeder mulai (join box-nya)
    function xMulaiFeeder(f, aman) {
        if (!f) return -INFINITY;
        aman = aman || 0;
        if (aman > 12 || f.indukId === null || f.indukId === undefined) return MARGIN_KIRI;
        const induk = feederById(f.indukId);
        if (!induk) return MARGIN_KIRI;
        const pangkal = xMulaiFeeder(induk, aman + 1);
        return (pangkal === -INFINITY ? MARGIN_KIRI : pangkal) + skalaPx(f.joinJarak);
    }

    function xMulaiCable(cable) { return xMulaiFeeder(feederOf(tubeOf(cable))); }

    // urutan feeder: induk dulu, cabangnya menyusul tepat di bawahnya
    function feederUrut() {
        const hasil = [], sudah = new Set();
        const turun = (f, dalam) => {
            if (sudah.has(f.id) || dalam > 12) return;
            sudah.add(f.id); f._dalam = dalam; hasil.push(f);
            anakFeeder(f.id).forEach(a => turun(a, dalam + 1));
        };
        items.feeders.filter(f => f.indukId === null || f.indukId === undefined
                              || !feederById(f.indukId)).forEach(f => turun(f, 0));
        items.feeders.forEach(f => { if (!sudah.has(f.id)) turun(f, 0); });
        return hasil;
    }
    function feederOfCable(cable) { return feederOf(tubeOf(cable)); }
    function tubeFeeder(fid) { return items.tubes.filter(t => t.feederId === fid); }

    // Data lama (belum punya feeder) otomatis dimasukkan ke satu feeder bawaan
    function pastikanFeeder() {
        if (!items.feeders) items.feeders = [];
        items.feeders.forEach(f => {
            if (f.indukId === undefined) f.indukId = null;
            if (f.joinJarak === undefined) f.joinJarak = 0;
            if (!Array.isArray(f.peta)) f.peta = [];
        });
        const yatim = items.tubes.filter(t => t.feederId === undefined || t.feederId === null);
        if (!yatim.length) return;
        let f = items.feeders[0];
        if (!f) {
            f = { id: nextFeederId++, nama: 'Feeder 1', warna: FEEDER_WARNA[0], lipat: false,
                  sembunyi: false, indukId: null, joinJarak: 0, peta: [] };
            items.feeders.push(f);
        }
        yatim.forEach(t => t.feederId = f.id);
    }

    function tubeOf(cable) { return items.tubes.find(t => t.id === cable.tubeId); }

    // Feeder aktif: null = semua feeder, selain itu hanya feeder terpilih
    function feederLolos(f) {
        if (!f) return false;
        let a = items.feederAktif;
        // kalau feeder yang dipilih sudah tidak ada, anggap "Semua" —
        // supaya lembar kerja tidak pernah tampak kosong tanpa sebab
        if (a !== null && a !== undefined && !items.feeders.some(x => x.id === a)) {
            items.feederAktif = null; a = null;
        }
        return (a === null || a === undefined) ? true : f.id === a;
    }

    function coreTampil(cable) {
        const t = tubeOf(cable); if (!t) return false;
        const f = feederOf(t);
        if (!feederLolos(f)) return false;
        if (f && (f.sembunyi || f.lipat)) return false;
        return !t.sembunyi && !t.lipat;
    }

    function pilihFeeder(id) {
        items.feederAktif = (items.feederAktif === id) ? null : id;
        invalidateLayout(); renderTubePanel();
        if (tabSisi === 'odp') renderDaftarODP();
        draw();
    }

    // Jarak antar core menyempit otomatis kalau yang tampil banyak
    function corePitch() {
        let n = items.cables.filter(c => coreTampil(c)).length;
        items.feeders.forEach(f => {
            if (f.sembunyi || !feederLolos(f)) return;
            if (f.lipat) { n += 1; return; }
            n += tubeFeeder(f.id).filter(t => t.lipat && !t.sembunyi).length;
        });
        if (n <= 6)  return 35;
        if (n <= 12) return 26;
        if (n <= 20) return 20;
        return 16;
    }

    // Peta id core -> y, dihitung ulang setiap kali dibutuhkan
    let _yCache = null, _yKey = '';
    function hitungLayout() {
        pastikanFeeder();
        const key = items.feeders.map(f => (f.lipat ? 'L' : '-') + (f.sembunyi ? 'H' : '-') + f.indukId + ':' + f.joinJarak).join('')
                  + '#' + items.tubes.map(t => t.feederId + (t.lipat ? 'L' : '-') + (t.sembunyi ? 'H' : '-')).join('')
                  + '|' + items.cables.length + '|' + items.baseCableY + '|' + items.feederAktif;
        if (_yCache && _yKey === key) return _yCache;

        const pitch = corePitch();
        const map = {}, lajur = [], pita = [];
        let y = items.baseCableY;

        for (const f of feederUrut()) {
            const tubeF = tubeFeeder(f.id);
            const kabelF = items.cables.filter(c => tubeF.some(t => t.id === c.tubeId));

            if (f.sembunyi || !feederLolos(f)) { kabelF.forEach(c => map[c.id] = null); continue; }

            if (f.lipat) {   // seluruh feeder jadi SATU garis tebal
                kabelF.forEach(c => map[c.id] = y);
                lajur.push({ feeder: f, y: y, lipatFeeder: true });
                pita.push({ feeder: f, atas: y, bawah: y });
                y += pitch + 16;
                continue;
            }

            const atasPita = y;
            for (const t of tubeF) {
                if (t.sembunyi) { items.cables.forEach(c => { if (c.tubeId === t.id) map[c.id] = null; }); continue; }
                if (t.lipat) {
                    items.cables.forEach(c => { if (c.tubeId === t.id) map[c.id] = y; });
                    lajur.push({ feeder: f, tube: t, y: y, lipat: true });
                    y += pitch + 10;
                } else {
                    const isi = items.cables.filter(c => c.tubeId === t.id);
                    lajur.push({ feeder: f, tube: t, y: y, lipat: false,
                                 atas: y, bawah: y + (isi.length - 1) * pitch });
                    for (const c of isi) { map[c.id] = y; y += pitch; }
                    y += 12;   // sela antar tube
                }
            }
            pita.push({ feeder: f, atas: atasPita, bawah: y - 12 });
            y += 20;           // sela antar feeder
        }

        _yCache = { map, lajur, pita, pitch }; _yKey = key;
        return _yCache;
    }
    function invalidateLayout() { _yCache = null; }
    function cableY(cable) {
        const v = hitungLayout().map[cable.id];
        return (v === undefined || v === null) ? -99999 : v;
    }

    function toggleTube(id, apa) {
        const t = items.tubes.find(x => x.id === id);
        if (!t) return;
        t[apa] = !t[apa];
        if (apa === 'sembunyi' && t.sembunyi) t.lipat = true;
        invalidateLayout(); renderTubePanel(); saveState(); draw();
    }
    function semuaTube(lipat) {
        items.tubes.forEach(t => { t.lipat = lipat; t.sembunyi = false; });
        invalidateLayout(); renderTubePanel(); saveState(); draw();
    }
    function setFokus(id) {
        fokusCore = (fokusCore === id) ? null : id;   // klik ulang = batal fokus
        const c = items.cables.find(x => x.id === fokusCore);
        if (c) { const t = tubeOf(c); if (t) { t.lipat = false; t.sembunyi = false; invalidateLayout(); } }
        renderTubePanel(); draw();
    }

    // Kembalikan semua core jadi terang
    function hapusFokus() { fokusCore = null; fokusBox = null; renderTubePanel(); draw(); }

    /* --------- FOKUS SATU ODP / SPLITTER ---------
       Semua core yang TIDAK tersambung ke ODP terpilih diredupkan,
       begitu juga splicing, jumper, dan ODP lain.
    ---------------------------------------------- */

    function coreMilikBox(boxId) {
        const set = new Set();
        items.connectors.forEach(c => { if (c.boxId === boxId) set.add(c.cableId); });
        return set;
    }
    let _setFokusBox = new Set();
    function segarkanFokusBox() { _setFokusBox = fokusBox !== null ? coreMilikBox(fokusBox) : new Set(); }

    function setFokusBox(id) {
        fokusBox = (fokusBox === id) ? null : id;
        if (fokusBox !== null) {
            fokusCore = null;
            // buka tube/feeder yang memuat core ODP ini supaya kelihatan
            coreMilikBox(fokusBox).forEach(cid => {
                const cb = items.cables.find(c => c.id === cid);
                const t = tubeOf(cb); if (t) { t.lipat = false; t.sembunyi = false; }
                const f = feederOf(t); if (f) { f.lipat = false; f.sembunyi = false; }
            });
            invalidateLayout();
        }
        segarkanFokusBox();
        renderTubePanel(); draw();
    }

    function fokusBoxMenu() { const id = menuBoxId; hideSplitterMenu(); setFokusBox(id); }

    // true kalau objek harus digambar terang
    function terangCore(cableId) {
        if (fokusBox !== null) return _setFokusBox.has(cableId);
        if (fokusCore !== null) return fokusCore === cableId;
        return true;
    }
    function terangBox(boxId) { return fokusBox === null || fokusBox === boxId; }

    function spliceCount(cableId) { return items.connectors.filter(c => c.cableId === cableId).length; }

    /* Mode RINGKAS: kotak menyusut jadi kartu sempit tanpa deretan port.
       Untuk puluhan ODP, inilah yang benar-benar memangkas bentangan —
       jarak boleh dimampatkan sampai nol, lebar kotak tetap batasnya. */
    function ringkas() { return items.tampilODP === 'ringkas'; }

    function boxWidth(n, nama, rantai) {
        if (ringkas()) return 116;
        const lebarBadge = ((rantai || '1:4').length) * 6.6 + 26;
        const teks = (nama || "MINIMALIST ODP").length * 8.2 + lebarBadge + 40;
        return Math.round(Math.max(220, teks, 110 + n * outPitch(n) + 20 + (rantai || '').split('›').length * 7));
    }

    function ubahTampilODP(v) {
        items.tampilODP = v;
        items.boxes.forEach(b => segarkanBox(b));
        relayout(); saveState(); draw();
    }
    function centerOf(b) { return b.x + b.w / 2; }
    function minGapBetween(a, b) { return (a.w + b.w) / 2 + MIN_GAP; }

    /* ============ SPLITTER BERTINGKAT DALAM SATU ODP ============
       box.tahap = [{ r, dari, dariPort }, ...]
         dari = -1  -> disuplai port IN ODP
         dari =  i  -> disuplai keluaran ke-dariPort dari tahap ke-i
       Keluaran yang tidak dipakai tahap lain menjadi port fisik ODP.
       box.numOutputs tetap dijaga = jumlah port bebas, supaya seluruh
       mesin splice/jumper yang lama tidak perlu diubah.
    ============================================================ */

    function tahapDari(box) {
        if (!box.tahap || !box.tahap.length)
            box.tahap = [{ r: box.numOutputs || RASIO_BAWAAN, dari: -1, dariPort: 0 }];
        return box.tahap;
    }

    function portBebas(box) {
        const T = tahapDari(box);
        const dipakai = new Set();
        T.forEach(t => { if (t.dari >= 0) dipakai.add(t.dari + ':' + t.dariPort); });
        const out = [];
        T.forEach((t, i) => {
            for (let p = 0; p < t.r; p++)
                if (!dipakai.has(i + ':' + p))
                    out.push({ tahap: i, port: p, label: 'S' + (i + 1) + '-' + (p + 1) });
        });
        return out;
    }

    function rantaiTeks(box) { return tahapDari(box).map(t => '1:' + t.r).join('›'); }

    /* --------- WARNA MENURUT RASIO SPLITTER ---------
       Tiap rasio punya warnanya sendiri, dipakai konsisten di port kanvas,
       segitiga pada diagram closure, dan lencana tahap di popup. Jadi
       sekali lihat sudah ketahuan port itu keluaran 1:2, 1:4, atau 1:8.
    ------------------------------------------------ */
    const WARNA_RASIO = {
        2:  { isi: '#1FA37A', tepi: '#0E6B4E', nama: 'Hijau'  },
        4:  { isi: '#2F6BE0', tepi: '#1B4693', nama: 'Biru'   },
        8:  { isi: '#E8862B', tepi: '#9C5511', nama: 'Orange' },
        16: { isi: '#8B5CF6', tepi: '#5B32C0', nama: 'Ungu'   },
        32: { isi: '#D9455A', tepi: '#8F202F', nama: 'Merah'  }
    };
    const WARNA_LAIN = { isi: '#7E93AB', tepi: '#4A5B6F', nama: 'Abu' };
    function warnaRasio(r) { return WARNA_RASIO[r] || WARNA_LAIN; }

    // Geser terang/gelap sebuah warna. Dipakai agar dua tahap dengan rasio
    // sama (mis. 1:4 › 1:4) tetap bisa dibedakan: warna dasarnya sama,
    // tingkat terangnya berbeda.
    function geserTerang(hex, f) {
        const n = parseInt(hex.slice(1), 16);
        const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v =>
            Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)))));
        return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
    }

    // warna port: rona dari rasio, tingkat terang dari urutan tahap
    const LANGKAH_TAHAP = [0, 0.34, -0.28, 0.6, -0.48];
    function warnaPort(box, tahapIdx) {
        const T = tahapDari(box);
        const t = T[tahapIdx];
        const dasar = warnaRasio(t ? t.r : null);
        // hanya digeser kalau ada tahap lain berasio sama — kalau rasionya
        // sudah berbeda, warna murni lebih mudah dikenali
        const kembar = T.filter(x => t && x.r === t.r).length > 1;
        if (!kembar) return dasar;
        const urut = T.filter(x => t && x.r === t.r).indexOf(t);
        const f = LANGKAH_TAHAP[urut % LANGKAH_TAHAP.length];
        return { isi: geserTerang(dasar.isi, f), tepi: dasar.tepi, nama: dasar.nama };
    }

    // rasio tahap asal sebuah port keluaran
    function rasioPort(box, idx) {
        const b = portBebas(box)[idx];
        if (!b) return null;
        const t = tahapDari(box)[b.tahap];
        return t ? t.r : null;
    }
    // rasio tahap yang disuplai port IN
    function rasioMasuk(box) {
        const t = tahapDari(box).find(x => x.dari === -1);
        return t ? t.r : null;
    }

    function segarkanBox(box) {
        box.numOutputs = portBebas(box).length;
        box.w = lebarBox(box);
    }

    // Jarak antar port menyempit otomatis kalau port bebas banyak,
    // supaya ODP dengan splitter bertingkat tidak melebar berlebihan.
    function outPitch(n) { return n <= 8 ? 26 : n <= 14 ? 18 : n <= 24 ? 13 : 10; }

    /* --------- TAHAP AKHIR DIRINGKAS ---------
       Tahap yang keluarannya tidak menyuplai splitter lain adalah tujuan
       pelanggan lewat drop cable. Portnya tidak perlu dipetakan satu per
       satu, jadi digambar sebagai satu blok padat berlabel jumlahnya.
       Berlaku otomatis untuk 1:8 ke atas; bisa dipaksa lewat t.ringkas.
    ------------------------------------------ */
    /* Blok drop berlebar TETAP, tidak peduli 1:8 atau 1:32. Portnya memang
       tidak dipetakan, jadi jumlahnya cukup ditulis pada labelnya — kotak
       ODP tidak perlu ikut melebar. */
    const LEBAR_BLOK = 46, PAD_RINGKAS = 7, SELA_GRUP = 8;

    function tahapPunyaAnak(box, i) { return tahapDari(box).some(t => t.dari === i); }

    function tahapRingkas(box, i) {
        const t = tahapDari(box)[i];
        if (!t) return false;
        if (t.ringkas !== undefined) return t.ringkas;      // dipaksa pengguna
        return !tahapPunyaAnak(box, i) && t.r >= 8;         // aturan bawaan
    }

    /* Susunan port: mengembalikan posisi mendatar tiap port (relatif tepi
       kiri area port) beserta kelompoknya, supaya penggambaran, lebar
       kotak, dan getPortPos memakai hitungan yang persis sama. */
    function tataPort(box) {
        const bebas = portBebas(box), T = tahapDari(box);
        const nLebar = bebas.filter(f => !tahapRingkas(box, f.tahap)).length;
        const pitchN = outPitch(Math.max(1, nLebar));
        const pos = [], grup = [];
        let x = 0, tahapLalu = null;

        // jumlah port bebas per tahap, untuk membagi lebar blok yang tetap
        const isiTahap = {};
        bebas.forEach(f => isiTahap[f.tahap] = (isiTahap[f.tahap] || 0) + 1);

        bebas.forEach((f, i) => {
            const ring = tahapRingkas(box, f.tahap);
            if (tahapLalu !== null && f.tahap !== tahapLalu) {
                const g = grup[grup.length - 1];
                if (g.ring) x += PAD_RINGKAS;
                x += SELA_GRUP;
            }
            if (f.tahap !== tahapLalu) {
                if (ring) x += PAD_RINGKAS;
                grup.push({ tahap: f.tahap, ring, r: T[f.tahap] ? T[f.tahap].r : 0, x0: x, n: 0 });
            }
            const pitch = ring ? (LEBAR_BLOK / isiTahap[f.tahap]) : pitchN;
            pos.push(x + pitch / 2);
            x += pitch;
            const g = grup[grup.length - 1];
            g.n++; g.x1 = x;
            tahapLalu = f.tahap;
        });
        const gAkhir = grup[grup.length - 1];
        if (gAkhir && gAkhir.ring) x += PAD_RINGKAS;

        return { pos, grup, lebar: x, pitchN };
    }

    function lebarBox(box) {
        const rantai = rantaiTeks(box);
        const lebarBadge = rantai.length * 6.6 + 26;
        const teks = (box.nama || "MINIMALIST ODP").length * 8.2 + lebarBadge + 40;
        return Math.round(Math.max(220, teks, 110 + tataPort(box).lebar + 20));
    }

    /* Ubah susunan tahap sambil MEMPERTAHANKAN splicing yang sudah ada.
       portIdx menunjuk urutan pada daftar port bebas, dan urutan itu bisa
       bergeser saat tahap ditambah/dihapus — jadi tiap sambungan dikenali
       dulu sebagai 'tahap:port', lalu dipetakan ke urutan yang baru. */
    function ubahTahap(box, kerjakan) {
        const sebelum = portBebas(box);
        const kunci = f => f.tahap + ':' + f.port;
        const cKunci = new Map(), lKunci = new Map();

        items.connectors.forEach(c => {
            if (c.boxId === box.id && c.portType === 'out' && sebelum[c.portIdx])
                cKunci.set(c.id, kunci(sebelum[c.portIdx]));
        });
        items.links.forEach(l => {
            if (l.aBoxId === box.id && l.aType === 'out' && sebelum[l.aIdx]) lKunci.set(l.id + ':a', kunci(sebelum[l.aIdx]));
            if (l.bBoxId === box.id && l.bType === 'out' && sebelum[l.bIdx]) lKunci.set(l.id + ':b', kunci(sebelum[l.bIdx]));
        });

        kerjakan();

        const sesudah = portBebas(box);
        const cari = k => (k == null ? -1 : sesudah.findIndex(f => kunci(f) === k));

        items.connectors = items.connectors.filter(c => {
            if (c.boxId !== box.id || c.portType !== 'out') return true;
            const ni = cari(cKunci.get(c.id));
            if (ni < 0) return false;          // port ikut terpakai tahap lain
            c.portIdx = ni; return true;
        });
        items.links = items.links.filter(l => {
            let simpan = true;
            if (l.aBoxId === box.id && l.aType === 'out') { const ni = cari(lKunci.get(l.id + ':a')); if (ni < 0) simpan = false; else l.aIdx = ni; }
            if (l.bBoxId === box.id && l.bType === 'out') { const ni = cari(lKunci.get(l.id + ':b')); if (ni < 0) simpan = false; else l.bIdx = ni; }
            return simpan;
        });

        segarkanBox(box); relayout();
    }

    function getPortPos(box, type, idx = 0) {
        const y = box.y + box.h;
        if (type === 'in') return { x: box.x + (ringkas() ? 22 : 40), y: y };
        if (ringkas()) return { x: box.x + box.w - 26, y: y };
        const tt = tataPort(box);
        const startX = box.x + box.w - 20 - tt.lebar;
        return { x: startX + (tt.pos[idx] !== undefined ? tt.pos[idx] : 0), y: y };
    }

    function getPortOfConn(conn) {
        const box = items.boxes.find(b => b.id === conn.boxId);
        if (!box) return null;
        if (conn.portType === 'out' && conn.portIdx >= box.numOutputs) return null;
        return getPortPos(box, conn.portType, conn.portIdx);
    }
    // titik potong di core: default lurus di bawah port, atau bebas kalau conn.tx diisi
    function getCutX(conn) {
        const p = getPortOfConn(conn);
        if (!p) return null;
        return (conn.tx === undefined || conn.tx === null) ? p.x : conn.tx;
    }
    // jalur splice: lurus kalau sejajar, berkelok kalau titik potong bergeser
    function connPath(conn) {
        const p = getPortOfConn(conn);
        const cable = items.cables.find(c => c.id === conn.cableId);
        if (!p || !cable) return null;
        const cx = getCutX(conn);
        const cy = cableY(cable);
        if (Math.abs(cx - p.x) < 1) return [{ x: p.x, y: p.y }, { x: p.x, y: cy }];
        // jalur mendatar ditaruh di sela antara core tujuan dan core tepat di atasnya
        const above = items.cables.reduce((m, c) => { const y = cableY(c); return (y < cy && y > m) ? y : m; }, -Infinity);
        const hi = (above === -Infinity) ? p.y + 12 : above + 12;
        const lo = cy - 8;
        let lane = cy - LANE_OFF - (conn.id % 3) * 5;
        lane = Math.max(hi, Math.min(lo, lane));
        if (lane < p.y + 10) lane = (p.y + cy) / 2;
        return [{ x: p.x, y: p.y }, { x: p.x, y: lane }, { x: cx, y: lane }, { x: cx, y: cy }];
    }
    function validConnectors() { return items.connectors.filter(c => getPortOfConn(c) !== null); }

    /* ==================== JUMPER ANTAR ODP ==================== */

    function linkPath(link) {
        const ba = items.boxes.find(b => b.id === link.aBoxId);
        const bb = items.boxes.find(b => b.id === link.bBoxId);
        if (!ba || !bb) return null;
        if (link.aType === 'out' && link.aIdx >= ba.numOutputs) return null;
        if (link.bType === 'out' && link.bIdx >= bb.numOutputs) return null;
        const a = getPortPos(ba, link.aType, link.aIdx);
        const b = getPortPos(bb, link.bType, link.bIdx);

        // Lorong jumper dihitung dari posisi PORT-nya sendiri, bukan dari
        // items.baseY — sejak ODP dipisah per feeder, tiap baris punya y
        // sendiri dan patokan lama membuat jalurnya melompat ke atas kotak.
        const dasar = Math.max(a.y, b.y);
        let lane = dasar + LINK_LANE + (link.lane || 0) * 9;

        // jangan menembus core terdekat di bawahnya
        const bawah = items.cables.filter(coreTampil).map(cableY).filter(y => y > dasar + 6);
        const batas = bawah.length ? Math.min(...bawah) - 12 : Infinity;
        if (lane > batas) lane = Math.max(dasar + 12, batas);

        return [a, { x: a.x, y: lane }, { x: b.x, y: lane }, b];
    }
    function validLinks() { return items.links.filter(l => linkPath(l) !== null); }

    function distToPath(pts, w) {
        let best = Infinity;
        for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1];
            const dx = b.x - a.x, dy = b.y - a.y;
            const L2 = dx * dx + dy * dy;
            let t = L2 ? ((w.x - a.x) * dx + (w.y - a.y) * dy) / L2 : 0;
            t = Math.max(0, Math.min(1, t));
            best = Math.min(best, Math.hypot(w.x - (a.x + t * dx), w.y - (a.y + t * dy)));
        }
        return best;
    }

    /* ============ LAYOUT SLOT: posisi dihitung dari urutan + jarak ============ */

    /* --------- SKALA JARAK TAMPILAN ---------
       items.gaps selalu menyimpan jarak SEBENARNYA dalam meter.
       Yang diubah hanya cara menggambarnya, supaya puluhan ODP tidak
       membentang berkilo-kilometer di layar.
         nyata   : 1 px = 1 m (apa adanya)
         padat   : dimampatkan secara logaritmik — urutan dan
                   perbandingan panjang tetap terbaca, tapi ruas jauh
                   tidak lagi menelan seluruh layar
         seragam : semua ruas sama panjang, murni untuk membaca urutan
    ----------------------------------------- */
    /* ========== ODP MILIK FEEDER ==========
       Tiap ODP menempel pada satu feeder (box.feederId) dan jaraknya dari
       ODP sebelumnya disimpan pada dirinya sendiri (box.jarak, meter).
       Dengan begitu tiap feeder punya barisnya sendiri: memilih Feeder 2
       benar-benar memisahkan lembar kerjanya dari Feeder 1.
    ====================================== */

    /* ========== BATAS LEMBAR KERJA ==========
       Kanvas diperlakukan seperti lembar dokumen: semua bermula dari tepi
       kiri, dan core berhenti sedikit setelah ODP terakhir — tidak lagi
       membentang tak berujung ke dua arah.
    ======================================== */
    const MARGIN_KIRI = 90;    // jarak dari tepi kiri lembar
    const EKOR_KANAN  = 260;   // sisa core setelah ODP terakhir

    function xDokAwal() { return MARGIN_KIRI; }

    function xDokAkhir() {
        const B = items.boxes.filter(boxTampil);
        let ujung = xDokAwal() + 700;
        if (B.length) ujung = Math.max(...B.map(b => b.x + b.w)) + EKOR_KANAN;
        // cabang yang joinnya jauh juga harus tercakup
        items.feeders.forEach(f => {
            if (!feederLolos(f)) return;
            const xm = xMulaiFeeder(f);
            if (xm > -INFINITY) ujung = Math.max(ujung, xm + EKOR_KANAN);
        });
        return ujung;
    }

    // titik awal baris ODP sebuah feeder
    function xAwalBaris(f) {
        if (!f || f.indukId === null || f.indukId === undefined) return xDokAwal();
        const xm = xMulaiFeeder(f);
        return (xm === -INFINITY ? xDokAwal() : xm + 40);
    }

    function boxFeeder(fid) { return items.boxes.filter(b => b.feederId === fid); }
    function boxTampil(box) {
        const a = items.feederAktif;
        if (a === null || a === undefined) return true;
        return box.feederId === a;
    }

    /* Data lama memakai items.gaps (satu barisan untuk semua ODP).
       Dipindahkan sekali ke box.feederId + box.jarak. */
    function migrasiJarak() {
        if (!items.boxes.length) { items.gaps = []; return; }
        const perlu = items.boxes.some(b => b.feederId === undefined || b.jarak === undefined);
        if (!perlu) return;
        const fid = items.feeders.length ? items.feeders[0].id : null;
        items.boxes.forEach((b, i) => {
            if (b.feederId === undefined) b.feederId = fid;
            if (b.jarak === undefined) b.jarak = (i === 0) ? 0 : ((items.gaps && items.gaps[i - 1]) || ODP_SPACING);
        });
        items.gaps = [];
    }

    function gapTampilAntar(prev, cur) {
        const g = cur.jarak || 0;
        const mg = minGapBetween(prev, cur);
        if (items.skalaJarak === 'seragam') return mg + 10;
        if (items.skalaJarak === 'padat')   return mg + 70 * Math.log10(1 + g / 200);
        return Math.max(mg, g);
    }

    function relayout() {
        pastikanFeeder(); migrasiJarak();
        if (!items.boxes.length) return;
        const L = hitungLayout();
        const pita = {}; (L.pita || []).forEach(p => pita[p.feeder.id] = p);

        items.feeders.forEach(f => {
            const daftar = boxFeeder(f.id);
            if (!daftar.length) return;
            // baris ODP duduk tepat di atas pita core feedernya sendiri
            const p = pita[f.id];
            const yBaris = Math.round((p ? p.atas : items.baseCableY) - BOX_H - 74);
            // gapTampilAntar mengukur jarak antar TITIK TENGAH, jadi hitungan
            // harus berbasis titik tengah — kalau lebar kotak ditambahkan lagi
            // di sini, jaraknya terhitung dua kali dan ODP jadi renggang.
            let c = xAwalBaris(f) + daftar[0].w / 2;
            daftar.forEach((b, i) => {
                if (i > 0) c += gapTampilAntar(daftar[i - 1], b);
                b.x = c - b.w / 2;
                b.y = yBaris;
            });
        });

        // ODP yang feedernya sudah terhapus tetap diberi tempat
        const yatim = items.boxes.filter(b => !items.feeders.some(f => f.id === b.feederId));
        let cy = xDokAwal() + (yatim.length ? yatim[0].w / 2 : 0);
        yatim.forEach((b, i) => {
            if (i > 0) cy += gapTampilAntar(yatim[i - 1], b);
            b.x = cy - b.w / 2; b.y = items.baseY;
        });
    }

    /* ============ SEGMEN KABEL (dihitung ulang, sisa core dibuang) ============ */

    // MODEL POTONGAN
    // Core dibagi oleh titik-titik splice. Untuk tiap ruas dilihat siapa pemiliknya:
    //   titik kiri berarah 'right'  -> ruas milik titik kiri
    //   titik kanan berarah 'left'  -> ruas milik titik kanan
    // - tidak ada pemilik      -> ruas mati, dibuang seluruhnya (sisa core di tengah)
    // - dimiliki kedua ujung   -> core utuh, kedua ujung tersambung
    // - dimiliki satu ujung    -> core utuh, tapi diberi putus kecil di titik splice
    //                             lawannya, karena core tidak boleh menembus splice
    function computeSegments(cable, conns) {
        const pts = [];
        for (const c of conns) {
            if (c.cableId !== cable.id) continue;
            const p = getCutX(c);
            if (p === null) continue;
            pts.push({ x: p, dir: c.dir || 'right' });
        }
        if (!pts.length) return [{ x1: -INFINITY, x2: INFINITY }];
        pts.sort((a, b) => a.x - b.x);

        const gaps = [];

        // ujung kiri
        if (pts[0].dir !== 'left') gaps.push([pts[0].x - CUT_GAP, pts[0].x]);

        // ruas antar titik splice
        for (let i = 0; i < pts.length - 1; i++) {
            const L = pts[i], R = pts[i + 1];
            const span = R.x - L.x;
            const ownedByL = (L.dir === 'right');
            const ownedByR = (R.dir === 'left');
            const g = Math.min(SPLICE_GAP, span * 0.6);
            if (!ownedByL && !ownedByR) gaps.push([L.x, R.x]);          // ruas mati
            else if (ownedByL && !ownedByR) gaps.push([R.x - g, R.x]);  // putus di sisi kanan
            else if (!ownedByL && ownedByR) gaps.push([L.x, L.x + g]);  // putus di sisi kiri
            // dimiliki keduanya -> tanpa putus
        }

        // ujung kanan
        const last = pts[pts.length - 1];
        if (last.dir !== 'right') gaps.push([last.x, last.x + CUT_GAP]);

        gaps.sort((a, b) => a[0] - b[0]);
        const merged = [];
        for (const g of gaps) {
            const l = merged[merged.length - 1];
            if (l && g[0] <= l[1]) l[1] = Math.max(l[1], g[1]);
            else merged.push([g[0], g[1]]);
        }

        const segs = [];
        let cur = -INFINITY;
        for (const m of merged) {
            if (m[0] > cur) segs.push({ x1: cur, x2: m[0] });
            cur = Math.max(cur, m[1]);
        }
        segs.push({ x1: cur, x2: INFINITY });
        return segs;
    }
    function getCableSegments(cable) { return computeSegments(cable, items.connectors); }

    function cableHitAt(w) {
        for (const cable of items.cables) {
            if (!coreTampil(cable)) continue;
            if (Math.abs(w.y - cableY(cable)) > 12 / scale) continue;
            const xm = Math.max(xDokAwal(), xMulaiCable(cable)), xa = xDokAkhir();
            for (const s of getCableSegments(cable))
                if (w.x >= Math.max(s.x1, xm) && w.x <= Math.min(s.x2, xa)) return cable;
        }
        return null;
    }
    function portTaken(boxId, portType, portIdx) {
        return items.connectors.some(c => c.boxId === boxId && c.portType === portType && c.portIdx === portIdx)
            || items.links.some(l => (l.aBoxId === boxId && l.aType === portType && l.aIdx === portIdx)
                                  || (l.bBoxId === boxId && l.bType === portType && l.bIdx === portIdx));
    }

    /* ==================== HISTORY ==================== */

    function saveState() {
        historyIndex++;
        history = history.slice(0, historyIndex);
        history.push(JSON.parse(JSON.stringify(items)));
        updateHistoryButtons();
        if (tampilan === 'ringkasan') renderDash();
        if (tabSisi === 'odp') renderDaftarODP();
        if (historyIndex > 0 && typeof tandaiBerubah === 'function') tandaiBerubah();
    }
    function undo() { if (historyIndex > 0) { historyIndex--; items = JSON.parse(JSON.stringify(history[historyIndex])); invalidateLayout(); segarkanFokusBox(); renderTubePanel(); draw(); updateHistoryButtons(); } }
    function redo() { if (historyIndex < history.length - 1) { historyIndex++; items = JSON.parse(JSON.stringify(history[historyIndex])); invalidateLayout(); segarkanFokusBox(); renderTubePanel(); draw(); updateHistoryButtons(); } }
    function updateHistoryButtons() {
        document.getElementById('btnUndo').disabled = historyIndex <= 0;
        document.getElementById('btnRedo').disabled = historyIndex >= history.length - 1;
    }

    function resize() {
        const kotak = document.getElementById('main').getBoundingClientRect();
        canvas.width = Math.max(320, Math.floor(kotak.width));
        canvas.height = Math.max(240, Math.floor(kotak.height));
        draw();
    }
    window.addEventListener('resize', resize);
    new ResizeObserver(() => resize()).observe(document.getElementById('main'));
    resize();

    function setMode(m) {
        mode = m;
        ['btnCable','btnBox','btnConnect'].forEach(id => document.getElementById(id).classList.remove('active'));
        document.getElementById(m === 'cable' ? 'btnCable' : m === 'box' ? 'btnBox' : 'btnConnect').classList.add('active');
    }
    function setCoreCount(n) { coreCount = n; }
    function toWorld(x, y) {
        const r = canvas.getBoundingClientRect();
        return { x: (x - r.left - offsetX) / scale, y: (y - r.top - offsetY) / scale };
    }
    function keKanvas(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

    function headerHit(w) {
        for (const b of items.boxes)
            if (boxTampil(b) && w.x >= b.x && w.x <= b.x + b.w && w.y >= b.y && w.y <= b.y + HEADER_H) return b;
        return null;
    }
    function bodyHit(w) {
        for (const b of items.boxes)
            if (boxTampil(b) && w.x >= b.x && w.x <= b.x + b.w && w.y > b.y + HEADER_H && w.y < b.y + b.h - 22) return b;
        return null;
    }

    /* ==================== MENU SPLITTER ==================== */

    const menuEl = document.getElementById('splitterMenu');

    function showSplitterMenu(box, clientX, clientY) {
        menuBoxId = box.id;
        document.getElementById('smSub').textContent =
            'ODP-' + (boxFeeder(box.feederId).indexOf(box) + 1) + ' — ' + rantaiTeks(box)
            + ' · ' + box.numOutputs + ' port';
        document.getElementById('smNama').value = box.nama || '';
        document.getElementById('smAlamat').value = box.alamat || '';
        document.getElementById('smKoor').value = box.koor || '';
        renderTahap();
        menuEl.style.display = 'block';
        menuEl.style.left = Math.max(8, Math.min(clientX, window.innerWidth - menuEl.offsetWidth - 10)) + 'px';
        menuEl.style.top  = Math.max(8, Math.min(clientY, window.innerHeight - menuEl.offsetHeight - 10)) + 'px';
    }
    /* --------- KOORDINAT ---------
       Menerima ketikan biasa maupun tautan Google Maps. Bentuk yang
       dikenali:
         -6.98582, 107.63471
         https://maps.google.com/maps?q=-6.98582,107.63471
         https://www.google.com/maps/@-6.98582,107.63471,17z
         https://www.google.com/maps/place/…/@-6.98582,107.63471,17z
         …!3d-6.98582!4d107.63471
         https://maps.app.goo.gl/xxxx   -> tidak bisa diurai (tautan pendek)
    ------------------------------- */
    function uraiKoordinat(teks) {
        const t = String(teks || '').trim();
        if (!t) return { ok: true, nilai: null };

        const sah = (la, ln) => isFinite(la) && isFinite(ln)
                             && Math.abs(la) <= 90 && Math.abs(ln) <= 180;
        const rapi = (la, ln) => ({ ok: true, nilai: (+la).toFixed(6).replace(/\.?0+$/, '')
                                                 + ', ' + (+ln).toFixed(6).replace(/\.?0+$/, '') });

        let m;
        // !3d<lat>!4d<lng> — paling tepat, dipakai pada tautan tempat
        if ((m = t.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/)) && sah(+m[1], +m[2])) return rapi(m[1], m[2]);
        // ?q=<lat>,<lng>  atau  &query=<lat>,<lng>
        if ((m = t.match(/[?&](?:q|query|ll|daddr)=(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/i)) && sah(+m[1], +m[2])) return rapi(m[1], m[2]);
        // /@<lat>,<lng>
        if ((m = t.match(/@(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/)) && sah(+m[1], +m[2])) return rapi(m[1], m[2]);
        // ketikan biasa
        if ((m = t.match(/^\s*(-?\d+\.?\d*)\s*[,;\s]\s*(-?\d+\.?\d*)\s*$/)) && sah(+m[1], +m[2])) return rapi(m[1], m[2]);

        if (/^https?:\/\//i.test(t)) {
            return { ok: false, pesan: /goo\.gl|maps\.app/i.test(t)
                ? 'Tautan pendek Google Maps tidak memuat koordinat.\n\nBuka dulu tautannya di browser, '
                  + 'lalu salin alamat lengkap dari bilah alamat (yang mengandung /@-6.98,107.63).'
                : 'Koordinat tidak ditemukan pada tautan itu.' };
        }
        return { ok: false, pesan: 'Format koordinat tidak dikenali.\n\nContoh: -6.98582, 107.63471' };
    }

    function tautanMaps(koor) {
        if (!koor) return null;
        const u = uraiKoordinat(koor);
        return u.ok && u.nilai ? 'https://www.google.com/maps?q=' + u.nilai.replace(/\s/g, '') : null;
    }

    function bukaDiMaps() {
        const box = items.boxes.find(b => b.id === menuBoxId);
        const t = tautanMaps(box ? box.koor : document.getElementById('smKoor').value);
        if (!t) return alert('Koordinat belum terisi atau belum bisa dibaca.');
        window.open(t, '_blank');
    }

    function simpanNama() {
        const box = items.boxes.find(b => b.id === menuBoxId);
        if (!box) return hideSplitterMenu();
        const v = document.getElementById('smNama').value.trim();
        box.nama = v || null;
        box.alamat = document.getElementById('smAlamat').value.trim() || null;

        const uk = uraiKoordinat(document.getElementById('smKoor').value);
        if (!uk.ok) { alert(uk.pesan); return; }
        box.koor = uk.nilai;
        document.getElementById('smKoor').value = uk.nilai || '';
        segarkanBox(box);
        relayout();
        hideSplitterMenu(); saveState(); draw();
    }

    function hideSplitterMenu() { menuEl.style.display = 'none'; menuBoxId = null; }

    /* ==================== HAPUS ODP ====================
       Menghapus ODP sekaligus semua splicing dan jumper yang menempel
       padanya. Jarak slot digabung supaya ODP lain tidak ikut bergeser.
    ==================================================== */

    function hapusODP(id, tanyaDulu) {
        const k = items.boxes.findIndex(b => b.id === id);
        if (k === -1) return false;
        const box = items.boxes[k];

        const nSplice = items.connectors.filter(c => c.boxId === id).length;
        const nJumper = items.links.filter(l => l.aBoxId === id || l.bBoxId === id).length;

        if (tanyaDulu) {
            let pesan = 'Hapus ' + (box.nama || 'ODP-' + (k + 1)) + ' ?';
            if (nSplice || nJumper) {
                pesan += '\n\nIkut terhapus:';
                if (nSplice) pesan += '\n· ' + nSplice + ' splicing';
                if (nJumper) pesan += '\n· ' + nJumper + ' kabel jumper';
                pesan += '\n\nCore yang tadinya terpotong di ODP ini akan tersambung kembali.';
            }
            if (!confirm(pesan)) return false;
        }

        // buang splice & jumper milik ODP ini
        items.connectors = items.connectors.filter(c => c.boxId !== id);
        items.links = items.links.filter(l => l.aBoxId !== id && l.bBoxId !== id);

        // jarak digabung agar ODP lain di feeder itu tetap di tempatnya
        const saudara = boxFeeder(box.feederId);
        const ki = saudara.indexOf(box);
        if (ki === 0 && saudara.length > 1) {
            saudara[1].jarak = 0;          // penggantinya jadi ODP pertama
        } else if (ki > 0 && ki < saudara.length - 1) {
            saudara[ki + 1].jarak = (saudara[ki + 1].jarak || 0) + (box.jarak || 0);
        }
        items.boxes.splice(k, 1);
        if (fokusBox === id) { fokusBox = null; segarkanFokusBox(); }

        relayout(); renderTubePanel(); saveState(); draw();
        return true;
    }

    function hapusODPmenu() {
        const id = menuBoxId;
        hideSplitterMenu();
        hapusODP(id, true);
    }

    /* ---------- pengelola tahap splitter di popup ---------- */

    const RASIO_PILIHAN = [2, 4, 8, 16, 32];

    // apakah tahap `calon` merupakan turunan dari `induk`? (untuk cegah lingkaran)
    function menurunanDari(box, calon, induk) {
        const T = tahapDari(box);
        let n = calon, aman = 0;
        while (n >= 0 && aman++ < 50) {
            if (n === induk) return true;
            n = T[n] ? T[n].dari : -1;
        }
        return false;
    }

    // pindahkan ODP ke feeder lain
    function pindahFeederODP(nilai) {
        const box = items.boxes.find(b => b.id === menuBoxId);
        if (!box) return;
        const fid = Number(nilai);
        if (box.feederId === fid) return;
        const saudaraBaru = boxFeeder(fid);
        box.feederId = fid;
        box.jarak = saudaraBaru.length ? ODP_SPACING : 0;
        // pindahkan juga letaknya dalam larik agar urutannya rapi
        const i = items.boxes.indexOf(box);
        items.boxes.splice(i, 1);
        const akhir = boxFeeder(fid);
        const sisip = akhir.length ? items.boxes.indexOf(akhir[akhir.length - 1]) + 1 : items.boxes.length;
        items.boxes.splice(sisip, 0, box);
        relayout(); renderTahap(); saveState(); draw();
    }

    function isiPilihanFeederODP(box) {
        const sel = document.getElementById('smFeeder');
        if (!sel) return;
        sel.innerHTML = items.feeders.map(f =>
            '<option value="' + f.id + '"' + (f.id === box.feederId ? ' selected' : '') + '>'
            + escHTML(f.nama) + '</option>').join('');
    }

    function renderTahap() {
        const box = items.boxes.find(b => b.id === menuBoxId);
        const wadah = document.getElementById('smTahap');
        if (!box || !wadah) return;
        const T = tahapDari(box);
        const bebas = portBebas(box);
        isiPilihanFeederODP(box);

        let html = '';
        T.forEach((t, i) => {
            // sumber: port IN, atau keluaran tahap lain yang masih bebas
            let opsi = '<option value="-1"' + (t.dari === -1 ? ' selected' : '') + '>&#8592; dari IN</option>';
            T.forEach((t2, j) => {
                if (j === i || menurunanDari(box, j, i)) return;
                for (let p = 0; p < t2.r; p++) {
                    const dipakaiLain = T.some((t3, k) => k !== i && t3.dari === j && t3.dariPort === p);
                    if (dipakaiLain) continue;
                    const dipilih = (t.dari === j && t.dariPort === p) ? ' selected' : '';
                    opsi += '<option value="' + j + ':' + p + '"' + dipilih + '>&#8592; S' + (j + 1) + '-' + (p + 1) + '</option>';
                }
            });
            const wr = warnaRasio(t.r);
            html += '<div class="st-row" style="border-left:3px solid ' + wr.isi + '">'
                 +   '<span class="st-no" style="background:' + wr.isi + '">S' + (i + 1) + '</span>'
                 +   '<select onchange="ubahRasio(' + i + ', this.value)">'
                 +     RASIO_PILIHAN.map(r => '<option value="' + r + '"' + (r === t.r ? ' selected' : '') + '>1:' + r + '</option>').join('')
                 +   '</select>'
                 +   '<select onchange="ubahSumber(' + i + ', this.value)">' + opsi + '</select>'
                 +   '<button class="st-r' + (tahapRingkas(box, i) ? ' on' : '') + '"'
                 +     ' onclick="toggleRingkasTahap(' + i + ')"'
                 +     ' title="Ringkas: port tahap ini digambar sebagai satu blok drop">▤</button>'
                 +   (T.length > 1 ? '<button class="st-x" onclick="hapusTahap(' + i + ')">&#10005;</button>' : '')
                 + '</div>';
        });
        // Daftar port hanya diringkas — mendaftar semuanya membuat popup
        // melebar tak karuan pada rasio besar (1:32 = 32 label).
        const perTahap = T.map((t, i) => {
            const n = bebas.filter(f => f.tahap === i).length;
            return n ? 'S' + (i + 1) + ': ' + n + (tahapRingkas(box, i) ? ' drop' : ' port') : null;
        }).filter(Boolean);
        html += '<div class="st-ket">Rantai <b>' + rantaiTeks(box) + '</b> · total '
             +  bebas.length + ' keluaran<br>' + perTahap.join(' · ') + '</div>';
        // keterangan warna: rasio mana memakai warna apa
        const dipakaiRasio = [...new Set(T.map(t => t.r))].sort((a, b) => a - b);
        html += '<div class="st-legenda">' + dipakaiRasio.map(r =>
                    '<span><i style="background:' + warnaRasio(r).isi + '"></i>1:' + r + '</span>').join('')
             +  '</div>';
        wadah.innerHTML = html;
    }

    function toggleRingkasTahap(i) {
        const box = items.boxes.find(b => b.id === menuBoxId);
        if (!box) return;
        const t = tahapDari(box)[i];
        if (!t) return;
        t.ringkas = !tahapRingkas(box, i);
        segarkanBox(box); relayout();
        renderTahap(); saveState(); draw();
    }

    function ubahRasio(i, nilai) {
        const box = items.boxes.find(b => b.id === menuBoxId);
        if (!box) return;
        const r = parseInt(nilai), T = tahapDari(box);
        ubahTahap(box, () => {
            T[i].r = r;
            // tahap anak yang menempel pada port yang hilang dikembalikan ke IN
            T.forEach(t => { if (t.dari === i && t.dariPort >= r) { t.dari = -1; t.dariPort = 0; } });
        });
        renderTahap(); saveState(); draw();
    }

    function ubahSumber(i, nilai) {
        const box = items.boxes.find(b => b.id === menuBoxId);
        if (!box) return;
        const T = tahapDari(box);
        ubahTahap(box, () => {
            if (nilai === '-1') { T[i].dari = -1; T[i].dariPort = 0; }
            else { const bagian = nilai.split(':'); T[i].dari = +bagian[0]; T[i].dariPort = +bagian[1]; }
        });
        renderTahap(); saveState(); draw();
    }

    function tambahTahap() {
        const box = items.boxes.find(b => b.id === menuBoxId);
        if (!box) return;
        const T = tahapDari(box);
        if (T.length >= 5) return alert('Maksimal 5 splitter bertingkat dalam satu ODP.');
        const bebas = portBebas(box);
        const sumber = bebas.length ? bebas[bebas.length - 1] : null;
        ubahTahap(box, () => {
            T.push(sumber ? { r: RASIO_BAWAAN, dari: sumber.tahap, dariPort: sumber.port }
                          : { r: RASIO_BAWAAN, dari: -1, dariPort: 0 });
        });
        renderTahap(); saveState(); draw();
    }

    function hapusTahap(i) {
        const box = items.boxes.find(b => b.id === menuBoxId);
        if (!box) return;
        const T = tahapDari(box);
        if (T.length <= 1) return;
        if (!confirm('Hapus splitter S' + (i + 1) + ' ?\nSplicing pada portnya ikut terhapus.')) return;
        ubahTahap(box, () => {
            T.splice(i, 1);
            T.forEach(t => {
                if (t.dari === i) { t.dari = -1; t.dariPort = 0; }   // anaknya kembali ke IN
                else if (t.dari > i) t.dari--;                        // indeks bergeser
            });
        });
        renderTahap(); saveState(); draw();
    }

    document.getElementById('smNama').addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Enter') simpanNama();
    });

    document.addEventListener('keydown', e => {
        if (e.target && e.target.tagName === 'INPUT') return;
        if (e.code === 'Delete' || e.code === 'Backspace') {
            const w = toWorld(lastMousePos.x, lastMousePos.y);
            const hbox = bodyHit(w) || headerHit(w);
            if (hbox) { e.preventDefault(); hapusODP(hbox.id, true); return; }
        }
        if (e.code === 'Escape') { hideSplitterMenu(); tutupMenuFeeder(); if (fokusCore !== null || fokusBox !== null) hapusFokus(); }
        if (e.code === 'Space') { spacebarPressed = true; canvas.classList.add('panning'); e.preventDefault(); }
    });
    document.addEventListener('keyup', e => {
        if (e.code === 'Space') { spacebarPressed = false; canvas.classList.remove('panning'); e.preventDefault(); }
    });

    /* ==================== CONNECTOR ==================== */

    function deleteConnector(id) { items.connectors = items.connectors.filter(c => c.id !== id); saveState(); draw(); }

    function connectorHitAt(w) {
        for (const conn of validConnectors()) {
            const path = connPath(conn);
            if (path && distToPath(path, w) < 9 / scale) return conn;
        }
        return null;
    }
    function linkHitAt(w) {
        for (const l of validLinks()) {
            const path = linkPath(l);
            if (path && distToPath(path, w) < 9 / scale) return l;
        }
        return null;
    }

    function portHitAt(w) {
        for (const box of items.boxes) {
            if (!boxTampil(box)) continue;
            const inP = getPortPos(box, 'in');
            if (Math.hypot(w.x - inP.x, w.y - inP.y) < 25 / scale) return { boxId: box.id, portType: 'in', portIdx: 0 };
            for (let i = 0; i < box.numOutputs; i++) {
                const oP = getPortPos(box, 'out', i);
                if (Math.hypot(w.x - oP.x, w.y - oP.y) < 25 / scale) return { boxId: box.id, portType: 'out', portIdx: i };
            }
        }
        return null;
    }

    // Titik potong: LURUS di bawah port. Digeser (dan jalurnya jadi berkelok)
    // hanya kalau (a) pengguna sengaja melepas jauh dari port, atau
    // (b) posisi lurus menabrak titik splice lain di core yang sama.
    function resolveCut(cableId, boxId, portX, dir, wantX, ignoreId) {
        let x = (wantX === undefined || wantX === null) ? portX
              : (Math.abs(wantX - portX) < STRAIGHT_TOL ? portX : Math.round(wantX / SNAP) * SNAP);

        const lain = items.connectors
            .filter(c => c.cableId === cableId && c.id !== ignoreId)
            .map(c => ({ x: getCutX(c), dir: c.dir || 'right', boxId: c.boxId }))
            .filter(o => o.x !== null);

        const STEP = SPLICE_GAP * 2 + 4;
        // Sejauh mana titik potong boleh menjauh dari portnya. Tanpa batas
        // ini, tabrakan beruntun membuat titik potong berlari ratusan piksel
        // sampai ke wilayah ODP lain — kelokan panjang, dan ruas core di
        // sana ikut terpotong sehingga tidak bisa displice lagi.
        const JELAJAH_MAKS = 210;

        // Batas gerak titik potong.
        // Splice berarah 'right' memasok ruas ke KANANnya; splice berarah 'left'
        // memakai ruas di KIRInya. Kita tidak boleh melompati pemasok/pemakai
        // terdekat, karena di seberangnya itu sudah ruas core yang lain.
        //   dir 'left'  (kita minta core dari kiri)  -> berhenti di splice 'right' terdekat di kiri
        //   dir 'right' (kita kirim core ke kanan)   -> berhenti di splice 'left' terdekat di kanan
        // Ruas yang dipakai bersama dua ODP BERBEDA itu sah: justru itulah
        // sambungan antar ODP lewat core. Jadi splice milik ODP lain menjadi
        // BATAS (tidak boleh dilewati), bukan halangan yang harus dihindari.
        let batasKiri = -INFINITY, batasKanan = INFINITY;
        if (dir === 'left') {
            const src = lain.filter(o => o.x < x && o.dir === 'right' && o.boxId !== boxId).sort((a, b) => b.x - a.x)[0];
            if (src) batasKiri = src.x;
        } else {
            const dst = lain.filter(o => o.x > x && o.dir === 'left' && o.boxId !== boxId).sort((a, b) => a.x - b.x)[0];
            if (dst) batasKanan = dst.x;
        }

        // Halangan = splice milik ODP yang SAMA di jalur kita. Berbagi ruas
        // dengan port lain di ODP sendiri itu loop yang tidak berguna, jadi
        // titik potong dimundurkan ke seberang port tersebut.
        for (let n = 0; n < 50; n++) {
            const halangan = (dir === 'left')
                ? lain.filter(o => o.boxId === boxId && o.x < x && o.x > batasKiri).sort((a, b) => b.x - a.x)[0]
                : lain.filter(o => o.boxId === boxId && o.x > x && o.x < batasKanan).sort((a, b) => a.x - b.x)[0];
            const dekat = lain.some(o => Math.abs(o.x - x) < SPLICE_GAP + 8);
            if (!halangan && !dekat) break;

            const next = halangan ? (dir === 'left' ? halangan.x - STEP : halangan.x + STEP)
                                  : x + (dir === 'left' ? -STEP : STEP);
            if (next <= batasKiri || next >= batasKanan) break;
            if (Math.abs(next - portX) > JELAJAH_MAKS) break;   // sudah terlalu jauh
            x = next;
        }
        return (Math.abs(x - portX) < 1) ? null : x;
    }

    function addConnector(cableId, boxId, portType, portIdx, dir, tx) {
        if (portTaken(boxId, portType, portIdx)) { alert('Port ini sudah terpakai.'); return false; }
        const cable = items.cables.find(c => c.id === cableId);
        if (!cable) return false;
        const box = items.boxes.find(b => b.id === boxId);
        const px = getPortPos(box, portType, portIdx).x;
        items.connectors.push({ id: nextConnectorId++, cableId, boxId, portType, portIdx, dir,
                                tx: resolveCut(cableId, boxId, px, dir, tx), color: cable.color });
        return true;
    }

    function addLink(a, b) {
        if (portTaken(a.boxId, a.portType, a.portIdx) || portTaken(b.boxId, b.portType, b.portIdx)) {
            alert('Salah satu port sudah terpakai.'); return false;
        }
        items.links.push({
            id: nextLinkId++, color: document.getElementById('jumperColor').value,
            nama: null, catatan: null,
            aBoxId: a.boxId, aType: a.portType, aIdx: a.portIdx,
            bBoxId: b.boxId, bType: b.portType, bIdx: b.portIdx,
            lane: items.links.length % 4
        });
        return true;
    }

    /* ==================== MOUSE ==================== */

    canvas.addEventListener('mousedown', e => {
        const kk = keKanvas(e);
        if (e.button === 0 && petaKena(kk.x, kk.y)) { seretPeta = true; petaLompat(kk.x); return; }
        const w = toWorld(e.clientX, e.clientY);
        lastMousePos = { x: e.clientX, y: e.clientY };

        if (e.button === 2) {
            const hit = connectorHitAt(w);
            if (hit) {
                e.preventDefault();
                if (confirm('🗑️ Hapus splicing ini?\n\nCore: ' + hit.color)) deleteConnector(hit.id);
                return;
            }
            const hl = linkHitAt(w);
            if (hl) {
                e.preventDefault();
                if (confirm('🗑️ Hapus kabel jumper antar ODP ini?')) {
                    items.links = items.links.filter(l => l.id !== hl.id); saveState(); draw();
                }
                return;
            }
            const hbox = bodyHit(w) || headerHit(w);
            if (hbox) { e.preventDefault(); hapusODP(hbox.id, true); return; }
            isPanning = true; return;
        }

        // klik untuk menutup menu splitter tidak boleh ikut membuat objek baru
        if (menuBoxId !== null) { hideSplitterMenu(); return; }
        if (spacebarPressed && e.button === 0) { isPanning = true; return; }

        const hb = headerHit(w);
        if (hb) { showSplitterMenu(hb, e.clientX, e.clientY); return; }

        const bb = bodyHit(w);
        if (bb) {
            dragBox = { id: bb.id, grabDx: w.x - bb.x, origCenter: centerOf(bb), moved: false, targetIdx: items.boxes.indexOf(bb) };
            return;
        }

        if (mode === 'cable') {
            if (items.cables.length) { alert('Feeder pertama sudah dipasang.\nGunakan tombol "Feeder baru" di panel kiri untuk jalur ke desa lain.'); return; }
            items.baseCableY = w.y;
            tambahTube(coreCount, tambahFeeder('Feeder 1').id);
            setMode('box');   // langsung pindah mode supaya tidak tercipta feeder beruntun
            saveState();
        }
        else if (mode === 'box') {
            addBoxAt(w);
            saveState();
        }
        else if (mode === 'connect') {
            if (ringkas()) { alert('Splicing perlu tampilan Lengkap.\nUbah "Kotak" di bilah atas ke Lengkap.'); return; }
            for (const box of items.boxes) {
                if (!boxTampil(box)) continue;
                const inP = getPortPos(box, 'in');
                if (Math.hypot(w.x - inP.x, w.y - inP.y) < 20 / scale) {
                    isDragging = true; dragStart = { type: 'port', boxId: box.id, portType: 'in', portIdx: 0, x: inP.x, y: inP.y }; return;
                }
                for (let i = 0; i < box.numOutputs; i++) {
                    const oP = getPortPos(box, 'out', i);
                    if (Math.hypot(w.x - oP.x, w.y - oP.y) < 20 / scale) {
                        isDragging = true; dragStart = { type: 'port', boxId: box.id, portType: 'out', portIdx: i, x: oP.x, y: oP.y }; return;
                    }
                }
            }
            const cable = cableHitAt(w);
            if (cable) { isDragging = true; dragStart = { type: 'cable', cableId: cable.id, x: w.x, y: cableY(cable) }; return; }
        }
        draw();
    });

    function tambahFeeder(nama) {
        const idx = items.feeders.length;
        const f = { id: nextFeederId++, nama: nama || ('Feeder ' + (idx + 1)),
                    warna: FEEDER_WARNA[idx % 6], lipat: false, sembunyi: false,
                    indukId: null, joinJarak: 0, peta: [] };
        items.feeders.push(f);
        invalidateLayout(); renderTubePanel();
        return f;
    }

    function hapusFeeder(id) {
        const f = items.feeders.find(x => x.id === id);
        if (!f) return;

        const tube  = tubeFeeder(id);
        const kabel = items.cables.filter(c => tube.some(t => t.id === c.tubeId)).map(c => c.id);
        const odp   = boxFeeder(id).map(b => b.id);
        const anak  = anakFeeder(id);

        // splicing yang terhapus: milik core feeder ini ATAU milik ODP-nya
        const nS = items.connectors.filter(c => kabel.includes(c.cableId) || odp.includes(c.boxId)).length;
        // jumper terhapus hanya kalau salah satu ujungnya ODP feeder ini
        const nJ = items.links.filter(l => odp.includes(l.aBoxId) || odp.includes(l.bBoxId)).length;

        let pesan = 'Hapus ' + f.nama + ' ?\n\nIkut terhapus:'
                  + '\n· ' + tube.length + ' tube, ' + kabel.length + ' core'
                  + '\n· ' + odp.length + ' ODP milik feeder ini'
                  + '\n· ' + nS + ' splicing, ' + nJ + ' kabel jumper';
        if (anak.length)
            pesan += '\n\n' + anak.length + ' feeder cabang (' + anak.map(a => a.nama).join(', ') + ')'
                   + '\nTIDAK dihapus — akan jadi kabel utama sendiri.';
        pesan += '\n\nFeeder lain beserta ODP dan jumpernya tidak terpengaruh.';
        if (!confirm(pesan)) return;

        // 1. buang isi feeder ini saja
        items.cables     = items.cables.filter(c => !kabel.includes(c.id));
        items.tubes      = items.tubes.filter(t => t.feederId !== id);
        items.connectors = items.connectors.filter(c => !kabel.includes(c.cableId) && !odp.includes(c.boxId));
        items.links      = items.links.filter(l => !odp.includes(l.aBoxId) && !odp.includes(l.bBoxId));
        items.boxes      = items.boxes.filter(b => b.feederId !== id);
        items.feeders    = items.feeders.filter(x => x.id !== id);

        // 2. feeder cabang dilepas, jangan sampai menggantung pada induk yang hilang
        anak.forEach(a => { a.indukId = null; a.joinJarak = 0; a.peta = []; });

        // 3. INI PENYEBAB "SEMUANYA HILANG": penyaring masih menunjuk feeder
        //    yang sudah tidak ada, sehingga seluruh ODP dan core disembunyikan.
        if (items.feederAktif === id) items.feederAktif = null;
        if (fokusBox !== null && !items.boxes.some(b => b.id === fokusBox)) fokusBox = null;
        if (tandaTerpilih !== null && !items.boxes.some(b => b.id === tandaTerpilih)) tandaTerpilih = null;
        segarkanFokusBox();

        invalidateLayout(); relayout(); renderTubePanel();
        if (tabSisi === 'odp') renderDaftarODP();
        saveState(); draw();
    }

    function gantiNamaFeeder(id) {
        const f = items.feeders.find(x => x.id === id);
        if (!f) return;
        const n = prompt('Nama feeder (mis. nama desa tujuan):', f.nama);
        if (n === null) return;
        f.nama = n.trim() || f.nama;
        renderTubePanel(); saveState(); draw();
    }

    /* --------- menu tindakan feeder --------- */

    let fMenuId = null;

    function bukaMenuFeeder(id, ev) {
        ev.stopPropagation();
        const f = items.feeders.find(x => x.id === id);
        const m = document.getElementById('fMenu');
        if (!f || !m) return;
        if (fMenuId === id && m.classList.contains('buka')) return tutupMenuFeeder();
        fMenuId = id;

        const tubeF = tubeFeeder(f.id);
        const kabelF = items.cables.filter(c => tubeF.some(t => t.id === c.tubeId));

        m.innerHTML =
            '<div class="kepala"><span class="b" style="background:' + f.warna + '"></span>'
          +   '<span>' + escHTML(f.nama) + '</span></div>'
          + '<button onclick="dariMenu(pilihFeeder,' + id + ')"><span class="ik">◉</span>'
          +   (items.feederAktif === id ? 'Tampilkan semua feeder' : 'Tampilkan feeder ini saja') + '</button>'
          + '<button onclick="dariMenu(gantiNamaFeeder,' + id + ')"><span class="ik">✎</span>Ganti nama</button>'
          + '<button onclick="dariMenu(tambahTubeKe,' + id + ')"><span class="ik">＋</span>Tambah tube</button>'
          + '<button onclick="dariMenu(tambahCabang,' + id + ')"><span class="ik">⑂</span>Buat join box / cabang…</button>'
          + (f.indukId !== null && f.indukId !== undefined
              ? '<hr><button onclick="dariMenu(bukaPetaJoin,' + id + ')"><span class="ik">≡</span>Pemetaan core join box…</button>'
              + '<button onclick="dariMenu(ubahJoin,' + id + ')"><span class="ik">↔</span>Ubah jarak join box…</button>'
              + '<button onclick="dariMenu(lepasCabang,' + id + ')"><span class="ik">⤓</span>Lepas dari induk</button>'
              : '')
          + '<hr>'
          + '<button onclick="dariMenuT(' + id + ',\'lipat\')"><span class="ik">' + (f.lipat ? '▾' : '▸') + '</span>'
          +   (f.lipat ? 'Buka isi feeder' : 'Lipat jadi satu garis') + '</button>'
          + '<button onclick="dariMenuT(' + id + ',\'sembunyi\')"><span class="ik">' + (f.sembunyi ? '●' : '◌') + '</span>'
          +   (f.sembunyi ? 'Tampilkan kembali' : 'Sembunyikan dari kanvas') + '</button>'
          + '<hr>'
          + '<button class="bahaya" onclick="dariMenu(hapusFeeder,' + id + ')"><span class="ik">✕</span>'
          +   'Hapus feeder (' + tubeF.length + ' tube, ' + kabelF.length + ' core)</button>';

        m.classList.add('buka');
        const r = ev.currentTarget.getBoundingClientRect();
        m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - m.offsetWidth - 10)) + 'px';
        m.style.top  = Math.max(8, Math.min(r.bottom + 4, window.innerHeight - m.offsetHeight - 10)) + 'px';
    }

    function tutupMenuFeeder() {
        const m = document.getElementById('fMenu');
        if (m) m.classList.remove('buka');
        fMenuId = null;
    }
    function dariMenu(fn, id) { tutupMenuFeeder(); fn(id); }
    function dariMenuT(id, apa) { tutupMenuFeeder(); toggleFeeder(id, apa); }

    document.addEventListener('mousedown', e => {
        const m = document.getElementById('fMenu');
        if (m && m.classList.contains('buka') && !m.contains(e.target)
            && !(e.target.closest && e.target.closest('.fmenu-b'))) tutupMenuFeeder();
    });

    /* --------- membuat cabang di join box --------- */

    function tambahCabang(indukId) {
        const induk = feederById(indukId);
        if (!induk) return;
        const nCoreInduk = items.cables.filter(c => tubeFeeder(indukId).some(t => t.id === c.tubeId)).length;
        if (!nCoreInduk) return alert('Feeder induk belum punya core.');

        const nm = prompt('Nama kabel cabang (tujuan setelah join box):',
                          induk.nama + ' — Cabang ' + (anakFeeder(indukId).length + 1));
        if (nm === null) return;

        const jt = prompt('Jarak join box dari awal ' + induk.nama + ' (meter):', '2000');
        if (jt === null) return;
        const jarak = Math.max(0, Number(String(jt).replace(/[^\d.]/g, '')) || 0);

        const ct = prompt('Jumlah core kabel cabang (2/4/6/8/12/24):', '8');
        if (ct === null) return;
        const nCore = Math.min(24, Math.max(2, parseInt(ct) || 8));

        const f = tambahFeeder(nm.trim() || undefined);
        f.indukId = indukId;
        f.joinJarak = jarak;
        tambahTube(Math.min(12, nCore), f.id);
        if (nCore > 12) tambahTube(nCore - 12, f.id);

        // pemetaan bawaan: core 1..n induk disambung ke core 1..n cabang
        const coreInduk = items.cables.filter(c => tubeFeeder(indukId).some(t => t.id === c.tubeId));
        const coreAnak  = items.cables.filter(c => tubeFeeder(f.id).some(t => t.id === c.tubeId));
        f.peta = coreAnak.map((ca, i) => coreInduk[i] ? { i: coreInduk[i].id, a: ca.id } : null).filter(Boolean);

        items.feederAktif = null;
        invalidateLayout(); relayout(); renderTubePanel(); saveState(); draw();
        alert('Join box dibuat.\n\n' + induk.nama + ' (' + nCoreInduk + ' core)'
            + '\n  ↓ ' + jarak.toLocaleString('id-ID') + ' m'
            + '\n' + f.nama + ' (' + coreAnak.length + ' core)'
            + '\n\n' + f.peta.length + ' core dipetakan lurus. Ubah lewat menu ⋯ feeder.');
    }

    function ubahJoin(id) {
        const f = feederById(id);
        if (!f || f.indukId === null || f.indukId === undefined) return;
        const t = prompt('Jarak join box dari awal ' + (feederById(f.indukId) || {}).nama + ' (meter):',
                         String(f.joinJarak || 0));
        if (t === null) return;
        f.joinJarak = Math.max(0, Number(String(t).replace(/[^\d.]/g, '')) || 0);
        invalidateLayout(); relayout(); saveState(); draw();
    }

    function lepasCabang(id) {
        const f = feederById(id);
        if (!f || f.indukId === null) return;
        if (!confirm('Lepas ' + f.nama + ' dari join box?\nIa akan jadi kabel utama sendiri.')) return;
        f.indukId = null; f.joinJarak = 0; f.peta = [];
        invalidateLayout(); relayout(); renderTubePanel(); saveState(); draw();
    }

    /* --------- pemetaan core di join box --------- */

    function bukaPetaJoin(id) {
        const f = feederById(id);
        if (!f || f.indukId === null || f.indukId === undefined) return;
        const induk = feederById(f.indukId);
        const coreInduk = items.cables.filter(c => tubeFeeder(induk.id).some(t => t.id === c.tubeId));
        const coreAnak  = items.cables.filter(c => tubeFeeder(f.id).some(t => t.id === c.tubeId));

        document.getElementById('jbJudul').textContent =
            'Pemetaan core — ' + induk.nama + ' → ' + f.nama;
        document.getElementById('jbSub').textContent =
            coreInduk.length + ' core induk · ' + coreAnak.length + ' core cabang · join di '
            + Math.round(f.joinJarak || 0).toLocaleString('id-ID') + ' m';

        const cari = a => (f.peta.find(x => x.a === a) || {}).i;
        document.getElementById('jbIsi').innerHTML = coreAnak.map(ca => {
            const terpilih = cari(ca.id);
            const opsi = '<option value="">— tidak disambung —</option>' + coreInduk.map(ci => {
                const dipakaiLain = f.peta.some(x => x.i === ci.id && x.a !== ca.id);
                if (dipakaiLain) return '';
                return '<option value="' + ci.id + '"' + (ci.id === terpilih ? ' selected' : '') + '>'
                     + ci.coreId + '. ' + escHTML(ci.nama || '') + '</option>';
            }).join('');
            return '<div class="jb-row">'
                 +   '<span class="tp-dot" style="background:' + ca.color + '"></span>'
                 +   '<span class="jb-n">' + ca.coreId + '. ' + escHTML(ca.nama || '') + '</span>'
                 +   '<span class="jb-p">←</span>'
                 +   '<select onchange="petakanCore(' + f.id + ',' + ca.id + ',this.value)">' + opsi + '</select>'
                 + '</div>';
        }).join('');
        document.getElementById('jbWrap').classList.add('buka');
    }
    function tutupPetaJoin() { document.getElementById('jbWrap').classList.remove('buka'); }

    function petakanCore(fid, coreAnakId, nilai) {
        const f = feederById(fid);
        if (!f) return;
        f.peta = f.peta.filter(x => x.a !== coreAnakId);
        if (nilai !== '') f.peta.push({ i: Number(nilai), a: coreAnakId });
        saveState(); draw(); bukaPetaJoin(fid);
    }

    function petaLurus(fid) {
        const f = feederById(fid);
        const induk = feederById(f.indukId);
        if (!f || !induk) return;
        const ci = items.cables.filter(c => tubeFeeder(induk.id).some(t => t.id === c.tubeId));
        const ca = items.cables.filter(c => tubeFeeder(f.id).some(t => t.id === c.tubeId));
        f.peta = ca.map((c, i) => ci[i] ? { i: ci[i].id, a: c.id } : null).filter(Boolean);
        saveState(); draw(); bukaPetaJoin(fid);
    }

    function toggleFeeder(id, apa) {
        const f = items.feeders.find(x => x.id === id);
        if (!f) return;
        f[apa] = !f[apa];
        if (apa === 'sembunyi' && f.sembunyi) f.lipat = true;
        invalidateLayout(); renderTubePanel(); saveState(); draw();
    }

    function tambahTube(jumlahCore, feederId) {
        if (!items.cables.length && items.baseCableY === undefined) items.baseCableY = 0;
        pastikanFeeder();
        if (feederId === undefined || feederId === null) {
            feederId = items.feeders.length ? items.feeders[items.feeders.length - 1].id
                                            : tambahFeeder().id;
        }
        const idx = tubeFeeder(feederId).length;
        const t = {
            id: nextTubeId++, feederId: feederId,
            nama: 'Tube ' + (idx + 1) + ' (' + (TUBE_NAMA[idx % 6] || '') + ')',
            warna: TUBE_WARNA[idx % 6], lipat: false, sembunyi: false
        };
        items.tubes.push(t);
        for (let i = 0; i < jumlahCore; i++)
            items.cables.push({ id: nextCableId++, tubeId: t.id, color: CORE_COLORS[i % 12].hex,
                                coreId: i + 1, nama: CORE_COLORS[i % 12].nama });
        // tube ke-2 dan seterusnya dalam feeder yang sama langsung dilipat
        if (idx > 0) t.lipat = true;
        invalidateLayout(); renderTubePanel();
    }

    function hapusTube(id) {
        const t = items.tubes.find(x => x.id === id);
        if (!t || !confirm('Hapus ' + t.nama + ' beserta semua splicing di dalamnya?')) return;
        const ids = items.cables.filter(c => c.tubeId === id).map(c => c.id);
        items.cables = items.cables.filter(c => c.tubeId !== id);
        items.connectors = items.connectors.filter(c => !ids.includes(c.cableId));
        items.tubes = items.tubes.filter(x => x.id !== id);
        invalidateLayout(); renderTubePanel(); saveState(); draw();
    }

    // ODP baru disisipkan sesuai titik klik (bisa jadi ODP-1, tengah, atau terakhir)
    // Feeder tujuan ODP baru: feeder yang sedang dipilih, atau yang pertama
    function feederUntukODPBaru() {
        pastikanFeeder();
        if (items.feederAktif !== null && items.feederAktif !== undefined) return items.feederAktif;
        return items.feeders.length ? items.feeders[0].id : null;
    }

    function addBoxAt(w) {
        const numOut = RASIO_BAWAAN;   // ubah lewat klik header splitter
        const fid = feederUntukODPBaru();
        const nb = { id: nextBoxId++, x: 0, y: 0, w: boxWidth(numOut, null, '1:' + numOut), h: BOX_H,
                     numOutputs: numOut, feederId: fid, jarak: 0,
                     tahap: [{ r: numOut, dari: -1, dariPort: 0 }], nama: null, alamat: null, koor: null };

        const saudara = boxFeeder(fid);
        if (!saudara.length) {                      // ODP pertama di feeder ini
            if (!items.boxes.length) items.baseY = w.y;
            nb.jarak = 0;                           // terpaku di tepi kiri lembar
            items.boxes.push(nb); relayout(); return;
        }

        // sisipkan menurut titik klik, hanya di antara ODP feeder yang sama
        let k = saudara.findIndex(b => w.x < centerOf(b));
        if (k === -1) k = saudara.length;

        if (k === 0) {
            const g = Math.max(minGapBetween(nb, saudara[0]), centerOf(saudara[0]) - w.x);
            nb.jarak = 0;
            saudara[0].jarak = g;                   // yang lama kini mengekor
            items.boxes.splice(items.boxes.indexOf(saudara[0]), 0, nb);
        } else if (k === saudara.length) {
            const prev = saudara[k - 1];
            nb.jarak = Math.max(minGapBetween(prev, nb), w.x - centerOf(prev));
            items.boxes.splice(items.boxes.indexOf(prev) + 1, 0, nb);
        } else {
            const prev = saudara[k - 1], next = saudara[k], lama = next.jarak || ODP_SPACING;
            nb.jarak = Math.max(minGapBetween(prev, nb), w.x - centerOf(prev));
            next.jarak = Math.max(minGapBetween(nb, next), lama - nb.jarak);
            items.boxes.splice(items.boxes.indexOf(next), 0, nb);
        }
        relayout();
    }

    canvas.addEventListener('mouseup', e => {
        if (seretPeta) { seretPeta = false; return; }
        if (isPanning) { isPanning = false; canvas.classList.remove('panning'); return; }

        if (dragBox) {
            if (dragBox.moved) { commitBoxDrag(); saveState(); }
            else relayout();
            dragBox = null; draw(); return;
        }

        if (!isDragging) return;
        const w = toWorld(e.clientX, e.clientY);
        let created = false;

        // ARAH BAKU: core -> port = sambung core KIRI | port -> core = sambung core KANAN
        // core -> port selalu LURUS (titik pegang hanya untuk memilih core).
        if (dragStart.type === 'cable') {
            for (const box of items.boxes) {
                if (!boxTampil(box)) continue;
                const inP = getPortPos(box, 'in');
                if (Math.hypot(w.x - inP.x, w.y - inP.y) < 25 / scale) { created = addConnector(dragStart.cableId, box.id, 'in', 0, 'left'); break; }
                let done = false;
                for (let i = 0; i < box.numOutputs; i++) {
                    const oP = getPortPos(box, 'out', i);
                    if (Math.hypot(w.x - oP.x, w.y - oP.y) < 25 / scale) { created = addConnector(dragStart.cableId, box.id, 'out', i, 'left'); done = true; break; }
                }
                if (done) break;
            }
        } else if (dragStart.type === 'port') {
            // port -> port lain = kabel jumper antar ODP
            const tgt = portHitAt(w);
            if (tgt && !(tgt.boxId === dragStart.boxId && tgt.portType === dragStart.portType && tgt.portIdx === dragStart.portIdx)) {
                created = addLink(dragStart, tgt);
            } else {
                const cable = cableHitAt(w);
                if (cable) created = addConnector(cable.id, dragStart.boxId, dragStart.portType, dragStart.portIdx, 'right', w.x);
            }
        }

        if (created) { saveState(); segarkanFokusBox(); renderTubePanel(); }
        isDragging = false; draw();
    });

    // Lepas drag: pindah slot (reorder) atau ubah jarak
    function commitBoxDrag() {
        const box = items.boxes.find(b => b.id === dragBox.id);
        if (!box) return;
        const saudara = boxFeeder(box.feederId);
        const idx = saudara.indexOf(box);
        const target = dragBox.targetIdx;
        const center = centerOf(box);

        if (target !== idx) {
            // TUKAR URUTAN di dalam feedernya sendiri; jarak ikut berpindah
            const urut = saudara.slice();
            urut.splice(idx, 1);
            urut.splice(target, 0, box);
            const jarakLama = saudara.map(b => b.jarak || 0);
            urut.forEach((b, i) => b.jarak = (i === 0) ? 0 : (jarakLama[i] || ODP_SPACING));
            // tulis ulang urutannya ke items.boxes
            const posisi = items.boxes.map((b, i) => b.feederId === box.feederId ? i : -1).filter(i => i >= 0);
            posisi.forEach((pi, k) => items.boxes[pi] = urut[k]);
        } else if (items.skalaJarak !== 'nyata') {
            relayout(); return;   // pada skala mampat, jarak tidak diubah
        } else {
            const d = center - dragBox.origCenter;
            if (idx > 0) {
                saudara[idx].jarak = Math.max(0, (saudara[idx].jarak || 0) + d);
                if (idx < saudara.length - 1)
                    saudara[idx + 1].jarak = Math.max(0, (saudara[idx + 1].jarak || 0) - d);
            } else if (saudara.length > 1) {
                // ODP pertama terpaku di tepi kiri lembar; menggesernya hanya
                // mengubah jarak ke ODP sesudahnya
                saudara[1].jarak = Math.max(0, (saudara[1].jarak || 0) + d);
            }
        }
        relayout();
    }

    function computeTargetIdx(box, center) {
        const lain = boxFeeder(box.feederId).filter(b => b.id !== box.id);
        let t = lain.findIndex(b => center < centerOf(b));
        return t === -1 ? lain.length : t;
    }

    canvas.addEventListener('mousemove', e => {
        if (seretPeta) { petaLompat(keKanvas(e).x); return; }
        const kk = keKanvas(e);
        if (petaKena(kk.x, kk.y)) { canvas.style.cursor = 'pointer'; }
        const w = toWorld(e.clientX, e.clientY);

        if (dragBox) {
            const box = items.boxes.find(b => b.id === dragBox.id);
            if (box) {
                const nx = Math.round((w.x - dragBox.grabDx) / SNAP) * SNAP;
                if (nx !== box.x) { box.x = nx; dragBox.moved = true; }
                dragBox.targetIdx = computeTargetIdx(box, centerOf(box));
            }
            lastMousePos = { x: e.clientX, y: e.clientY };
            draw(); return;
        }

        if (isPanning || isDragging) {
            if (isPanning) { offsetX += e.clientX - lastMousePos.x; offsetY += e.clientY - lastMousePos.y; canvas.classList.add('panning'); }
            lastMousePos = { x: e.clientX, y: e.clientY };
            draw(); return;
        }

        canvas.classList.remove('panning');
        const oc = hoveredConnectorId, ob = hoverBoxBody, oh = hoverBoxHeader;
        const hc = connectorHitAt(w); hoveredConnectorId = hc ? hc.id : null;
        const hl = linkHitAt(w);      hoveredLinkId = hl ? hl.id : null;
        const hh = headerHit(w);      hoverBoxHeader = hh ? hh.id : null;
        const hd = bodyHit(w);        hoverBoxBody = hd ? hd.id : null;
        canvas.style.cursor = hoverBoxBody !== null ? 'ew-resize'
                            : (hoverBoxHeader !== null || hoveredConnectorId !== null || hoveredLinkId !== null) ? 'pointer' : '';
        if (oc !== hoveredConnectorId || ob !== hoverBoxBody || oh !== hoverBoxHeader) draw();
    });

    canvas.addEventListener('wheel', e => {
        e.preventDefault();
        hideSplitterMenu();
        const zoom = e.deltaY < 0 ? 1.1 : 0.9;
        const ns = Math.min(Math.max(scale * zoom, 0.02), 5);
        const k = keKanvas(e);
        offsetX = k.x - (k.x - offsetX) * (ns / scale);
        offsetY = k.y - (k.y - offsetY) * (ns / scale);
        scale = ns; draw();
    }, { passive: false });

    /* ---------- daftar ODP di panel kiri ----------
       Untuk jalur puluhan ODP, mencari lewat nama jauh lebih cepat
       daripada menggulir kanvas. Klik = sorot + bawa pandangan. ---- */

    let tabSisi = 'core';

    function pindahTab(t) {
        tabSisi = t;
        document.getElementById('tabCore').classList.toggle('on', t === 'core');
        document.getElementById('tabOdp').classList.toggle('on', t === 'odp');
        document.getElementById('panelCore').hidden = (t !== 'core');
        document.getElementById('panelOdp').hidden = (t !== 'odp');
        if (t === 'odp') renderDaftarODP();
    }

    // Feeder sebuah ODP diketahui dari core yang masuk ke port IN-nya
    function feederODP(box) {
        return items.feeders.find(f => f.id === box.feederId) || null;
    }

    function isiPilihanFeeder() {
        const sel = document.getElementById('odpFeeder');
        if (!sel) return;
        const lama = sel.value;
        sel.innerHTML = '<option value="">Semua feeder</option>'
            + items.feeders.map(f => '<option value="' + f.id + '">' + escHTML(f.nama) + '</option>').join('')
            + '<option value="-">Tanpa feeder</option>';
        sel.value = lama && [...sel.options].some(o => o.value === lama) ? lama : '';
    }

    function renderDaftarODP() {
        const wadah = document.getElementById('odpList');
        if (!wadah) return;
        isiPilihanFeeder();
        const cari = (document.getElementById('odpCari').value || '').toLowerCase().trim();
        const saring = document.getElementById('odpFeeder').value;

        const cocok = items.boxes.map((b, i) => ({ b, i })).filter(({ b, i }) => {
            if (saring !== '') {
                const f = feederODP(b);
                if (saring === '-') { if (f) return false; }
                else if (!f || String(f.id) !== saring) return false;
            } else if (!boxTampil(b)) return false;   // ikut feeder yang dipilih
            if (!cari) return true;
            return (b.nama || '').toLowerCase().includes(cari)
                || (b.alamat || '').toLowerCase().includes(cari)
                || String(i + 1) === cari;
        });

        document.getElementById('odpJml').textContent =
            cocok.length + (cocok.length !== items.boxes.length ? ' dari ' + items.boxes.length : '') + ' ODP';

        if (!items.boxes.length) { wadah.innerHTML = '<div class="kosong">Belum ada splitter di jalur.</div>'; return; }
        if (!cocok.length) { wadah.innerHTML = '<div class="kosong">Tidak ada ODP yang cocok dengan penyaring ini.</div>'; return; }

        wadah.innerHTML = cocok.map(({ b, i }) => {
            const pk = items.connectors.filter(c => c.boxId === b.id && c.portType === 'out').length;
            const masuk = items.connectors.find(c => c.boxId === b.id && c.portType === 'in');
            const kb = masuk ? items.cables.find(c => c.id === masuk.cableId) : null;
            const fd = feederODP(b);
            return '<div class="od' + (fokusBox === b.id ? ' on' : '') + '" onclick="lompatODP(' + b.id + ')">'
                 +   '<span class="no">' + String(boxFeeder(b.feederId).indexOf(b) + 1).padStart(2, '0') + '</span>'
                 +   '<span class="fbar" style="background:' + warnaRasio(tahapDari(b)[0].r).isi + '"></span>'
                 +   '<span class="t"><b>' + escHTML(b.nama || 'ODP-' + (i + 1)) + '</b>'
                 +     '<span>' + (fd ? escHTML(fd.nama) + ' · ' : '') + rantaiTeks(b)
                 +       (kb ? ' · core ' + kb.coreId : ' · belum displice') + '</span></span>'
                 +   '<span class="p">' + pk + '/' + b.numOutputs + '</span>'
                 + '</div>';
        }).join('');
    }

    function lompatODP(id) {
        setFokusBox(id);
        const b = items.boxes.find(x => x.id === id);
        if (b) {
            offsetX = canvas.width / 2 - (b.x + b.w / 2) * scale;
            offsetY = canvas.height / 3 - b.y * scale;
        }
        renderDaftarODP(); draw();
    }

    /* ================== PETA IKHTISAR & NAVIGASI ==================
       Strip tipis di bawah kanvas menampilkan SELURUH jalur dalam satu
       layar, berapa pun jumlah ODP-nya. Kotak terang = bagian yang
       sedang terlihat. Klik atau seret untuk melompat.
    ============================================================== */

    const PETA_T = 40;         // tinggi strip
    const PETA_M = 16;         // margin kiri-kanan
    let seretPeta = false;

    function boxTerlihat() { return items.boxes.filter(boxTampil); }
    function petaAktif() { return boxTerlihat().length >= 2; }

    function petaKotak() {
        return { x1: PETA_M, x2: canvas.width - PETA_M,
                 y1: canvas.height - PETA_T - 10, y2: canvas.height - 10 };
    }

    function petaRentang() {
        const a = xDokAwal() - 40;
        return { a, b: Math.max(a + 400, xDokAkhir() + 40) };
    }

    function gambarPeta() {
        if (!petaAktif()) return;
        const k = petaKotak(), r = petaRentang();
        const lebar = k.x2 - k.x1, rentang = r.b - r.a;
        const keLayar = wx => k.x1 + (wx - r.a) / rentang * lebar;

        ctx.save();
        // alas
        ctx.fillStyle = 'rgba(20,28,39,.94)';
        ctx.beginPath(); ctx.roundRect(k.x1, k.y1, lebar, k.y2 - k.y1, 9); ctx.fill();
        ctx.strokeStyle = '#26364A'; ctx.lineWidth = 1; ctx.stroke();

        // sumbu jalur
        const ys = (k.y1 + k.y2) / 2 + 3;
        ctx.strokeStyle = '#33475F'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(k.x1 + 10, ys); ctx.lineTo(k.x2 - 10, ys); ctx.stroke();

        // bagian yang sedang terlihat
        const vw1 = keLayar(-offsetX / scale), vw2 = keLayar((canvas.width - offsetX) / scale);
        ctx.fillStyle = 'rgba(47,107,224,.20)';
        ctx.strokeStyle = '#2F6BE0'; ctx.lineWidth = 1.4;
        const bx1 = Math.max(k.x1 + 1, vw1), bx2 = Math.min(k.x2 - 1, vw2);
        if (bx2 > bx1) {
            ctx.beginPath(); ctx.roundRect(bx1, k.y1 + 4, bx2 - bx1, k.y2 - k.y1 - 8, 5);
            ctx.fill(); ctx.stroke();
        }

        // penanda tiap ODP
        boxTerlihat().forEach((b, i) => {
            const x = keLayar(b.x + b.w / 2);
            const adaSplice = items.connectors.some(c => c.boxId === b.id);
            const sorot = (fokusBox === b.id);
            ctx.fillStyle = sorot ? '#E8862B' : adaSplice ? '#1FA37A' : '#5A6E86';
            ctx.beginPath(); ctx.arc(x, ys, sorot ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
            if (sorot) {
                ctx.strokeStyle = '#E8862B'; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(x, ys, 9, 0, Math.PI * 2); ctx.stroke();
            }
            // nomor hanya kalau muat, supaya tidak jadi bubur saat ODP puluhan
            if (lebar / Math.max(1, boxTerlihat().length) > 26) {
                ctx.fillStyle = '#7E93AB'; ctx.font = '9px ui-monospace,monospace';
                ctx.textAlign = 'center';
                ctx.fillText(i + 1, x, k.y1 + 13);
            }
        });

        // keterangan kiri
        ctx.fillStyle = '#5A6E86'; ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'left';
        const total = boxTerlihat().reduce((a, b) => a + (b.jarak || 0), 0);
        ctx.fillText(boxTerlihat().length + ' ODP · ' + Math.round(total).toLocaleString('id-ID') + ' m'
                   + ' · skala ' + items.skalaJarak, k.x1 + 10, k.y2 - 5);
        ctx.restore();
    }

    function petaKena(px, py) {
        if (!petaAktif()) return false;
        const k = petaKotak();
        return px >= k.x1 && px <= k.x2 && py >= k.y1 && py <= k.y2;
    }

    function petaLompat(px) {
        const k = petaKotak(), r = petaRentang();
        const wx = r.a + (px - k.x1) / (k.x2 - k.x1) * (r.b - r.a);
        offsetX = canvas.width / 2 - wx * scale;
        draw();
    }

    /* --------- navigasi cepat --------- */

    function muatSemua() {
        if (!boxTerlihat().length && !items.cables.length) return;
        const r = { a: xDokAwal() - 30, b: xDokAkhir() + 30 };
        const L = hitungLayout();
        const ys = Object.values(L.map).filter(v => v !== null && v !== undefined);
        const atas = items.baseY - 60;
        const bawah = ys.length ? Math.max(...ys) + 40 : items.baseY + BOX_H + 60;
        const lebar = r.b - r.a, tinggi = bawah - atas;
        scale = Math.min((canvas.width - 60) / lebar,
                         (canvas.height - PETA_T - 70) / tinggi, 2);
        scale = Math.max(0.02, scale);
        offsetX = 24 - r.a * scale;
        offsetY = 30 - atas * scale;
        draw();
    }

    function keODP(arah) {
        const BT = boxTerlihat();
        if (!BT.length) return;
        const tengah = (-offsetX + canvas.width / 2) / scale;
        let i;
        if (arah > 0) i = BT.findIndex(b => b.x + b.w / 2 > tengah + 5);
        else { const c = BT.filter(b => b.x + b.w / 2 < tengah - 5); i = c.length ? BT.indexOf(c[c.length - 1]) : -1; }
        if (i < 0) i = arah > 0 ? BT.length - 1 : 0;
        const b = BT[i];
        offsetX = canvas.width / 2 - (b.x + b.w / 2) * scale;
        offsetY = canvas.height / 3 - b.y * scale;
        draw();
    }

    function ubahSkalaJarak(v) {
        items.skalaJarak = v;
        relayout(); saveState(); draw();
    }

    /* ================== PENYIMPANAN PROYEK ==================
       Backend: api.php di folder yang sama. Tiap proyek satu berkas
       JSON di data/. Karena berjalan di server lokal (XAMPP), simpan
       otomatis aman dilakukan — tidak ada batas kuota permintaan.
    ========================================================= */

    const API_URL = 'api.php';
    const API_KEY = '';          // samakan dengan API_KEY di api.php kalau diisi
    const FORMAT  = 4;

    let proyekId = null, proyekNama = null, adaPerubahan = false;
    let otomatisNyala = true, jedaSimpan = null, sedangSimpan = false;

    function bungkusData() {
        return JSON.stringify({
            format: FORMAT,
            items: items,
            urut: { cable: nextCableId, box: nextBoxId, conn: nextConnectorId,
                    link: nextLinkId, tube: nextTubeId, feeder: nextFeederId, olt: nextOltId },
            tampilan: { scale, offsetX, offsetY }
        });
    }

    function ringkasData() {
        return items.feeders.length + ' feeder · ' + items.cables.length + ' core · '
             + items.boxes.length + ' ODP · ' + items.connectors.length + ' splice';
    }

    function pasangData(obj) {
        const d = (typeof obj === 'string') ? JSON.parse(obj) : obj;
        if (!d || !d.items) throw new Error('Struktur data tidak dikenali.');
        items = d.items;
        items.tubes   = items.tubes   || [];
        items.feeders = items.feeders || [];
        items.links   = items.links   || [];
        items.gaps    = items.gaps    || [];
        items.baseCableY = items.baseCableY || 0;
        items.skalaJarak = items.skalaJarak || 'padat';
        items.tampilODP  = items.tampilODP  || 'lengkap';
        if (items.feederAktif === undefined) items.feederAktif = null;

        const maxId = arr => arr.reduce((m, x) => Math.max(m, x.id + 1), 0);
        const u = d.urut || {};
        nextCableId     = u.cable  ?? maxId(items.cables);
        nextBoxId       = u.box    ?? maxId(items.boxes);
        nextConnectorId = u.conn   ?? maxId(items.connectors);
        nextLinkId      = u.link   ?? maxId(items.links);
        nextTubeId      = u.tube   ?? maxId(items.tubes);
        nextFeederId    = u.feeder ?? maxId(items.feeders);
        nextOltId       = u.olt    ?? maxId(items.olts);
        if (d.tampilan) { scale = d.tampilan.scale || 1; offsetX = d.tampilan.offsetX || 100; offsetY = d.tampilan.offsetY || 150; }

        fokusCore = null; fokusBox = null; segarkanFokusBox();
        invalidateLayout(); relayout(); renderTubePanel();
        if (tabSisi === 'odp') renderDaftarODP();
        const sel = document.getElementById('skalaJarak'); if (sel) sel.value = items.skalaJarak;
        const sel2 = document.getElementById('tampilODP'); if (sel2) sel2.value = items.tampilODP;
        history = []; historyIndex = -1; saveState();
        adaPerubahan = false; perbaruiJejak(); draw();
    }

    async function panggilAPI(aksi, muatan = {}) {
        const r = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.assign({ aksi, kunci: API_KEY }, muatan))
        });
        const teks = await r.text();
        let j;
        try { j = JSON.parse(teks); }
        catch (e) {
            // Balasan bukan JSON — biasanya halaman pengecekan bot hosting
            // gratis, atau server sedang bermasalah. Ini BUKAN kepastian
            // bahwa proyeknya tidak ada, jadi ditandai 'nonjson' supaya
            // pemanggilnya tidak buru-buru menganggap data hilang.
            const err = new Error('Balasan server bukan JSON. Cuplikan: ' + teks.slice(0, 140));
            err.tipe = 'nonjson'; err.status = r.status;
            throw err;
        }
        if (!j.ok) {
            const err = new Error(j.pesan || 'Gagal.');
            err.tipe = 'server'; err.status = r.status;
            throw err;
        }
        return j;
    }

    /* --------- penanda keadaan di bilah status --------- */
    function perbaruiJejak(pesan) {
        const el = document.getElementById('jejak');
        if (!el) return;
        if (pesan) { el.innerHTML = pesan; return; }
        if (!proyekNama) { el.innerHTML = '<i class="tt kosong"></i>Belum disimpan'; return; }
        el.innerHTML = '<i class="tt ' + (adaPerubahan ? 'ubah' : 'aman') + '"></i>'
                     + escHTML(proyekNama) + (adaPerubahan ? ' — ada perubahan' : ' — tersimpan');
    }

    function tandaiBerubah() {
        adaPerubahan = true; perbaruiJejak();
        if (!otomatisNyala || !proyekId) return;
        clearTimeout(jedaSimpan);
        jedaSimpan = setTimeout(() => simpanProyek(true), 1200);   // tunggu diam sejenak
    }

    async function simpanProyek(otomatis) {
        if (sedangSimpan) return;
        let nama = proyekNama;
        if (!otomatis || !proyekId) {
            if (!otomatis) {
                const t = prompt('Nama proyek:', nama || 'Jalur ' + new Date().toISOString().slice(0, 10));
                if (t === null) return;
                nama = t.trim();
            }
            if (!nama) return alert('Nama proyek tidak boleh kosong.');
        }
        sedangSimpan = true;
        perbaruiJejak('<i class="tt simpan"></i>Menyimpan…');
        try {
            const j = await panggilAPI('simpan', {
                id: (proyekNama === nama ? proyekId : '') || '',
                nama, data: bungkusData(), ringkas: ringkasData(), otomatis: !!otomatis
            });
            proyekId = j.id; proyekNama = nama; adaPerubahan = false;
            perbaruiJejak();
        } catch (e) {
            perbaruiJejak('<i class="tt galat"></i>Gagal menyimpan');
            if (!otomatis) alert('Gagal menyimpan.\n\n' + e.message
                + '\n\nPeriksa Apache di XAMPP dan izin tulis folder data/.');
        } finally { sedangSimpan = false; }
    }

    function toggleOtomatis(el) {
        otomatisNyala = el.checked;
        if (otomatisNyala && adaPerubahan && proyekId) simpanProyek(true);
    }

    /* --------- daftar proyek --------- */
    function bukaProyekPanel() { document.getElementById('pjWrap').classList.add('buka'); muatDaftarProyek(); }
    function tutupProyekPanel() { document.getElementById('pjWrap').classList.remove('buka'); }

    async function muatDaftarProyek() {
        const wadah = document.getElementById('pjList');
        wadah.innerHTML = '<div class="kosong">Memuat…</div>';
        try {
            const j = await panggilAPI('daftar');
            if (!j.data.length) {
                wadah.innerHTML = '<div class="kosong">Belum ada proyek tersimpan.<br>'
                                + 'Tekan <b>Simpan</b> di bilah atas untuk membuat yang pertama.</div>';
                return;
            }
            wadah.innerHTML = j.data.map(p =>
                '<div class="pj' + (proyekId === p.id ? ' on' : '') + '">'
              +   '<div class="t"><b>' + escHTML(p.nama) + '</b>'
              +     '<span>' + escHTML(p.ringkas || '') + ' · ' + escHTML(p.diubah)
              +     ' · ' + ((p.ukuran || 0) / 1024).toFixed(1) + ' KB</span></div>'
              +   '<button class="aksi-kecil" onclick="bukaProyek(\'' + escJS(p.id) + '\')">Buka</button>'
              +   '<button class="aksi-kecil bahaya" onclick="hapusProyek(\'' + escJS(p.id) + '\',\''
              +     escJS(p.nama) + '\')">Hapus</button>'
              + '</div>').join('');
        } catch (e) {
            wadah.innerHTML = '<div class="kosong">Tidak bisa menghubungi <code>api.php</code>.<br><br>'
                + escHTML(e.message) + '<br><br>'
                + 'Pastikan berkas ini dibuka lewat <code>http://localhost/…</code>, '
                + 'bukan dari <code>file:///</code>, dan Apache sedang berjalan.</div>';
        }
    }
    function escJS(t) { return String(t == null ? '' : t).replace(/['\\]/g, '\\$&'); }

    async function bukaProyek(id) {
        if (adaPerubahan && !confirm('Ada perubahan yang belum disimpan. Tetap buka proyek lain?')) return;
        try {
            const j = await panggilAPI('buka', { id });
            pasangData(j.proyek.data);
            proyekId = j.proyek.id; proyekNama = j.proyek.nama;
            perbaruiJejak(); tutupProyekPanel();
            if (tampilan === 'ringkasan') renderDash();
        } catch (e) { alert('Gagal membuka proyek.\n\n' + e.message); }
    }

    async function hapusProyek(id, nama) {
        if (!confirm('Hapus proyek "' + nama + '" ?\nBerkasnya dihapus permanen dari folder data/.')) return;
        try {
            await panggilAPI('hapus', { id });
            if (proyekId === id) { proyekId = null; proyekNama = null; perbaruiJejak(); }
            muatDaftarProyek();
        } catch (e) { alert('Gagal menghapus.\n\n' + e.message); }
    }

    function proyekBaru() {
        if (adaPerubahan && !confirm('Ada perubahan yang belum disimpan. Mulai proyek baru?')) return;
        proyekId = null; proyekNama = null;
        clearCanvas(true);
        perbaruiJejak(); tutupProyekPanel();
    }

    /* --------- cadangan berkas lokal --------- */
    function unduhJSON() {
        const b = new Blob([bungkusData()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = (proyekNama || 'ftth-core').replace(/[^\w\-]+/g, '_') + '.json';
        a.click(); URL.revokeObjectURL(a.href);
    }
    function unggahJSON(input) {
        const f = input.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
            try {
                pasangData(r.result);
                proyekId = null; proyekNama = f.name.replace(/\.json$/i, '');
                adaPerubahan = true; perbaruiJejak();
            } catch (e) { alert('Berkas tidak bisa dibaca.\n\n' + e.message); }
        };
        r.readAsText(f); input.value = '';
    }

    window.addEventListener('beforeunload', e => {
        if (adaPerubahan) { e.preventDefault(); e.returnValue = ''; }
    });

    /* Tanpa localStorage, halaman tidak bisa "mengingat" proyek mana yang
       terakhir dibuka di sesi sebelumnya. Jadi setiap kali dibuka, lembar
       kerja mulai kosong dan pengguna memilih sendiri lewat panel Proyek
       (yang datanya diambil langsung dari server, bukan dari browser). */
    function siapkanAwal() {
        perbaruiJejak();
    }

    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); simpanProyek(false); }
    });

    /* ============== PENELUSURAN JALUR SUPLAI ==============
       Dari port IN sebuah ODP ditelusuri mundur: ruas core mana yang
       menyuplainya, lalu port dan ODP mana yang memasok ruas itu, dan
       seterusnya sampai bertemu pangkal feeder.

       Dasarnya sama dengan mesin pemotongan core: sebuah ruas dimiliki
       titik splice berarah 'right' di kiri, dan dipakai titik splice
       berarah 'left' di kanan.
    ====================================================== */

    function labelPort(box, tipe, idx) {
        if (tipe === 'in') return 'IN';
        const f = portBebas(box)[idx];
        return f ? f.label : ('OUT' + (idx + 1));
    }
    function rasioPortTahap(box, tipe, idx) {
        if (tipe === 'in') return rasioMasuk(box);
        const f = portBebas(box)[idx];
        const t = f ? tahapDari(box)[f.tahap] : null;
        return t ? t.r : null;
    }
    function noODP(box) {
        const i = boxFeeder(box.feederId).indexOf(box);
        return (box.nama || ('ODP-' + (i + 1)));
    }

    // splice lain pada core yang sama, yang memasok ruas tempat conn berada
    /* Dua titik splice hanya benar-benar tersambung kalau berada pada RUAS
       core yang sama. Tanpa pemeriksaan ini, splice ODP lain di antaranya
       memutus core tapi tetap dianggap menyuplai — ODP tampak punya daya
       optik padahal core-nya tidak tersambung ke mana-mana. */
    function seruas(cable, x1, x2) {
        if (!cable) return false;
        const a = Math.min(x1, x2), b = Math.max(x1, x2);
        const eps = 0.5;
        return getCableSegments(cable).some(s => s.x1 - eps <= a && s.x2 + eps >= b);
    }

    function pemasokRuas(conn) {
        const cx = getCutX(conn); if (cx === null) return null;
        const kabel = items.cables.find(c => c.id === conn.cableId);
        const dir = conn.dir || 'right';
        // Hanya port OUT yang bisa MEMASOK — port IN itu penerima. Tanpa
        // syarat ini, dua ODP yang saling berhadapan lewat satu ruas akan
        // dianggap saling menyuplai dan penelusuran berputar tanpa henti.
        const lain = items.connectors
            .filter(c => c.cableId === conn.cableId && c.id !== conn.id && c.portType === 'out')
            .map(c => ({ c, x: getCutX(c) })).filter(o => o.x !== null);
        const cocok = (dir === 'left')
            ? lain.filter(o => o.x < cx && (o.c.dir || 'right') === 'right').sort((a, b) => b.x - a.x)
            : lain.filter(o => o.x > cx && (o.c.dir || 'right') === 'left').sort((a, b) => a.x - b.x);
        const pilih = cocok.find(o => seruas(kabel, cx, o.x));
        return pilih ? pilih.c : null;
    }

    // splice lain yang MEMAKAI ruas yang dipasok oleh conn
    function pemakaiRuas(conn) {
        const cx = getCutX(conn); if (cx === null) return [];
        const dir = conn.dir || 'right';
        // Hanya port IN yang MEMAKAI pasokan
        const lain = items.connectors
            .filter(c => c.cableId === conn.cableId && c.id !== conn.id && c.portType === 'in')
            .map(c => ({ c, x: getCutX(c) })).filter(o => o.x !== null);
        const kabel = items.cables.find(c => c.id === conn.cableId);
        const cocok = (dir === 'right')
            ? lain.filter(o => o.x > cx && (o.c.dir || 'right') === 'left').sort((a, b) => a.x - b.x)
            : lain.filter(o => o.x < cx && (o.c.dir || 'right') === 'right').sort((a, b) => b.x - a.x);
        const pilih = cocok.find(o => seruas(kabel, cx, o.x));
        return pilih ? [pilih.c] : [];
    }

    /* Rantai suplai sebuah ODP, dari dirinya sampai pangkal feeder */
    function jalurSuplai(box) {
        const langkah = [], dilewati = new Set();
        let kini = box, aman = 0;
        while (kini && aman++ < 20) {
            if (dilewati.has(kini.id)) { langkah.push({ jenis: 'putar', box: kini }); break; }
            dilewati.add(kini.id);
            const masuk = items.connectors.find(c => c.boxId === kini.id && c.portType === 'in');

            // Kabel precon / dropcore antar ODP juga jalur suplai, jadi ikut
            // ditelusuri kalau port IN tidak displice langsung ke core.
            if (!masuk) {
                const jp = items.links.find(l => (l.aBoxId === kini.id && l.aType === 'in')
                                              || (l.bBoxId === kini.id && l.bType === 'in'));
                if (jp) {
                    const sisi = (jp.aBoxId === kini.id && jp.aType === 'in')
                        ? { boxId: jp.bBoxId, tipe: jp.bType, idx: jp.bIdx }
                        : { boxId: jp.aBoxId, tipe: jp.aType, idx: jp.aIdx };
                    const bAsal = items.boxes.find(b => b.id === sisi.boxId);
                    langkah.push({ jenis: 'jumper', box: kini, link: jp, asalBox: bAsal, asalPort: sisi });
                    if (!bAsal || bAsal.id === kini.id) break;
                    kini = bAsal; continue;
                }
                langkah.push({ jenis: 'putus', box: kini }); break;
            }
            const kabel = items.cables.find(c => c.id === masuk.cableId);
            const asal = pemasokRuas(masuk);
            if (!asal) {
                /* Tanpa pemasok, ODP ini hanya dapat daya kalau ruasnya
                   menyentuh PANGKAL core — ujung kabel dari OLT.

                   Tapi kalau core itu SUDAH DIPAKAI splitter lain untuk
                   menyalurkan keluarannya (ada OUT di core yang sama), core
                   tersebut bukan lagi core feeder murni: ia sudah beralih
                   jadi core distribusi. Ruas sisa di dekat pangkalnya adalah
                   potongan mati, bukan jalur dari OLT. */
                const cx = getCutX(masuk);
                const dir = masuk.dir || 'right';
                const awalCore = Math.max(xDokAwal(), xMulaiCable(kabel));
                const menyentuhPangkal = (dir === 'left') && seruas(kabel, awalCore + 1, cx);

                /* "Dipakai splitter lain" hanya berlaku kalau OUT itu milik
                   ODP LAIN. Kalau OUT-nya milik ODP yang sama (splitter ini
                   sendiri menyisipkan diri di tengah core lalu melanjutkan
                   core yang sama ke arah lain), itu bukan "dipakai splitter
                   lain" — itu splitter ini sendiri, jadi ruasnya tetap sah
                   dianggap dari pangkal. */
                const dipakaiSplitter = items.connectors.some(c =>
                    c.cableId === masuk.cableId && c.portType === 'out' && c.boxId !== kini.id);

                const f = feederOf(tubeOf(kabel));
                langkah.push({ jenis: (menyentuhPangkal && !dipakaiSplitter) ? 'pangkal' : 'buntu',
                               box: kini, kabel, feeder: f,
                               sebab: (menyentuhPangkal && dipakaiSplitter) ? 'dipakai-splitter' : null });
                break;
            }
            const boxAsal = items.boxes.find(b => b.id === asal.boxId);
            langkah.push({ jenis: 'lompat', box: kini, kabel, asalBox: boxAsal, asalConn: asal });
            if (!boxAsal || boxAsal.id === kini.id) break;
            kini = boxAsal;
        }
        return langkah;
    }

    /* ODP yang disuplai oleh ODP ini */
    function jalurTurunan(box) {
        const hasil = [];
        // lewat kabel precon / dropcore
        items.links.forEach(l => {
            let sini = null, sana = null;
            if (l.aBoxId === box.id) { sini = { tipe: l.aType, idx: l.aIdx }; sana = { boxId: l.bBoxId, tipe: l.bType, idx: l.bIdx }; }
            else if (l.bBoxId === box.id) { sini = { tipe: l.bType, idx: l.bIdx }; sana = { boxId: l.aBoxId, tipe: l.aType, idx: l.aIdx }; }
            if (!sini || sini.tipe !== 'out' || !sana || sana.tipe !== 'in') return;
            const b = items.boxes.find(x => x.id === sana.boxId);
            if (b && b.id !== box.id) hasil.push({ box: b, dariPort: sini.idx, link: l, kePort: 'in' });
        });
        items.connectors.filter(c => c.boxId === box.id && c.portType === 'out').forEach(oc => {
            pemakaiRuas(oc).forEach(pc => {
                const b = items.boxes.find(x => x.id === pc.boxId);
                if (b && b.id !== box.id)
                    hasil.push({ box: b, dariPort: oc.portIdx, kabel: items.cables.find(c => c.id === oc.cableId),
                                 kePort: pc.portType, kePortIdx: pc.portIdx });
            });
        });
        return hasil;
    }

    /* ---------------- panel rincian ---------------- */

    let infoBoxId = null;

    function bukaInfoODP(id) {
        const box = items.boxes.find(b => b.id === (id !== undefined ? id : menuBoxId));
        if (!box) return;
        infoBoxId = box.id;
        hideSplitterMenu();
        renderInfoODP();
        document.getElementById('inWrap').classList.add('buka');
    }
    function tutupInfoODP() { document.getElementById('inWrap').classList.remove('buka'); }

    function barisKabel(kabel, catatanBisaDiubah) {
        if (!kabel) return '';
        const f = feederOf(tubeOf(kabel)), t = tubeOf(kabel);
        return '<div class="in-core">'
             +   '<span class="tp-dot" style="background:' + kabel.color + '"></span>'
             +   '<span class="in-cn"><b>Core ' + kabel.coreId + ' — ' + escHTML(kabel.nama || '') + '</b>'
             +     '<span>' + escHTML(f ? f.nama : '-') + ' · ' + escHTML(t ? t.nama : '-') + '</span></span>'
             +   (catatanBisaDiubah
                   ? '<button class="aksi-kecil" onclick="ubahCatatanCore(' + kabel.id + ')">'
                     + (kabel.catatan ? 'Ubah catatan' : 'Beri catatan') + '</button>' : '')
             + (kabel.catatan ? '<div class="in-cat">' + escHTML(kabel.catatan) + '</div>' : '')
             + '</div>';
    }

    function renderInfoODP() {
        const box = items.boxes.find(b => b.id === infoBoxId);
        if (!box) return;
        const wadah = document.getElementById('inIsi');
        const f = feederODP(box);

        document.getElementById('inJudul').textContent = noODP(box);
        document.getElementById('inSub').textContent =
            (f ? f.nama + ' · ' : '') + rantaiTeks(box) + ' · ' + box.numOutputs + ' port'
            + (box.alamat ? ' · ' + box.alamat : '');

        // ---- anggaran daya ----
        const dy = dayaODP(box);
        let html = '';
        if (dy.ok) {
            const m = mutuDaya(dy.dayaKeluar);
            html += '<div class="in-daya" style="border-color:' + m.warna + '">'
                 +   '<div class="dy-kotak"><span class="eyebrow">Daya masuk ODP</span>'
                 +     '<b>' + fmtDb(dy.dayaMasuk) + ' <i>dBm</i></b></div>'
                 +   (dy.tahapMasuk
                       ? '<div class="dy-panah">−' + rugiSplitter(dy.tahapMasuk).toFixed(1)
                         + ' dB<br><span>splitter 1:' + dy.tahapMasuk + '</span></div>'
                         + '<div class="dy-kotak"><span class="eyebrow">Keluar ke pelanggan</span>'
                         + '<b style="color:' + m.warna + '">' + fmtDb(dy.dayaKeluar) + ' <i>dBm</i></b></div>'
                       : '')
                 +   '<div class="dy-mutu" style="background:' + m.warna + '">' + m.nama + '</div>'
                 + '</div>'
                 + (dy.port && dy.port.length > 1 ? dayaPerPortHTML(box, dy) : '')
                 + '<details class="dy-rinci"><summary>Rincian perhitungan · jarak '
                 +   Math.round(dy.jarak).toLocaleString('id-ID') + ' m</summary><table class="tabel">'
                 +   dy.rinciKeluar.map(r =>
                       '<tr><td>' + escHTML(r.label) + '</td><td class="num" style="text-align:right;color:'
                       + (r.nilai >= 0 ? 'var(--hijau)' : 'var(--muted)') + '">'
                       + fmtDb(r.nilai) + (r.jenis === 'awal' ? ' dBm' : ' dB') + '</td></tr>').join('')
                 +   '<tr><td><b>Hasil akhir</b></td><td class="num" style="text-align:right"><b style="color:'
                 +     m.warna + '">' + fmtDb(dy.dayaKeluar) + ' dBm</b></td></tr>'
                 + '</table>'
                 + '<div class="dy-rekap"><span class="eyebrow">Rugi menurut jenis</span><div>'
                 +   Object.keys(dy.rekap).map(k =>
                       '<span class="chip">' + (dy.NAMA_JENIS[k] || k) + ' ' + fmtDb(dy.rekap[k]) + ' dB</span>').join('')
                 +   '<span class="chip" style="border-color:var(--jingga);color:var(--jingga)">Total '
                 +     fmtDb(dy.rugiTotal) + ' dB</span>'
                 + '</div></div>'
                 + '<button class="aksi-kecil" onclick="bukaAnggaran()">Ubah anggaran daya</button></details>';
        } else {
            html += '<div class="in-daya kosongdaya">Daya belum bisa dihitung — ' + escHTML(dy.alasan) + '</div>';
        }

        // ---- rantai suplai ----
        const jalur = jalurSuplai(box);
        html += '<div class="in-judul">Disuplai dari</div>';
        if (!jalur.length || jalur[0].jenis === 'putus') {
            html += '<div class="kosong">Port IN belum displice ke core mana pun.</div>';
        } else {
            html += '<ol class="in-rantai">';
            jalur.forEach((l, i) => {
                if (l.jenis === 'lompat') {
                    const r = rasioPortTahap(l.asalBox, 'out', l.asalConn.portIdx);
                    const w = warnaRasio(r);
                    html += '<li>'
                         +   '<div class="in-b"><b>' + escHTML(noODP(l.box)) + '</b>'
                         +     '<span class="in-p">port IN</span></div>'
                         +   '<div class="in-panah">↑ lewat</div>'
                         +   barisKabel(l.kabel, true)
                         +   '<div class="in-b"><b>' + escHTML(noODP(l.asalBox)) + '</b>'
                         +     '<span class="chip"><span class="b" style="background:' + w.isi + '"></span>'
                         +       'splitter 1:' + r + ' · port ' + labelPort(l.asalBox, 'out', l.asalConn.portIdx) + '</span>'
                         +     '<button class="aksi-kecil" onclick="bukaInfoODP(' + l.asalBox.id + ')">Buka</button></div>'
                         + '</li>';
                } else if (l.jenis === 'pangkal') {
                    html += '<li><div class="in-b"><b>' + escHTML(noODP(l.box)) + '</b>'
                         +   '<span class="in-p">port IN</span></div>'
                         +   '<div class="in-panah">↑ langsung dari kabel utama</div>'
                         +   barisKabel(l.kabel, true)
                         +   '<div class="in-b"><b>' + escHTML(l.feeder ? l.feeder.nama : 'Feeder') + '</b>'
                         +     '<span class="in-p">pangkal jalur</span></div></li>';
                } else if (l.jenis === 'jumper') {
                    const r = l.asalPort.tipe === 'out'
                            ? rasioPortTahap(l.asalBox, 'out', l.asalPort.idx) : null;
                    const w = warnaRasio(r);
                    html += '<li style="border-left-color:' + (l.link.color || '#888') + '">'
                         +   '<div class="in-b"><b>' + escHTML(noODP(l.box)) + '</b>'
                         +     '<span class="in-p">port IN</span></div>'
                         +   '<div class="in-panah">↑ lewat kabel precon / dropcore</div>'
                         +   '<div class="in-core">'
                         +     '<span class="tp-dot" style="background:' + (l.link.color || '#888') + '"></span>'
                         +     '<span class="in-cn"><b>' + escHTML(l.link.nama || 'Kabel precon') + '</b>'
                         +       '<span>' + (l.asalBox ? escHTML(noODP(l.asalBox)) + ' port '
                         +         labelPort(l.asalBox, l.asalPort.tipe, l.asalPort.idx) : '-')
                         +       ' → ' + escHTML(noODP(l.box)) + ' port IN</span></span>'
                         +     '<button class="aksi-kecil" onclick="ubahNamaJumper(' + l.link.id + ')">'
                         +       (l.link.nama ? 'Ubah nama' : 'Beri nama') + '</button>'
                         +     (l.link.catatan ? '<div class="in-cat">' + escHTML(l.link.catatan) + '</div>' : '')
                         +   '</div>'
                         +   (l.asalBox
                               ? '<div class="in-b"><b>' + escHTML(noODP(l.asalBox)) + '</b>'
                                 + (r ? '<span class="chip"><span class="b" style="background:' + w.isi + '"></span>'
                                        + 'splitter 1:' + r + ' · port ' + labelPort(l.asalBox, 'out', l.asalPort.idx) + '</span>' : '')
                                 + '<button class="aksi-kecil" onclick="bukaInfoODP(' + l.asalBox.id + ')">Buka</button></div>'
                               : '<div class="kosong">ODP asal tidak ditemukan.</div>')
                         + '</li>';
                } else if (l.jenis === 'buntu') {
                    html += '<li style="border-left-color:var(--merah)">'
                         +   '<div class="in-b"><b>' + escHTML(noODP(l.box)) + '</b>'
                         +     '<span class="in-p">port IN</span></div>'
                         +   '<div class="in-panah">↑ tersambung ke</div>'
                         +   barisKabel(l.kabel, true)
                         +   '<div class="kosong" style="text-align:left;padding:6px 2px">'
                         +     (l.sebab === 'dipakai-splitter'
                               ? 'Core ini <b>sudah dipakai splitter lain</b> sebagai core distribusi, '
                                 + 'sehingga ruas di sini bukan lagi jalur dari OLT melainkan potongan mati. '
                                 + 'Sambungkan ke keluaran splitter, atau pakai core lain yang masih kosong.'
                               : 'Ruas core ini <b>tidak dipasok siapa pun</b> — terputus dari kabel utama '
                                 + 'maupun dari OUT splitter lain. Periksa arah splicing atau sambungan yang hilang.')
                         +   '</div></li>';
                } else if (l.jenis === 'putar') {
                    html += '<li><div class="kosong">Jalur berputar kembali ke '
                         +   escHTML(noODP(l.box)) + ' — periksa arah splicingnya.</div></li>';
                } else {
                    html += '<li><div class="kosong">' + escHTML(noODP(l.box)) + ' belum displice.</div></li>';
                }
            });
            html += '</ol>';
        }

        // ---- turunan ----
        const turun = jalurTurunan(box);
        html += '<div class="in-judul">Menyuplai</div>';
        if (!turun.length) html += '<div class="kosong">Belum ada ODP lain yang disuplai dari sini.</div>';
        else html += turun.map(t => {
            const r = rasioPortTahap(box, 'out', t.dariPort);
            const w = warnaRasio(r);
            const lewat = t.link
                ? '<span class="in-panah">→ ' + escHTML(t.link.nama || 'kabel precon') + ' →</span>'
                : '<span class="in-panah">→ core ' + (t.kabel ? t.kabel.coreId + ' ' + escHTML(t.kabel.nama || '') : '?') + ' →</span>';
            return '<div class="in-turun">'
                 +   '<span class="chip"><span class="b" style="background:' + w.isi + '"></span>'
                 +     'port ' + labelPort(box, 'out', t.dariPort) + ' · 1:' + r + '</span>'
                 +   lewat
                 +   '<b>' + escHTML(noODP(t.box)) + '</b>'
                 +   '<button class="aksi-kecil" onclick="bukaInfoODP(' + t.box.id + ')">Buka</button>'
                 + '</div>';
        }).join('');

        // ---- core yang menempel di ODP ini ----
        const kabelPakai = [...new Set(items.connectors.filter(c => c.boxId === box.id).map(c => c.cableId))]
            .map(id => items.cables.find(c => c.id === id)).filter(Boolean);
        html += '<div class="in-judul">Core yang dipakai ODP ini</div>';
        html += kabelPakai.length ? kabelPakai.map(k => barisKabel(k, true)).join('')
                                  : '<div class="kosong">Belum ada.</div>';

        wadah.innerHTML = html;
    }

    /* Daftar daya tiap port keluaran, dikelompokkan per tahap splitter.
       Untuk ODP dengan 1:2 › 1:2, tiap tahap punya daya berbeda. */
    function dayaPerPortHTML(box, dy) {
        const T = tahapDari(box);
        const grup = {};
        dy.port.forEach(p => { (grup[p.tahap] = grup[p.tahap] || []).push(p); });

        let h = '<details class="dy-port" open><summary>Daya tiap port keluaran</summary>';
        Object.keys(grup).forEach(k => {
            const i = Number(k), t = T[i];
            const isi = grup[k];
            const wr = warnaPort(box, i);
            const masuk = dy.dayaTahap[i];
            h += '<div class="dp-grup">'
              +    '<div class="dp-kepala">'
              +      '<span class="dp-tag" style="background:' + wr.isi + '">S' + (i + 1) + '</span>'
              +      '<b>Splitter 1:' + t.r + '</b>'
              +      '<span class="dp-sumber">' + (t.dari === -1 ? 'dari port IN'
                        : 'dari S' + (t.dari + 1) + '-' + (t.dariPort + 1)) + '</span>'
              +      '<span class="dp-masuk">masuk ' + (masuk === null ? '—' : fmtDb(masuk) + ' dBm')
              +        ' · rugi −' + rugiSplitter(t.r).toFixed(1) + ' dB</span>'
              +    '</div><div class="dp-baris">';
            isi.forEach(p => {
                const m = p.daya === null ? null : mutuDaya(p.daya);
                const dipakai = portTaken(box.id, 'out', p.idx);
                h += '<span class="dp-port' + (dipakai ? ' pakai' : '') + '"'
                  +    ' style="border-color:' + (m ? m.warna : 'var(--line)') + '">'
                  +    '<i>' + p.label + '</i>'
                  +    '<b style="color:' + (m ? m.warna : 'var(--dim)') + '">'
                  +      (p.daya === null ? '—' : fmtDb(p.daya)) + '</b>'
                  +  '</span>';
            });
            h += '</div></div>';
        });
        h += '<div class="dp-ket">Semua port pada satu splitter menerima daya yang sama. '
          +  'Angka dalam dBm, sudah termasuk rugi splitter tahap itu.</div></details>';
        return h;
    }

    function ubahNamaJumper(linkId) {
        const l = items.links.find(x => x.id === linkId);
        if (!l) return;
        const n = prompt('Nama kabel penghubung antar ODP:\nmis. Precon 50 m, Dropcore 2 core, Patchcord',
                         l.nama || 'Kabel precon');
        if (n === null) return;
        l.nama = n.trim() || null;
        const c = prompt('Catatan (boleh dikosongkan):\nmis. panjang, tanggal pasang, redaman', l.catatan || '');
        if (c !== null) l.catatan = c.trim() || null;
        saveState(); renderInfoODP(); draw();
    }

    function ubahCatatanCore(cableId) {
        const k = items.cables.find(c => c.id === cableId);
        if (!k) return;
        const t = prompt('Catatan untuk core ' + k.coreId + ' (' + (k.nama || '') + '):\n'
                       + 'mis. tujuan, nomor OTDR, redaman, tanggal splice', k.catatan || '');
        if (t === null) return;
        k.catatan = t.trim() || null;
        saveState(); renderTubePanel(); renderInfoODP(); draw();
    }

    /* ================== PETA ODP & GPS ==================
       Peta digambar sendiri tanpa pustaka luar: ubin OpenStreetMap
       dipasang langsung sebagai <img> menurut proyeksi Web Mercator.
       Kalau tidak ada internet, ubin gagal termuat tapi penanda ODP
       tetap tampil di atas latar polos — masih berguna di lapangan.
    ==================================================== */

    const UBIN = 256;

    /* Lapisan peta yang boleh dipakai tanpa kunci API. Esri World Imagery
       menyediakan citra satelit gratis dengan syarat mencantumkan sumber —
       inilah pengganti sah untuk tampilan satelit Google. */
    const LAPISAN = {
        jalan:   { nama: 'Peta jalan', maksZ: 19,
                   url: () => 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                   kredit: '© OpenStreetMap' },
        // Citra satelit di pedesaan sering hanya tersedia sampai zoom 17.
        // Lebih dalam dari itu Esri mengembalikan ubin abu bertuliskan
        // "Map data not yet available", jadi zoomnya dibatasi.
        satelit: { nama: 'Satelit', maksZ: 17,
                   url: () => 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                   kredit: 'Citra © Esri, Maxar, Earthstar Geographics' },
        hibrida: { nama: 'Satelit + nama jalan', maksZ: 17,
                   url: () => 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                   lapis2: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
                   kredit: 'Citra © Esri · Nama tempat © Esri' }
    };
    let lapisanPeta = 'hibrida';

    let petaZ = 15, petaPusat = { lat: -4.8, lng: 105.45 };
    let posisiSaya = null, tandaTerpilih = null, seretMap = null;

    function alamatUbin(pola, z, x, y) {
        return pola.replace('{z}', z).replace('{x}', x).replace('{y}', y);
    }

    function lon2px(lon, z) { return (lon + 180) / 360 * Math.pow(2, z) * UBIN; }
    function lat2px(lat, z) {
        const r = lat * Math.PI / 180;
        return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z) * UBIN;
    }
    function px2lon(x, z) { return x / (Math.pow(2, z) * UBIN) * 360 - 180; }
    function px2lat(y, z) {
        const n = Math.PI - 2 * Math.PI * y / (Math.pow(2, z) * UBIN);
        return 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    }

    // ODP yang koordinatnya sudah terisi dan bisa dibaca
    function odpBerkoordinat() {
        return items.boxes.map(b => {
            const u = uraiKoordinat(b.koor);
            if (!u.ok || !u.nilai) return null;
            const [la, ln] = u.nilai.split(',').map(v => parseFloat(v));
            return isFinite(la) && isFinite(ln) ? { box: b, lat: la, lng: ln } : null;
        }).filter(Boolean);
    }

    function pindahPeta(t) {
        tampilan = t;
        ['navDash', 'navDesain', 'navPeta', 'navOlt'].forEach(id => {
            const el = document.getElementById(id); if (el) el.classList.remove('on');
        });
        const nav = { ringkasan: 'navDash', desain: 'navDesain', peta: 'navPeta', olt: 'navOlt' }[t];
        if (document.getElementById(nav)) document.getElementById(nav).classList.add('on');
        document.getElementById('side').style.display = (t === 'desain') ? '' : 'none';
        document.getElementById('dash').classList.toggle('on', t === 'ringkasan');
        document.getElementById('petaView').classList.toggle('on', t === 'peta');
        document.getElementById('oltView').classList.toggle('on', t === 'olt');
        const lbl = document.getElementById('labelTampilan');
        lbl.textContent = { ringkasan: 'Ringkasan', desain: 'Lembar kerja',
                            peta: 'Peta lokasi', olt: 'Manajemen OLT' }[t];
        lbl.style.setProperty('--nada', t === 'ringkasan' ? 'var(--jingga)'
                                      : t === 'peta' ? 'var(--hijau)'
                                      : t === 'olt' ? 'var(--tosca)' : 'var(--biru)');
        if (t === 'ringkasan') renderDash();
        else if (t === 'peta') muatPetaKeSemua();
        else if (t === 'olt') renderOlt();
        else resize();
    }

    function muatPetaKeSemua() {
        const d = odpBerkoordinat();
        if (d.length) {
            const laMin = Math.min(...d.map(o => o.lat)), laMax = Math.max(...d.map(o => o.lat));
            const lnMin = Math.min(...d.map(o => o.lng)), lnMax = Math.max(...d.map(o => o.lng));
            petaPusat = { lat: (laMin + laMax) / 2, lng: (lnMin + lnMax) / 2 };
            const kotak = document.getElementById('petaKanvas').getBoundingClientRect();
            const satuTitik = (laMin === laMax && lnMin === lnMax);
            let z = 18;
            if (satuTitik) {
                z = 16;   // rentangnya nol; tanpa ini zoom mentok 18 dan citra kosong
            } else {
                while (z > 2) {
                    const w = Math.abs(lon2px(lnMax, z) - lon2px(lnMin, z));
                    const h = Math.abs(lat2px(laMin, z) - lat2px(laMax, z));
                    if (w < kotak.width - 120 && h < kotak.height - 120) break;
                    z--;
                }
            }
            petaZ = Math.min(batasZoom(), Math.max(3, z));
        }
        renderPeta();
    }

    function renderPeta() {
        const wadah = document.getElementById('petaKanvas');
        if (!wadah) return;
        const kotak = wadah.getBoundingClientRect();
        const W = Math.max(200, kotak.width), H = Math.max(200, kotak.height);

        const cx = lon2px(petaPusat.lng, petaZ), cy = lat2px(petaPusat.lat, petaZ);
        const kiri = cx - W / 2, atas = cy - H / 2;
        const keLayar = (la, ln) => ({ x: lon2px(ln, petaZ) - kiri, y: lat2px(la, petaZ) - atas });

        // ---- ubin ----
        const n = Math.pow(2, petaZ);
        const x0 = Math.floor(kiri / UBIN), x1 = Math.floor((kiri + W) / UBIN);
        const y0 = Math.floor(atas / UBIN), y1 = Math.floor((atas + H) / UBIN);
        const L = LAPISAN[lapisanPeta] || LAPISAN.jalan;
        const pola = L.url(petaZ);
        let html = '<div class="pt-ubin">';
        for (let ty = y0; ty <= y1; ty++) {
            for (let tx = x0; tx <= x1; tx++) {
                if (ty < 0 || ty >= n) continue;
                const wx = ((tx % n) + n) % n;
                const gaya = ' style="left:' + (tx * UBIN - kiri) + 'px;top:' + (ty * UBIN - atas) + 'px"';
                html += '<img loading="lazy" src="' + alamatUbin(pola, petaZ, wx, ty) + '"' + gaya + ' alt="">';
                if (L.lapis2)
                    html += '<img loading="lazy" class="atas" src="' + alamatUbin(L.lapis2, petaZ, wx, ty) + '"' + gaya + ' alt="">';
            }
        }
        html += '</div>';

        // ---- penanda ODP ----
        const d = odpBerkoordinat();
        d.forEach(o => {
            const p = keLayar(o.lat, o.lng);
            if (p.x < -40 || p.x > W + 40 || p.y < -50 || p.y > H + 50) return;
            const f = feederODP(o.box);
            const warna = f ? f.warna : '#2F6BE0';
            const pilih = (tandaTerpilih === o.box.id) ? ' pilih' : '';
            const jarak = posisiSaya ? jarakMeterPeta(posisiSaya, o) : null;
            html += '<button class="pt-tanda' + pilih + '" style="left:' + p.x + 'px;top:' + p.y + 'px"'
                 +  ' onclick="pilihTandaPeta(' + o.box.id + ')" title="' + escHTML(noODP(o.box)) + '">'
                 +    '<i style="background:' + warna + '"></i>'
                 +    '<span>' + escHTML(noODP(o.box))
                 +      (jarak !== null ? ' · ' + fmtJarak(jarak) : '') + '</span>'
                 +  '</button>';
        });

        // ---- penanda posisi teknisi ----
        if (posisiSaya) {
            const p = keLayar(posisiSaya.lat, posisiSaya.lng);
            html += '<div class="pt-saya" style="left:' + p.x + 'px;top:' + p.y + 'px"><b></b></div>';
        }

        html += '<div class="pt-kredit">' + escHTML(L.kredit) + '</div>';
        wadah.innerHTML = html;

        document.getElementById('petaInfo').textContent =
            d.length + ' dari ' + items.boxes.length + ' ODP punya koordinat · '
            + (LAPISAN[lapisanPeta] || {}).nama + ' · zoom ' + petaZ
            + (petaZ >= batasZoom() ? ' (maksimum)' : '');
        renderDaftarDekat();
    }

    function batasZoom() {
        const L = LAPISAN[lapisanPeta];
        return (L && L.maksZ) ? L.maksZ : 19;
    }

    function gantiLapisan(v) {
        lapisanPeta = v;
        if (petaZ > batasZoom()) petaZ = batasZoom();
        renderPeta();
    }

    /* ---------- ekspor ke Google My Maps ----------
       Cara sah menaruh titik ODP di atas Google Maps: berkas KML diimpor
       ke Google My Maps, lalu petanya bisa dibuka di aplikasi Google Maps
       di HP teknisi lengkap dengan penandanya.
    ---------------------------------------------- */
    function unduhKML() {
        const d = odpBerkoordinat();
        if (!d.length) return alert('Belum ada ODP yang punya koordinat.');
        const esc = t => String(t == null ? '' : t).replace(/[<>&]/g, m => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[m]));

        // satu gaya penanda per feeder, memakai warnanya
        const feederPakai = [...new Set(d.map(o => o.box.feederId))];
        const ikon = { '#e8000d': 'red', '#8e44ad': 'purple', '#0f766e': 'green',
                       '#d35400': 'orange', '#2c3e50': 'blue', '#c2185b': 'pink' };

        let kml = '<?xml version="1.0" encoding="UTF-8"?>\n'
                + '<kml xmlns="http://www.opengis.net/kml/2.2"><Document>\n'
                + '<name>' + esc(proyekNama || 'FTTH Core') + '</name>\n'
                + '<description>' + esc(ringkasData()) + '</description>\n';

        feederPakai.forEach(fid => {
            const f = feederById(fid);
            const warna = ikon[(f ? f.warna : '').toLowerCase()] || 'blue';
            kml += '<Style id="f' + fid + '"><IconStyle><Icon><href>'
                 + 'https://maps.google.com/mapfiles/ms/icons/' + warna + '-dot.png'
                 + '</href></Icon></IconStyle></Style>\n';
        });

        feederPakai.forEach(fid => {
            const f = feederById(fid);
            kml += '<Folder><name>' + esc(f ? f.nama : 'Tanpa feeder') + '</name>\n';
            d.filter(o => o.box.feederId === fid).forEach(o => {
                const b = o.box;
                const ket = [
                    'Feeder: ' + (f ? f.nama : '-'),
                    'Splitter: ' + rantaiTeks(b) + ' (' + b.numOutputs + ' port)',
                    b.alamat ? 'Alamat: ' + b.alamat : null,
                    'Koordinat: ' + o.lat + ', ' + o.lng
                ].filter(Boolean).join('\n');
                kml += '<Placemark><name>' + esc(noODP(b)) + '</name>'
                     + '<styleUrl>#f' + fid + '</styleUrl>'
                     + '<description>' + esc(ket) + '</description>'
                     + '<Point><coordinates>' + o.lng + ',' + o.lat + ',0</coordinates></Point>'
                     + '</Placemark>\n';
            });
            kml += '</Folder>\n';
        });
        kml += '</Document></kml>';

        const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (proyekNama || 'odp').replace(/[^\w\-]+/g, '_') + '.kml';
        a.click(); URL.revokeObjectURL(a.href);

        alert('Berkas KML tersimpan (' + d.length + ' ODP).\n\n'
            + 'Cara menaruhnya di Google Maps:\n'
            + '1. Buka google.com/mymaps lalu "Buat peta baru"\n'
            + '2. Impor > pilih berkas KML ini\n'
            + '3. Peta bisa dibuka di aplikasi Google Maps HP lewat menu "Tempat Anda > Peta"');
    }

    function jarakMeterPeta(a, b) {
        const R = 6371000, rad = v => v * Math.PI / 180;
        const dLa = rad(b.lat - a.lat), dLn = rad(b.lng - a.lng);
        const x = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLn / 2) ** 2;
        return Math.round(2 * R * Math.asin(Math.sqrt(x)));
    }
    function fmtJarak(m) {
        return m < 1000 ? m + ' m' : (m / 1000).toFixed(m < 10000 ? 2 : 1) + ' km';
    }

    function zoomPeta(d) {
        const maks = batasZoom();
        const baru = Math.min(maks, Math.max(3, petaZ + d));
        if (d > 0 && petaZ >= maks) {
            document.getElementById('petaInfo').textContent =
                'Zoom maksimum ' + (LAPISAN[lapisanPeta] || {}).nama + ' (z' + maks + ')'
                + (lapisanPeta !== 'jalan' ? ' — pilih "Peta jalan" untuk lebih dekat.' : '.');
            return;
        }
        petaZ = baru; renderPeta();
    }

    function pilihTandaPeta(id) {
        tandaTerpilih = id;
        const o = odpBerkoordinat().find(x => x.box.id === id);
        if (o) petaPusat = { lat: o.lat, lng: o.lng };
        renderPeta();
    }

    /* ---------------- GPS ---------------- */

    function cariPosisiSaya() {
        const st = document.getElementById('petaGpsInfo');
        if (!navigator.geolocation) { st.textContent = 'Perangkat ini tidak mendukung GPS.'; return; }
        st.textContent = 'Mencari posisi…';
        navigator.geolocation.getCurrentPosition(pos => {
            posisiSaya = { lat: pos.coords.latitude, lng: pos.coords.longitude,
                           akurasi: Math.round(pos.coords.accuracy || 0) };
            petaPusat = { lat: posisiSaya.lat, lng: posisiSaya.lng };
            if (petaZ < 15) petaZ = 16;
            st.innerHTML = 'Posisi Anda: <b>' + posisiSaya.lat.toFixed(6) + ', ' + posisiSaya.lng.toFixed(6)
                         + '</b> · ketelitian ±' + posisiSaya.akurasi + ' m';
            renderPeta();
        }, err => {
            st.textContent = 'Gagal membaca GPS: ' + err.message
                + (location.protocol === 'http:' && location.hostname !== 'localhost'
                    ? ' — browser hanya mengizinkan GPS lewat https atau localhost.' : '');
        }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
    }

    function renderDaftarDekat() {
        const wadah = document.getElementById('petaDekat');
        if (!wadah) return;
        if (!posisiSaya) {
            wadah.innerHTML = '<div class="kosong">Tekan <b>Posisi saya</b> untuk mengurutkan ODP '
                            + 'menurut jarak dari tempat Anda berdiri.</div>';
            return;
        }
        const d = odpBerkoordinat()
            .map(o => Object.assign({ jarak: jarakMeterPeta(posisiSaya, o) }, o))
            .sort((a, b) => a.jarak - b.jarak).slice(0, 12);
        if (!d.length) { wadah.innerHTML = '<div class="kosong">Belum ada ODP berkoordinat.</div>'; return; }

        wadah.innerHTML = d.map((o, i) => {
            const f = feederODP(o.box);
            const rute = 'https://www.google.com/maps/dir/?api=1&destination=' + o.lat + ',' + o.lng;
            return '<div class="pd' + (tandaTerpilih === o.box.id ? ' on' : '') + '">'
                 +   '<span class="pd-no">' + (i + 1) + '</span>'
                 +   '<span class="pd-t" onclick="pilihTandaPeta(' + o.box.id + ')">'
                 +     '<b>' + escHTML(noODP(o.box)) + '</b>'
                 +     '<span>' + (f ? escHTML(f.nama) + ' · ' : '') + rantaiTeks(o.box)
                 +       (o.box.alamat ? ' · ' + escHTML(o.box.alamat) : '') + '</span></span>'
                 +   '<span class="pd-j">' + fmtJarak(o.jarak) + '</span>'
                 +   '<a class="aksi-kecil" href="' + rute + '" target="_blank" rel="noopener">Rute</a>'
                 +   '<button class="aksi-kecil" onclick="bukaInfoODP(' + o.box.id + ')">Info</button>'
                 + '</div>';
        }).join('');
    }

    /* seret peta */
    function pasangSeretPeta() {
        const el = document.getElementById('petaKanvas');
        if (!el) return;
        el.addEventListener('mousedown', e => {
            if (e.target.closest('.pt-tanda')) return;
            seretMap = { x: e.clientX, y: e.clientY, lat: petaPusat.lat, lng: petaPusat.lng };
            el.classList.add('seret');
        });
        window.addEventListener('mousemove', e => {
            if (!seretMap) return;
            const dx = e.clientX - seretMap.x, dy = e.clientY - seretMap.y;
            const cx = lon2px(seretMap.lng, petaZ) - dx, cy = lat2px(seretMap.lat, petaZ) - dy;
            petaPusat = { lat: px2lat(cy, petaZ), lng: px2lon(cx, petaZ) };
            renderPeta();
        });
        window.addEventListener('mouseup', () => {
            if (seretMap) { seretMap = null; el.classList.remove('seret'); }
        });
        el.addEventListener('wheel', e => { e.preventDefault(); zoomPeta(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    }

    /* ================== MANAJEMEN OLT ==================
       Satu atau beberapa perangkat OLT, masing-masing punya port PON.
       Tiap port bisa ditugaskan ke satu feeder dan satu core, sehingga
       perhitungan daya optik memakai daya port itu — bukan lagi nilai
       SFP tunggal untuk seluruh jaringan.
    ==================================================== */

    const OLT_MEREK = {
        'HSGQ':  { nama: 'HSGQ',  port: [1, 2, 4, 8, 16], sfp: 5 },
        'VSOL':  { nama: 'V-SOL', port: [1, 2, 4, 8, 16], sfp: 5 },
        'ZTE':   { nama: 'ZTE',   port: [4, 8, 16],       sfp: 5 },
        'HUAWEI':{ nama: 'Huawei',port: [8, 16],          sfp: 5 },
        'LAIN':  { nama: 'Lainnya', port: [1, 2, 4, 8, 16], sfp: 5 }
    };

    function daftarOlt() {
        if (!items.olts) items.olts = [];
        // migrasi data lama: daya dulu satu nilai per OLT, sekarang per port
        items.olts.forEach(o => {
            if (o.sfpBawaan === undefined) o.sfpBawaan = (o.sfp !== undefined ? o.sfp : 5);
            (o.ports || []).forEach(p => {
                if (p.sfp === undefined) p.sfp = o.sfpBawaan;
                if (p.catatan === undefined) p.catatan = '';
            });
        });
        return items.olts;
    }

    function tambahOlt() {
        const D = daftarOlt();
        const o = {
            id: nextOltId++,
            nama: 'OLT ' + (D.length + 1),
            merek: 'HSGQ',
            model: '',
            lokasi: '',
            sfpBawaan: 5,                 // dipakai saat port baru dibuat
            ports: []
        };
        aturJumlahPort(o, 4);
        D.push(o);
        saveState(); renderOlt(); draw();
        return o;
    }

    function aturJumlahPort(olt, n) {
        n = Math.max(1, Math.min(16, n | 0));
        while (olt.ports.length < n)
            olt.ports.push({ no: olt.ports.length + 1, feederId: null, cableId: null,
                             sfp: olt.sfpBawaan || 5, catatan: '' });
        olt.ports.length = n;
        olt.ports.forEach((p, i) => { p.no = i + 1; if (p.sfp === undefined) p.sfp = olt.sfpBawaan || 5; });
    }

    function hapusOlt(id) {
        const o = daftarOlt().find(x => x.id === id);
        if (!o) return;
        const terpakai = o.ports.filter(p => p.feederId !== null).length;
        if (!confirm('Hapus ' + o.nama + ' ?' + (terpakai ? '\n\n' + terpakai + ' port sedang ditugaskan ke feeder.' : ''))) return;
        items.olts = daftarOlt().filter(x => x.id !== id);
        saveState(); renderOlt(); draw();
    }

    /* Port OLT yang menyuplai sebuah core. Dipakai perhitungan daya. */
    function portUntukCable(cableId) {
        const kb = items.cables.find(c => c.id === cableId);
        if (!kb) return null;
        const fid = (feederOf(tubeOf(kb)) || {}).id;

        // 1. port yang menyebut core ini secara khusus
        for (const o of daftarOlt())
            for (const p of o.ports)
                if (p.cableId === cableId) return { olt: o, port: p, tepat: true };

        // 2. kalau tidak ada core spesifik yang cocok, cari port yang
        //    menangani feeder ini SECARA UMUM — yaitu p.cableId masih
        //    kosong (belum dikunci ke core tertentu). Port yang SUDAH
        //    dikunci ke core lain (mis. PON 1 -> core Biru) tidak boleh
        //    ikut menyuplai core lain (Orange, dst) di feeder yang sama.
        for (const o of daftarOlt())
            for (const p of o.ports)
                if (p.feederId !== null && p.feederId === fid && p.cableId === null)
                    return { olt: o, port: p, tepat: false };
        return null;
    }

    // daya pangkal untuk sebuah core: dari port OLT kalau ada, kalau tidak dari anggaran
    function dayaPangkal(cableId) {
        const t = portUntukCable(cableId);
        const ket = t && t.port.catatan ? ' — ' + t.port.catatan : '';
        if (t && t.tepat) return { ok: true, nilai: t.port.sfp, sumber: t.olt.nama + ' · port ' + t.port.no + ket };
        if (t) return { ok: true, nilai: t.port.sfp,
                        sumber: t.olt.nama + ' · port ' + t.port.no + ' (lewat feeder)' + ket };
        // Tidak ada port OLT yang menyuplai core ini sama sekali — daya
        // optik memang belum bisa dihitung, bukan diam-diam memakai nilai
        // bawaan seolah-olah sudah ada perangkat terpasang.
        return { ok: false, nilai: null, sumber: null };
    }

    /* ---------------- tampilan ---------------- */

    function renderOlt() {
        const wadah = document.getElementById('oltList');
        if (!wadah) return;
        const D = daftarOlt();

        const subEl = document.getElementById('oltSub');
        if (subEl) {
            if (!D.length) subEl.textContent = 'Catat perangkat OLT beserta port PON dan feeder tujuannya.';
            else {
                const port = D.reduce((a, o) => a + o.ports.length, 0);
                const pakai = D.reduce((a, o) => a + o.ports.filter(p => p.feederId !== null).length, 0);
                subEl.textContent = D.length + ' OLT · ' + pakai + ' dari ' + port + ' port PON terpakai';
            }
        }

        if (!D.length) {
            wadah.innerHTML = '<div class="kosong">Belum ada OLT.<br>Tekan <b>Tambah OLT</b> untuk mencatat perangkat '
                            + 'beserta port PON-nya.</div>';
            return;
        }

        wadah.innerHTML = D.map(o => {
            const opsiMerek = Object.keys(OLT_MEREK).map(k =>
                '<option value="' + k + '"' + (o.merek === k ? ' selected' : '') + '>'
                + OLT_MEREK[k].nama + '</option>').join('');
            const opsiJml = [1, 2, 4, 8, 16].map(n =>
                '<option value="' + n + '"' + (o.ports.length === n ? ' selected' : '') + '>'
                + n + ' port</option>').join('');

            const baris = o.ports.map(p => {
                const opsiFeeder = '<option value="">— belum dipakai —</option>'
                    + items.feeders.map(f => '<option value="' + f.id + '"'
                        + (p.feederId === f.id ? ' selected' : '') + '>' + escHTML(f.nama) + '</option>').join('');
                const kabelF = p.feederId === null ? []
                    : items.cables.filter(c => tubeFeeder(p.feederId).some(t => t.id === c.tubeId));
                const opsiCore = '<option value="">— semua core —</option>'
                    + kabelF.map(c => '<option value="' + c.id + '"' + (p.cableId === c.id ? ' selected' : '') + '>'
                        + 'Core ' + c.coreId + ' · ' + escHTML(c.nama || '') + '</option>').join('');
                const kb = items.cables.find(c => c.id === p.cableId);
                return '<tr>'
                     +   '<td><span class="ol-port' + (p.feederId !== null ? ' aktif' : '') + '">PON '
                     +     p.no + '</span></td>'
                     +   '<td><input type="number" step="0.5" class="ol-daya-port" value="' + p.sfp + '"'
                     +     ' onchange="setPortSfp(' + o.id + ',' + p.no + ',this.value)"> <i>dBm</i></td>'
                     +   '<td><select onchange="setPortFeeder(' + o.id + ',' + p.no + ',this.value)">'
                     +     opsiFeeder + '</select></td>'
                     +   '<td><select onchange="setPortCore(' + o.id + ',' + p.no + ',this.value)"'
                     +     (p.feederId === null ? ' disabled' : '') + '>' + opsiCore + '</select></td>'
                     +   '<td>' + (kb ? '<span class="chip"><span class="b" style="background:' + kb.color
                     +     '"></span>' + escHTML(kb.nama || '') + '</span>' : '<span class="pita-ket">—</span>') + '</td>'
                     +   '<td><input type="text" class="ol-catatan" placeholder="keterangan port…" value="'
                     +     escHTML(p.catatan || '') + '" onchange="setPortCatatan(' + o.id + ',' + p.no + ',this.value)"></td>'
                     + '</tr>';
            }).join('');

            const dipakai = o.ports.filter(p => p.feederId !== null).length;
            return '<div class="ol-kartu">'
                 +   '<div class="ol-kepala">'
                 +     '<input class="ol-nama" value="' + escHTML(o.nama) + '"'
                 +       ' onchange="setOltNama(' + o.id + ',this.value)">'
                 +     '<select onchange="setOltMerek(' + o.id + ',this.value)">' + opsiMerek + '</select>'
                 +     '<input class="ol-model" placeholder="model / seri" value="' + escHTML(o.model || '') + '"'
                 +       ' onchange="setOltModel(' + o.id + ',this.value)">'
                 +     '<select onchange="setOltPort(' + o.id + ',this.value)">' + opsiJml + '</select>'
                 +     '<span class="tp-badge">' + dipakai + '/' + o.ports.length + ' terpakai</span>'
                 +     '<button class="aksi-kecil bahaya" onclick="hapusOlt(' + o.id + ')">Hapus</button>'
                 +   '</div>'
                 +   '<input class="ol-lokasi" placeholder="lokasi perangkat (mis. POP Seputih Banyak)" value="'
                 +     escHTML(o.lokasi || '') + '" onchange="setOltLokasi(' + o.id + ',this.value)">'
                 +   '<table class="tabel ol-tabel"><thead><tr>'
                 +     '<th>Port PON</th><th>Daya port</th><th>Feeder tujuan</th><th>Core</th><th>Warna</th><th>Keterangan</th>'
                 +   '</tr></thead><tbody>' + baris + '</tbody></table>'
                 + '</div>';
        }).join('');
    }

    function cariOlt(id) { return daftarOlt().find(o => o.id === id); }
    function cariPort(id, no) { const o = cariOlt(id); return o ? o.ports.find(p => p.no === no) : null; }

    function setOltNama(id, v)  { const o = cariOlt(id); if (o) { o.nama = v.trim() || o.nama; saveState(); renderOlt(); draw(); } }
    function setOltModel(id, v) { const o = cariOlt(id); if (o) { o.model = v.trim(); saveState(); } }
    function setOltLokasi(id, v){ const o = cariOlt(id); if (o) { o.lokasi = v.trim(); saveState(); } }
    function setOltMerek(id, v) {
        const o = cariOlt(id); if (!o) return;
        o.merek = v;
        if (OLT_MEREK[v] && !o.ports.length) aturJumlahPort(o, OLT_MEREK[v].port[0]);
        saveState(); renderOlt();
    }
    function setOltPort(id, v)  { const o = cariOlt(id); if (o) { aturJumlahPort(o, parseInt(v)); saveState(); renderOlt(); draw(); } }

    function setPortSfp(id, no, v) {
        const p = cariPort(id, no); if (!p) return;
        const n = parseFloat(v); if (isFinite(n)) p.sfp = n;
        saveState(); renderOlt(); draw();
        if (tampilan === 'ringkasan') renderDash();
    }
    function setPortCatatan(id, no, v) {
        const p = cariPort(id, no); if (!p) return;
        p.catatan = v.trim();
        saveState(); renderOlt(); draw();
    }

    function setPortFeeder(id, no, v) {
        const p = cariPort(id, no); if (!p) return;
        p.feederId = v === '' ? null : Number(v);
        p.cableId = null;                       // core lama tidak lagi cocok
        saveState(); renderOlt(); draw();
    }
    function setPortCore(id, no, v) {
        const p = cariPort(id, no); if (!p) return;
        p.cableId = v === '' ? null : Number(v);
        saveState(); renderOlt(); draw();
        if (tampilan === 'ringkasan') renderDash();
    }

    /* ================== ANGGARAN DAYA OPTIK ==================
       Daya di sebuah ODP dihitung dengan menelusuri jalur suplainya dari
       pangkal (SFP/OLT), lalu menguranginya dengan:
         · redaman splitter tiap tahap yang dilewati
         · rugi sambungan (splice) di tiap titik
         · rugi konektor pada kabel precon/dropcore
         · redaman serat menurut panjang jalur

       Nilai bawaannya angka lazim pada 1310/1550 nm. Semua bisa diubah
       lewat menu Anggaran daya.
    ========================================================== */

    const RUGI_SPLITTER = {         // dB, sudah termasuk rugi sisipan
        2: 3.6, 4: 7.2, 8: 10.5, 16: 13.8, 32: 17.1
    };

    function anggaran() {
        if (!items.opt) items.opt = {};
        const o = items.opt;
        // o.sfp (daya SFP umum) sudah tidak dipakai — daya sekarang selalu
        // berasal dari port OLT yang ditugaskan lewat Manajemen OLT.
        if (o.serat === undefined)     o.serat = 0.35;   // dB per km @1310 nm
        if (o.splice === undefined)    o.splice = 0.1;   // dB per sambungan fusi
        if (o.konektor === undefined)  o.konektor = 0.5; // dB per konektor
        if (o.konOlt === undefined)    o.konOlt = 2;     // jumlah konektor di sisi OLT/ODC
        if (o.jarakOlt === undefined)  o.jarakOlt = 0;   // jarak OLT ke pangkal feeder (m)
        if (o.cadangan === undefined)  o.cadangan = 0;   // margin perbaikan/penuaan (dB)
        if (o.batasBaik === undefined) o.batasBaik = -22;
        if (o.batasKritis === undefined) o.batasKritis = -27;
        return o;
    }

    function rugiSplitter(r) { return RUGI_SPLITTER[r] !== undefined ? RUGI_SPLITTER[r] : 10 * Math.log10(r) + 1.2; }

    /* Rantai tahap dari akar (disuplai port IN box) sampai ke tahapIdx.
       Dipakai saat ODP LAIN menyambung lewat port keluaran sebuah splitter
       bertingkat: kalau port itu ada di S2 (yang sendiri disuplai S1), rugi
       S1 HARUS ikut terhitung juga — bukan cuma rugi S2 saja. Tanpa ini,
       daya di ODP tetangga jadi terlalu tinggi sebesar rugi tahap induknya
       yang hilang. */
    function rantaiTahapKe(box, tahapIdx) {
        const T = tahapDari(box);
        const urut = []; let i = tahapIdx, aman = 0;
        while (i >= 0 && aman++ < 12) { urut.unshift(i); i = T[i] ? T[i].dari : -1; }
        return urut;
    }

    /* Rincian daya sebuah ODP: daftar komponen rugi dari pangkal sampai
       port IN-nya, beserta hasil akhirnya. */
    function dayaODP(box) {
        const o = anggaran();
        const jalur = jalurSuplai(box);      // [terdekat ... pangkal]
        if (!jalur.length || jalur[0].jenis === 'putus')
            return { ok: false, alasan: 'Port IN belum displice.' };
        if (jalur.some(l => l.jenis === 'putar'))
            return { ok: false, alasan: 'Jalur suplai berputar — periksa arah splicing.' };
        const buntu = jalur.find(l => l.jenis === 'buntu');
        if (buntu)
            return { ok: false, alasan: buntu.sebab === 'dipakai-splitter'
                ? 'Core ' + (buntu.kabel ? buntu.kabel.coreId + ' ' + (buntu.kabel.nama || '') : '')
                  + ' sudah dipakai splitter lain sebagai core distribusi — ruas di '
                  + noODP(buntu.box) + ' adalah potongan mati.'
                : 'Ruas core di ' + noODP(buntu.box)
                  + ' tidak tersambung ke pemasok mana pun — core mati.' };
        if (!jalur.some(l => l.jenis === 'pangkal'))
            return { ok: false, alasan: 'Jalur belum sampai ke kabel utama.' };

        let jarakTotal0 = o.jarakOlt || 0;
        // sumber daya: port OLT yang ditugaskan ke core ini
        const kabelPangkal = (jalur.find(l => l.jenis === 'pangkal') || {}).kabel;
        const pangkal = dayaPangkal(kabelPangkal ? kabelPangkal.id : null);

        // Belum ada OLT / port yang menyuplai feeder ini — daya optik
        // memang belum bisa dihitung. Jangan diam-diam memakai nilai
        // bawaan seolah sudah ada perangkat terpasang.
        if (!pangkal.ok)
            return { ok: false, alasan: 'Belum ada OLT yang ditugaskan ke feeder ini. '
                   + 'Tambahkan OLT lalu tugaskan salah satu port PON-nya ke feeder pada tampilan Manajemen OLT.' };

        const rinci = [];
        rinci.push({ label: 'Daya keluar ' + pangkal.sumber, nilai: pangkal.nilai,
                     satuan: 'dBm', jenis: 'awal' });

        // konektor di sisi OLT: pigtail OLT + patchcord ODC
        if (o.konOlt > 0)
            rinci.push({ label: 'Konektor sisi OLT / ODC (' + o.konOlt + ' buah)',
                         nilai: -o.konOlt * o.konektor, jenis: 'konektor' });

        // serat dari OLT sampai pangkal feeder
        if (o.jarakOlt > 0)
            rinci.push({ label: 'Serat OLT → pangkal ' + Math.round(o.jarakOlt).toLocaleString('id-ID') + ' m',
                         nilai: -(o.jarakOlt / 1000 * o.serat), jenis: 'serat' });

        // ditelusuri dari pangkal menuju ODP yang diminta
        const urut = jalur.slice().reverse();
        let jarakTotal = jarakTotal0;

        urut.forEach((l, i) => {
            if (l.jenis === 'pangkal') {
                // dari pangkal feeder sampai ODP ini
                const km = panjangJalur(l.box) / 1000;
                jarakTotal += panjangJalur(l.box);
                if (km > 0) rinci.push({ label: 'Serat ' + Math.round(km * 1000).toLocaleString('id-ID') + ' m',
                                          nilai: -(km * o.serat), jenis: 'serat' });
                // Fusion splice serat ke pigtail, LALU konektor/barel dari
                // pigtail ke port splitter — tidak ada core yang menempel
                // langsung ke splitter tanpa alat sambung.
                rinci.push({ label: 'Splice di ' + noODP(l.box), nilai: -o.splice, jenis: 'splice' });
                rinci.push({ label: 'Konektor (barel) di ' + noODP(l.box), nilai: -o.konektor, jenis: 'konektor' });
                return;
            }
            if (l.jenis === 'lompat') {
                const bAsal = l.asalBox;
                const fb = portBebas(bAsal)[l.asalConn.portIdx];
                if (fb) {
                    // seluruh rantai tahap dari akar sampai tahap port ini —
                    // bukan cuma tahap terakhir — supaya rugi tahap induknya
                    // (mis. S1 sebelum S2) tidak hilang dari perhitungan
                    const T = tahapDari(bAsal);
                    rantaiTahapKe(bAsal, fb.tahap).forEach((ti, urutan) =>
                        rinci.push({ label: 'Splitter 1:' + T[ti].r + ' di ' + noODP(bAsal)
                                          + (urutan > 0 ? ' (S' + (ti + 1) + ')' : ''),
                                     nilai: -rugiSplitter(T[ti].r), jenis: 'splitter' }));
                }
                const jarak = Math.abs(panjangJalur(l.box) - panjangJalur(bAsal));
                jarakTotal += jarak;
                if (jarak > 0) rinci.push({ label: 'Serat ' + Math.round(jarak).toLocaleString('id-ID') + ' m',
                                             nilai: -(jarak / 1000 * o.serat), jenis: 'serat' });
                rinci.push({ label: 'Splice di ' + noODP(l.box), nilai: -o.splice, jenis: 'splice' });
                rinci.push({ label: 'Konektor (barel) di ' + noODP(l.box), nilai: -o.konektor, jenis: 'konektor' });
                return;
            }
            if (l.jenis === 'jumper') {
                const bAsal = l.asalBox;
                if (bAsal && l.asalPort.tipe === 'out') {
                    const fb = portBebas(bAsal)[l.asalPort.idx];
                    if (fb) {
                        const T = tahapDari(bAsal);
                        rantaiTahapKe(bAsal, fb.tahap).forEach((ti, urutan) =>
                            rinci.push({ label: 'Splitter 1:' + T[ti].r + ' di ' + noODP(bAsal)
                                              + (urutan > 0 ? ' (S' + (ti + 1) + ')' : ''),
                                         nilai: -rugiSplitter(T[ti].r), jenis: 'splitter' }));
                    }
                }
                rinci.push({ label: (l.link.nama || 'Kabel precon') + ' (2 konektor)',
                             nilai: -2 * o.konektor, jenis: 'konektor' });
                return;
            }
        });

        // margin cadangan untuk penuaan serat & perbaikan di kemudian hari
        if (o.cadangan > 0)
            rinci.push({ label: 'Cadangan (penuaan & perbaikan)', nilai: -o.cadangan, jenis: 'cadangan' });

        const dayaMasuk = rinci.reduce((a, r) => a + r.nilai, 0);

        /* Daya tiap TAHAP di dalam ODP ini. Tahap yang disuplai port IN
           menerima dayaMasuk; tahap berikutnya menerima keluaran tahap
           induknya, sehingga rantai 1:2 › 1:2 punya dua nilai berbeda. */
        const T = tahapDari(box);
        const dayaTahap = new Array(T.length).fill(null);
        for (let putar = 0; putar < T.length + 2; putar++) {
            T.forEach((t, i) => {
                if (dayaTahap[i] !== null) return;
                if (t.dari === -1) { dayaTahap[i] = dayaMasuk; return; }
                const induk = dayaTahap[t.dari];
                if (induk !== null) dayaTahap[i] = induk - rugiSplitter(T[t.dari].r);
            });
        }

        // daya di tiap port bebas = daya tahapnya dikurangi rugi splitter tahap itu
        const port = portBebas(box).map((f, idx) => ({
            idx, label: f.label, tahap: f.tahap, r: T[f.tahap] ? T[f.tahap].r : null,
            masuk: dayaTahap[f.tahap],
            daya: dayaTahap[f.tahap] === null ? null
                  : dayaTahap[f.tahap] - rugiSplitter(T[f.tahap].r)
        }));

        // ringkasan lama tetap ada: tahap yang disuplai port IN
        const iIn = T.findIndex(t => t.dari === -1);
        const tIn = iIn >= 0 ? T[iIn] : null;
        const rinciKeluar = rinci.slice();
        if (tIn) rinciKeluar.push({ label: 'Splitter 1:' + tIn.r + ' di ODP ini',
                                     nilai: -rugiSplitter(tIn.r), jenis: 'splitter' });
        const dayaKeluar = rinciKeluar.reduce((a, r) => a + r.nilai, 0);

        // rentang daya seluruh port, untuk lencana di kanvas
        const nilaiPort = port.map(p => p.daya).filter(v => v !== null);
        const dayaMin = nilaiPort.length ? Math.min(...nilaiPort) : dayaKeluar;
        const dayaMaks = nilaiPort.length ? Math.max(...nilaiPort) : dayaKeluar;

        // rekap rugi per jenis, untuk melihat penyumbang terbesar
        const NAMA_JENIS = { splitter: 'Splitter', serat: 'Serat', splice: 'Splice',
                             konektor: 'Konektor', cadangan: 'Cadangan' };
        const rekap = {};
        rinciKeluar.forEach(r => {
            if (r.jenis === 'awal') return;
            rekap[r.jenis] = (rekap[r.jenis] || 0) + r.nilai;
        });
        const rugiTotal = Object.values(rekap).reduce((a, v) => a + v, 0);

        return { ok: true, rinci, rinciKeluar, dayaMasuk, dayaKeluar, jarak: jarakTotal,
                 tahapMasuk: tIn ? tIn.r : null, dayaTahap, port, dayaMin, dayaMaks,
                 rekap, rugiTotal, NAMA_JENIS };
    }

    // jarak sebuah ODP dari pangkal feedernya, dalam meter
    function panjangJalur(box) {
        if (!box) return 0;
        const daftar = boxFeeder(box.feederId);
        let m = 0;
        for (const b of daftar) { m += (b.jarak || 0); if (b.id === box.id) break; }
        const f = feederById(box.feederId);
        return m + (f && f.joinJarak ? f.joinJarak : 0);
    }

    function mutuDaya(dbm) {
        const o = anggaran();
        if (dbm >= o.batasBaik) return { nama: 'Baik', warna: 'var(--hijau)' };
        if (dbm >= o.batasKritis) return { nama: 'Waspada', warna: 'var(--jingga)' };
        return { nama: 'Kritis', warna: 'var(--merah)' };
    }
    function fmtDb(v) { return (v > 0 ? '+' : '') + v.toFixed(2); }

    /* ---------------- pengaturan anggaran ---------------- */

    function bukaAnggaran() {
        const o = anggaran();
        document.getElementById('agSerat').value = o.serat;
        document.getElementById('agSplice').value = o.splice;
        document.getElementById('agKonektor').value = o.konektor;
        document.getElementById('agKonOlt').value = o.konOlt;
        document.getElementById('agJarakOlt').value = o.jarakOlt;
        document.getElementById('agCadangan').value = o.cadangan;
        document.getElementById('agBaik').value = o.batasBaik;
        document.getElementById('agKritis').value = o.batasKritis;
        document.getElementById('agWrap').classList.add('buka');
        renderTabelDaya();
    }
    function tutupAnggaran() { document.getElementById('agWrap').classList.remove('buka'); }

    function simpanAnggaran() {
        const o = anggaran();
        const ambil = (id, bawaan) => {
            const v = parseFloat(document.getElementById(id).value);
            return isFinite(v) ? v : bawaan;
        };
        o.serat = ambil('agSerat', 0.35);
        o.splice = ambil('agSplice', 0.1);
        o.konektor = ambil('agKonektor', 0.5);
        o.konOlt = Math.max(0, Math.round(ambil('agKonOlt', 2)));
        o.jarakOlt = Math.max(0, ambil('agJarakOlt', 0));
        o.cadangan = Math.max(0, ambil('agCadangan', 0));
        o.batasBaik = ambil('agBaik', -22);
        o.batasKritis = ambil('agKritis', -27);
        saveState(); renderTabelDaya(); draw();
        if (tampilan === 'ringkasan') renderDash();
    }

    function renderTabelDaya() {
        const wadah = document.getElementById('agIsi');
        if (!wadah) return;
        if (!items.boxes.length) { wadah.innerHTML = '<div class="kosong">Belum ada ODP.</div>'; return; }

        wadah.innerHTML = '<table class="tabel"><thead><tr>'
            + '<th>ODP</th><th>Jarak</th><th>Daya masuk</th><th>Daya port keluaran</th><th>Mutu</th><th></th>'
            + '</tr></thead><tbody>'
            + items.boxes.map(b => {
                const d = dayaODP(b);
                if (!d.ok) return '<tr><td class="nm">' + escHTML(noODP(b)) + '</td>'
                    + '<td colspan="4" class="pita-ket">' + escHTML(d.alasan) + '</td><td></td></tr>';
                const m = mutuDaya(d.dayaMin);
                const beda = Math.abs(d.dayaMaks - d.dayaMin) > 0.05;
                const perTahap = (d.port || []).reduce((a, p) => {
                    if (p.daya === null) return a;
                    a[p.tahap] = a[p.tahap] || { r: p.r, daya: p.daya, n: 0 };
                    a[p.tahap].n++; return a;
                }, {});
                const isiPort = Object.keys(perTahap).map(k => {
                    const g = perTahap[k];
                    return '<span class="chip"><span class="b" style="background:'
                         + warnaPort(b, Number(k)).isi + '"></span>1:' + g.r + ' · '
                         + fmtDb(g.daya) + ' dBm</span>';
                }).join(' ');
                return '<tr><td class="nm">' + escHTML(noODP(b)) + '</td>'
                     + '<td class="num">' + Math.round(d.jarak).toLocaleString('id-ID') + ' m</td>'
                     + '<td class="num">' + fmtDb(d.dayaMasuk) + ' dBm</td>'
                     + '<td>' + (isiPort || '<span class="num">' + fmtDb(d.dayaKeluar) + ' dBm</span>') + '</td>'
                     + '<td><span class="chip"><span class="b" style="background:' + m.warna + '"></span>'
                     +   m.nama + '</span></td>'
                     + '<td><button class="aksi-kecil" onclick="bukaInfoODP(' + b.id + ')">Rincian</button></td></tr>';
            }).join('') + '</tbody></table>';
    }

    /* ================== TAMPILAN RINGKASAN ==================
       Angka dihitung langsung dari data kerja, bukan disimpan
       terpisah — jadi tidak pernah basi.

       Elemen khas: PITA CORE. Tiap chip adalah satu core sungguhan,
       warnanya warna core itu; terisi berarti sudah displice.
    ========================================================= */

    let tampilan = 'desain';

    function pindahTampilan(t) { pindahPeta(t); }

    function corePakai(cableId) { return items.connectors.some(c => c.cableId === cableId); }

    function pitaCore(kabel) {
        return '<div class="pita">' + kabel.map(c =>
            '<i class="' + (corePakai(c.id) ? 'pakai' : '') + '" style="background:' + c.color
          + '" title="Core ' + c.coreId + ' — ' + (c.nama || '') + (corePakai(c.id) ? ' (terpakai)' : ' (kosong)') + '"></i>'
        ).join('') + '</div>';
    }

    function hitungRingkas() {
        const nCore = items.cables.length;
        const nPakai = items.cables.filter(c => corePakai(c.id)).length;
        let portTotal = 0, portPakai = 0;
        items.boxes.forEach(b => {
            portTotal += b.numOutputs;
            portPakai += items.connectors.filter(c => c.boxId === b.id && c.portType === 'out').length
                       + items.links.filter(l => (l.aBoxId === b.id && l.aType === 'out')
                                              || (l.bBoxId === b.id && l.bType === 'out')).length;
        });
        return { nCore, nPakai, portTotal, portPakai };
    }

    function renderDash() {
        pastikanFeeder();
        const isi = document.getElementById('dashIsi');
        const sub = document.getElementById('dashSub');
        const r = hitungRingkas();

        if (!items.cables.length && !items.boxes.length) {
            sub.textContent = 'Lembar kerja masih kosong.';
            isi.innerHTML = '<div class="d-kosong">'
                + '<h3>Mulai dari feeder</h3>'
                + '<p>Pasang kabel utama dulu, lalu letakkan splitter di sepanjang jalurnya '
                + 'dan sambungkan core ke port.<br>Ringkasan ini akan terisi sendiri.</p>'
                + '<button onclick="pindahTampilan(\'desain\')">Buka lembar kerja</button></div>';
            return;
        }

        const totalJarak = items.gaps.reduce((a, g) => a + g, 0);
        sub.innerHTML = items.feeders.length + ' feeder · '
            + (totalJarak ? 'panjang jalur ' + Math.round(totalJarak).toLocaleString('id-ID') + ' m' : 'jalur belum berjarak');

        // ---- kartu ringkas ----
        const kartu = [
            { l: 'OLT', v: daftarOlt().length,
              k: daftarOlt().reduce((a, o) => a + o.ports.filter(p => p.feederId !== null).length, 0)
                 + ' port PON terpakai', t: 'var(--tosca)' },
            { l: 'Feeder', v: items.feeders.length, k: items.tubes.length + ' tube terpasang', t: 'var(--merah)' },
            { l: 'Core', v: r.nCore, k: r.nPakai + ' terpakai · ' + (r.nCore - r.nPakai) + ' kosong', t: 'var(--biru)' },
            { l: 'Splitter', v: items.boxes.length, k: 'di sepanjang jalur', t: 'var(--jingga)' },
            { l: 'Splicing', v: items.connectors.length, k: items.links.length + ' jumper antar ODP', t: 'var(--hijau)' },
            { l: 'Port drop', v: r.portTotal, k: r.portPakai + ' terpakai · ' + (r.portTotal - r.portPakai) + ' bebas', t: 'var(--ungu)' }
        ];
        let html = '<div class="d-kartu">' + kartu.map(k =>
            '<div class="kartu" style="--tone:' + k.t + '">'
          +   '<div class="eyebrow">' + k.l + '</div>'
          +   '<div class="angka">' + k.v + '</div>'
          +   '<div class="ket">' + k.k + '</div></div>').join('') + '</div>';

        html += '<div class="d-baris">';

        // ---- kolom kiri: feeder ----
        html += '<div><h2 class="d-bagian">Feeder</h2>';
        if (!items.feeders.length) html += '<div class="kosong">Belum ada feeder.</div>';
        else {
            html += '<table class="tabel"><thead><tr>'
                 +  '<th>Tujuan</th><th>Tube</th><th>Core</th><th>Terpakai</th><th></th></tr></thead><tbody>';
            items.feeders.forEach(f => {
                const tb = tubeFeeder(f.id);
                const kb = items.cables.filter(c => tb.some(t => t.id === c.tubeId));
                const kp = kb.filter(c => corePakai(c.id)).length;
                const pct = kb.length ? Math.round(kp / kb.length * 100) : 0;
                html += '<tr>'
                     +   '<td><div class="nm"><span class="chip"><span class="b" style="background:'
                     +     f.warna + '"></span>' + escHTML(f.nama) + '</span></div>' + pitaCore(kb) + '</td>'
                     +   '<td class="num">' + tb.length + '</td>'
                     +   '<td class="num">' + kb.length + '</td>'
                     +   '<td><div class="bar' + (pct >= 80 ? ' penuh' : '') + '"><i style="width:' + pct + '%"></i></div>'
                     +     '<div class="pita-ket">' + kp + '/' + kb.length + ' · ' + pct + '%</div></td>'
                     +   '<td><button class="aksi-kecil" onclick="sorotFeeder(' + f.id + ')">Buka</button></td>'
                     + '</tr>';
            });
            html += '</tbody></table>';
        }

        // core yang masih kosong — pertanyaan yang paling sering ditanya di lapangan
        const kosong = items.cables.filter(c => !corePakai(c.id));
        html += '<h2 class="d-bagian" style="margin-top:22px">Core belum terpakai</h2>';
        if (!kosong.length) html += '<div class="kosong">Semua core sudah displice.</div>';
        else {
            html += '<table class="tabel"><thead><tr><th>Feeder</th><th>Tube</th><th>Core kosong</th></tr></thead><tbody>';
            items.tubes.forEach(t => {
                const sisa = kosong.filter(c => c.tubeId === t.id);
                if (!sisa.length) return;
                const f = feederOf(t);
                html += '<tr><td>' + escHTML(f ? f.nama : '-') + '</td>'
                     +  '<td><span class="chip"><span class="b" style="background:' + t.warna + '"></span>'
                     +    escHTML(t.nama) + '</span></td>'
                     +  '<td class="num">' + sisa.map(c => c.coreId).join(', ') + '</td></tr>';
            });
            html += '</tbody></table>';
        }
        html += '</div>';

        // ---- kolom kanan: splitter ----
        html += '<div><h2 class="d-bagian">Splitter</h2>';
        if (!items.boxes.length) html += '<div class="kosong">Belum ada splitter di jalur.</div>';
        else {
            html += '<table class="tabel"><thead><tr>'
                 +  '<th>Nama</th><th>Rantai</th><th>Port</th><th>Core petik</th><th></th></tr></thead><tbody>';
            items.boxes.forEach((b, i) => {
                const fd = feederODP(b);
                const masuk = items.connectors.find(c => c.boxId === b.id && c.portType === 'in');
                const kb = masuk ? items.cables.find(c => c.id === masuk.cableId) : null;
                const pk = items.connectors.filter(c => c.boxId === b.id && c.portType === 'out').length
                         + items.links.filter(l => (l.aBoxId === b.id && l.aType === 'out')
                                                || (l.bBoxId === b.id && l.bType === 'out')).length;
                const pct = b.numOutputs ? Math.round(pk / b.numOutputs * 100) : 0;
                html += '<tr>'
                     +   '<td><div class="nm">' + escHTML(b.nama || 'ODP-' + (boxFeeder(b.feederId).indexOf(b) + 1)) + '</div>'
                     +     '<div class="pita-ket">' + (fd ? escHTML(fd.nama) : 'tanpa feeder')
                     +       (b.alamat ? ' · ' + escHTML(b.alamat) : '') + '</div></td>'
                     +   '<td class="num">' + rantaiTeks(b) + '</td>'
                     +   '<td><div class="bar' + (pct >= 80 ? ' penuh' : '') + '"><i style="width:' + pct + '%"></i></div>'
                     +     '<div class="pita-ket">' + pk + '/' + b.numOutputs + '</div></td>'
                     +   '<td>' + (kb ? '<span class="chip"><span class="b" style="background:' + kb.color
                     +     '"></span>' + kb.coreId + '. ' + escHTML(kb.nama || '') + '</span>'
                     :  '<span class="pita-ket">belum displice</span>') + '</td>'
                     +   '<td><button class="aksi-kecil" onclick="sorotODP(' + b.id + ')">Fokus</button></td>'
                     + '</tr>';
            });
            html += '</tbody></table>';
        }

        html += '</div></div>';

        isi.innerHTML = html;
    }

    // dari dasbor langsung ke lembar kerja
    function sorotFeeder(id) {
        const f = items.feeders.find(x => x.id === id);
        if (f) { f.lipat = false; f.sembunyi = false; invalidateLayout(); }
        pindahTampilan('desain'); renderTubePanel(); draw();
    }
    function sorotODP(id) {
        pindahTampilan('desain');
        fokusBox = null; setFokusBox(id);
        const b = items.boxes.find(x => x.id === id);
        if (b) {   // bawa pandangan ke splitter itu
            offsetX = canvas.width / 2 - (b.x + b.w / 2) * scale;
            offsetY = canvas.height / 3 - b.y * scale;
        }
        draw();
    }

    /* ============= TAMPILAN CLOSURE (JOINT BOX) =============
       Dibangkitkan otomatis dari data splice yang sudah ada:
         - core yang displice ke port IN   -> core dipetik, naik ke splitter
         - core yang displice ke port OUT  -> keluaran splitter balik ke core
         - core lain di tube yang sama     -> lewat (pass-through), titik hijau
    ========================================================= */

    let closureBoxId = null;

    function dataClosure(box) {
        // tube yang dipakai ODP ini; kalau belum ada splice, pakai tube pertama
        const dipakai = items.connectors.filter(c => c.boxId === box.id);
        let tubeId = null;
        for (const c of dipakai) {
            const cb = items.cables.find(x => x.id === c.cableId);
            if (cb) { tubeId = cb.tubeId; break; }
        }
        if (tubeId === null && items.tubes.length) tubeId = items.tubes[0].id;
        const tube = items.tubes.find(t => t.id === tubeId) || null;
        const cores = items.cables.filter(c => c.tubeId === tubeId);

        // conn.dir menentukan core sisi mana yang tersambung:
        //   'left'  -> masuk lewat kolom KIRI      'right' -> kolom KANAN
        const sisiDari = c => ((c.dir || 'right') === 'left' ? 'kiri' : 'kanan');

        const baris = cores.map(cb => {
            const cs = dipakai.filter(c => c.cableId === cb.id);
            const masuk = cs.find(c => c.portType === 'in');
            const bebas = portBebas(box);
            const keluar = cs.filter(c => c.portType === 'out')
                             .map(c => ({ idx: c.portIdx, sisi: sisiDari(c),
                                          tahap: bebas[c.portIdx] ? bebas[c.portIdx].tahap : 0,
                                          label: bebas[c.portIdx] ? bebas[c.portIdx].label : 'OUT' + (c.portIdx + 1) }));
            return { core: cb,
                     petik: !!masuk,
                     petikSisi: masuk ? sisiDari(masuk) : null,
                     keluar,
                     lewat: !masuk && !keluar.length };
        });
        return { tube, baris };
    }

    function svgClosure(box) {
        const d = dataClosure(box);
        const n = d.baris.length || 6;
        const W = 900, PITCH = 26;
        const TINGGI_TAHAP = 46;
        const nTahap = tahapDari(box).length;
        const ruangAtas = (nTahap - 1) * TINGGI_TAHAP;   // tempat untuk tahap bertingkat
        const trayH = n * PITCH + 24;
        const H = 210 + trayH + ruangAtas;

        const feedY = H - 46;               // garis feeder merah
        const bendL = 150, bendR = W - 150; // titik tekukan B (mid-span access)
        const trayX1 = 250, trayX2 = W - 250;
        const trayY = 132 + ruangAtas;
        const colL = trayX1 + 46, colR = trayX2 - 46;
        const rowY = i => trayY + 22 + i * PITCH;
        const warnaTube = d.tube ? d.tube.warna : '#0000FF';
        const esc = t => String(t == null ? '' : t).replace(/[<>&]/g, m => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[m]));

        let g = '';
        g += `<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`;

        /* Label pada diagram closure selalu bersinggungan dengan garis core
           yang lewat. Alas putih tipis membuatnya tetap terbaca tanpa harus
           menggeser jalur kabelnya. */
        // Semua label dikumpulkan di sini dan digambar PALING AKHIR, supaya
        // tidak mungkin lagi tertimpa garis core yang melintas.
        const lapisanLabel = [];
        const plat = (x, y, txt, o = {}) => {
            const uk = o.uk || 9;
            const tebal = o.tebal ? 'font-weight="bold" ' : '';
            const lebar = String(txt).length * uk * 0.58 + 7;
            const anc = o.anc || 'start';
            const kx = anc === 'end' ? x - lebar + 3.5 : anc === 'middle' ? x - lebar / 2 : x - 3.5;
            lapisanLabel.push(
                `<rect x="${kx}" y="${y - uk + 0.5}" width="${lebar}" height="${uk + 4}" rx="2.5"
                       fill="#ffffff" fill-opacity=".95"/>`
              + `<text x="${x}" y="${y}" text-anchor="${anc}" font-family="Arial" font-size="${uk}"
                       ${tebal}fill="${o.warna || '#333'}">${txt}</text>`);
            return '';
        };

        // --- judul ---
        g += `<text x="60" y="34" font-family="Arial" font-size="17" font-weight="bold" fill="#111">${esc(box.nama || 'MINIMALIST ODP')}</text>`;
        if (box.alamat) g += `<text x="60" y="56" font-family="Arial" font-size="13" fill="#333">${esc(box.alamat)}</text>`;
        if (box.koor) {
            const [la, ln] = box.koor.split(',');
            g += `<text x="60" y="76" font-family="Arial" font-size="13" fill="#333">S ${esc((la||'').trim())}  E ${esc((ln||'').trim())}</text>`;
        }


        // --- feeder merah menerus + tekukan mid-span (kabel tidak diputus) ---
        g += `<path d="M0 ${feedY} H ${bendL-34}" stroke="#e8000d" stroke-width="11" fill="none"/>`;
        g += `<path d="M ${bendR+34} ${feedY} H ${W}" stroke="#e8000d" stroke-width="11" fill="none"/>`;
        g += `<path d="M ${bendL-34} ${feedY} Q ${bendL} ${feedY} ${bendL} ${feedY-30} L ${bendL} ${trayY+trayH+6}"
                    stroke="#e8000d" stroke-width="11" fill="none" stroke-linecap="round"/>`;
        g += `<path d="M ${bendR+34} ${feedY} Q ${bendR} ${feedY} ${bendR} ${feedY-30} L ${bendR} ${trayY+trayH+6}"
                    stroke="#e8000d" stroke-width="11" fill="none" stroke-linecap="round"/>`;
        [[bendL-46, 'B'], [bendR+22, 'B']].forEach(([x, t]) =>
            g += `<text x="${x}" y="${feedY-16}" font-family="Arial" font-size="19" font-weight="bold" fill="#0033cc">${t}</text>`);

        // --- tube keluar dari tekukan, masuk ke tray ---
        g += `<path d="M ${bendL} ${trayY+trayH+6} Q ${bendL} ${trayY+trayH-20} ${bendL+40} ${trayY+trayH-20} L ${trayX1-10} ${trayY+trayH-20}"
                    stroke="${warnaTube}" stroke-width="6" fill="none"/>`;
        g += `<path d="M ${bendR} ${trayY+trayH+6} Q ${bendR} ${trayY+trayH-20} ${bendR-40} ${trayY+trayH-20} L ${trayX2+10} ${trayY+trayH-20}"
                    stroke="${warnaTube}" stroke-width="6" fill="none"/>`;

        // --- tray ---
        g += plat((trayX1 + trayX2) / 2, trayY - 8,
                  esc(d.tube ? d.tube.nama : 'TUBE') + ' — ' + n + ' CORE',
                  { anc: 'middle', uk: 11, tebal: 1, warna: '#555' });

        // kaki tube menyebar ke tiap core
        d.baris.forEach((b, i) => {
            const y = rowY(i);
            g += `<path d="M ${trayX1-10} ${trayY+trayH-20} C ${trayX1+6} ${trayY+trayH-20} ${colL-40} ${y} ${colL-16} ${y}"
                        stroke="${b.core.color}" stroke-width="2" fill="none" opacity=".85"/>`;
            g += `<path d="M ${trayX2+10} ${trayY+trayH-20} C ${trayX2-6} ${trayY+trayH-20} ${colR+40} ${y} ${colR+16} ${y}"
                        stroke="${b.core.color}" stroke-width="2" fill="none" opacity=".85"/>`;
        });

        // --- baris core ---
        const petikIdx = d.baris.findIndex(b => b.petik);
        const laneP = trayY - 42;                 // lorong mendatar menuju splitter
        const laneO = laneP;                      // lorong keluaran splitter
        const sxIn  = trayX2 - 150;               // titik masuk splitter
        const sxOut = trayX2 - 150;               // titik keluar splitter
        let nOut = 0;
        d.baris.forEach((b, i) => {
            const y = rowY(i);
            const no = String(b.core.coreId).padStart(2, '0');
            g += `<rect x="${colL-16}" y="${y-8}" width="32" height="16" rx="3" fill="#eef1f4" stroke="#aab" stroke-width=".8"/>`;
            g += `<rect x="${colR-16}" y="${y-8}" width="32" height="16" rx="3" fill="#eef1f4" stroke="#aab" stroke-width=".8"/>`;
            g += `<text x="${colL}" y="${y+4}" text-anchor="middle" font-family="Arial" font-size="10" fill="#333">${no}</text>`;
            g += `<text x="${colR}" y="${y+4}" text-anchor="middle" font-family="Arial" font-size="10" fill="#333">${no}</text>`;

            if (b.lewat) {   // core lewat: disambung lurus kiri-kanan
                g += `<line x1="${colL+16}" y1="${y}" x2="${colR-16}" y2="${y}" stroke="${b.core.color}" stroke-width="2.4"/>`;
                const dx = ((i % 2) ? -26 : 26);   // selang-seling agar tidak sebaris
                g += `<circle cx="${(colL+colR)/2+dx}" cy="${y}" r="4" fill="#0a0" stroke="#fff" stroke-width="1.2"/>`;
            }
            if (b.petik) {   // core dipetik -> naik ke splitter, dari sisi yang benar
                const kiri = (b.petikSisi === 'kiri');
                const xTitik = kiri ? colL + 16 : colR - 16;
                const xBelok = kiri ? colL + 70 : colR - 70;
                g += `<path d="M ${xTitik} ${y} H ${xBelok} V ${laneP} H ${sxIn}"
                            stroke="${b.core.color}" stroke-width="2.6" fill="none"/>`;
                g += `<circle cx="${xTitik}" cy="${y}" r="4.5" fill="#0a0" stroke="#fff" stroke-width="1.2"/>`;
                g += plat(kiri ? xBelok + 5 : xBelok - 5, y - 7, 'PETIK',
                          { anc: kiri ? 'start' : 'end', uk: 9.5, tebal: 1, warna: '#c0392b' });
            }
            b.keluar.forEach(k => {   // keluaran splitter -> core, di sisi yang benar
                const kiri = (k.sisi === 'kiri');
                const xTitik = kiri ? colL - 16 : colR + 16;
                const xBelok = kiri ? colL - 70 : colR + 70;
                const lane = laneO - (nOut++) * 7;    // tiap keluaran punya lorong sendiri
                const yTahap = laneP - (k.tahap || 0) * TINGGI_TAHAP;
                g += `<path d="M ${sxOut+44} ${yTahap} H ${xBelok} V ${y} H ${xTitik}"
                            stroke="${b.core.color}" stroke-width="2" fill="none" opacity=".9"/>`;
                const wrp = warnaRasio(tahapDari(box)[k.tahap] ? tahapDari(box)[k.tahap].r : null);
                g += `<circle cx="${xTitik}" cy="${y}" r="5.5" fill="${wrp.isi}" stroke="#fff" stroke-width="1.4"/>`;
                g += plat(kiri ? xTitik - 9 : xTitik + 9, y - 7, k.label,
                          { anc: kiri ? 'end' : 'start', uk: 9, tebal: 1, warna: wrp.tepi });
            });
        });

        // --- rantai splitter bertingkat ---
        // Tahap disusun bertumpuk ke atas: S1 paling bawah (disuplai core petik),
        // tahap berikutnya di atasnya, dihubungkan lewat jalur di sisi kiri.
        const T = tahapDari(box);
        T.forEach((t, i) => {
            const yS = laneP - i * TINGGI_TAHAP;
            // sambungan dari tahap induk
            if (t.dari >= 0) {
                const yI = laneP - t.dari * TINGGI_TAHAP;
                g += `<path d="M ${sxIn+44} ${yI} H ${sxIn+56} V ${yS} H ${sxIn}"
                            stroke="#1b4f72" stroke-width="1.8" fill="none" stroke-dasharray="4 3"/>`;
                g += plat(sxIn + 57, (yI + yS) / 2 + 3, 'S' + (t.dari + 1) + '-' + (t.dariPort + 1),
                          { uk: 8, warna: '#1b4f72' });
            }
            const wr = warnaRasio(t.r);
            g += `<polygon points="${sxIn},${yS-14} ${sxIn},${yS+14} ${sxIn+44},${yS+27} ${sxIn+44},${yS-27}"
                        fill="${wr.isi}" stroke="${wr.tepi}" stroke-width="1.4"/>`;
            // nomor tahap ditaruh DI DALAM badan splitter, di atas rasionya,
            // supaya tidak lagi tertimpa garis core yang menuju ke sana
            lapisanLabel.push(
                `<text x="${sxIn+22}" y="${yS-2}" text-anchor="middle" font-family="Arial"
                       font-size="8.5" font-weight="bold" fill="#cfe3ff" letter-spacing=".08em">S${i+1}</text>`
              + `<text x="${sxIn+22}" y="${yS+10}" text-anchor="middle" font-family="Arial"
                       font-size="11" font-weight="bold" fill="#fff">1:${t.r}</text>`);
        });
        g += plat(sxIn + 22, laneP - (T.length - 1) * TINGGI_TAHAP - 34,
                  rantaiTeks(box) + ' · ' + box.numOutputs + ' drop',
                  { anc: 'middle', uk: 10, tebal: 1, warna: '#2980b9' });

        // --- ringkasan ---
        // keterangan warna rasio
        const rasioDipakai = [...new Set(tahapDari(box).map(t => t.r))].sort((a, b) => a - b);
        let lx = 96;
        rasioDipakai.forEach(r => {
            const w = warnaRasio(r);
            g += `<rect x="${lx}" y="${H-32}" width="10" height="10" rx="2" fill="${w.isi}" stroke="${w.tepi}"/>`;
            g += `<text x="${lx+14}" y="${H-23.5}" font-family="Arial" font-size="9.5" fill="#555">1:${r}</text>`;
            lx += 46;
        });

        const nLewat = d.baris.filter(b => b.lewat).length;
        g += `<text x="96" y="${H-10}" font-family="Arial" font-size="10.5" fill="#555">`
           + `${n} core · ${nLewat} lewat · ${petikIdx >= 0 ? 'core ' + String(d.baris[petikIdx].core.coreId).padStart(2,'0') + ' dipetik' : 'belum ada core dipetik'}`
           + ` · splitter ${rantaiTeks(box)} (${box.numOutputs} port)</text>`;

        g += lapisanLabel.join('');
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${g}</svg>`;
    }

    function bukaClosure() {
        const box = items.boxes.find(b => b.id === menuBoxId);
        if (!box) return;
        closureBoxId = box.id;
        hideSplitterMenu();
        document.getElementById('closureTitle').textContent =
            'CLOSURE — ' + (box.nama || 'ODP-' + (items.boxes.indexOf(box) + 1));
        document.getElementById('closureBody').innerHTML = svgClosure(box);
        document.getElementById('closureWrap').classList.add('buka');
    }
    function tutupClosure() { document.getElementById('closureWrap').classList.remove('buka'); }

    function unduhClosure() {
        const box = items.boxes.find(b => b.id === closureBoxId);
        if (!box) return;
        const svg = document.getElementById('closureBody').querySelector('svg');
        const s = new XMLSerializer().serializeToString(svg);
        const img = new Image();
        img.onload = () => {
            const vb = svg.viewBox.baseVal;
            const cv = document.createElement('canvas');
            cv.width = vb.width * 2; cv.height = vb.height * 2;
            const c2 = cv.getContext('2d');
            c2.fillStyle = '#fff'; c2.fillRect(0, 0, cv.width, cv.height);
            c2.drawImage(img, 0, 0, cv.width, cv.height);
            const a = document.createElement('a');
            a.download = (box.nama || 'closure').replace(/[^\w\-]+/g, '_') + '.png';
            a.href = cv.toDataURL('image/png'); a.click();
        };
        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s)));
    }

    /* ==================== PANEL TUBE ==================== */

    function tambahFeederUI() {
        const n = parseInt(document.getElementById('tpCoreBaru').value);
        if (!items.cables.length && items.baseCableY === undefined) items.baseCableY = 420;
        const nama = prompt('Nama feeder baru (mis. tujuan desa):',
                            'Feeder ' + (items.feeders.length + 1));
        if (nama === null) return;
        const f = tambahFeeder(nama.trim() || undefined);
        tambahTube(n, f.id);
        saveState(); draw();
    }

    function tambahTubeKe(feederId) {
        const n = parseInt(document.getElementById('tpCoreBaru').value);
        tambahTube(n, feederId);
        saveState(); draw();
    }

    function escHTML(t) {
        return String(t == null ? '' : t).replace(/[<>&"]/g,
            m => ({ '<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;' }[m]));
    }

    function renderTubePanel() {
        const list = document.getElementById('tpList');
        if (!list) return;
        pastikanFeeder();
        const cari = (document.getElementById('tpCari').value || '').toLowerCase().trim();
        const aktif = items.feederAktif;
        let html = '';

        // ---- deret pemilih feeder ----
        if (items.feeders.length) {
            html += '<div class="fchip"><button class="fc' + (aktif === null || aktif === undefined ? ' on' : '')
                 +   '" onclick="pilihFeeder(null)">Semua</button>';
            items.feeders.forEach(f => {
                const kb = items.cables.filter(c => tubeFeeder(f.id).some(t => t.id === c.tubeId)).length;
                html += '<button class="fc' + (aktif === f.id ? ' on' : '') + '" onclick="pilihFeeder(' + f.id + ')" '
                     +   'oncontextmenu="event.preventDefault();bukaMenuFeeder(' + f.id + ',event)" '
                     +   'title="' + escHTML(f.nama) + ' — ' + kb + ' core (klik-kanan: menu)">'
                     +   '<span class="b" style="background:' + f.warna + '"></span>'
                     +   escHTML(f.nama) + '</button>';
            });
            html += '</div>';
        }

        // ---- spanduk fokus ----
        if (fokusBox !== null) {
            const bx = items.boxes.find(b => b.id === fokusBox);
            html += '<div class="tp-fokus" onclick="hapusFokus()" title="Klik untuk menerangkan semua">'
                 +    '<span class="f-n">Fokus ODP: ' + escHTML(bx ? (bx.nama || 'ODP-' + (items.boxes.indexOf(bx) + 1)) : '-')
                 +    ' (' + _setFokusBox.size + ' core)</span>'
                 +    '<span class="f-x">Terangkan semua</span></div>';
        } else if (fokusCore !== null) {
            const cf = items.cables.find(c => c.id === fokusCore);
            html += '<div class="tp-fokus" onclick="hapusFokus()" title="Klik untuk menerangkan semua core">'
                 +    '<span class="tp-dot" style="background:' + (cf ? cf.color : '#fff') + '"></span>'
                 +    '<span class="f-n">Fokus core: ' + (cf ? cf.coreId + '. ' + escHTML(cf.nama || '') : '-') + '</span>'
                 +    '<span class="f-x">Terangkan semua</span></div>';
        }

        if (!items.feeders.length) {
            list.innerHTML = html + '<div class="kosong">Belum ada feeder.<br>Pakai alat 01 Feeder, lalu klik di lembar kerja.</div>';
            return;
        }

        const tampil = items.feeders.filter(f => feederLolos(f));

        tampil.forEach(f => {
            const tubeF = tubeFeeder(f.id);
            const kabelF = items.cables.filter(c => tubeF.some(t => t.id === c.tubeId));
            const nS = kabelF.reduce((a, c) => a + spliceCount(c.id), 0);
            const tunggal = (tampil.length === 1);

            html += '<div class="tp-feeder" style="border-left:3px solid ' + f.warna + '">';

            // Saat satu feeder dipilih, kepalanya dipecah dua baris supaya
            // nama tidak terpotong oleh lencana dan tombol.
            if (tunggal) {
                html += '<div class="tp-feeder-h tegak">'
                     +    '<div class="baris1"><span class="tp-fn">' + escHTML(f.nama) + '</span>'
                     +      '<span class="tp-badge">' + tubeF.length + 'T · ' + kabelF.length + 'C · ' + nS + 'S</span>'
                     +      '<button class="tp-ic fmenu-b" onclick="bukaMenuFeeder(' + f.id + ',event)" title="Tindakan feeder">⋯</button></div>'
                     +    '<div class="baris2">'
                     +      '<button class="tp-ic" onclick="gantiNamaFeeder(' + f.id + ')">Ganti nama</button>'
                     +      '<button class="tp-ic" onclick="tambahTubeKe(' + f.id + ')">Tambah tube</button>'
                     +      '<button class="tp-ic" onclick="toggleFeeder(' + f.id + ',\'lipat\')">' + (f.lipat ? 'Buka' : 'Lipat') + '</button>'
                     +      '<button class="tp-ic bahaya" onclick="hapusFeeder(' + f.id + ')">Hapus</button>'
                     +    '</div></div>';
            } else {
                html += '<div class="tp-feeder-h" onclick="pilihFeeder(' + f.id + ')" title="Klik untuk menampilkan feeder ini saja">'
                     +    '<span class="tp-fn">' + escHTML(f.nama) + '</span>'
                     +    '<span class="tp-badge">' + kabelF.length + 'C</span>'
                     +    '<button class="tp-ic" onclick="event.stopPropagation();toggleFeeder(' + f.id + ',\'lipat\')" title="Lipat">' + (f.lipat ? '▸' : '▾') + '</button>'
                     +    '<button class="tp-ic fmenu-b" onclick="bukaMenuFeeder(' + f.id + ',event)" title="Tindakan feeder">⋯</button>'
                     +  '</div>';
            }

            if (!f.lipat && !f.sembunyi) {
                html += '<div class="tp-isi">';
                if (!tubeF.length) html += '<div class="kosong" style="padding:8px">Belum ada tube.</div>';
                tubeF.forEach(t => {
                    const isi = items.cables.filter(c => c.tubeId === t.id);
                    const cocok = cari ? isi.filter(c => (c.nama || '').toLowerCase().includes(cari) || String(c.coreId) === cari) : isi;
                    if (cari && !cocok.length && !t.nama.toLowerCase().includes(cari)) return;
                    const tS = isi.reduce((a, c) => a + spliceCount(c.id), 0);
                    html += '<div class="tp-tube">'
                         +   '<div class="tp-tube-h" onclick="toggleTube(' + t.id + ',\'lipat\')">'
                         +     '<span class="tp-dot" style="background:' + t.warna + '"></span>'
                         +     '<span class="tp-tube-n">' + escHTML(t.nama) + '</span>'
                         +     '<span class="tp-badge">' + isi.length + 'C · ' + tS + 'S</span>'
                         +     '<button class="tp-ic" onclick="event.stopPropagation();toggleTube(' + t.id + ',\'sembunyi\')" title="Sembunyikan">' + (t.sembunyi ? '◌' : '●') + '</button>'
                         +     '<button class="tp-ic bahaya" onclick="event.stopPropagation();hapusTube(' + t.id + ')" title="Hapus tube">✕</button>'
                         +     '<span class="tp-ic">' + (t.lipat ? '▸' : '▾') + '</span>'
                         +   '</div>';
                    if (!t.lipat && !t.sembunyi) {
                        html += '<div class="tp-cores">';
                        (cari ? cocok : isi).forEach(c => {
                            const n = spliceCount(c.id);
                            html += '<div class="tp-core' + (fokusCore === c.id ? ' fokus' : '') + '" onclick="setFokus(' + c.id + ')">'
                                 +   '<span class="tp-dot" style="background:' + c.color + '"></span>'
                                 +   '<span class="n">' + c.coreId + '. ' + escHTML(c.nama || '')
                                 +     (c.catatan ? '<i class="tp-cat" title="' + escHTML(c.catatan) + '">✎</i>' : '')
                                 +   '</span>'
                                 +   '<span class="s">' + (n ? n + ' splice' : '—') + '</span>'
                                 + '</div>';
                        });
                        html += '</div>';
                    }
                    html += '</div>';
                });
                html += '</div>';
            }
            html += '</div>';
        });
        list.innerHTML = html;
    }

    /* ==================== DRAW ==================== */

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save(); ctx.translate(offsetX, offsetY); ctx.scale(scale, scale);

        const vx1 = -offsetX / scale, vx2 = (canvas.width - offsetX) / scale;

        // 1. Kabel — tube terlipat digambar sebagai satu garis tebal
        const L = hitungLayout();

        // feeder yang dilipat: seluruh isinya jadi satu garis sangat tebal
        L.lajur.forEach(l => {
            if (!l.lipatFeeder || !feederLolos(l.feeder)) return;
            const tube = tubeFeeder(l.feeder.id);
            const kabel = items.cables.filter(c => tube.some(t => t.id === c.tubeId));
            const nS = kabel.reduce((a, c) => a + spliceCount(c.id), 0);
            ctx.lineCap = "butt"; ctx.lineWidth = 15; ctx.strokeStyle = l.feeder.warna;
            ctx.beginPath(); ctx.moveTo(vx1 - 50, l.y); ctx.lineTo(vx2 + 50, l.y); ctx.stroke();
            ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,.45)";
            ctx.beginPath(); ctx.moveTo(vx1 - 50, l.y); ctx.lineTo(vx2 + 50, l.y); ctx.stroke();
            const txt = '📕 ' + l.feeder.nama + '  ·  ' + tube.length + ' tube  ·  '
                      + kabel.length + ' core  ·  ' + nS + ' splice';
            ctx.font = "bold 11px Arial"; ctx.textAlign = "left";
            const tw = ctx.measureText(txt).width + 14;
            ctx.fillStyle = "rgba(26,28,35,.92)"; ctx.fillRect(vx1 + 12, l.y - 26, tw, 17);
            ctx.fillStyle = "#ecf0f1"; ctx.fillText(txt, vx1 + 19, l.y - 14);
        });

        L.lajur.forEach(l => {
            if (!l.lipat) return;
            const isi = items.cables.filter(c => c.tubeId === l.tube.id);
            const nS = isi.reduce((a, c) => a + spliceCount(c.id), 0);
            ctx.lineCap = "butt"; ctx.lineWidth = 11; ctx.strokeStyle = l.tube.warna;
            ctx.beginPath(); ctx.moveTo(vx1 - 50, l.y); ctx.lineTo(vx2 + 50, l.y); ctx.stroke();
            ctx.lineWidth = 2; ctx.strokeStyle = "rgba(0,0,0,.35)";
            ctx.beginPath(); ctx.moveTo(vx1 - 50, l.y - 4); ctx.lineTo(vx2 + 50, l.y - 4); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(vx1 - 50, l.y + 4); ctx.lineTo(vx2 + 50, l.y + 4); ctx.stroke();
            // label melayang di tepi kiri layar
            const txt = l.tube.nama + '  ·  ' + isi.length + ' core  ·  ' + nS + ' splice  (klik panel untuk buka)';
            ctx.font = "bold 11px Arial"; ctx.textAlign = "left";
            const tw = ctx.measureText(txt).width + 14;
            ctx.fillStyle = "rgba(26,28,35,.92)";
            ctx.fillRect(vx1 + 12, l.y - 22, tw, 17);
            ctx.fillStyle = "#ecf0f1"; ctx.fillText(txt, vx1 + 19, l.y - 10);
        });

        // join box: penghubung antara pita core induk dan pita core cabang
        (L.pita || []).forEach(p => {
            const f = p.feeder;
            if (f.indukId === null || f.indukId === undefined) return;
            const induk = feederById(f.indukId);
            if (!induk || !feederLolos(f)) return;
            const pi = (L.pita || []).find(q => q.feeder.id === induk.id);
            const x = xMulaiFeeder(f);
            if (x === -INFINITY || x < vx1 - 200 || x > vx2 + 200) return;

            const yAtas = pi ? pi.bawah + 8 : p.atas - 40;
            const yBawah = p.atas - 8;
            ctx.strokeStyle = f.warna; ctx.lineWidth = 3; ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.moveTo(x, yAtas); ctx.lineTo(x, yBawah); ctx.stroke();
            ctx.setLineDash([]);

            const nAnak = items.cables.filter(c => tubeFeeder(f.id).some(t => t.id === c.tubeId)).length;
            const nInduk = items.cables.filter(c => tubeFeeder(induk.id).some(t => t.id === c.tubeId)).length;
            const txt = 'JB ' + f.nama + '  ·  ' + nInduk + '→' + nAnak + ' core  ·  '
                      + Math.round(f.joinJarak || 0).toLocaleString('id-ID') + ' m';
            ctx.font = 'bold 10px Arial'; ctx.textAlign = 'left';
            const tw = ctx.measureText(txt).width + 16, th = 19;
            const bx = x + 9, by = (yAtas + yBawah) / 2 - th / 2;
            ctx.fillStyle = f.warna;
            ctx.beginPath(); ctx.roundRect(bx, by, tw, th, 5); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.fillText(txt, bx + 8, by + 13);

            // penanda kotak sambung di titik joinnya
            ctx.fillStyle = '#fff'; ctx.strokeStyle = f.warna; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.roundRect(x - 7, (yAtas + yBawah) / 2 - 7, 14, 14, 3);
            ctx.fill(); ctx.stroke();
        });

        items.cables.forEach(cable => {
            if (!coreTampil(cable)) return;
            const cy = cableY(cable);
            const xMulai = Math.max(xDokAwal(), xMulaiCable(cable));
            const xSelesai = xDokAkhir();
            ctx.globalAlpha = terangCore(cable.id) ? 1 : 0.13;
            const terang = cable.color === "#c9c9c9";
            getCableSegments(cable).forEach(seg => {
                if (seg.x2 < vx1 || seg.x1 > vx2) return;
                const a = Math.max(seg.x1, vx1 - 50, xMulai);
                const b = Math.min(seg.x2, vx2 + 50, xSelesai);
                if (b <= a) return;
                ctx.lineCap = "butt";
                if (terang) {   // core putih diberi tepi gelap agar terlihat
                    ctx.lineWidth = CORE_W + 2; ctx.strokeStyle = "#8d9497";
                    ctx.beginPath(); ctx.moveTo(a, cy); ctx.lineTo(b, cy); ctx.stroke();
                }
                ctx.lineWidth = (fokusCore === cable.id ||
                                 (fokusBox !== null && _setFokusBox.has(cable.id))) ? CORE_W + 3 : CORE_W;
                ctx.strokeStyle = cable.color;
                ctx.beginPath(); ctx.moveTo(a, cy); ctx.lineTo(b, cy); ctx.stroke();
            });
            // penanda pangkal dan ujung kabel
            [[xMulai, -1], [xSelesai, 1]].forEach(([xu]) => {
                if (xu < vx1 - 20 || xu > vx2 + 20) return;
                ctx.fillStyle = cable.color;
                ctx.fillRect(xu - 1, cy - CORE_W, 2, CORE_W * 2);
            });
            ctx.globalAlpha = 1;
        });

        // 2a. Jumper antar ODP
        validLinks().forEach(link => {
            const ba = items.boxes.find(b => b.id === link.aBoxId);
            const bb = items.boxes.find(b => b.id === link.bBoxId);
            if (!ba || !bb) return;
            if (!boxTampil(ba) || !boxTampil(bb)) return;
            const path = linkPath(link);
            const hot = hoveredLinkId === link.id;
            ctx.globalAlpha = (terangBox(link.aBoxId) || terangBox(link.bBoxId)) ? 1 : 0.13;
            ctx.strokeStyle = hot ? '#FFD700' : link.color;
            ctx.lineWidth = CORE_W; ctx.lineCap = "round"; ctx.lineJoin = "round";
            ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y);
            for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
            ctx.stroke();
            ctx.fillStyle = hot ? '#FFD700' : link.color;
            [path[0], path[path.length - 1]].forEach(p => {
                ctx.beginPath(); ctx.arc(p.x, p.y, CORE_W / 2 + 2, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.arc(p.x, p.y, CORE_W / 2 + 2, 0, Math.PI * 2); ctx.stroke();
            });
            // nama kabel di tengah lorong (label port di ujung dihapus —
            // selalu tertutup garis jumper sendiri, jadi tidak berguna)
            if (link.nama) {
                const mx = (path[1].x + path[2].x) / 2, my = path[1].y;
                ctx.font = 'bold 9.5px Arial';
                const tw = ctx.measureText(link.nama).width + 12;
                ctx.fillStyle = '#ffffffe8';
                ctx.beginPath(); ctx.roundRect(mx - tw / 2, my - 8, tw, 16, 4); ctx.fill();
                ctx.fillStyle = link.color;
                ctx.fillText(link.nama, mx, my + 3.5);
            }
            ctx.textAlign = 'left';
            ctx.globalAlpha = 1;
        });

        // 2b. Splicing core ke port
        validConnectors().forEach(conn => {
            const cable = items.cables.find(c => c.id === conn.cableId);
            if (!cable) return;
            const t = tubeOf(cable);
            if (t && t.sembunyi) return;
            if (!coreTampil(cable)) return;                 // core feeder lain
            const bx = items.boxes.find(b => b.id === conn.boxId);
            if (bx && !boxTampil(bx)) return;
            const path = connPath(conn);
            if (!path) return;
            const end = path[path.length - 1];
            if (end.x < vx1 - 200 || end.x > vx2 + 200) return;
            const hot = hoveredConnectorId === conn.id;
            ctx.globalAlpha = (terangCore(conn.cableId) && terangBox(conn.boxId)) ? 1 : 0.13;

            ctx.strokeStyle = hot ? '#FFD700' : conn.color;
            ctx.lineCap = "round"; ctx.lineJoin = "round";
            ctx.lineWidth = CORE_W;
            ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y);
            for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
            ctx.stroke();

            // titik siku agar core dan splice menyatu tanpa celah
            ctx.fillStyle = hot ? '#FFD700' : conn.color;
            ctx.beginPath(); ctx.arc(end.x, end.y, CORE_W / 2, 0, Math.PI * 2); ctx.fill();

            if (hot) {
                const p = path[0];
                ctx.fillStyle = '#FFD700'; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(p.x - 4, p.y - 4); ctx.lineTo(p.x + 4, p.y + 4); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(p.x + 4, p.y - 4); ctx.lineTo(p.x - 4, p.y + 4); ctx.stroke();
            }
            ctx.globalAlpha = 1;
        });

        // 3. ODP
        items.boxes.forEach((box, idx) => {
            if (!boxTampil(box)) return;
            const dy = dayaODP(box);   // dipakai untuk lencana maupun label port
            if (box.x + box.w < vx1 - 100 || box.x > vx2 + 100) return;
            const r = 12, dragging = dragBox && dragBox.id === box.id;
            ctx.globalAlpha = terangBox(box.id) ? 1 : 0.2;

            if (dragging) { ctx.globalAlpha = 0.92; ctx.shadowColor = 'rgba(52,152,219,.8)'; ctx.shadowBlur = 25; }
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, r); ctx.fill();
            ctx.shadowBlur = 0;

            ctx.fillStyle = (hoverBoxHeader === box.id) ? "#3498db" : "#2c3e50";
            ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, HEADER_H, [r, r, 0, 0]); ctx.fill();

            if (ringkas()) {
                ctx.fillStyle = "white"; ctx.font = "bold 11px Arial"; ctx.textAlign = "center";
                const nm = (box.nama || "ODP-" + (idx + 1));
                ctx.fillText(nm.length > 13 ? nm.slice(0, 12) + "…" : nm, box.x + box.w / 2, box.y + 22);
                // isi kotak: rasio + jumlah port terpakai, menggantikan deretan port
                const pk = items.connectors.filter(c => c.boxId === box.id && c.portType === 'out').length;
                ctx.fillStyle = "#2c3e50"; ctx.font = "bold 13px Arial";
                ctx.fillText(rantaiTeks(box), box.x + box.w / 2, box.y + HEADER_H + 24);
                ctx.font = "10px Arial"; ctx.fillStyle = "#7f8c8d";
                ctx.fillText(pk + "/" + box.numOutputs + " port", box.x + box.w / 2, box.y + HEADER_H + 42);
                ctx.textAlign = "left";
            } else {
            ctx.fillStyle = "white"; ctx.font = "bold 14px Arial"; ctx.textAlign = "left";
            ctx.fillText(box.nama || "MINIMALIST ODP", box.x + 18, box.y + 23);
            ctx.font = "bold 12px Arial"; ctx.textAlign = "right"; ctx.fillStyle = "#ecf0f1";
            ctx.fillText(rantaiTeks(box) + " ▾", box.x + box.w - 14, box.y + 23);
            }

            ctx.strokeStyle = dragging ? "#3498db" : "#2c3e50"; ctx.lineWidth = dragging ? 3 : 2;
            ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, r); ctx.stroke();

            const inP = getPortPos(box, 'in');
            const ukIn = ringkas() ? 11 : PORT_SIZE;
            const idxMasuk = tahapDari(box).findIndex(x => x.dari === -1);
            const wIn = idxMasuk >= 0 ? warnaPort(box, idxMasuk) : WARNA_LAIN;
            ctx.fillStyle = wIn.isi;
            ctx.fillRect(inP.x - ukIn / 2, inP.y - ukIn / 2, ukIn, ukIn);
            // port IN diberi lubang tengah agar mudah dibedakan dari port OUT
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(inP.x - ukIn / 6, inP.y - ukIn / 6, ukIn / 3, ukIn / 3);
            ctx.strokeStyle = wIn.tepi; ctx.lineWidth = 1.4;
            ctx.strokeRect(inP.x - ukIn / 2, inP.y - ukIn / 2, ukIn, ukIn);
            if (portTaken(box.id, 'in', 0)) { ctx.strokeStyle = "#27ae60"; ctx.lineWidth = 2.5; ctx.strokeRect(inP.x - ukIn/2, inP.y - ukIn/2, ukIn, ukIn); }

            // Ukuran port dihitung dari port yang benar-benar DIURAIKAN saja.
            // Port di dalam blok drop tidak ikut, supaya ODP dengan 1:8 di
            // tahap akhir tetap sebesar ODP biasa.
            const pitch = tataPort(box).pitchN;
            const ps = ringkas() ? 11 : Math.max(6, Math.min(PORT_SIZE, pitch - 5));
            const bebas = portBebas(box);
            const nPort = ringkas() ? 1 : box.numOutputs;

            // blok padat untuk tahap tujuan pelanggan (1:8 / 1:16)
            if (!ringkas()) {
                const tt = tataPort(box);
                const kiri = box.x + box.w - 20 - tt.lebar;
                tt.grup.forEach(gr => {
                    if (!gr.ring) return;
                    const wr = warnaPort(box, gr.tahap);
                    const bx = kiri + gr.x0 - PAD_RINGKAS, bw = (gr.x1 - gr.x0) + PAD_RINGKAS * 2;
                    const by = box.y + box.h - 11, bh = 22;
                    ctx.fillStyle = wr.isi;
                    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 4); ctx.fill();
                    ctx.strokeStyle = wr.tepi; ctx.lineWidth = 1.2; ctx.stroke();
                    // label: kalau daya optik sudah ada, cukup "-17 dBm x8";
                    // kalau belum (mis. OLT belum ditugaskan), tampilkan rasionya saja
                    ctx.font = "bold 9px Arial"; ctx.textAlign = "center";
                    ctx.fillStyle = wr.tepi;
                    const pd = (dy.ok && dy.port) ? dy.port.find(p => p.tahap === gr.tahap) : null;
                    const labelBlok = (pd && pd.daya !== null)
                        ? fmtDb(pd.daya) + " dBm x" + gr.n
                        : "1:" + gr.r + " x" + gr.n;
                    ctx.fillText(labelBlok, bx + bw / 2, by - 4);
                    ctx.textAlign = "left";
                });
            }

            for (let i = 0; i < nPort; i++) {
                const oP = getPortPos(box, 'out', i);
                const ringGrup = !ringkas() && bebas[i] && tahapRingkas(box, bebas[i].tahap);
                const wr = bebas[i] ? warnaPort(box, bebas[i].tahap) : WARNA_LAIN;

                if (ringGrup) {
                    // garis pemisah hanya kalau masih cukup renggang; untuk
                    // 1:32 blok dibiarkan polos agar tidak jadi bubur
                    const gr = tataPort(box).grup.find(g => g.tahap === bebas[i].tahap);
                    const jarak = gr ? LEBAR_BLOK / gr.n : 0;
                    if (jarak >= 4) {
                        ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(oP.x + jarak / 2, oP.y - 8);
                        ctx.lineTo(oP.x + jarak / 2, oP.y + 8);
                        ctx.stroke();
                    }
                    if (portTaken(box.id, 'out', i)) {
                        ctx.fillStyle = "#0d3d2a";
                        ctx.beginPath(); ctx.arc(oP.x, oP.y, 2.2, 0, Math.PI * 2); ctx.fill();
                    }
                    continue;
                }

                ctx.fillStyle = wr.isi;
                ctx.fillRect(oP.x - ps / 2, oP.y - ps / 2, ps, ps);
                ctx.strokeStyle = wr.tepi; ctx.lineWidth = 1.2;
                ctx.strokeRect(oP.x - ps / 2, oP.y - ps / 2, ps, ps);
                // daya port dicetak di dalam kotak ODP, tepat di atas portnya
                if (dy.ok && dy.port && dy.port[i] && dy.port[i].daya !== null && ps >= 12) {
                    ctx.save();
                    ctx.translate(oP.x, box.y + box.h - 15);
                    ctx.rotate(-Math.PI / 2);
                    ctx.font = 'bold 8.5px Arial'; ctx.textAlign = 'left';
                    ctx.fillStyle = mutuDaya(dy.port[i].daya).warna === 'var(--hijau)' ? '#0E6B4E'
                                  : mutuDaya(dy.port[i].daya).warna === 'var(--jingga)' ? '#9C5511' : '#8F202F';
                    ctx.fillText(fmtDb(dy.port[i].daya), 0, 3);
                    ctx.restore();
                }
                if (portTaken(box.id, 'out', i)) { ctx.strokeStyle = "#27ae60"; ctx.lineWidth = 2; ctx.strokeRect(oP.x - ps/2, oP.y - ps/2, ps, ps); }
            }

            // Nama ODP sudah tertulis di dalam kepalanya sendiri, jadi label
            // "ODP-1", "ODP-2" di atas kotak tidak lagi digambar.
            // daya optik di atas kotak
            if (dy.ok) {
                /* Rentang saja tidak cukup terbaca kalau tahapnya banyak.
                   Tiap splitter diberi lencananya sendiri berisi rasio dan
                   daya keluarnya, berjajar di atas kotak. */
                const T = tahapDari(box);
                const kel = [];
                (dy.port || []).forEach(p => {
                    if (p.daya === null) return;
                    if (!kel.some(k => k.tahap === p.tahap))
                        kel.push({ tahap: p.tahap, r: p.r, daya: p.daya, n: 0 });
                    kel.find(k => k.tahap === p.tahap).n++;
                });

                const WARNA = { 'var(--hijau)': '#1FA37A', 'var(--jingga)': '#E8862B', 'var(--merah)': '#D9455A' };
                ctx.font = "bold 10px Arial"; ctx.textAlign = "center";

                if (kel.length <= 1) {
                    const nilai = kel.length ? kel[0].daya : dy.dayaKeluar;
                    const m = mutuDaya(nilai);
                    const txt = fmtDb(nilai) + ' dBm';
                    ctx.font = "bold 11px Arial";
                    const tw = ctx.measureText(txt).width + 14;
                    ctx.fillStyle = WARNA[m.warna];
                    ctx.beginPath(); ctx.roundRect(box.x + box.w / 2 - tw / 2, box.y - 20, tw, 16, 8); ctx.fill();
                    ctx.fillStyle = '#fff'; ctx.fillText(txt, box.x + box.w / 2, box.y - 8);
                } else {
                    // ukur dulu supaya deretannya rata tengah
                    const potong = kel.map(k => ({
                        k, txt: 'S' + (k.tahap + 1) + ' 1:' + k.r + '  ' + fmtDb(k.daya)
                    }));
                    potong.forEach(o => o.w = ctx.measureText(o.txt).width + 13);
                    const jeda = 4;
                    const total = potong.reduce((a, o) => a + o.w, 0) + jeda * (potong.length - 1);
                    let x = box.x + box.w / 2 - total / 2;
                    potong.forEach(o => {
                        const m = mutuDaya(o.k.daya);
                        ctx.fillStyle = WARNA[m.warna];
                        ctx.beginPath(); ctx.roundRect(x, box.y - 21, o.w, 16, 8); ctx.fill();
                        ctx.fillStyle = '#fff';
                        ctx.fillText(o.txt, x + o.w / 2, box.y - 9.5);
                        x += o.w + jeda;
                    });
                }
            }
            if (fokusBox === box.id) {
                ctx.font = "bold 10px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#c0392b";
                ctx.fillText("🔦 sedang difokus", box.x + box.w / 2, box.y - 28);
            }
            ctx.globalAlpha = 1;
            ctx.textAlign = "left";
        });

        // 5. Penanda slot tujuan saat drag ODP
        if (dragBox && dragBox.moved) {
            const others = items.boxes.filter(b => b.id !== dragBox.id);
            const t = dragBox.targetIdx;
            let mx;
            if (others.length === 0) mx = items.originX;
            else if (t === 0) mx = centerOf(others[0]) - (items.gaps[0] || ODP_SPACING) / 2;
            else if (t >= others.length) mx = centerOf(others[others.length - 1]) + (items.gaps[items.gaps.length - 1] || ODP_SPACING) / 2;
            else mx = (centerOf(others[t - 1]) + centerOf(others[t])) / 2;

            ctx.strokeStyle = "#3498db"; ctx.lineWidth = 3; ctx.setLineDash([10, 6]);
            ctx.beginPath(); ctx.moveTo(mx, items.baseY - 60); ctx.lineTo(mx, items.baseY + BOX_H + 40); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "#3498db"; ctx.font = "bold 13px Arial"; ctx.textAlign = "center";
            ctx.fillText("→ ODP-" + (t + 1), mx, items.baseY - 68);
            ctx.textAlign = "left";
        }

        // 6. Garis bantu splicing
        if (isDragging) {
            const wm = toWorld(lastMousePos.x, lastMousePos.y);
            ctx.beginPath(); ctx.strokeStyle = "#3498db"; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
            ctx.moveTo(dragStart.x, dragStart.y); ctx.lineTo(wm.x, wm.y); ctx.stroke(); ctx.setLineDash([]);
        }

        ctx.restore();
        gambarPeta();
        const kep = (l, v) => '<span>' + l + ' <b style="color:var(--text)">' + v + '</b></span>';
        document.getElementById('stat').innerHTML =
              kep('FEEDER', items.feeders.length) + kep('TUBE', items.tubes.length)
            + kep('CORE', items.cables.length)    + kep('ODP', items.boxes.length)
            + kep('SPLICE', items.connectors.length) + kep('JUMPER', items.links.length)
            + kep('ZOOM', Math.round(scale * 100) + '%');
    }

    // Buang core yang menumpuk di posisi sama dan tidak dipakai splicing apa pun
    function cleanDuplicateCores() {
        const dipakai = new Set(items.connectors.map(c => c.cableId));
        const buang = [];
        for (let i = 0; i < items.cables.length; i++) {
            const a = items.cables[i];
            if (dipakai.has(a.id)) continue;
            for (let j = 0; j < items.cables.length; j++) {
                const b = items.cables[j];
                if (b.id === a.id || buang.includes(a.id)) continue;
                if (b.color === a.color && Math.abs(b.y - a.y) < 15 && (dipakai.has(b.id) || b.id < a.id)) {
                    buang.push(a.id); break;
                }
            }
        }
        if (!buang.length) { alert('Tidak ada core dobel.'); return; }
        if (!confirm(buang.length + ' core dobel ditemukan. Hapus?')) return;
        items.cables = items.cables.filter(c => !buang.includes(c.id));
        saveState(); draw();
    }

    function clearCanvas(tanpaTanya) {
        if (tanpaTanya || confirm('Kosongkan lembar kerja?')) {
            items = { cables: [], tubes: [], boxes: [], connectors: [], links: [], gaps: [], originX: 0, baseY: 0, baseCableY: 0, opt: null, olts: [], feeders: [], skalaJarak: 'padat', tampilODP: 'lengkap', feederAktif: null };
            history = []; historyIndex = -1; nextCableId = 0; nextBoxId = 0; nextConnectorId = 0; nextLinkId = 0; nextTubeId = 0; nextFeederId = 0; nextOltId = 0; fokusBox = null; fokusCore = null; invalidateLayout(); renderTubePanel();
            hideSplitterMenu(); saveState(); draw();
        }
    }

    canvas.addEventListener('dblclick', e => {
        const w = toWorld(e.clientX, e.clientY);
        const hit = connectorHitAt(w);
        if (hit) {
            hit.dir = (hit.dir === 'left') ? 'right' : 'left';
            const p = getPortOfConn(hit);
            if (p) hit.tx = resolveCut(hit.cableId, hit.boxId, p.x, hit.dir, undefined, hit.id);
            saveState(); draw();
        }
    });

    canvas.addEventListener('contextmenu', e => e.preventDefault());
    updateHistoryButtons();
    renderTubePanel();
    saveState();
    pasangSeretPeta();
    renderOlt();
    siapkanAwal();

</script>
</body>
</html>