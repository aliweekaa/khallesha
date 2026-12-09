// _build.mjs — يبني موقع خلّصها من data/procedures.json
// كل الصفحات بتتولد من الداتا. لو الداتا فيها مشكلة، البيلد بيفشل ومش بينشر حاجة.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, num, ar, icon, page, ld, PROC_ICON, heroArt } from './_ui.mjs';
import { pitchBody, pitchLd } from './_pages-pitch.mjs';
import { enPage } from './_pages-en.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DB = JSON.parse(readFileSync(join(HERE, 'data', 'procedures.json'), 'utf8'));
const M = DB.meta;
const SRC = new Map(DB.sources.map((s) => [s.id, s]));
const PROCS = DB.procedures;
const CATS = M.categories || [];
const SITE = M.siteUrl.endsWith('/') ? M.siteUrl : M.siteUrl + '/';
const TODAY = new Date().toISOString().slice(0, 10);
const WA = M.whatsapp;
const DAY = 86400000;

/* ---------------- بوابة التحقق ---------------- */
const problems = [];
const bad = (m) => problems.push(m);
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const has = (o, k) => o && o[k] != null && o[k] !== '';

['brand', 'siteUrl', 'whatsapp', 'updated', 'disclosure'].forEach((k) => { if (!has(M, k)) bad(`meta.${k} ناقص`); });

