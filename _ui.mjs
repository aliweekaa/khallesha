// lib/ui.mjs — أدوات مشتركة: نصوص، أرقام، أيقونات، الهيدر والفوتر، وشل الصفحة
import { CSS } from './_style.mjs';

export const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const num = (n) => Number(n).toLocaleString('en-US');
export const egp = (n) => `${num(n)} جنيه`;
export const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
export const minGov = (p) => Math.min(...p.variants.map((v) => v.gov));
export const officeFee = (office, p) => Number((office.fees || {})[p.id] || 0);
export const total = (p, office) => minGov(p) + officeFee(office, p);
export const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;

export function page({ title, desc, body, canonical, jsonld, lang = 'ar', dir = 'rtl', ogType = 'website', siteName = 'خلّصها لك' }) {
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0B1B3A">
<meta name="robots" content="index,follow">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(siteName)}">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_EG' : 'en_US'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<style>${CSS}</style>
${jsonld ? ld(jsonld) : ''}
</head><body>
${body}
</body></html>`;
}
export const PATHS = {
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

export const PROC_ICON = {
  passport: 'passport', fish: 'police', car: 'car', driving: 'wheel',
  nid: 'id', birth: 'birth', family: 'family', marriage: 'rings',
};

export const icon = (name, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || PATHS.doc}</svg>`;

export const heroArt = `<svg class="hero-art" viewBox="0 0 240 150" role="img" aria-label="رسم توضيحي لأوراق رسمية مصرية وختم">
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

/* ---------- الهيدر والفوتر ---------- */

export const waText = (office, text) => `https://wa.me/${office.phone}?text=${encodeURIComponent(text)}`;

export const wa = (office, service) =>
  waText(office, `طلب جديد (${office.name}${office.demo ? ' - نموذج تجريبي' : ''})\nالخدمة: ${service}\nالاسم:\nالتليفون:`);

export const topBar = (office, homeHref, pillHref, pillLabel) => `<header class="top no-print">
  <div class="top-in">
    <a class="brand" href="${homeHref}">
      <span class="seal">${icon('doc', 20)}</span>
      <span><span class="brand-t">${esc(office.name)}</span><span class="brand-s">دليل الإجراءات والرسوم</span></span>
    </a>
    <a class="pill" href="${pillHref}">${esc(pillLabel)}</a>
  </div>
</header>`;

export const trialNote = () => `<div class="trial no-print">${icon('info', 16)}
  <div><b>نموذج تجريبي لمكتب افتراضي</b><span>المكتب والاسم والعنوان والأسعار هنا للتوضيح، والرسايل اللي بتوصل من الأزرار بتروح لصاحب النموذج، مش لمكتب حقيقي.</span></div>
</div>`;

export const disclaimer = (office, checked) => `<div class="disc"><b>الصفحة دي مش جهة حكومية.</b> الأرقام الرسمية هنا اتراجعت في ${esc(checked)}، وكل رقم جنبه مصدره، والرسوم ممكن تتغير وكلمة الجهة الرسمية هي النهائية. أجر المكتب هنا توضيحي للنموذج، وبيتحط أجر المكتب الحقيقي قبل النشر. مفيش طلب ولا دفع بيتم جوه الصفحة: الطلب والدفع بيتفق عليهم مع ${esc(office.name)} على واتساب.</div>`;

export const foot = (office, { site, checked }) => `<footer class="foot">
  <div class="row">${icon('pin', 18)}<span>${esc(office.area)}</span></div>
  <div class="row">${icon('clock', 18)}<span>${esc(office.hours)}</span></div>
  <div class="row">${icon('whatsapp', 18)}<span>الطلب على واتساب المكتب، ومفيش تطبيق ينزل.</span></div>
  ${disclaimer(office, checked)}
  <div class="row" style="margin-top:14px;font-size:.78rem">${icon('info', 16)}
    <span>عندك مكتب تخليص؟ <a href="${site}lil-makatib/">اعرف إزاي يبقى عندك موقع زي ده</a></span></div>
  <div class="row" style="font-size:.78rem"><span style="display:inline-block;direction:ltr;text-align:left"><a href="${site}en/" hreflang="en" lang="en">For offices — English</a></span></div>
</footer>`;

/* ---------- شبكة الأدوات: بتوصل لصفحات المكتب ---------- */

export const toolsGrid = (office, off) => `<div class="tools no-print">
  <a class="tool" href="${off}calc/">${icon('wallet', 18)} حاسبة الرسوم</a>
  <a class="tool" href="${off}prices/">${icon('doc', 18)} كل الأسعار</a>
  <a class="tool" href="${off}faq/">${icon('info', 18)} أسئلة شائعة</a>
  <a class="tool" href="${off}track/">${icon('clock', 18)} متابعة طلب</a>
</div>`;
