// lib/pages-guide.mjs — صفحة المكتب (الدليل) وصفحة الإجراء
import { esc, num, ar, egp, icon, PROC_ICON, heroArt, page, topBar, trialNote, foot, wa, waText, toolsGrid, total, officeFee, minGov, ld } from './_ui.mjs';

const card = (office, p, off, catName) => `<a class="proc" href="${off}${p.id}/" data-cat="${esc(p.cat || '')}" data-kw="${esc([p.name, p.short, p.keywords, catName].join(' '))}">
    <div class="proc-top">
      <span class="tile">${icon(PROC_ICON[p.id] || 'doc', 24)}</span>
      <span><span class="proc-name">${esc(p.name)}</span><span class="proc-desc">${esc(p.short)}</span></span>
    </div>
    <div class="proc-meta">
      <span class="chip">${icon('clock', 13)}${esc(p.timeShort || '')}</span>
      <span class="chip">أجر المكتب ${num(officeFee(office, p))}</span>
      <span class="price"><span>من</span><b>${num(total(p, office))}</b><span>جنيه</span></span>
    </div>
  </a>`;

const catName = (categories, id) => (categories.find((c) => c.id === id) || {}).name || 'إجراءات';

export function renderOffice(office, { off, site, procedures, categories, checked, siteUrl, isRoot, faq }) {
  const cards = procedures.map((p) => card(office, p, off, catName(categories, p.cat))).join('\n');
  const chips = [`<button class="chip-b on" type="button" data-cat="all">الكل</button>`]
    .concat(categories.map((c) => `<button class="chip-b" type="button" data-cat="${esc(c.id)}">${esc(c.name)}</button>`))
    .join('\n    ');

  const faqTeaser = (faq || []).slice(0, 3).map((f) => `<details class="q"><summary>${esc(f.q)}</summary><div class="a">${f.a}</div></details>`).join('\n');

  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': `${siteUrl}#office`,
        name: office.name,
        description: `دليل الإجراءات والرسوم الحكومية مع مصدر لكل رقم، وخدمة تخليص الأوراق. ${office.area}.`,
        url: isRoot ? siteUrl : `${siteUrl}p/${office.slug}/`,
        telephone: `+${office.phone}`,
        address: { '@type': 'PostalAddress', addressLocality: office.area, addressCountry: 'EG' },
        openingHours: office.hours,
        knowsLanguage: ['ar', 'en'],
      },
      {
        '@type': 'ItemList',
        name: 'الإجراءات المتاحة',
        numberOfItems: procedures.length,
        itemListElement: procedures.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.name,
          url: `${siteUrl}p/${office.slug}/${p.id}/`,
        })),
      },
    ],
  };

  const body = `${topBar(office, off, `${off}#list`, 'اختار إجراءك')}
<main class="wrap">
  ${trialNote()}
  <section class="hero">
    <span class="hero-kicker">${icon('spark', 13)} ${esc(office.area)}</span>
    <h1>ورقك الحكومي، <em>بكل أرقامه</em> في مكان واحد</h1>
    <p>الأوراق المطلوبة، والخطوات، والرسوم الرسمية لكل إجراء، وكل رقم جنبه مصدره وتاريخ مراجعته. احسب تكلفتك، علّم على اللي جهزته، وابعت الناقص على واتساب.</p>
    <div class="stats">
      <div class="stat"><b>${ar(procedures.length)} إجراءات</b><span>جاهزة دلوقتي</span></div>
      <div class="stat"><b>مصدر لكل رقم</b><span>وتاريخ مراجعة</span></div>
      <div class="stat"><b>واتساب</b><span>طلب من غير تطبيق</span></div>
    </div>
  </section>

  ${toolsGrid(office, off)}

  <h2 class="h2" id="list">دوّر على إجراءك <span class="rule"></span> <small>${ar(procedures.length)} إجراءات</small></h2>
  <div class="srch" id="srch">
    <input id="q" type="search" inputmode="search" autocomplete="off" placeholder="اكتب اللي محتاجه: جواز سفر، فيش، رخصة، شهادة ميلاد" aria-label="ابحث في الإجراءات">
    <span class="ic">${icon('doc', 18)}</span>
    <button class="clr" id="clr" type="button" aria-label="امسح البحث">×</button>
  </div>
  <div class="chips" id="chips" role="group" aria-label="تصفية بالنوع">
    ${chips}
  </div>
  <p class="hits" id="hits" aria-live="polite"></p>
  <div class="procs" id="procs">
