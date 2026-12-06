// build.mjs — يبني صفحات الموقع من data/site.json
// بدون أي مكتبات خارجية: node build.mjs فقط
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const site = JSON.parse(readFileSync(join(HERE, 'data', 'site.json'), 'utf8'));
const { checked, offices, procedures, timeShort, landing, track } = site;

/* ---------- helpers ---------- */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n) => Number(n).toLocaleString('en-US');
const egp = (n) => `${num(n)} جنيه`;
const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
const minGov = (p) => Math.min(...p.variants.map((v) => v.gov));
const total = (p, o) => minGov(p) + o.fees[p.id];

/* ---------- icons: one family, 24px grid, 1.7 stroke ---------- */

const PATHS = {
  passport: '<path d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><circle cx="12" cy="10.5" r="2.6"/><path d="M9 15.5h6"/>',
  police: '<path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.8 12h5.4M9.8 15.5h5.4"/>',
  car: '<path d="M4.5 16v-3.2l1.8-4.4A2 2 0 0 1 8.2 7h7.6a2 2 0 0 1 1.9 1.4l1.8 4.4V16"/><path d="M4.5 13h15"/><circle cx="8.2" cy="16.6" r="1.5"/><circle cx="15.8" cy="16.6" r="1.5"/>',
  wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 14.6V20.5M9.7 11.1 4.2 9.5M14.3 11.1l5.5-1.6"/>',
  id: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><circle cx="8.8" cy="11.4" r="1.9"/><path d="M5.9 15.6c.5-1.2 1.6-1.9 2.9-1.9s2.4.7 2.9 1.9"/><path d="M14.3 11h4.1M14.3 14h3.1"/>',
  birth: '<path d="M6.5 3.5h7L18 8v12.5H6.5z"/><path d="M13.5 3.5V8H18"/><circle cx="14.6" cy="15" r="2.1"/><path d="M9 12h4M9 15.5h2.5"/>',
  family: '<circle cx="9" cy="8" r="2.4"/><circle cx="16.2" cy="9.6" r="1.9"/><path d="M4.6 19c0-2.6 2-4.4 4.4-4.4s4.4 1.8 4.4 4.4"/><path d="M14.6 19c0-1.9 1.2-3.2 2.8-3.2s2.6 1.1 2.6 3.2"/>',
  rings: '<circle cx="9.3" cy="14.2" r="4.4"/><circle cx="14.9" cy="14.2" r="4.4"/><path d="M12.1 3.5l1.9 2.5-1.9 2.3-1.9-2.3z"/>',
  whatsapp: '<path d="M20.4 11.8a8.4 8.4 0 0 1-12.9 7.4L3.6 20.4l1.2-3.8A8.4 8.4 0 1 1 20.4 11.8z"/><path d="M9.3 8.8c.1-.4.4-.4.6-.4h.4c.1 0 .3 0 .4.3l.6 1.4c0 .2 0 .3-.1.4l-.4.5c-.1.2-.2.3 0 .5.4.7 1.1 1.4 1.9 1.7.2.1.3.1.5-.1l.5-.5c.2-.2.3-.1.4-.1l1.4.6c.2.1.2.2.2.4 0 .5-.2 1-.5 1.3-.4.3-.9.4-1.5.3-1.4-.2-2.9-1-4-2.1-.9-.9-1.6-2-1.7-3.1-.1-.5 0-1 .3-1.3z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4V12l3 1.9"/>',
  pin: '<path d="M12 20.8s6.1-5.3 6.1-10.1a6.1 6.1 0 1 0-12.2 0c0 4.8 6.1 10.1 6.1 10.1z"/><circle cx="12" cy="10.6" r="2.2"/>',
  shield: '<path d="M12 3.2l7 2.9v5.4c0 4.2-2.9 7.4-7 9.1-4.1-1.7-7-4.9-7-9.1V6.1z"/><path d="M9 11.9l2.1 2.1 4-4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11.2v5"/><circle cx="12" cy="8.1" r=".95" fill="currentColor" stroke="none"/>',
  back: '<path d="M9.5 6.5l6 5.5-6 5.5"/>',
  check: '<path d="M5.5 12.6l4.3 4.3L18.7 7.6"/>',
  doc: '<path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.8 12.5h5.4M9.8 16h3.4"/>',
  spark: '<path d="M12 3.2l1.9 5.3 5.3 1.9-5.3 1.9L12 17.6l-1.9-5.3L4.8 10.4l5.3-1.9z"/>',
  wallet: '<path d="M5.5 4.5h13v15l-3.2-2-3.3 2-3.3-2-3.2 2z"/><path d="M9 9h6M9 12.8h6"/>',
  stamp: '<circle cx="12" cy="9.4" r="4.6"/><path d="M9.4 13.6 8 20.4h8l-1.4-6.8"/>',
  phone: '<path d="M6.2 4.5h3.1l1.3 3.6-1.8 1.4a11 11 0 0 0 5.7 5.7l1.4-1.8 3.6 1.3v3.1c0 1-.8 1.9-1.9 1.8C11.2 18.9 5.1 12.8 4.4 6.4c-.1-1 .8-1.9 1.8-1.9z"/>',
};