const ids = new Set();
for (const s of DB.sources) {
  if (!has(s, 'id')) bad('مصدر من غير id');
  if (ids.has(s.id)) bad(`مصدر مكرر: ${s.id}`);
  ids.add(s.id);
  if (!['official', 'official-portal', 'press', 'office'].includes(s.kind)) bad(`مصدر ${s.id}: kind غير معروف (${s.kind})`);
  if (s.kind === 'office') {
    ['who', 'how', 'when'].forEach((k) => { if (!has(s, k)) bad(`مصدر مكتب ${s.id}: ${k} ناقص`); });
    if (has(s, 'when') && !isDate(s.when)) bad(`مصدر مكتب ${s.id}: تاريخ غير صالح`);
  } else {
    if (!has(s, 'url') || !/^https?:\/\//.test(s.url)) bad(`مصدر ${s.id}: لينك غير صالح`);
    if (!has(s, 'publisher')) bad(`مصدر ${s.id}: الناشر ناقص`);
    if (!isDate(s.retrieved)) bad(`مصدر ${s.id}: تاريخ القراءة ناقص أو غير صالح`);
  }
}

const procIds = new Set();
for (const p of PROCS) {
  const at = (m) => `${p.id || '?'}: ${m}`;
  if (!has(p, 'id')) bad('إجراء من غير id');
  if (procIds.has(p.id)) bad(at('id مكرر'));
  procIds.add(p.id);
  ['title', 'short', 'category'].forEach((k) => { if (!has(p, k)) bad(at(`${k} ناقص`)); });
  if (!CATS.some((c) => c.id === p.category)) bad(at(`تصنيف غير معروف: ${p.category}`));
  if (!['verified', 'source_pending', 'draft'].includes(p.status)) bad(at(`status غير معروف: ${p.status}`));

  const fees = p.fees || [];
  const feeIds = new Set();
  for (const f of fees) {
    if (!has(f, 'id')) bad(at('بند رسوم من غير id'));
    if (feeIds.has(f.id)) bad(at(`بند رسوم مكرر: ${f.id}`));
    feeIds.add(f.id);
    if (!has(f, 'label')) bad(at(`بند ${f.id}: الاسم ناقص`));
    if (!['official', 'estimated', 'unknown'].includes(f.status)) bad(at(`بند ${f.id}: status غير معروف`));
    if (f.status === 'unknown') {
      if (f.amount != null) bad(at(`بند ${f.id}: غير مؤكد ومعه رقم — ممنوع`));
    } else {
      if (typeof f.amount !== 'number' || !(f.amount > 0)) bad(at(`بند ${f.id}: مبلغ غير صالح`));
      const s = SRC.get(f.source);
      if (!s) bad(at(`بند ${f.id}: مصدر مش موجود (${f.source})`));
      else if (f.status === 'official' && s.kind !== 'official' && s.kind !== 'office') bad(at(`بند ${f.id}: رسم رسمي بسنده مصدر مش رسمي (${s.kind})`));
    }
    if (f.exclusiveWith && !fees.some((x) => x.id === f.exclusiveWith)) bad(at(`بند ${f.id}: exclusiveWith مش موجود`));
  }

  if (p.officeFee != null && (typeof p.officeFee !== 'number' || !(p.officeFee > 0))) bad(at('officeFee لازم يكون رقم أكبر من صفر، أو يتشال خالص'));

  for (const list of ['documents', 'steps', 'facts']) {
    for (const it of p[list] || []) {
      if (!has(it, 'text')) bad(at(`${list}: بند من غير نص`));
      if (!SRC.has(it.source)) bad(at(`${list}: مصدر مش موجود (${it.source})`));
    }
  }
  for (const c of p.conflicts || []) {
    if (!has(c, 'claim')) bad(at('تعارض من غير نص'));
    if (!SRC.has(c.source)) bad(at(`تعارض: مصدر مش موجود (${c.source})`));
  }

  if (p.status === 'verified') {
    const v = p.verified || {};
    if (!isDate(v.at)) bad(at('متحقق من غير تاريخ'));
    if (!isDate(v.review_due)) bad(at('متحقق من غير تاريخ مراجعة قادم'));
    else if (Date.parse(v.review_due) < Date.parse(TODAY)) bad(at(`تاريخ المراجعة عدّى (${v.review_due})`));
    if (!['url', 'office'].includes(v.method)) bad(at('طريقة التحقق لازم تكون url أو office'));
    if (!has(v, 'by')) bad(at('مين اللي أكد المعلومات ناقص'));
    const ev = v.evidence || [];
    if (!ev.length) bad(at('متحقق من غير دليل'));
    ev.forEach((e) => { if (!SRC.has(e)) bad(at(`دليل مش موجود: ${e}`)); });
    const strong = ev.some((e) => { const s = SRC.get(e); return s && (s.kind === 'official' || s.kind === 'office'); });
    if (!strong) bad(at('مفيش دليل رسمي ولا تأكيد مكتب'));
  } else {
    const numFee = fees.filter((f) => typeof f.amount === 'number');
    if (numFee.length) bad(at(`إجراء غير متحقق وعليه أرقام رسوم (${numFee.map((f) => f.id).join(', ')})`));
  }
}
if (problems.length) {
  console.error(`\nفشل التحقق — ${problems.length} مشكلة:\n` + problems.map((p) => ` - ${p}`).join('\n') + '\n');
  process.exit(1);
}
console.log(`التحقق نجح: ${PROCS.length} إجراء، ${DB.sources.length} مصدر.`);

/* ---------------- أدوات عرض ---------------- */
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const arDate = (iso) => { const [y, m, d] = String(iso).split('-').map(Number); return `${ar(String(d))} ${MONTHS[m - 1]} ${ar(String(y))}`; };
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const enDate = (iso) => { const [y, m, d] = String(iso).split('-').map(Number); return `${d} ${EN_MONTHS[m - 1]} ${y}`; };
const money = (n) => `${num(n)} جنيه`;
const ST = { official: ['رسم رسمي', 'b-off'], estimated: ['تقديري متداول', 'b-est'], unknown: ['غير مؤكد', 'b-unk'] };
const feeBadge = (s) => `<span class="fb ${ST[s][1]}">${ST[s][0]}</span>`;
const srcName = (id) => { const s = SRC.get(id); return s ? (s.publisher || s.who || id) : id; };
const shortPub = (id) => { const s = SRC.get(id); if (!s) return id; if (s.kind === 'office') return 'تأكيد مكتب'; return String(s.publisher || '').split('—')[0].trim(); };
const srcLine = (id, extra = '') => {
  const s = SRC.get(id);
  if (!s) return '';
  if (s.kind === 'office') return `<span class="src">تأكيد مكتب: ${esc(s.who)} — ${esc(s.how)} — ${arDate(s.when)}${extra}</span>`;
  return `<span class="src">المصدر: <a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(shortPub(id))}</a> · اتقرأ ${arDate(s.retrieved)}${extra}</span>`;
};
const procHref = (p) => `${SITE}p/${p.id}/`;
const verifiedProcs = PROCS.filter((p) => p.status === 'verified');
const pendingProcs = PROCS.filter((p) => p.status !== 'verified');

const XCSS = `<style>
.fb{display:inline-flex;align-items:center;border-radius:999px;padding:2px 9px;font-size:.7rem;font-weight:700;border:1px solid;white-space:nowrap;line-height:1.7}
.b-off{background:#E7F5EC;border-color:#BFE3CB;color:#0E6B3E}
.b-est{background:#FBF3DE;border-color:#E7D6A8;color:#6B5210}
.b-unk{background:#EEF0F4;border-color:#D8DCE4;color:#4A5468}
.vrow{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #F0ECDF}
.vrow:last-child{border-bottom:0}
.vrow .k{font-size:.78rem;color:#6B7488;min-width:92px}
.vrow .v{font-size:.87rem;color:#22304A;font-weight:600;line-height:1.7}
.fee .fb{margin-inline-start:6px}
.note{font-size:.78rem;color:#6B7488;line-height:1.75;margin-top:3px}
.amt-unk{color:#8A6A16;font-weight:700;font-size:.86rem}
.steps2{list-style:none;padding:0;margin:0;counter-reset:s}
.steps2 li{counter-increment:s;position:relative;padding:0 34px 14px 0;font-size:.88rem;line-height:1.85;color:#22304A}
.fr{padding:12px 0;border-bottom:1px solid #F0ECDF}
.fr:last-of-type{border-bottom:0}
.fr-h{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.fr-l{font-size:.88rem;color:#22304A;font-weight:600;line-height:1.7}
.fr-v{font-weight:700;color:#0B1B3A;font-size:.95rem;white-space:nowrap}
.fr-m{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:5px}
.fr-m .note{margin:0}
.fr .src{display:block;margin-top:4px}
.steps2 li:before{content:counter(s);position:absolute;inset-inline-start:0;top:1px;width:23px;height:23px;border-radius:50%;background:#0B1B3A;color:#E3C579;font-size:.72rem;font-weight:700;display:grid;place-items:center}
.navlink{flex:none;color:var(--gold);text-decoration:none;font-size:.74rem;font-weight:700;white-space:nowrap;border:1px solid rgba(200,162,74,.45);border-radius:999px;padding:6px 11px;line-height:1.4}
.navlink:hover{background:rgba(200,162,74,.12)}
@media(max-width:359px){.navlink{display:none}}
</style>`;

const header = () => `<header class="top no-print"><div class="top-in">
  <a class="brand" href="${SITE}"><span class="seal">${icon('doc', 20)}</span><span><span class="brand-t">${esc(M.brand)}</span><span class="brand-s">دليل وخدمة مستقلة</span></span></a>
  ${M.salesPage === false ? '' : `<a class="navlink" href="${SITE}lil-makatib/">للمكاتب</a>`}
  <a class="pill" href="${SITE}order/">اطلب خدمة</a>
</div></header>`;

const footer = () => `<footer class="foot">
  <div class="row">${icon('shield', 18)}<span><b>${esc(M.brand)} مش جهة حكومية.</b> ${esc(M.disclosure)}</span></div>
  ${M.area ? `<div class="row">${icon('pin', 18)}<span>${esc(M.area)}</span></div>` : ''}
  ${M.hours ? `<div class="row">${icon('clock', 18)}<span>${esc(M.hours)}</span></div>` : ''}
  <div class="row">${icon('clock', 18)}<span>آخر تحديث للدليل: ${arDate(M.updated)}</span></div>
  <div class="row">${icon('info', 18)}<span>${M.salesPage === false ? '' : `<a href="${SITE}lil-makatib/">موقع لمكتبك</a> · `}<a href="${SITE}how-we-verify/">إزاي بنتحقق</a> · <a href="${SITE}calc/">حاسبة الرسوم</a> · <a href="${SITE}order/">اطلب خدمة</a> · <a href="${SITE}en/" hreflang="en" lang="en">English</a></span></div>
</footer>`;

const shell = ({ title, desc, body, path, jsonld }) => page({ title, desc, body: XCSS + header() + body + footer(), canonical: SITE + (path || ''), jsonld });

/* ---------------- صفحة رئيسية ---------------- */
function procCard(p) {
  const isV = p.status === 'verified';
  const base = (p.fees || []).find((f) => !f.optional && !f.exclusiveWith && typeof f.amount === 'number');
  const right = base && base.status === 'official'
    ? `<span class="price"><span>الرسم الرسمي</span><b>${num(base.amount)}</b><span>جنيه</span></span>`
    : base
      ? `<span class="price"><span>تقديري (مش رسمي)</span><b>${num(base.amount)}</b><span>جنيه</span></span>`
      : `<span class="chip">الرسم: غير مؤكد</span>`;
  return `<a class="proc" href="${procHref(p)}" data-cat="${esc(p.category)}" data-kw="${esc([p.title, p.short].join(' '))}">
    <div class="proc-top">
      <span class="tile">${icon(PROC_ICON[p.id] || 'doc', 24)}</span>
      <span><span class="proc-name">${esc(p.title)}</span><span class="proc-desc">${esc(p.short)}</span></span>
    </div>
    <div class="proc-meta">
      <span class="chip">${isV ? 'متحقق · اتراجع ' + arDate(p.verified.at) : 'لسه بنراجعه'}</span>
      ${right}
    </div>
  </a>`;
}

function renderHome() {
  const body = `<main class="wrap">
  <section class="hero">
    <span class="hero-kicker">${icon('shield', 13)} دليل مستقل — مش جهة حكومية</span>
    <h1>ورقك الحكومي، <em>بأرقام تعرف مصدرها</em></h1>
    <p>كل إجراء بننشره بعد ما نراجع أوراقه ورسومه على مصدر رسمي أو تأكيد مكتب، وبنكتب تاريخ المراجعة. اللي مش متأكدين منه بنقول عليه غير مؤكد، ومش بنحط مكانه رقم.</p>
    <div class="stats">
      <div class="stat"><b>${ar(String(verifiedProcs.length))} إجراء متحقق</b><span>والباقي بنراجعه</span></div>
      <div class="stat"><b>مصدر لكل رقم</b><span>وتاريخ مراجعة</span></div>
      <div class="stat"><b>غير مؤكد ≠ صفر</b><span>بنقول مش عارفين</span></div>
    </div>
    <p class="note" style="margin-top:12px"><b>متحقق</b> معناها إن الأوراق والقواعد اتقرت من صفحة رسمية وتاريخ قراءتها مكتوب. <b>تقديري</b> رقم من الصحافة ومكتوب عليه كده، و<b>غير مؤكد</b> بند موجود ومش عارفين مبلغه، ومبنحطش مكانه صفر.</p>
    <div class="hero-actions no-print">
      <a class="btn btn-gold" href="${SITE}calc/">${icon('wallet', 18)} احسب الرسوم</a>
      <a class="btn btn-soft" href="${SITE}order/">${icon('whatsapp', 18)} اطلب خدمة</a>
    </div>
    <p class="note" style="margin-top:12px">الوقت من الطلب لحد استلامك الورق بيتأكد معاك قبل ما تدفع، في نفس مكالمة تأكيد الرسم، ومدة الجهة الرسمية مكتوبة في صفحة كل إجراء.</p>
  </section>

  <div class="tools no-print">
    <a class="tool" href="${SITE}calc/">${icon('wallet', 18)} حاسبة الرسوم</a>
    <a class="tool" href="${SITE}how-we-verify/">${icon('shield', 18)} إزاي بنتحقق</a>
    <a class="tool" href="${SITE}order/">${icon('doc', 18)} اطلب خدمة</a>
  </div>

  <h2 class="h2" id="list">دوّر على إجراءك <span class="rule"></span> <small>${ar(String(PROCS.length))} إجراء</small></h2>
  <div class="srch" id="srch">
    <input id="q" type="search" inputmode="search" autocomplete="off" placeholder="اكتب اللي محتاجه: جواز سفر، فيش، رخصة" aria-label="ابحث في الإجراءات">
    <span class="ic">${icon('doc', 18)}</span>
    <button class="clr" id="clr" type="button" aria-label="امسح البحث">×</button>
  </div>
  <div class="chips" id="chips" role="group" aria-label="تصفية بالنوع">
    <button class="chip-b on" type="button" data-cat="all">الكل</button>
    ${CATS.map((c) => `<button class="chip-b" type="button" data-cat="${esc(c.id)}">${esc(c.name)}</button>`).join('')}
  </div>
  <p class="hits" id="hits" aria-live="polite"></p>
  <div class="procs" id="procs">${PROCS.map(procCard).join('')}</div>

  <div class="card">
    <div class="feat"><b>${icon('info', 20)} اللي مش متأكدين منه بنقوله</b>
    <span>${pendingProcs.length ? `${ar(String(pendingProcs.length))} إجراء لسه تحت المراجعة ومش بنعرض لهم أرقام ولا قوائم أوراق. تقدر تسأل عنهم على واتساب وهنرد عليك من المصدر.` : 'كل الإجراءات المنشورة أوراقها وقواعدها متحققة من مصدر رسمي. الرسوم اللي مش رسمية مكتوب عليها «تقديري»، واللي مش عارفينه مكتوب عليه «غير مؤكد».'}</span></div>
  </div>
</main>
<script>
(function(){
  var q=document.getElementById('q'), clr=document.getElementById('clr'), srch=document.getElementById('srch'),
      chips=document.getElementById('chips'), procs=document.getElementById('procs'), hits=document.getElementById('hits');
  var cat='all';
  function norm(s){return (s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ًٌٍَُِّْـ]/g,'');}
  function run(){
    var t=norm(q.value).trim(), n=0;
    [].forEach.call(procs.children,function(el){
      var ok=(cat==='all'||el.dataset.cat===cat)&&(!t||norm(el.dataset.kw).indexOf(t)>-1);
      el.style.display=ok?'':'none'; if(ok)n++;
    });
    srch.classList.toggle('has',!!q.value);
    hits.textContent = (t||cat!=='all') ? (n? n+' نتيجة' : 'مفيش نتيجة — اسألنا على واتساب') : '';
  }
  q.addEventListener('input',run); clr.addEventListener('click',function(){q.value='';run();q.focus();});
  chips.addEventListener('click',function(e){
    var b=e.target.closest('.chip-b'); if(!b)return;
    cat=b.dataset.cat;
    [].forEach.call(chips.children,function(x){x.classList.toggle('on',x===b);});
    run();
  });
})();
</script>`;
  return shell({
    title: `${M.brand} — دليل الإجراءات والرسوم، وخدمة تخليص الأوراق`,
    desc: 'دليل مستقل لإجراءات الأوراق الحكومية: الأوراق والخطوات والرسوم، وكل رقم جنبه مصدره وتاريخ مراجعته. مش جهة حكومية.',
    body,
    path: '',
    jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: M.brand, url: SITE, inLanguage: 'ar-EG' },
  });
}