${cards}
  </div>
  <div class="empty" id="empty" hidden>
    <b>مفيش إجراء بالاسم ده في الدليل</b>
    الدليل فيه ${ar(procedures.length)} إجراءات بس دلوقتي. لو محتاج توكيل أو سجل تجاري أو أي ورق تاني، المكتب بيقولك على أوراقه ورسومه على واتساب.
    <div><a class="btn btn-gold" href="${wa(office, 'استفسار عن إجراء مش موجود في الدليل')}">${icon('whatsapp', 18)} اسأل المكتب</a></div>
  </div>

  <h2 class="h2" id="how">إزاي بنخلّصها لك <span class="rule"></span></h2>
  <div class="card">
    <ol class="steps">
      <li>تختار الإجراء، وتحسب تكلفتك بالحاسبة قبل ما تتحرك.</li>
      <li>تعلّم على الأوراق اللي جهزتها، والصفحة بتوريك الناقص وتحفظ اختياراتك.</li>
      <li>تبعت الناقص أو الطلب على واتساب المكتب بضغطة، والمكتب يرد عليك برقم طلب.</li>
      <li>تتابع الحالة بكود الطلب، والدفع بالطريقة اللي اتفقتوا عليها.</li>
    </ol>
  </div>

  <h2 class="h2">أسئلة بتتكرر <span class="rule"></span> <small><a href="${off}faq/" style="color:#0B4FA8">كل الأسئلة</a></small></h2>
${faqTeaser}

  <section class="cta-card">
    <h2>مش لاقي إجراءك؟</h2>
    <p>لو الإجراء اللي بتدوّر عليه مش في القائمة، ابعتلنا على واتساب المكتب وقولنا عليه، وهنقولك أوراقه ورسومه.</p>
    <div class="cta-row">
      <a class="btn btn-gold" href="${wa(office, 'استفسار عن إجراء مش موجود في القائمة')}">${icon('whatsapp', 18)} كلّم المكتب على واتساب</a>
      <a class="btn btn-ghost" href="${off}prices/">${icon('doc', 18)} شوف جدول الأسعار</a>
    </div>
  </section>

  ${foot(office, { site, checked })}
</main>