const PROC_ICON = {
  passport: 'passport', fish: 'police', car: 'car', driving: 'wheel',
  nid: 'id', birth: 'birth', family: 'family', marriage: 'rings',
};

const icon = (name, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || PATHS.doc}</svg>`;

/* ---------- hero illustration: أوراق رسمية وختم، مرسومة بالكود ---------- */

const heroArt = `<svg class="hero-art" viewBox="0 0 240 150" role="img" aria-label="رسم توضيحي لأوراق رسمية مصرية وختم">
  <defs>
    <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFEAD9"/></linearGradient>
    <linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E3C579"/><stop offset="1" stop-color="#B08C33"/></linearGradient>
  </defs>
  <g opacity=".13" stroke="#C8A24A" fill="none" stroke-width="1">
    <circle cx="34" cy="34" r="17"/><circle cx="34" cy="34" r="10"/><circle cx="206" cy="120" r="17"/><circle cx="206" cy="120" r="10"/>
    <path d="M34 17v34M17 34h34M206 103v34M189 120h34"/>
  </g>
  <g transform="rotate(-8 96 84)">
    <rect x="46" y="26" width="104" height="128" rx="7" fill="#fff" opacity=".28" stroke="#C8A24A" stroke-opacity=".35"/>
  </g>
  <g transform="rotate(4 120 82)">
    <rect x="70" y="20" width="104" height="126" rx="7" fill="url(#pg)" stroke="#D9CFB4"/>
    <rect x="82" y="34" width="42" height="7" rx="3.5" fill="#0B1B3A" opacity=".78"/>
    <rect x="82" y="48" width="72" height="4" rx="2" fill="#5B6478" opacity=".45"/>
    <rect x="82" y="57" width="64" height="4" rx="2" fill="#5B6478" opacity=".35"/>
    <rect x="82" y="66" width="70" height="4" rx="2" fill="#5B6478" opacity=".35"/>
    <rect x="82" y="75" width="48" height="4" rx="2" fill="#5B6478" opacity=".3"/>
    <rect x="82" y="92" width="76" height="26" rx="5" fill="#0B1B3A" opacity=".06"/>
    <rect x="88" y="99" width="34" height="4" rx="2" fill="#0B1B3A" opacity=".35"/>
    <rect x="88" y="108" width="52" height="4" rx="2" fill="#0B1B3A" opacity=".22"/>
  </g>
  <g transform="translate(168 96)">
    <circle r="26" fill="url(#gd)" opacity=".95"/>
    <circle r="20" fill="none" stroke="#0B1B3A" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="3 3"/>
    <g fill="none" stroke="#0B1B3A" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" opacity=".85">
      <path d="M-8 1.5l5 5 11-11"/>
    </g>
  </g>
</svg>`;

/* ---------- styles ---------- */

const CSS = `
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
@media(min-width:760px){html{font-size:18px}.procs{display:grid;grid-template-columns:1fr 1fr}.cta-row{flex-direction:row}.cta-row .btn{flex:1}}
`;

/* ---------- shell ---------- */

function page({ title, desc, body, canonical }) {
  return `<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0B1B3A">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">${canonical ? `\n<link rel="canonical" href="${esc(canonical)}">` : ''}
