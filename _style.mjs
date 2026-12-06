// lib/style.mjs — كل ستايل الموقع في مكان واحد، بيتحط inline في كل صفحة
const BASE = `

:root{--navy:#0B1B3A;--navy2:#17325F;--navy3:#1B3B6E;--gold:#C8A24A;--gold2:#B08C33;--paper:#F6F4EE;--ink:#14213D;--mut:#5B6478;--line:#E4DCC9;--soft:#F3EFE3;--ok:#1E6B4B;--warn-bg:#FFF7E3;--warn-line:#E9D28C}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{font-size:17px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font-family:"Segoe UI","Noto Naskh Arabic",Tahoma,system-ui,-apple-system,sans-serif;line-height:1.7;-webkit-font-smoothing:antialiased}
a{color:inherit}
img,svg{max-width:100%}
.wrap{max-width:720px;margin:0 auto;padding:0 16px calc(96px + 80px + env(safe-area-inset-bottom))}
.top{position:sticky;top:0;z-index:40;background:var(--navy);box-shadow:0 2px 12px rgba(11,27,58,.18)}
.top-in{max-width:720px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 16px;padding-top:calc(9px + env(safe-area-inset-top))}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#fff;min-width:0;flex:1}
.seal{width:36px;height:36px;border-radius:11px;background:var(--gold);color:var(--navy);display:grid;place-items:center;flex:none;box-shadow:0 3px 10px rgba(200,162,74,.35)}
.brand-t{display:block;font-weight:700;font-size:.95rem;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.brand-s{display:block;font-size:.64rem;color:var(--gold);line-height:1.35}
.pill{background:var(--gold);color:var(--navy);border-radius:999px;padding:7px 14px;font-weight:700;font-size:.8rem;text-decoration:none;white-space:nowrap;flex:none}
.hero{position:relative;margin:14px 0 0;border-radius:18px;padding:20px 18px 18px;background:linear-gradient(150deg,#0B1B3A 0%,#17325F 62%,#1B3B6E 100%);color:#fff;overflow:hidden;box-shadow:0 12px 30px rgba(11,27,58,.22)}
.hero::after{content:"";position:absolute;inset-inline-start:-50px;bottom:-70px;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle,rgba(200,162,74,.3),transparent 70%);pointer-events:none}
.hero-kicker{display:inline-flex;align-items:center;gap:6px;font-size:.7rem;font-weight:600;color:var(--gold);background:rgba(200,162,74,.13);border:1px solid rgba(200,162,74,.42);border-radius:999px;padding:4px 10px;margin-bottom:12px}
.hero h1{margin:0 0 8px;font-size:1.6rem;line-height:1.35;font-weight:700;color:#fff;position:relative}
.hero h1 em{color:var(--gold);font-style:normal}
.hero p{margin:0;font-size:.9rem;line-height:1.75;color:#D6DCEA;position:relative}
.hero-actions{display:flex;gap:8px;margin-top:16px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px}
.stat{background:rgba(255,255,255,.07);border:1px solid rgba(200,162,74,.28);border-radius:12px;padding:9px 6px;text-align:center}
.stat b{display:block;color:var(--gold);font-size:.86rem;font-weight:700;line-height:1.35}
.stat span{display:block;color:#C3CCDF;font-size:.66rem;margin-top:3px;line-height:1.3}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:12px;padding:11px 16px;font:inherit;font-weight:700;font-size:.88rem;text-decoration:none;border:0;cursor:pointer;line-height:1.4}
.btn-gold{background:var(--gold);color:var(--navy);box-shadow:0 5px 14px rgba(200,162,74,.32)}
.btn-ghost{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.34)}
.btn-soft{background:var(--soft);color:var(--navy);border:1px solid var(--line)}
.btn svg{flex:none}
.h2{display:flex;align-items:center;gap:10px;margin:26px 0 12px;font-size:1.2rem;font-weight:700;color:var(--navy);scroll-margin-top:74px}
.h2 .rule{flex:1;height:1px;background:var(--line)}
.h2 small{color:var(--mut);font-weight:400;font-size:.76rem;white-space:nowrap}
.lede{margin:-4px 0 12px;font-size:.85rem;color:var(--mut);line-height:1.7}
.procs{display:flex;flex-direction:column;gap:10px}
.proc{display:block;background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;text-decoration:none;color:var(--ink);box-shadow:0 2px 10px rgba(11,27,58,.05);transition:box-shadow .18s ease,transform .18s ease}
.proc:hover{box-shadow:0 8px 22px rgba(11,27,58,.1)}
.proc-top{display:flex;gap:12px;align-items:flex-start}
.tile{width:46px;height:46px;border-radius:13px;background:linear-gradient(160deg,#0B1B3A,#1B3B6E);color:var(--gold);display:grid;place-items:center;flex:none;box-shadow:inset 0 0 0 1px rgba(200,162,74,.18)}
.proc-name{display:block;font-weight:700;font-size:1.01rem;line-height:1.45;color:var(--navy)}
.proc-desc{display:block;color:var(--mut);font-size:.83rem;line-height:1.6;margin-top:4px}
.proc-meta{display:flex;align-items:center;gap:6px;margin-top:12px;padding-top:11px;border-top:1px dashed var(--line);flex-wrap:wrap}
.chip{display:inline-flex;align-items:center;gap:5px;background:var(--soft);color:#4A5468;border-radius:999px;padding:3px 9px;font-size:.73rem;font-weight:600;line-height:1.5}
.chip svg{opacity:.65}
.price{margin-inline-start:auto;display:flex;align-items:baseline;gap:4px;color:var(--navy)}
.price b{font-size:1.06rem;font-weight:700}
.price span{font-size:.68rem;color:var(--mut);font-weight:600}
.back{display:inline-flex;align-items:center;gap:6px;margin:14px 0 4px;color:var(--navy);font-weight:700;font-size:.84rem;text-decoration:none}
.p-hero{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px;box-shadow:0 4px 18px rgba(11,27,58,.06);margin-top:6px}
.p-hero-top{display:flex;align-items:center;gap:12px}
.p-hero .tile{width:52px;height:52px;border-radius:15px}
.p-hero .tag{font-size:.7rem;color:var(--mut);font-weight:600}
.p-hero h1{margin:12px 0 6px;font-size:1.42rem;line-height:1.4;color:var(--navy)}
.p-hero p{margin:0;color:var(--mut);font-size:.88rem;line-height:1.7}
.glance{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:14px}
.glance div{background:linear-gradient(150deg,#0B1B3A,#17325F);color:#fff;border-radius:12px;padding:10px}
.glance small{display:block;color:var(--gold);font-size:.64rem;margin-bottom:2px}
.glance b{font-size:.75rem;line-height:1.55;font-weight:600;display:block}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:12px 0;box-shadow:0 2px 10px rgba(11,27,58,.04)}
.progress{height:6px;background:#EFEADC;border-radius:999px;overflow:hidden;margin-bottom:11px}
.progress i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--gold2),var(--gold));border-radius:999px;transition:width .25s ease}
.chk{display:flex;flex-direction:column;gap:8px}
.chk label{position:relative;display:flex;gap:10px;align-items:flex-start;background:#FBFAF6;border:1px solid var(--line);border-radius:12px;padding:11px 12px;cursor:pointer;min-height:48px;transition:background .15s,border-color .15s}
.chk label.on{background:#F2F6F2;border-color:#CADECF}
.chk input{position:absolute;opacity:0;width:0;height:0}
.box{width:22px;height:22px;border-radius:7px;border:1.5px solid #B9B3A2;display:grid;place-items:center;flex:none;margin-top:1px;color:transparent;background:#fff}
.chk label.on .box{background:var(--ok);border-color:var(--ok);color:#fff}
.chk .txt{font-size:.88rem;line-height:1.6}
.chk label.on .txt{color:var(--mut);text-decoration:line-through}
.steps{list-style:none;margin:0;padding:0;counter-reset:s}
.steps li{position:relative;padding-inline-start:40px;margin:14px 0;font-size:.88rem;line-height:1.75;counter-increment:s}
.steps li::before{content:counter(s);position:absolute;inset-inline-start:0;top:-1px;width:28px;height:28px;border-radius:50%;background:var(--gold);color:var(--navy);font-weight:700;font-size:.8rem;display:grid;place-items:center}
.steps li::after{content:"";position:absolute;inset-inline-start:13px;top:31px;bottom:-15px;width:2px;background:var(--line)}
.steps li:last-child::after{display:none}
.fee{display:flex;align-items:baseline;justify-content:space-between;padding:11px 0;border-bottom:1px solid #F0ECDF;gap:10px}
.fee .lbl{font-size:.86rem;color:#3D4759;line-height:1.5}
.fee .lbl small{display:block;color:var(--mut);font-size:.73rem;margin-top:2px}
.fee .val{font-weight:700;color:var(--navy);font-size:.96rem;white-space:nowrap}
.total{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(140deg,#0B1B3A,#17325F);border-radius:14px;padding:14px 16px;margin-top:12px;gap:10px}
.total span{font-size:.82rem;color:#D5DCEA}
.total b{color:var(--gold);font-size:1.35rem;font-weight:700;white-space:nowrap}
.warn{display:flex;gap:10px;background:var(--warn-bg);border:1px solid var(--warn-line);border-radius:14px;padding:12px 14px;font-size:.85rem;line-height:1.75;color:#6B5210;margin:12px 0}
.warn svg{flex:none;margin-top:3px;color:var(--gold2)}
.src{font-size:.79rem;color:var(--mut);line-height:1.8}
.src a{color:#0B4FA8;text-decoration:underline;word-break:break-word}
.cta-card{position:relative;background:linear-gradient(150deg,#0B1B3A,#17325F);color:#fff;border-radius:18px;padding:18px;margin:16px 0 0;box-shadow:0 12px 28px rgba(11,27,58,.2);overflow:hidden}
.cta-card::after{content:"";position:absolute;inset-inline-end:-40px;top:-50px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(200,162,74,.22),transparent 70%)}
.cta-card h2{margin:0 0 6px;color:var(--gold);font-size:1.12rem}
.cta-card p{margin:0 0 14px;color:#D6DCEA;font-size:.86rem;line-height:1.75}
.cta-row{display:flex;flex-direction:column;gap:8px;position:relative}
.sticky{position:fixed;inset-inline:0;bottom:0;z-index:50;background:rgba(255,255,255,.97);backdrop-filter:blur(8px);border-top:1px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -8px 24px rgba(11,27,58,.09)}
.sticky-in{max-width:720px;margin:0 auto;display:flex;align-items:center;gap:12px}
.sticky .p{display:flex;flex-direction:column;line-height:1.3;min-width:0;flex:none}
.sticky .p small{color:var(--mut);font-size:.66rem}
.sticky .p b{color:var(--navy);font-size:1.02rem;white-space:nowrap}
.sticky .btn{flex:1;width:auto;padding:12px 10px}
.foot{margin-top:28px;border-top:1px solid var(--line);padding-top:16px}
.foot .row{display:flex;gap:9px;align-items:flex-start;font-size:.83rem;color:#3D4759;margin-bottom:9px}
.foot .row svg{color:var(--gold2);flex:none;margin-top:3px}
.disc{font-size:.75rem;color:var(--mut);line-height:1.85;margin-top:12px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px}
.disc b{color:#3D4759}
.hero-art{display:block;width:100%;height:auto;margin:14px 0 0;border-radius:18px;background:linear-gradient(150deg,#F3EFE3,#FBF9F3);border:1px solid var(--line);padding:8px 4px;box-shadow:0 10px 26px rgba(11,27,58,.1)}
.feat{display:flex;gap:11px;padding:12px 0;border-bottom:1px solid #F0ECDF}
.feat:last-child{border-bottom:0;padding-bottom:0}
.feat svg{color:var(--gold2);flex:none;margin-top:3px}
.feat b{display:block;font-size:.89rem;color:var(--navy);font-weight:600;line-height:1.5}
.feat span{display:block;font-size:.79rem;color:var(--mut);line-height:1.65;margin-top:2px}
.trial{display:flex;gap:9px;align-items:flex-start;background:#FBF3DE;border:1px solid #E7D6A8;border-radius:12px;padding:10px 12px;margin:12px 0 0;color:#6B5210}
.trial svg{flex:none;margin-top:2px;color:#B08A2E}
.trial b{display:block;font-size:.82rem;margin-bottom:2px}
.trial span{display:block;font-size:.76rem;line-height:1.7}
@media(min-width:760px){html{font-size:18px}.procs{display:grid;grid-template-columns:1fr 1fr}.cta-row{flex-direction:row}.cta-row .btn{flex:1}}`;