<script>
(function(){
  var q=document.getElementById('q'),wrap=document.getElementById('srch'),hits=document.getElementById('hits'),
      empty=document.getElementById('empty'),clr=document.getElementById('clr'),
      cards=[].slice.call(document.querySelectorAll('#procs .proc')),
      chips=[].slice.call(document.querySelectorAll('#chips .chip-b')),cat='all';
  function n(s){return String(s||'').toLowerCase().replace(/[\\u064B-\\u0652\\u0670\\u0640]/g,'').replace(/[\\u0623\\u0625\\u0622\\u0671]/g,'\\u0627').replace(/\\u0649/g,'\\u064A').replace(/\\u0629/g,'\\u0647').replace(/\\u0624/g,'\\u0648').replace(/\\u0626/g,'\\u064A').replace(/\\s+/g,' ').trim();}
  function an(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
  function apply(){
    var t=n(q.value),shown=0;
    cards.forEach(function(c){
      var okc=(cat==='all'||c.getAttribute('data-cat')===cat);
      var okq=(!t||n(c.getAttribute('data-kw')).indexOf(t)>-1);
      var show=okc&&okq;c.style.display=show?'':'none';if(show)shown++;
    });
    wrap.classList.toggle('has',!!q.value);
    hits.textContent=(t||cat!=='all')?(shown?(an(shown)+' إجراء مطابق'):'مفيش إجراء مطابق'):'';
    empty.hidden=shown>0;
  }
  q.addEventListener('input',apply);
  clr.addEventListener('click',function(){q.value='';apply();q.focus();});
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(x){x.classList.remove('on');});c.classList.add('on');cat=c.getAttribute('data-cat');apply();
  });});
  apply();
})();
</script>`;

  return page({
    title: `${office.name} — دليل الإجراءات والرسوم وحاسبة التكلفة`,
    desc: `الأوراق والخطوات والرسوم الرسمية لأشهر ${ar(procedures.length)} إجراءات حكومية، مع مصدر لكل رقم، وحاسبة تكلفة، وقائمة أوراق تفاعلية. ${office.name}، ${office.area}.`,
    body,
    canonical: isRoot ? `${siteUrl}` : `${siteUrl}p/${office.slug}/`,
    jsonld,
  });
}

export function renderProc(office, proc, { off, site, procedures, categories, checked, siteUrl }) {
  const fee = officeFee(office, proc);
  const idx = procedures.findIndex((p) => p.id === proc.id);
  const prev = procedures[idx - 1];
  const next = procedures[idx + 1];

  const variants = proc.variants.map((v) => `<div class="fee">
      <span class="lbl">الرسوم الحكومية — ${esc(v.label)}${v.note ? `<small>${esc(v.note)}</small>` : ''}</span>
      <span class="val">${egp(v.gov)}</span>
    </div>`).join('\n');

  const extras = (proc.extras || []).map((e) => `<div class="fee">
      <span class="lbl">${esc(e.label)}${e.known === false ? '<small>بيتحدد حسب الحالة، المكتب بيأكده</small>' : ''}</span>
      <span class="val">${esc(e.value)}</span>
    </div>`).join('\n');

  const docs = proc.docs.map((d, i) => `<label><input type="checkbox" id="d${i}" data-t="${esc(d)}"><span class="box">${icon('check', 14)}</span><span class="txt">${esc(d)}</span></label>`).join('\n');

  const steps = proc.steps.map((s) => `<li>${esc(s)}</li>`).join('\n');

  const stops = (proc.stops || []).length
    ? `<h2 class="h2">إيه اللي بيوقف الطلب <span class="rule"></span></h2>
  <div class="card"><div class="feat" style="border-bottom:0;padding-bottom:0">${icon('shield', 20)}<div><b>أكتر الحاجات اللي بتعطّل الإجراء ده</b><span>${proc.stops.map(esc).join(' · ')}</span></div></div></div>`
    : '';

  const nav = `<div class="row-2 no-print" style="margin-top:14px">
    ${prev ? `<a class="btn btn-soft" href="../${prev.id}/">${icon('back', 16)} ${esc(prev.name)}</a>` : ''}
    ${next ? `<a class="btn btn-soft" href="../${next.id}/">${esc(next.name)} ${icon('back', 16)}</a>` : ''}
  </div>`;

  const head = `طلب جديد (${office.name}${office.demo ? ' - نموذج تجريبي' : ''})\nالخدمة: ${proc.name}\n`;
  const waBase = `https://wa.me/${office.phone}?text=`;

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: proc.name,
    serviceType: proc.name,
    description: proc.short,
    url: `${siteUrl}p/${office.slug}/${proc.id}/`,
    provider: { '@type': 'ProfessionalService', name: office.name, telephone: `+${office.phone}` },
    areaServed: { '@type': 'Country', name: 'EG' },
    offers: proc.variants.map((v) => ({
      '@type': 'Offer',
      name: v.label,
      price: v.gov + fee,
      priceCurrency: 'EGP',
      availability: 'https://schema.org/InStock',
      url: `${siteUrl}p/${office.slug}/${proc.id}/`,
    })),
  };

  const body = `${topBar(office, off, `${off}#list`, 'كل الإجراءات')}