/* ---------------- صفحة إجراء ---------------- */
function feeRow(f) {
  const known = typeof f.amount === 'number';
  const tag = f.status === 'unknown' ? '' : (f.optional ? 'اختياري' : (f.exclusiveWith ? 'بديل' : 'مطلوب'));
  return `<div class="fr">
    <div class="fr-h"><span class="fr-l">${esc(f.label)}${tag ? ` <span class="note">(${tag})</span>` : ''}</span>
      <span class="fr-v">${known ? money(f.amount) : '<span class="amt-unk">غير مؤكد</span>'}</span></div>
    <div class="fr-m">${feeBadge(f.status)}${f.note ? `<span class="note">${esc(f.note)}</span>` : ''}</div>
    ${f.source ? srcLine(f.source) : ''}
  </div>`;
}

const CONF = { civil: 'السجل المدني (استفسارات القطاع ١٦٥٨٢) أو الشباك', traffic: 'قسم المرور المختص', security: 'قسم الشرطة اللي بيصدر الصحيفة' };
function renderProc(p) {
  const isV = p.status === 'verified';
  const fees = p.fees || [];
  const knownFees = fees.filter((f) => f.status !== 'unknown');
  const required = knownFees.filter((f) => !f.optional && !f.exclusiveWith);
  const alts = knownFees.filter((f) => !f.optional && f.exclusiveWith);
  const addons = knownFees.filter((f) => f.optional);
  const unknowns = fees.filter((f) => f.status === 'unknown');
  const reqKnown = required.filter((f) => typeof f.amount === 'number').reduce((s, f) => s + f.amount, 0);
  const waAsk = `https://wa.me/${WA}?text=${encodeURIComponent('سؤال عن إجراء: ' + p.title + '\nالاسم:')}`;

  if (!isV) {
    const body = `<main class="wrap">
  <a class="back no-print" href="${SITE}">${icon('back', 16)} كل الإجراءات</a>
  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon(PROC_ICON[p.id] || 'doc', 26)}</span>${feeBadge('unknown')}</div>
    <h1>${esc(p.title)}</h1>
    <p>${esc(p.short)}</p>
  </section>
  <div class="warn">${icon('info', 18)}<span>${esc(p.note || 'الإجراء ده لسه تحت المراجعة.')} مش بنعرض رسوم ولا قائمة أوراق لحد ما نتأكد منهم من مصدر رسمي أو من مكتب، عشان مبنخمنش في حاجة بتأثر على فلوسك أو على مشوارك.</span></div>
  <div class="card no-print">
    <a class="btn btn-gold" href="${esc(waAsk)}">${icon('whatsapp', 18)} اسأل عن ${esc(p.title)}</a>
    <p class="note" style="margin-top:10px">لما نراجع الإجراء ده، هننشر أوراقه ورسومه بمصادرها وتاريخ المراجعة هنا.</p>
  </div>
</main>`;
    return shell({ title: `${p.title} — قيد التحقق | ${M.brand}`, desc: `${p.title}: قيد التحقق. مش بنعرض رسوم أو أوراق قبل مراجعتها على مصدر رسمي.`, body, path: `p/${p.id}/` });
  }

  const v = p.verified;
  const feeCard = `  <div class="card brk">
    <h2 class="h2" style="margin-top:0">الرسوم <span class="rule"></span></h2>
    ${knownFees.some((f) => f.status === 'official') ? '' : `<div class="note" style="margin-bottom:12px"><b>قبل ما ناخد منك أي فلوس:</b> بنأكد الرسم الفعلي من ${CONF[p.category] || 'الجهة'}، ونبعتلك على واتساب الرقم واسم اللي أكده وتاريخه. مفيش دفع غير بعد ما توافق على الرقم ده.</div>`}
    ${p.feeNotice ? `<div class="warn" style="margin-bottom:12px">${icon('info', 18)}<span><b>${esc(p.feeNotice)}</b></span></div>` : ''}
    ${required.map(feeRow).join('')}
    ${alts.length ? `<div class="note" style="margin:10px 0 4px">بدايل بتحل محل الرسم الأساسي:</div>${alts.map(feeRow).join('')}` : ''}
    ${addons.length ? `<div class="note" style="margin:10px 0 4px">إضافات اختيارية:</div>${addons.map(feeRow).join('')}` : ''}
    ${unknowns.length ? `<div class="note" style="margin:14px 0 4px">بنود بنعرف إنها موجودة بس مبلغها مش معلن:</div>${unknowns.map(feeRow).join('')}` : ''}
    ${knownFees.some((f) => f.status === 'official') ? `<div class="tot"><span>الرسوم الرسمية المطلوبة${required.some((f) => f.status === 'unknown') ? ' (المعروف منها)' : ''}</span><b>${money(reqKnown)}</b></div>` : ''}
    ${unknowns.length ? `<div class="warn" style="margin-top:12px">${icon('info', 18)}<span><b>فيه ${ar(String(unknowns.length))} بند لسه غير مؤكد</b> (${unknowns.map((f) => esc(f.label)).join(' · ')}). ${knownFees.some((f) => f.status === 'official') ? 'الرقم اللي فوق بيغطي الرسوم الرسمية المعلنة بس، ومش إجمالي اللي هتدفعه.' : 'مفيش إجمالي هنا لأن مفيش رسم رسمي مؤكد.'} البنود دي بنقول عليها غير مؤكد بدل ما نحط صفر.</span></div>` : ''}
    <div class="note" style="margin-top:10px">الرسوم الرسمية بتتغير بقرار وزاري، والكلمة النهائية للجهة عند الشباك.</div>
  </div>
`;
  const docsCard = `  <div class="card">
    <h2 class="h2" style="margin-top:0">الأوراق المطلوبة <span class="rule"></span></h2>
    <ul class="steps2">${(p.documents || []).map((d) => `<li>${esc(d.text)}<br>${srcLine(d.source)}</li>`).join('')}</ul>
  </div>`;
  const body = `<main class="wrap">
  <a class="back no-print" href="${SITE}">${icon('back', 16)} كل الإجراءات</a>

  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon(PROC_ICON[p.id] || 'doc', 26)}</span><span class="tag"><span class="fb b-off">متحقق</span></span></div>
    <h1>${esc(p.title)}</h1>
    <p>${esc(p.short)}</p>
    <p class="note">${esc(p.audience || '')}</p>
  </section>

  <div class="card">
    <h2 class="h2" style="margin-top:0">مين أكد المعلومات دي <span class="rule"></span></h2>
    <div class="vrow"><span class="k">اتأكدت في</span><span class="v">${arDate(v.at)}</span></div>
    <div class="vrow"><span class="k">الطريقة</span><span class="v">${v.method === 'office' ? 'تأكيد من مكتب' : 'مراجعة على مصدر رسمي'}</span></div>
    <div class="vrow"><span class="k">اللي أكد</span><span class="v">${esc(v.by)}</span></div>
    <div class="vrow"><span class="k">مراجعة قادمة</span><span class="v">${arDate(v.review_due)}</span></div>
    <div class="vrow"><span class="k">الأدلة</span><span class="v">${(v.evidence || []).map((e) => { const s = SRC.get(e); if (!s) return ''; return s.kind === 'office' ? `تأكيد مكتب: ${esc(s.who)} — ${esc(s.how)} — ${arDate(s.when)}` : `<a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.publisher)}</a> (${arDate(s.retrieved)})`; }).join('<br>')}</span></div>
    ${v.summary ? `<p class="note" style="margin-top:8px">${esc(v.summary)}</p>` : ''}
  </div>

${p.feesLast ? docsCard + feeCard : feeCard}

  ${(p.conflicts || []).length ? `<div class="card">
    <h2 class="h2" style="margin-top:0">مصادر بتقول حاجة تانية <span class="rule"></span></h2>
    ${p.conflicts.map((c) => `<div class="vrow"><span class="v" style="font-weight:600">${esc(c.claim)}<span class="note">${esc(c.note)}</span>${srcLine(c.source)}</span></div>`).join('')}
    <p class="note">بنكتب الفرق زي ما هو، ومش بنختار الرقم اللي يعجبنا.</p>
  </div>` : ''}

${p.feesLast ? '' : docsCard}

  <div class="card">
    <h2 class="h2" style="margin-top:0">الخطوات <span class="rule"></span></h2>
    <ol class="steps2">${(p.steps || []).map((s) => `<li>${esc(s.text)}<br>${srcLine(s.source)}</li>`).join('')}</ol>
  </div>

  ${(p.facts || []).length ? `<div class="card">
    <h2 class="h2" style="margin-top:0">حاجات مهمة <span class="rule"></span></h2>
    <ul class="steps2">${p.facts.map((f) => `<li>${esc(f.text)}<br>${srcLine(f.source)}</li>`).join('')}</ul>
  </div>` : ''}

  ${(p.warnings || []).length ? `<div class="warn">${icon('shield', 18)}<span>${p.warnings.map(esc).join('<br>')}</span></div>` : ''}

  <div class="card no-print">
    <h2 class="h2" style="margin-top:0">عايزنا نخلصها لك؟ <span class="rule"></span></h2>
    <p class="note">تبعتلنا اللي عندك، ونتفق على الخطوات وأجر الخدمة قبل أي دفع. مبنطلبش منك رقمك القومي ولا صور مستندات على الموقع.</p>
    <div class="row-2" style="margin-top:10px">
      <a class="btn btn-gold" href="${SITE}order/?p=${esc(p.id)}">${icon('doc', 18)} اطلب الخدمة</a>
      <a class="btn btn-soft" href="${esc(waAsk)}">${icon('whatsapp', 18)} اسأل على واتساب</a>
    </div>
  </div>
</main>`;
  return shell({
    title: `${p.title} — الأوراق والخطوات والرسوم بمصادرها | ${M.brand}`,
    desc: `${p.title}: الأوراق والخطوات والرسوم الرسمية، بمصدر لكل رقم وتاريخ مراجعة ${arDate(v.at)}. دليل مستقل مش جهة حكومية.`,
    body,
    path: `p/${p.id}/`,
    jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, inLanguage: 'ar-EG', dateModified: v.at, publisher: { '@type': 'Organization', name: M.brand } },
  });
}