<style>${CSS}</style>
</head><body>
${body}
</body></html>`;
}

const wa = (office, service) => {
  const head = `طلب جديد (${office.name}${office.demo ? ' - نموذج تجريبي' : ''})`;
  const text = `${head}\nالخدمة: ${service}\nالاسم:\nالتليفون:`;
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderOffice, renderProc } from './_pages-guide.mjs';
import { renderCalculator, renderPrices, renderFaq, renderTrack, render404 } from './_pages-tools.mjs';
import { renderPitch, renderPitchEn } from './_pages-pitch.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const site = JSON.parse(readFileSync(join(HERE, 'data', 'site.json'), 'utf8'));

let procedures;
try {
  procedures = JSON.parse(readFileSync(join(HERE, 'data', 'procedures.json'), 'utf8'));
} catch (e) {
  procedures = site.procedures || [];
}
const timeShort = site.timeShort || {};
procedures = procedures.map((p) => ({ ...p, timeShort: timeShort[p.id] || '' }));

const categories = site.categories || [];
const faq = site.faq || [];
const offices = site.offices || [];
const siteUrl = site.siteUrl || 'https://aliweekaa.github.io/khallesha/';
const checked = site.checked || '';
const landing = site.landing || '';

const write = (path, html) => {
  const full = join(HERE, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html, 'utf8');
  return [path, Buffer.byteLength(html, 'utf8')];
};

const pDir = join(HERE, 'p');
if (existsSync(pDir)) rmSync(pDir, { recursive: true, force: true });

const out = [];
const first = offices[0];

out.push(write('index.html', renderOffice(first, {
  off: `./p/${first.slug}/`, site: './', procedures, categories, checked, siteUrl, isRoot: true, faq,
})));
out.push(write('lil-makatib/index.html', renderPitch(first, { site: '../', siteUrl, checked, procedures, landing })));
out.push(write('en/index.html', renderPitchEn(first, { site: '../', siteUrl, checked, procedures, landing })));
out.push(write('404.html', render404(first, procedures, { off: `${siteUrl}p/${first.slug}/`, site: siteUrl, checked })));
out.push(write('.nojekyll', ''));

for (const office of offices) {
  const base = `p/${office.slug}`;
  out.push(write(`${base}/index.html`, renderOffice(office, {
    off: './', site: '../../', procedures, categories, checked, siteUrl, isRoot: false, faq,
  })));
  for (const proc of procedures) {
    out.push(write(`${base}/${proc.id}/index.html`, renderProc(office, proc, {
      off: '../', site: '../../../', procedures, categories, checked, siteUrl,
    })));
  }
  out.push(write(`${base}/calc/index.html`, renderCalculator(office, procedures, { off: '../', site: '../../../', checked, siteUrl })));
  out.push(write(`${base}/prices/index.html`, renderPrices(office, procedures, { off: '../', site: '../../../', checked, siteUrl })));
  out.push(write(`${base}/faq/index.html`, renderFaq(office, procedures, faq, { off: '../', site: '../../../', checked, siteUrl })));
  out.push(write(`${base}/track/index.html`, renderTrack(office, { off: '../', site: '../../../', checked, siteUrl })));
}

// sitemap + robots
const urls = [siteUrl];
for (const office of offices) {
  const b = `${siteUrl}p/${office.slug}/`;
  urls.push(b, `${b}calc/`, `${b}prices/`, `${b}faq/`, `${b}track/`);
  for (const proc of procedures) urls.push(`${b}${proc.id}/`);
}
urls.push(`${siteUrl}lil-makatib/`, `${siteUrl}en/`);
const lastmod = site.updated || new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
out.push(write('sitemap.xml', sitemap));
out.push(write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`));

const totalBytes = out.reduce((a, [, b]) => a + b, 0);
console.log(`${out.length} ملف، ${(totalBytes / 1024).toFixed(1)} كيلوبايت`);
for (const [p, b] of out) console.log(`  ${p}  ${(b / 1024).toFixed(1)}KB`);