<main class="wrap">
  ${trialNote()}
  <a class="back no-print" href="${off}">${icon('back', 16)} كل الإجراءات</a>
  <div class="print-h">${esc(office.name)} — ${esc(proc.name)} · أوراق ورسوم · اتراجعت في ${esc(checked)}</div>

  <section class="p-hero">
    <div class="p-hero-top">
      <span class="tile">${icon(PROC_ICON[proc.id] || 'doc', 26)}</span>
      <span class="tag">إجراء ${ar(proc.num)} من ${ar(procedures.length)} · ${esc(catName(categories, proc.cat))}</span>
    </div>
    <h1>${esc(proc.name)}</h1>
    <p>${esc(proc.short)}</p>
    <div class="glance">
      <div><small>المدة</small><b>${esc(proc.time)}</b></div>
      <div><small>مكان التقديم</small><b>${esc(proc.where)}</b></div>
    </div>
    ${proc.validity ? `<p class="src" style="margin-top:10px;margin-bottom:0">الصلاحية: ${esc(proc.validity)}</p>` : ''}
  </section>

  <h2 class="h2">الأوراق المطلوبة <span class="rule"></span> <small>${ar(proc.docs.length)} أوراق</small></h2>
  <div class="card">
    <div class="progress"><i id="bar"></i></div>
    <div class="chk">
${docs}
    </div>
    <p class="src" style="margin-top:10px;margin-bottom:0" id="chkmsg">علّم على كل ورقة جهزتها. الاختيارات بتتحفظ على جهازك بس.</p>
    <div class="row-2 no-print" style="margin-top:12px">
      <a class="btn btn-gold" id="wamiss" href="${wa(office, proc.name)}">${icon('whatsapp', 18)} ابعت الناقص على واتساب</a>
      <button class="btn btn-soft" id="chkreset" type="button">${icon('back', 16)} صفّر الاختيارات</button>
    </div>
  </div>

  <h2 class="h2">الخطوات <span class="rule"></span></h2>
  <div class="card">
    <ol class="steps">
${steps}
    </ol>
    ${proc.online ? `<div class="warn" style="margin-bottom:0">${icon('info', 18)}<span>${esc(proc.online)}</span></div>` : ''}
  </div>

  <h2 class="h2">التكلفة <span class="rule"></span> <small>رسم الحكومة + أجر المكتب</small></h2>
  <div class="card">
${variants}
    <div class="fee">
      <span class="lbl">أجر ${esc(office.name)}<small>سعر توضيحي للنموذج، مرة واحدة على الإجراء</small></span>
      <span class="val">${egp(fee)}</span>
    </div>