/* ---------------- حاسبة الرسوم ---------------- */
function renderCalc() {
  const CALC = verifiedProcs.map((p) => ({
    id: p.id,
    title: p.title,
    officeFee: (typeof p.officeFee === 'number' && p.officeFee > 0) ? p.officeFee : null,
    at: p.verified.at,
    due: p.verified.review_due,
    method: p.verified.method,
    by: p.verified.by,
    fees: (p.fees || []).filter((f) => f.id !== 'service-fee').map((f) => ({
      id: f.id, label: f.label, amount: f.amount, status: f.status,
      optional: !!f.optional, exclusive: f.exclusiveWith || '', note: f.note || '',
      src: f.source ? srcName(f.source) : '', srcUrl: f.source && SRC.get(f.source) && SRC.get(f.source).url ? SRC.get(f.source).url : '',
    })),
  }));

  const body = `<main class="wrap">
  <a class="back no-print" href="${SITE}">${icon('back', 16)} كل الإجراءات</a>
  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('wallet', 26)}</span><span class="tag">${feeBadge('official')} ${feeBadge('estimated')} ${feeBadge('unknown')}</span></div>
    <h1>حاسبة الرسوم</h1>
    <p>اختار الإجراء ونوع الخدمة وعدد الطلبات. كل بند جنبه حالة: رسم رسمي بمصدره، أو تقديري، أو غير مؤكد. الحاسبة مش بتحط صفر مكان أي رقم مش عارفينه.</p>
  </section>

  <div class="card">
    <div class="field">
      <label class="lab" for="proc">الإجراء</label>
      <select id="proc">${verifiedProcs.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('')}</select>
      <span class="hint">${pendingProcs.length ? `${ar(String(pendingProcs.length))} إجراء تاني لسه تحت المراجعة ومش داخل الحاسبة لحد ما رسومه تتأكد.` : ''}</span>
    </div>
    <div class="field">
      <span class="lab">نوع الطلب</span>
      <div class="seg" id="seg"></div>
    </div>
    <div class="field" id="addonsWrap" hidden>
      <span class="lab">إضافات اختيارية</span>
      <div id="addons"></div>
    </div>
    <div class="field" style="margin-bottom:0">
      <span class="lab">عدد الطلبات</span>
      <div class="step">
        <button type="button" id="minus" aria-label="أقل">−</button>
        <input id="cnt" type="number" inputmode="numeric" min="1" max="10" value="1" aria-label="عدد الطلبات">
        <button type="button" id="plus" aria-label="أكتر">+</button>
      </div>
      <span class="hint">كل طلب ليه أوراقه ورسومه، فالحساب بيضرب في العدد.</span>
    </div>
  </div>

  <div class="card brk">
    <div id="rows"></div>
    <div class="tot"><span id="totlab">الرسوم الرسمية المعروفة</span><b id="tot">—</b></div>
    <div class="more" id="meaning"></div>
    <div class="row-2 no-print" style="margin-top:12px">
      <a class="btn btn-gold" id="wa" href="${SITE}order/">${icon('doc', 18)} اطلب بالحساب ده</a>
      <a class="btn btn-soft" id="plink" href="${SITE}p/${verifiedProcs[0] ? verifiedProcs[0].id : ''}/">${icon('info', 16)} تفاصيل الإجراء</a>
    </div>
  </div>
</main>
<script>
(function(){
  var DATA=${JSON.stringify(CALC)};
  var byId={}; DATA.forEach(function(p){byId[p.id]=p;});
  var sel=document.getElementById('proc'), seg=document.getElementById('seg'), addonsWrap=document.getElementById('addonsWrap'),
      addons=document.getElementById('addons'), rows=document.getElementById('rows'), tot=document.getElementById('tot'),
      totlab=document.getElementById('totlab'), meaning=document.getElementById('meaning'), cnt=document.getElementById('cnt'),
      waBtn=document.getElementById('wa'), plink=document.getElementById('plink');
  var ST={official:['رسم رسمي','b-off'],estimated:['تقديري متداول','b-est'],unknown:['غير مؤكد','b-unk']};
  var picked={};
  function an(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
  function fm(n){return Number(n).toLocaleString('en-US');}
  function badge(s){return '<span class="fb '+ST[s][1]+'">'+ST[s][0]+'</span>';}
  function count(){var n=parseInt(cnt.value,10); if(!(n>0))n=1; if(n>10)n=10; cnt.value=n; return n;}
  function srcLine(f){
    if(!f.src) return '<span class="src">من غير مصدر معلن — عشان كده غير مؤكد.</span>';
    var name=f.srcUrl? '<a href="'+f.srcUrl+'" target="_blank" rel="noopener nofollow">'+f.src+'</a>' : f.src;
    return '<span class="src">'+name+'</span>';
  }
  function baseFees(p){return p.fees.filter(function(f){return !f.optional && f.status!=='unknown';});}
  function addonFees(p){return p.fees.filter(function(f){return f.optional && f.status!=='unknown';});}
  function unknownFees(p){return p.fees.filter(function(f){return f.status==='unknown';});}
  function renderSeg(){
    var p=byId[sel.value], base=baseFees(p);
    picked={};
    base.forEach(function(f,i){ picked[f.id] = i===0; });
    seg.innerHTML=base.map(function(f,i){
      var label=f.exclusive? 'بديل: '+f.label : f.label;
      var val=(typeof f.amount==='number')? fm(f.amount)+' جنيه' : 'غير مؤكد';
      return '<label class="'+(i===0?'on':'')+'"><input type="radio" name="v" value="'+f.id+'"'+(i===0?' checked':'')+'>'+
        '<b>'+label+'</b><span>'+val+' '+badge(f.status)+'</span></label>';
    }).join('');
    [].slice.call(seg.querySelectorAll('input')).forEach(function(r){
      r.addEventListener('change',function(){
        base.forEach(function(f){picked[f.id]=(f.id===r.value);});
        [].slice.call(seg.querySelectorAll('label')).forEach(function(l){l.classList.toggle('on', l.querySelector('input')===r);});
        calc();
      });
    });
    var ad=addonFees(p);
    addonsWrap.hidden = ad.length===0;
    addons.innerHTML=ad.map(function(f){
      picked[f.id]=false;
      var val=(typeof f.amount==='number')? '+'+fm(f.amount)+' جنيه' : 'غير مؤكد';
      return '<label style="display:flex;gap:9px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #F0ECDF">'+
        '<input type="checkbox" data-fee="'+f.id+'" style="margin-top:5px">'+
        '<span style="font-size:.87rem;line-height:1.7;color:#22304A">'+f.label+' '+badge(f.status)+
        '<span class="note" style="display:block">'+val+(f.note?' · '+f.note:'')+'</span>'+srcLine(f)+'</span></label>';
    }).join('');
    [].slice.call(addons.querySelectorAll('input')).forEach(function(c){
      c.addEventListener('change',function(){picked[c.dataset.fee]=c.checked;calc();});
    });
  }
  function calc(){
    var p=byId[sel.value], n=count(), html='', known=0, est=0, unknown=[];
    unknownFees(p).forEach(function(f){
      unknown.push(f.label);
      html += '<div class="fee"><span class="lbl">'+f.label+' '+badge(f.status)+
        (f.note?'<span class="note">'+f.note+'</span>':'')+srcLine(f)+'</span>'+
        '<span class="val"><span class="amt-unk">غير مؤكد</span></span></div>';
    });
    p.fees.forEach(function(f){
      if(f.status==='unknown') return;
      var on = f.optional ? picked[f.id] : picked[f.id];
      if(!on) return;
      if(typeof f.amount==='number'){ if(f.status==='official'){ known += f.amount*n; } else { est += f.amount*n; } }
      else { unknown.push(f.label); }
      html += '<div class="fee"><span class="lbl">'+f.label+' '+badge(f.status)+
        (f.note?'<span class="note">'+f.note+'</span>':'')+srcLine(f)+'</span>'+
        '<span class="val">'+(typeof f.amount==='number'? fm(f.amount*n)+' جنيه' : '<span class="amt-unk">غير مؤكد</span>')+'</span></div>';
    });
    if(n>1){ html += '<div class="fee ghost"><span class="lbl">العدد</span><span class="val">'+an(n)+' طلبات × سعر الطلب</span></div>'; }
    var offFee=(typeof p.officeFee==='number'&&p.officeFee>0)?p.officeFee:null;
    var offSum=offFee?offFee*n:0;
    if(offFee){
      html += '<div class="fee"><span class="lbl">أجر المكتب<span class="note">خدمة المكتب في الإجراء ده، غير رسوم الحكومة.</span></span><span class="val">'+fm(offSum)+' جنيه</span></div>';
    } else {
      html += '<div class="fee"><span class="lbl">أجر المكتب<span class="note">مش مكتوب على الصفحة، وبيتفق عليه مع المكتب قبل التنفيذ.</span></span><span class="val">بيتفق عليه مع المكتب</span></div>';
    }
    rows.innerHTML=html;
    var hasOff=p.fees.some(function(f){return f.status==='official';});
    if(hasOff && offFee){ tot.innerHTML = fm(known+offSum)+' جنيه'; totlab.textContent = unknown.length ? 'المعروف: رسوم رسمية + أجر المكتب' : 'الإجمالي: رسوم رسمية + أجر المكتب'; }
    else if(hasOff){ tot.innerHTML = fm(known)+' جنيه'; totlab.textContent = unknown.length ? 'المعروف من الرسوم الرسمية' : 'الرسوم الرسمية'; }
    else if(offFee){ tot.innerHTML = fm(offSum)+' جنيه'; totlab.textContent = 'أجر المكتب (الرسوم الرسمية لسه مش مؤكدة)'; }
    else if(est>0){ tot.innerHTML = fm(est)+' جنيه (تقدير)'; totlab.textContent = 'تقدير من الصحافة، مش رسمي'; }
    else { tot.innerHTML = 'مفيش رقم مؤكد'; totlab.textContent = 'إجمالي الرسوم'; }
    meaning.innerHTML = '<b>الرقم ده يعني إيه؟</b> ' + (!hasOff ? 'مفيش رسم رسمي مقروء للإجراء ده. أي رقم ظاهر تقدير من الصحافة مش مؤكد، وبنود غير مؤكدة (لو فيه) مش داخلة فيه. هنأكد الرقم الفعلي قبل ما ناخد منك أي فلوس.' : unknown.length
      ? 'بيجمع الرسوم الرسمية اللي ليها مصدر معلن بس. فيه '+an(unknown.length)+' بند لسه غير مؤكد ('+unknown.join(' · ')+')، ومش داخل في الرقم. إجمالي اللي هتدفعه مش معروف غير لما البنود دي تتأكد.'
      : 'بيجمع الرسوم الرسمية المعلنة للإجراء ده.')
      + (offFee ? ' أجر المكتب '+fm(offSum)+' جنيه للعدد اللي اخترته، وده غير رسوم الحكومة.' : ' أجر المكتب مش مكتوب على الصفحة، وبيتفق عليه مع المكتب قبل التنفيذ.')
      + ' اتراجع في '+an(p.at.split('-')[2])+'/'+an(p.at.split('-')[1])+'/'+an(p.at.split('-')[0])+'.';
    plink.href='${SITE}p/'+p.id+'/';
    var txt='طلب جديد ('+${JSON.stringify(M.brand)}+')\\nالخدمة: '+p.title+'\\nالعدد: '+n+'\\n'+(hasOff ? 'الرسوم الرسمية المعروفة: '+fm(known)+' جنيه' : (est>0 ? 'تقدير من الصحافة (مش رسمي): '+fm(est)+' جنيه' : 'الرسوم: لسه غير مؤكدة'))+
      (unknown.length? '\\nبنود غير مؤكدة: '+unknown.join(' · ') : '')+
      (offFee ? '\\nأجر المكتب: '+fm(offSum)+' جنيه' : '\\nأجر المكتب: بيتفق عليه مع المكتب')+
      '\\nالاسم:\\nرقم الواتساب:\\nالمحافظة:';
    waBtn.href='${SITE}order/?p='+p.id+'&t='+encodeURIComponent(txt);
  }
  sel.addEventListener('change',function(){renderSeg();calc();});
  document.getElementById('minus').addEventListener('click',function(){cnt.value=Math.max(1,count()-1);calc();});
  document.getElementById('plus').addEventListener('click',function(){cnt.value=Math.min(10,count()+1);calc();});
  cnt.addEventListener('input',calc);
  var pre=(location.search.match(/[?&]p=([a-z0-9-]+)/)||[])[1];
  if(pre&&byId[pre]) sel.value=pre;
  renderSeg();calc();
})();
</script>`;
  return shell({
    title: `حاسبة الرسوم — ${M.brand}`,
    desc: 'احسب الرسوم الرسمية لأي إجراء، وكل بند جنبه حالته: رسم رسمي بمصدره، أو تقديري، أو غير مؤكد. من غير ما نحط صفر مكان رقم مش معروف.',
    body,
    path: 'calc/',
  });
}