const ADD = `
/* ---- بحث وتصفية ---- */
.srch{position:relative;margin:14px 0 0}
.srch input{width:100%;font:inherit;font-size:.95rem;padding:13px 44px 13px 42px;border-radius:14px;border:1px solid var(--line);background:#fff;color:var(--ink);box-shadow:0 2px 10px rgba(11,27,58,.05)}
.srch input:focus{outline:2px solid rgba(200,162,74,.5);outline-offset:1px}
.srch .ic{position:absolute;inset-inline-end:14px;top:50%;transform:translateY(-50%);color:var(--mut);pointer-events:none;display:grid}
.srch .clr{position:absolute;inset-inline-start:9px;top:50%;transform:translateY(-50%);border:0;background:var(--soft);color:#4A5468;width:26px;height:26px;border-radius:50%;font:inherit;font-size:1rem;line-height:1;cursor:pointer;display:none;padding:0}
.srch.has .clr{display:block}
.chips{display:flex;gap:7px;overflow-x:auto;padding:10px 16px 2px;margin:0 -16px;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chip-b{flex:none;background:#fff;border:1px solid var(--line);color:#3D4759;border-radius:999px;padding:7px 13px;font:inherit;font-size:.78rem;font-weight:600;cursor:pointer;white-space:nowrap}
.chip-b.on{background:var(--navy);border-color:var(--navy);color:#fff}
.hits{font-size:.78rem;color:var(--mut);margin:10px 0 0;min-height:1.2em}
.empty{background:#fff;border:1px dashed var(--line);border-radius:14px;padding:16px;text-align:center;font-size:.86rem;line-height:1.85;color:#3D4759;margin-top:10px}
.empty b{display:block;color:var(--navy);margin-bottom:4px;font-size:.95rem}
.empty .btn{margin-top:12px}
/* ---- شبكة أدوات ---- */
.tools{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0 0}
.tool{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 11px;text-decoration:none;color:var(--navy);font-weight:700;font-size:.81rem;line-height:1.4;box-shadow:0 2px 10px rgba(11,27,58,.04)}
.tool svg{color:var(--gold2);flex:none}
/* ---- حاسبة ---- */
.field{margin:0 0 14px}
.field .lab{display:block;font-size:.8rem;font-weight:700;color:var(--navy);margin-bottom:6px}
.field .hint{display:block;font-size:.73rem;color:var(--mut);margin-top:5px;line-height:1.6}
select,input[type=number]{width:100%;font:inherit;font-size:.92rem;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:#fff;color:var(--ink)}
select:focus,input[type=number]:focus{outline:2px solid rgba(200,162,74,.5);outline-offset:1px}
.seg{display:flex;gap:7px;flex-wrap:wrap}
.seg label{position:relative;flex:1 1 auto;min-width:calc(50% - 4px);background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 11px;font-size:.82rem;cursor:pointer;display:flex;flex-direction:column;gap:2px;line-height:1.45;transition:border-color .15s,background .15s}
.seg label.on{border-color:var(--gold);background:#FFFDF4;box-shadow:inset 0 0 0 1px var(--gold)}
.seg input{position:absolute;opacity:0;width:0;height:0}
.seg b{font-weight:700;color:var(--navy);font-size:.84rem}
.seg span{color:var(--mut);font-size:.73rem}
.step{display:flex;align-items:center;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff;width:fit-content}
.step button{border:0;background:#fff;color:var(--navy);width:46px;height:44px;font:inherit;font-size:1.2rem;font-weight:700;cursor:pointer;line-height:1}
.step button:active{background:var(--soft)}
.step input{width:58px;border:0;border-inline:1px solid var(--line);border-radius:0;text-align:center;font-weight:700;padding:11px 0}
.step input::-webkit-outer-spin-button,.step input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.brk .fee:last-of-type{border-bottom:0}
.brk .tot{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(140deg,#0B1B3A,#17325F);border-radius:14px;padding:14px 16px;margin-top:10px;gap:10px}
.brk .tot span{font-size:.8rem;color:#D5DCEA;line-height:1.5}
.brk .tot b{color:var(--gold);font-size:1.3rem;white-space:nowrap;line-height:1.3}
.brk .tot b small{display:block;font-size:.66rem;color:#C3CCDF;font-weight:600;margin-top:2px}
.brk .fee.ghost .val{color:var(--mut);font-weight:600;font-size:.86rem}
.more{font-size:.79rem;color:#3D4759;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:11px 12px;line-height:1.85;margin-top:12px}
.more b{color:var(--navy)}
/* ---- جدول ---- */
.tw{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:14px;background:#fff}
table.tbl{border-collapse:collapse;width:100%;font-size:.78rem;min-width:0}
table.tbl th,table.tbl td{padding:9px 7px;text-align:start;border-bottom:1px solid #F0ECDF;vertical-align:middle}
table.tbl thead th{background:var(--soft);color:var(--navy);font-size:.71rem;font-weight:700;line-height:1.35;white-space:normal}
table.tbl tbody tr:last-child td{border-bottom:0}
table.tbl td.n{white-space:nowrap;font-weight:700;color:var(--navy)}
table.tbl td.g{color:var(--mut);white-space:nowrap;font-size:.79rem}
table.tbl td.pn{font-weight:700;color:var(--navy);line-height:1.45}
table.tbl td.pn a{text-decoration:none}
table.tbl td.pn small{display:block;color:var(--mut);font-weight:400;font-size:.72rem;margin-top:2px}
/* ---- مدة لكل إجراء ---- */
.dur{display:flex;flex-direction:column;gap:2px;padding:10px 0;border-bottom:1px solid #F0ECDF}
.dur:last-child{border-bottom:0;padding-bottom:0}
.dur b{font-size:.86rem;color:var(--navy);font-weight:700;line-height:1.5}
.dur span{font-size:.79rem;color:var(--mut);line-height:1.7}
/* ---- أسئلة ---- */
details.q{background:#fff;border:1px solid var(--line);border-radius:14px;margin:0 0 9px;box-shadow:0 2px 10px rgba(11,27,58,.04)}
details.q summary{cursor:pointer;padding:14px 16px;font-weight:700;font-size:.9rem;color:var(--navy);list-style:none;display:flex;gap:10px;align-items:flex-start;line-height:1.65}
details.q summary::-webkit-details-marker{display:none}
details.q summary::after{content:"+";margin-inline-start:auto;color:var(--gold2);font-size:1.2rem;line-height:1;flex:none;font-weight:400}
details.q[open] summary::after{content:"–"}
details.q .a{padding:0 16px 14px;font-size:.86rem;line-height:1.9;color:#3D4759}
details.q .a a{color:#0B4FA8;text-decoration:underline}
/* ---- متابعة طلب ---- */
.tl{list-style:none;margin:14px 0 0;padding:0}
.tl li{position:relative;padding-inline-start:34px;padding-bottom:18px}
.tl li::before{content:"";position:absolute;inset-inline-start:6px;top:6px;width:11px;height:11px;border-radius:50%;background:#D8D2C2;box-shadow:0 0 0 2px #EFEADC}
.tl li::after{content:"";position:absolute;inset-inline-start:11px;top:21px;bottom:0;width:2px;background:#EFEADC}
.tl li:last-child{padding-bottom:0}
.tl li:last-child::after{display:none}
.tl li.done::before{background:var(--ok);box-shadow:0 0 0 2px #D6E8DC}
.tl li.now::before{background:var(--gold);box-shadow:0 0 0 2px #F3E4BE}
.tl b{display:block;font-size:.88rem;color:var(--navy);line-height:1.5}
.tl small{display:block;font-size:.76rem;color:var(--mut);line-height:1.65;margin-top:2px}
.badge{display:inline-flex;align-items:center;gap:5px;background:#FBF3DE;border:1px solid #E7D6A8;color:#6B5210;border-radius:999px;padding:3px 10px;font-size:.72rem;font-weight:700;line-height:1.6}
.code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:1px 6px;font-size:.84em;direction:ltr;display:inline-block}
/* ---- متنوع ---- */
.row-2{display:flex;gap:8px;flex-wrap:wrap}
.row-2 .btn{flex:1 1 140px}
.hr{height:1px;background:var(--line);margin:20px 0;border:0}
.pitch .hero h1{font-size:1.5rem}
.en{direction:ltr;text-align:left}
.en .hero h1{line-height:1.3}
.en .brand-t,.en .brand-s{direction:ltr}
.en .fee .lbl,.en .steps li{text-align:left}
.print-h{display:none}
@media(min-width:760px){.tools{grid-template-columns:repeat(4,1fr)}}
@media print{
  html{font-size:11.5pt}
  body{background:#fff;color:#000}
  .top,.sticky,.cta-card,.trial,.chips,.srch,.tools,.no-print,.pitch-only{display:none!important}
  .wrap{max-width:none;padding:0}
  .print-h{display:block;font-size:1.1rem;font-weight:700;margin:0 0 10px}
  .card,.p-hero{border:1px solid #999;box-shadow:none;break-inside:avoid;background:#fff}
  .tw{border:1px solid #999;box-shadow:none;background:#fff}
  table.tbl tr{break-inside:avoid}
  table.tbl thead{display:table-header-group}
  .hero{background:#fff!important;color:#000;box-shadow:none;border:1px solid #999}
  .hero h1,.hero p,.hero-kicker{color:#000!important}
  .glance div,.total,.brk .tot{background:#fff!important;color:#000;border:1px solid #999}
  .glance b,.glance small,.total b,.total span,.brk .tot b,.brk .tot span{color:#000!important}
  .tw{overflow:visible!important;border:1px solid #999}
  table.tbl{min-width:0;font-size:10pt}
  details.q{break-inside:avoid;border:0;border-bottom:1px solid #ccc;box-shadow:none;border-radius:0}
  details.q .a{display:block!important;padding-inline:0}
  a{text-decoration:none;color:#000}
  .foot{border-top:1px solid #999}
}
`;

export const CSS = BASE + ADD;