${extras}
    <div class="total"><span>الإجمالي التقريبي (أقل فئة)</span><b>${egp(total(proc, office))}</b></div>
    <div class="more"><b>يعني إيه الرقم ده؟</b> الإجمالي = رسم الحكومة للفئة اللي تختارها + أجر المكتب. الرقم اللي فوق أقل فئة، والفئات الأعلى بترتفع بفرق الرسم الحكومي. مش داخل فيه: تصوير، مواصلات، وأي رسوم إضافية مكتوبة فوق.</div>
    <a class="btn btn-gold no-print" style="margin-top:12px" href="${off}calc/?p=${esc(proc.id)}">${icon('wallet', 18)} احسبها بالظبط في الحاسبة</a>
  </div>

  ${proc.caution ? `<div class="warn">${icon('shield', 18)}<span>${esc(proc.caution)}</span></div>` : ''}

  ${stops}

  <section class="cta-card">
    <h2>خلّصها لك</h2>
    <p>المكتب يجهزلك الأوراق ويقدم الطلب ويستلم ورقك بدل ما تروح بنفسك. ابعت طلبك على واتساب، وهيرد عليك برقم طلب تتابع بيه.</p>
    <div class="cta-row">
      <a class="btn btn-gold" href="${wa(office, proc.name)}">${icon('whatsapp', 18)} خلّصها لك</a>
      <a class="btn btn-ghost" href="${off}track/">${icon('clock', 18)} تابع حالة طلبك</a>
    </div>
  </section>

  <div class="card" style="margin-top:14px">
    <p class="src" style="margin:0">المصدر: <a href="${esc(proc.sourceUrl)}" target="_blank" rel="noreferrer noopener">${esc(proc.sourceLabel)}</a>. اتراجعت في ${esc(checked)}. الرسوم الرسمية ممكن تتغير، وكلمة الجهة الحكومية هي النهائية.</p>
    <div class="row-2 no-print" style="margin-top:12px">
      <button class="btn btn-soft" type="button" onclick="window.print()">${icon('doc', 16)} اطبع الورقة دي</button>
    </div>
  </div>

  ${nav}
  ${foot(office, { site, checked })}
</main>

<div class="sticky no-print">
  <div class="sticky-in">
    <span class="p"><small>الإجمالي من</small><b>${egp(total(proc, office))}</b></span>
    <a class="btn btn-gold" href="${wa(office, proc.name)}">${icon('whatsapp', 18)} خلّصها لك</a>
  </div>
</div>

<script>
(function(){
  var key='kh.docs.${proc.id}.v2', bar=document.getElementById('bar'), msg=document.getElementById('chkmsg'),
      btn=document.getElementById('wamiss'), reset=document.getElementById('chkreset'),
      HEAD=${JSON.stringify(head)}, BASE=${JSON.stringify(waBase)},
      boxes=[].slice.call(document.querySelectorAll('.chk input')), saved={};
  try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch(e){saved={};}
  function an(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
  function miss(){return boxes.filter(function(b){return !b.checked;}).map(function(b){return b.getAttribute('data-t');});}
  function paint(){
    var n=0; boxes.forEach(function(b){var on=b.checked; b.parentElement.classList.toggle('on',on); if(on)n++;});
    if(bar) bar.style.width=(boxes.length?Math.round(n/boxes.length*100):0)+'%';
    var m=miss();
    if(msg) msg.textContent = (n===0&&m.length===boxes.length)
      ? ('لسه مبدئتش. علّم على اللي جهزته، ودي بتتحفظ على جهازك بس.')
      : (m.length ? ('جاهز '+an(n)+' من '+an(boxes.length)+'، ناقصك '+an(m.length)+'.') : ('كل الأوراق جاهزة ('+an(boxes.length)+' من '+an(boxes.length)+').'));
    if(btn){
      var txt = HEAD + (m.length ? ('ناقصني: '+m.join(' · ')+'\\n') : 'كل الأوراق جاهزة.\\n') + 'الاسم:\\nالتليفون:';
      btn.href = BASE + encodeURIComponent(txt);
    }
    try{localStorage.setItem(key,JSON.stringify(saved));}catch(e){}
  }
  boxes.forEach(function(b){
    if(saved[b.id]) b.checked=true;
    b.addEventListener('change',function(){saved[b.id]=b.checked;paint();});
  });
  if(reset) reset.addEventListener('click',function(){
    saved={}; boxes.forEach(function(b){b.checked=false;}); paint();
  });
  paint();
})();
</script>`;

  return page({
    title: `${proc.name} — الأوراق والخطوات والرسوم | ${office.name}`,
    desc: `${proc.short} الأوراق المطلوبة (${ar(proc.docs.length)}) والخطوات والرسوم الحكومية مع مصدرها، وأجر المكتب. ${office.name}، ${office.area}.`,
    body,
    canonical: `${siteUrl}p/${office.slug}/${proc.id}/`,
    jsonld,
  });
}