/* ---------------- صفحة إزاي بنتحقق ---------------- */
function renderVerify() {
  const body = `<main class="wrap">
  <a class="back no-print" href="${SITE}">${icon('back', 16)} الرئيسية</a>
  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('shield', 26)}</span></div>
    <h1>إزاي بنتحقق من الأرقام</h1>
    <p>القاعدة اللي بنشتغل بيها بسيطة: مفيش رقم من غير دليل، ومفيش رقم من غير تاريخ مراجعة.</p>
  </section>

  <div class="card">
    <h2 class="h2" style="margin-top:0">حالتين للدليل <span class="rule"></span></h2>
    <div class="vrow"><span class="k">مصدر رسمي</span><span class="v">صفحة الجهة نفسها أو قرار منشور، بنسجل اللينك وتاريخ قراءتنا للصفحة. لو الصفحة ملهاش تاريخ نشر، بنقول كده صريح.</span></div>
    <div class="vrow"><span class="k">تأكيد مكتب</span><span class="v">كثير من الرسوم في مصر بتتأكد عند الشباك مش على النت. في الحالة دي بنسجل مين أكد المعلومة، وإزاي (تليفون أو زيارة أو رسالة)، وامتى. التأكيد ده بيتعامل بنفس صرامة اللينك.</span></div>
    <p class="note">الدليلين مش بديل عن بعض: لو عندنا مصدر رسمي ومكتب قال حاجة تانية، بنكتب الاتنين ونقول إن فيه خلاف، لحد ما يتأكدوا.</p>
  </div>

  <div class="card">
    <h2 class="h2" style="margin-top:0">ثلاث حالات لكل رقم <span class="rule"></span></h2>
    <div class="vrow"><span class="k">${feeBadge('official')}</span><span class="v">رقم منشور على مصدر رسمي، ومسجل تاريخ مراجعته. حتى الرقم ده ممكن يتغير بقرار، عشان كده بنكتب تاريخه.</span></div>
    <div class="vrow"><span class="k">${feeBadge('estimated')}</span><span class="v">رقم متداول أو تقديري من مصدر تكميلي، ومكتوب جنبه إنه مش رسمي ومصدره إيه.</span></div>
    <div class="vrow"><span class="k">${feeBadge('unknown')}</span><span class="v">بنعرف إن البند موجود بس مش عارفين مبلغه. بنكتب «غير مؤكد» ومبنحطش صفر، لأن الصفر معناه إنه مجاني وده كلام تاني خالص.</span></div>
  </div>

  <div class="card">
    <h2 class="h2" style="margin-top:0">إيه اللي مش بنعمله <span class="rule"></span></h2>
    <ul class="steps2">
      <li>مبننشرش إجراء قبل ما أوراقه ورسومه تتراجع، والباقي بيظهر «قيد التحقق» من غير أرقام.</li>
      <li>مبنطلبش منك رقمك القومي ولا صور مستندات على الموقع. الطلب بيتكلم عن الإجراء ورقم التواصل وبس.</li>
      <li>مبنقولش إننا جهة حكومية، ومبنستلمش أي دفع على الموقع.</li>
      <li>لو رقم عدّى عليه وقت المراجعة، البيلد بيفشل والصفحة مبتتنشرش بالرقم القديم.</li>
    </ul>
  </div>

  <div class="card no-print">
    <h2 class="h2" style="margin-top:0">لقيت رقم غلط؟ <span class="rule"></span></h2>
    <p class="note">قولنا عليه على واتساب، وابعت اللينك أو صورة القرار لو معاك. بنراجع ونصحح، وبنكتب تاريخ التصحيح.</p>
    <a class="btn btn-gold" href="https://wa.me/${WA}?text=${encodeURIComponent('في رقم محتاج مراجعة على خلّصها')}">${icon('whatsapp', 18)} كلّمنا على واتساب</a>
  </div>
</main>`;
  return shell({ title: `إزاي بنتحقق من الأرقام — ${M.brand}`, desc: 'قواعد التحقق في خلّصها: مصدر رسمي أو تأكيد مكتب، حالة لكل رقم، وتاريخ مراجعة.', body, path: 'how-we-verify/' });
}

/* ---------------- صفحة الطلب ---------------- */
const GOVS = ['الإسكندرية', 'القاهرة', 'الجيزة', 'القليوبية', 'الدقهلية', 'الشرقية', 'المنوفية', 'الغربية', 'كفر الشيخ', 'البحيرة', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'خارج مصر'];

function renderOrder() {
  const R = M.request || {};
  const relay = !!(R.endpoint);
  const EMAIL = R.email || '';
  const hidden = relay ? Object.entries(R.hidden || {}).map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`).join('\n    ') : '';
  const body = `<main class="wrap">
  <a class="back no-print" href="${SITE}">${icon('back', 16)} الرئيسية</a>
  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('doc', 26)}</span></div>
    <h1>اطلب خدمة</h1>
    <p>املأ الطلب، وبعدين ابعته على واتساب أو على الإيميل — الرسالة بتتجهز لوحدها بكل التفاصيل. مبنطلبش منك رقمك القومي ولا صور مستندات، ومفيش أي دفع على الموقع.</p>
  </section>

  <form class="card" id="f" novalidate ${relay ? `method="POST" action="${esc(R.endpoint)}"` : ''}>
    ${hidden}
    <div class="field">
      <label class="lab" for="p">الإجراء</label>
      <select id="p">${PROCS.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}${p.status === 'verified' ? '' : ' (قيد التحقق)'}</option>`).join('')}</select>
    </div>
    <div class="field" id="typeWrap">
      <span class="lab">نوع الطلب</span>
      <div class="seg" id="seg"></div>
    </div>
    <div class="field">
      <span class="lab">عدد الطلبات</span>
      <div class="step">
        <button type="button" id="minus" aria-label="أقل">−</button>
        <input id="cnt" type="number" inputmode="numeric" min="1" max="10" value="1" aria-label="عدد الطلبات">
        <button type="button" id="plus" aria-label="أكتر">+</button>
      </div>
    </div>
    <div class="field">
      <label class="lab" for="nm">الاسم</label>
      <input id="nm" type="text" autocomplete="name" placeholder="اسمك زي ما تحب نناديك بيه" style="width:100%;font:inherit;padding:11px 12px;border-radius:12px;border:1px solid var(--line)">
    </div>
    <div class="field">
      <label class="lab" for="ph">رقم الواتساب</label>
      <input id="ph" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" style="width:100%;font:inherit;padding:11px 12px;border-radius:12px;border:1px solid var(--line);direction:ltr;text-align:left">
      <span class="hint">عشان نرد عليك. مبنستخدمهوش لأي حاجة تانية.</span>
    </div>
    <div class="field">
      <label class="lab" for="gov">المحافظة</label>
      <select id="gov">${GOVS.map((g) => `<option>${esc(g)}</option>`).join('')}</select>
    </div>
    <div class="field">
      <label class="lab" for="nt">أي تفاصيل تحب تضيفها؟ (اختياري)</label>
      <textarea id="nt" rows="3" style="width:100%;font:inherit;padding:11px 12px;border-radius:12px;border:1px solid var(--line)" placeholder="مثال: جواز لأول مرة، وعايزه مستعجل"></textarea>
    </div>
    <label style="display:flex;gap:9px;align-items:flex-start;font-size:.84rem;line-height:1.7;color:#3D4759;margin-top:6px">
      <input type="checkbox" id="ok" style="margin-top:4px">
      <span>موافق إن ${esc(M.brand)} تتواصل معايا على واتساب بخصوص الطلب ده.</span>
    </label>
    <div class="row-2" style="margin-top:14px">
      <a class="btn btn-gold" id="wa" href="#">${icon('whatsapp', 18)} ابعت على واتساب</a>
      <a class="btn btn-soft" id="mail" href="#">${icon('doc', 18)} ابعت على الإيميل</a>
    </div>
    ${relay ? `<button class="btn btn-gold" type="submit" style="margin-top:10px;width:100%">ابعت من الموقع</button>` : ''}
    <p class="note" id="err" style="color:#A3391F;margin-top:10px" hidden></p>
    <p class="note" style="margin-top:10px">الرسالة بتتفتح في واتساب أو برنامج الإيميل عندك، وإنت اللي بتبعت. الكود اللي جوه الرسالة هو اللي بنتابع بيه الطلب.</p>
    <p class="note" style="margin-top:6px">مبنطلبش رقمك القومي ولا صور مستندات. لو محتاجين حاجة من المستندات، بنطلبها منك على واتساب بعد ما نتفق.</p>
  </form>
</main>
<script>
(function(){
  var DATA=${JSON.stringify(verifiedProcs.map((p) => ({ id: p.id, title: p.title, fees: (p.fees || []).map((f) => ({ id: f.id, label: f.label, amount: f.amount, status: f.status, optional: !!f.optional })) })))};
  var PHONE=${JSON.stringify(WA)}, EMAIL=${JSON.stringify(EMAIL)};
  var byId={}; DATA.forEach(function(p){byId[p.id]=p;});
  var f=document.getElementById('f'), sel=document.getElementById('p'), seg=document.getElementById('seg'), typeWrap=document.getElementById('typeWrap'),
      cnt=document.getElementById('cnt'), nm=document.getElementById('nm'), ph=document.getElementById('ph'), gov=document.getElementById('gov'),
      nt=document.getElementById('nt'), ok=document.getElementById('ok'), err=document.getElementById('err'),
      wa=document.getElementById('wa'), mail=document.getElementById('mail');
  var variant='';
  function count(){var n=parseInt(cnt.value,10); if(!(n>0))n=1; if(n>10)n=10; cnt.value=n; return n;}
  function makeCode(){
    var d=new Date(), p=function(x){return (x<10?'0':'')+x;};
    var s='KH-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-';
    var a=new Uint8Array(3); (window.crypto||window.msCrypto).getRandomValues(a);
    var al='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for(var i=0;i<3;i++) s+=al[a[i]%al.length];
    return s;
  }
  var CODE=makeCode();
  function renderSeg(){
    var p=byId[sel.value];
    if(!p){ typeWrap.hidden=true; seg.innerHTML=''; variant=''; return; }
    typeWrap.hidden=false;
    var base=p.fees.filter(function(x){return !x.optional && x.status!=='unknown';});
    variant=base.length?base[0].id:'';
    seg.innerHTML=base.map(function(x,i){
      var v=(typeof x.amount==='number')? Number(x.amount).toLocaleString('en-US')+' جنيه'+(x.status==='estimated'?' (تقدير)':'') : 'الرسوم غير مؤكدة';
      return '<label class="'+(i===0?'on':'')+'"><input type="radio" name="v" value="'+x.id+'"'+(i===0?' checked':'')+'><b>'+x.label+'</b><span>'+v+'</span></label>';
    }).join('');
    [].slice.call(seg.querySelectorAll('input')).forEach(function(r){
      r.addEventListener('change',function(){
        variant=r.value;
        [].slice.call(seg.querySelectorAll('label')).forEach(function(l){l.classList.toggle('on', l.querySelector('input')===r);});
        sync();
      });
    });
    sync();
  }
  function summary(){
    var p=byId[sel.value];
    var v=p?(p.fees.filter(function(x){return x.id===variant;})[0]||null):null;
    var n=count();
    var lines=['طلب جديد من: '+(nm.value||'—'),
      'الإجراء: '+(p?p.title:'—')+(v?' — '+v.label:''),
      'عدد الطلبات: '+n,
      'رقم الواتساب: '+(ph.value||'—'),
      'المحافظة: '+gov.value];
    if(nt.value) lines.push('ملاحظات: '+nt.value);
    lines.push('كود الطلب: '+CODE);
    return lines.join('\\n');
  }
  function sync(){
    var t=summary();
    wa.href='https://wa.me/'+PHONE+'?text='+encodeURIComponent(t);
    mail.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('طلب جديد '+CODE)+'&body='+encodeURIComponent(t);
  }
  function show(m){ err.textContent=m; err.hidden=!m; }
  function check(e){
    show('');
    if(nm.value.trim().length<2){ e.preventDefault(); return show('اكتب اسمك الأول.'); }
    var digits=ph.value.replace(/[^0-9]/g,'');
    if(digits.length<8){ e.preventDefault(); return show('رقم الواتساب شكله ناقص. اكتبه بالكود الدولي لو مش مصري.'); }
    if(!ok.checked){ e.preventDefault(); return show('محتاجين موافقتك على التواصل على واتساب.'); }
  }
  wa.addEventListener('click',check);
  mail.addEventListener('click',check);
  if(f.getAttribute('method')){
    f.addEventListener('submit',function(e){ check(e); });
  }
  sel.addEventListener('change',renderSeg);
  [nm,ph,nt].forEach(function(el){el.addEventListener('input',sync);});
  gov.addEventListener('change',sync);
  document.getElementById('minus').addEventListener('click',function(){cnt.value=Math.max(1,count()-1);sync();});
  document.getElementById('plus').addEventListener('click',function(){cnt.value=Math.min(10,count()+1);sync();});
  cnt.addEventListener('input',sync);
  var pre=(location.search.match(/[?&]p=([a-z0-9-]+)/)||[])[1];
  if(pre&&byId[pre]) sel.value=pre;
  renderSeg(); sync();
})();
</script>`;
  return shell({ title: `اطلب خدمة — ${M.brand}`, desc: 'جهّز طلب خدمة تخليص أوراقك وابعته على واتساب أو إيميل: الإجراء ورقم تواصلك بس. مفيش رقم قومي ولا صور مستندات ولا دفع على الموقع.', body, path: 'order/' });
}

function renderThanks() {
  const body = `<main class="wrap">
  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('check', 26)}</span></div>
    <h1>وصلنا طلبك</h1>
    <p>شكرًا. طلبك اتسجل وهنرجعلك على واتساب على الرقم اللي كتبته.</p>
  </section>
  <div class="card">
    <div class="vrow"><span class="k">كود الطلب</span><span class="v" id="code" style="font-family:monospace;direction:ltr;text-align:left">—</span></div>
    <p class="note">احتفظ بالكود ده. لو عايز تسأل عن الطلب، ابعتهولنا على واتساب وهنلاقيه على طول.</p>
    <a class="btn btn-gold" id="wa" href="https://wa.me/${WA}">${icon('whatsapp', 18)} ابعت الكود على واتساب</a>
  </div>
  <div class="card no-print">
    <p class="note">لو الطلب مش واضح أو ناقص، هنكلمك نسأل قبل أي حاجة. ومفيش أي دفع على الموقع — أي اتفاق على أجر الخدمة بيتم على واتساب قبل التنفيذ.</p>
    <a class="btn btn-soft" href="${SITE}">${icon('back', 16)} رجوع للدليل</a>
  </div>
</main>
<script>
(function(){
  var c=(location.search.match(/[?&]code=([A-Za-z0-9-]+)/)||[])[1];
  if(c){
    document.getElementById('code').textContent=c;
    document.getElementById('wa').href='https://wa.me/${WA}?text='+encodeURIComponent('استفسار عن طلب\\nكود الطلب: '+c);
  }
})();
</script>`;
  return shell({ title: `وصلنا طلبك — ${M.brand}`, desc: 'تم تسجيل طلبك. هنرجعلك على واتساب.', body, path: 'thanks/' });
}

/* ---------------- 404 والملفات ---------------- */
function render404() {
  const body = `<main class="wrap">
  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('info', 26)}</span></div>
    <h1>الصفحة دي مش موجودة</h1>
    <p>يمكن اللينك قديم أو الإجراء اتشال من الدليل لحد ما نراجعه.</p>
    <div class="hero-actions no-print"><a class="btn btn-gold" href="${SITE}">${icon('back', 16)} الرئيسية</a><a class="btn btn-soft" href="${SITE}calc/">${icon('wallet', 18)} حاسبة الرسوم</a></div>
  </section>
</main>`;
  return shell({ title: `الصفحة مش موجودة — ${M.brand}`, desc: 'الصفحة المطلوبة مش موجودة.', body, path: '404.html' });
}

/* ---------------- الكتابة ---------------- */
const written = [];
const write = (path, html) => {
  if (!html.includes(M.disclosure)) { console.error(`صفحة من غير إفصاح الاستقلال: ${path}`); process.exit(1); }
  if (/(مكتب النور|نموذج تجريبي|مكتب افتراضي)/.test(html)) { console.error(`أثر من النموذج القديم في: ${path}`); process.exit(1); }
  const full = join(HERE, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html, 'utf8');
  written.push([path, Buffer.byteLength(html, 'utf8')]);
};
const writeRaw = (path, html) => {
  const full = join(HERE, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html, 'utf8');
  written.push([path, Buffer.byteLength(html, 'utf8')]);
};
const redirect = (to) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><link rel="canonical" href="${to}"><title>انتقلت</title></head><body style="font-family:system-ui;padding:24px;line-height:1.9"><p>الصفحة دي انتقلت. <a href="${to}">افتح الصفحة الجديدة</a>.</p></body></html>`;

if (process.argv.includes('--check')) {
  console.log('فحص بس — مفيش كتابة.');
  process.exit(0);
}

for (const d of ['p', 'calc', 'order', 'thanks', 'how-we-verify', 'en', 'lil-makatib']) {
  const full = join(HERE, d);
  if (existsSync(full)) rmSync(full, { recursive: true, force: true });
}

write('index.html', renderHome());
for (const p of PROCS) write(`p/${p.id}/index.html`, renderProc(p));
write('calc/index.html', renderCalc());
write('how-we-verify/index.html', renderVerify());
writeRaw('en/index.html', enPage({ site: SITE, procs: PROCS, checked: enDate(M.updated), sales: M.salesPage !== false }));
if (M.salesPage !== false) write('lil-makatib/index.html', shell({
  title: `موقع لمكتبك — ${M.brand}`,
  desc: 'صفحة باسم مكتب التخليص فيها إجراءاته وأسعاره، وحاسبة رسوم، وقايمة أوراق، وبحث بالعربي، والطلبات بتوصل على واتساب المكتب. الاشتراك شهري وسعره بيتفق عليه في الكلام.',
  body: pitchBody({ site: SITE, wa: WA, procs: PROCS.length }),
  path: 'lil-makatib/',
  jsonld: pitchLd(SITE),
}));
write('order/index.html', renderOrder());
if (M.request && M.request.endpoint) write('thanks/index.html', renderThanks());
write('404.html', render404());

// روابط قديمة من النسخة التجريبية
for (const p of PROCS) writeRaw(`p/demo/${p.id}/index.html`, redirect(SITE + `p/${p.id}/`));
writeRaw('p/demo/index.html', redirect(SITE));
writeRaw('p/demo/calc/index.html', redirect(SITE + 'calc/'));
writeRaw('p/demo/prices/index.html', redirect(SITE + 'calc/'));
writeRaw('p/demo/faq/index.html', redirect(SITE + 'how-we-verify/'));
writeRaw('p/demo/track/index.html', redirect(SITE + 'order/'));

const urls = ['', 'calc/', 'order/', 'how-we-verify/', ...(M.salesPage === false ? [] : ['lil-makatib/']), 'en/', ...PROCS.map((p) => `p/${p.id}/`)];
writeRaw('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${M.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeRaw('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);

console.log(`اتكتب ${written.length} ملف:`);
written.forEach(([p, b]) => console.log(`  ${p} (${(b / 1024).toFixed(1)}KB)`));
