// lib/pages-tools.mjs — حاسبة الرسوم، جدول الأسعار، الأسئلة الشائعة، متابعة الطلب، و404
import { esc, num, ar, egp, icon, PROC_ICON, page, topBar, trialNote, foot, wa, waText, toolsGrid, total, officeFee, minGov, ld } from './_ui.mjs';

/* ---------- حاسبة الرسوم ---------- */

export function renderCalculator(office, procedures, { off, site, checked, siteUrl }) {
  const data = procedures.map((p) => ({
    id: p.id,
    name: p.name,
    time: p.time,
    fee: officeFee(office, p),
    variants: p.variants.map((v) => ({ l: v.label, g: v.gov, n: v.note || '' })),
    extras: (p.extras || []).map((e) => e.label),
  }));
  const opts = procedures.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');

  const body = `${topBar(office, off, `${off}`, 'كل الإجراءات')}
<main class="wrap">
  ${trialNote()}
  <a class="back no-print" href="${off}">${icon('back', 16)} كل الإجراءات</a>

  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('wallet', 26)}</span><span class="tag">أرقام من الدليل، مش تقديرات</span></div>
    <h1>حاسبة الرسوم</h1>
    <p>اختار الإجراء والفئة وعدد النسخ، وشوف رسم الحكومة وأجر المكتب والإجمالي قبل ما تكلم حد.</p>
  </section>

  <div class="card">
    <div class="field">
      <label class="lab" for="proc">الإجراء</label>
      <select id="proc">${opts}</select>
    </div>
    <div class="field">
      <span class="lab">الفئة أو السرعة</span>
      <div class="seg" id="seg"></div>
    </div>
    <div class="field" style="margin-bottom:0">
      <span class="lab">عدد النسخ</span>
      <div class="step">
        <button type="button" id="minus" aria-label="نسخة أقل">−</button>
        <input id="copies" type="number" inputmode="numeric" min="1" max="20" value="1" aria-label="عدد النسخ">
        <button type="button" id="plus" aria-label="نسخة أكتر">+</button>
      </div>
      <span class="hint">النسخة الإضافية سعرها بيتحدد على حسب الجهة، والمكتب بيأكده على واتساب.</span>
    </div>
  </div>

  <div class="card brk">
    <div id="rows"></div>
    <div class="tot"><span id="totlab">الإجمالي المبدئي</span><b id="tot">—</b></div>
    <div class="more" id="meaning"><b>الرقم ده يعني إيه؟</b> رسم الحكومة للفئة اللي اخترتها + أجر المكتب، للنسخة الأولى. مش داخل فيه النسخ الإضافية ولا التصوير والمواصلات.</div>
    <div class="row-2 no-print" style="margin-top:12px">
      <a class="btn btn-gold" id="wa" href="${wa(office, 'حساب رسوم')}">${icon('whatsapp', 18)} ابعت الحساب على واتساب</a>
      <a class="btn btn-soft" id="plink" href="${off}">${icon('doc', 16)} تفاصيل الإجراء</a>
    </div>
  </div>

  <div class="warn">${icon('info', 18)}<span>الحاسبة بتحسب من نفس أرقام الدليل، وكل رقم جنبه مصدره في صفحة الإجراء. الرسوم الحكومية ممكن تتغير بقرار، وكلمة الجهة الرسمية هي النهائية. اتراجعت في ${esc(checked)}.</span></div>

  ${foot(office, { site, checked })}
</main>

<script>
(function(){
  var DATA=${JSON.stringify(data)}, OFFICE=${JSON.stringify(office.name)}, DEMO=${office.demo ? 'true' : 'false'}, PHONE=${JSON.stringify(office.phone)};
  var byId={}; DATA.forEach(function(p){byId[p.id]=p;});
  var sel=document.getElementById('proc'), seg=document.getElementById('seg'), rows=document.getElementById('rows'),
      tot=document.getElementById('tot'), totlab=document.getElementById('totlab'), waBtn=document.getElementById('wa'),
      plink=document.getElementById('plink'), cp=document.getElementById('copies'), meaning=document.getElementById('meaning');
  var vi=0;
  function an(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
  function fm(n){return Number(n).toLocaleString('en-US');}
  function copies(){var n=parseInt(cp.value,10); if(!(n>0))n=1; if(n>20)n=20; cp.value=n; return n;}
  function renderSeg(){
    var p=byId[sel.value]; vi=0;
    seg.innerHTML=p.variants.map(function(v,i){
      return '<label class="'+(i===0?'on':'')+'"><input type="radio" name="v" value="'+i+'"'+(i===0?' checked':'')+'>'+
        '<b>'+v.l+'</b><span>'+(v.n?v.n:fm(v.g)+' جنيه رسم حكومة')+'</span></label>';
    }).join('');
    [].slice.call(seg.querySelectorAll('input')).forEach(function(r){
      r.addEventListener('change',function(){
        vi=+r.value;
        [].slice.call(seg.querySelectorAll('label')).forEach(function(l,i){l.classList.toggle('on',i===vi);});
        calc();
      });
    });
  }
  function calc(){
    var p=byId[sel.value], v=p.variants[vi]||p.variants[0], n=copies(), extra=n-1, sum=v.g+p.fee;
    var html='<div class="fee"><span class="lbl">رسم الحكومة<small>'+v.l+'</small></span><span class="val">'+fm(v.g)+' جنيه</span></div>'+
      '<div class="fee"><span class="lbl">أجر '+OFFICE+'<small>سعر توضيحي للنموذج، مرة واحدة</small></span><span class="val">'+fm(p.fee)+' جنيه</span></div>';
    if(extra>0) html+='<div class="fee ghost"><span class="lbl">نسخ إضافية ('+an(extra)+')</span><span class="val">يتفق عليها مع المكتب</span></div>';
    rows.innerHTML=html;
    tot.innerHTML=fm(sum)+' جنيه'+(extra>0?'<small>+ سعر '+an(extra)+' نسخة إضافية</small>':'<small>للنسخة الأولى</small>');
    totlab.textContent = extra>0 ? 'الإجمالي المبدئي للنسخة الأولى' : 'الإجمالي المبدئي';
    var txt='طلب جديد ('+OFFICE+(DEMO?' - نموذج تجريبي':'')+')\\nالخدمة: '+p.name+'\\nالفئة: '+v.l+'\\nعدد النسخ: '+n+
      '\\nالإجمالي المبدئي: '+fm(sum)+' جنيه (رسم حكومة '+fm(v.g)+' + أجر مكتب '+fm(p.fee)+')';
    if(extra>0) txt+='\\nمحتاج '+an(extra)+' نسخة إضافية، عايز أعرف سعرها.';
    txt+='\\nالاسم:\\nالتليفون:';
    waBtn.href='https://wa.me/'+PHONE+'?text='+encodeURIComponent(txt);
    plink.href='../'+p.id+'/';
  }
  sel.addEventListener('change',function(){renderSeg();calc();});
  document.getElementById('minus').addEventListener('click',function(){cp.value=Math.max(1,copies()-1);calc();});
  document.getElementById('plus').addEventListener('click',function(){cp.value=Math.min(20,copies()+1);calc();});
  cp.addEventListener('input',calc);
  var pre=(location.search.match(/[?&]p=([a-z0-9-]+)/)||[])[1];
  if(pre&&byId[pre]) sel.value=pre;
  renderSeg();calc();
})();
</script>`;

  return page({
    title: `حاسبة الرسوم — ${office.name}`,
    desc: `احسب رسم الحكومة وأجر المكتب لأي إجراء قبل ما تتحرك: اختار الإجراء والفئة وعدد النسخ. أرقام من الدليل بمصدرها. ${office.name}.`,
    body,
    canonical: `${siteUrl}p/${office.slug}/calc/`,
  });
}

/* ---------- جدول الأسعار ---------- */

export function renderPrices(office, procedures, { off, site, checked, siteUrl }) {
  const rows = procedures.map((p) => {
    const fee = officeFee(office, p);
    return p.variants.map((v, i) => `<tr>
      ${i === 0 ? `<td class="pn" rowspan="${p.variants.length}"><a href="${off}${p.id}/">${esc(p.name)}</a><small>أجر المكتب ${num(fee)} جنيه</small></td>` : ''}
      <td class="g">${esc(v.label)}${v.note ? `<br><small>${esc(v.note)}</small>` : ''}</td>
      <td class="n">${num(v.gov)}</td>
      <td class="n">${num(v.gov + fee)}</td>
    </tr>`).join('\n');
  }).join('\n');

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `جدول أسعار ${office.name}`,
    numberOfItems: procedures.length,
    itemListElement: procedures.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Service',
        name: p.name,
        offers: p.variants.map((v) => ({ '@type': 'Offer', name: v.label, price: v.gov + officeFee(office, p), priceCurrency: 'EGP' })),
      },
    })),
  };

  const body = `${topBar(office, off, `${off}`, 'كل الإجراءات')}
<main class="wrap">
  ${trialNote()}
  <a class="back no-print" href="${off}">${icon('back', 16)} كل الإجراءات</a>
  <div class="print-h">${esc(office.name)} — جدول الأسعار · اتراجع في ${esc(checked)}</div>

  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('doc', 26)}</span><span class="tag">${ar(procedures.length)} إجراءات · ${ar(procedures.reduce((a, p) => a + p.variants.length, 0))} فئة</span></div>
    <h1>جدول الأسعار الكامل</h1>
    <p>كل إجراء وكل فئة، برسم الحكومة وأجر المكتب والإجمالي في سطر واحد. اطبعه وعلّقه على مكتبك.</p>
  </section>

  <div class="tw" style="margin-top:12px">
    <table class="tbl">
      <thead><tr><th>الإجراء</th><th>الفئة</th><th>رسم الحكومة</th><th>الإجمالي</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>
  </div>

  <div class="more" style="margin-top:12px"><b>اقرا الرقم إزاي:</b> رسم الحكومة مأخوذ من المصدر المكتوب في صفحة كل إجراء، وأجر المكتب مكتوب تحت اسم كل إجراء وهو سعر توضيحي للنموذج. الإجمالي = رسم الحكومة + أجر المكتب، ومش داخل فيه التصوير والمواصلات وأي رسوم إضافية مكتوبة في صفحة الإجراء.</div>

  <div class="row-2 no-print" style="margin-top:12px">
    <button class="btn btn-gold" type="button" onclick="window.print()">${icon('doc', 18)} اطبع الجدول</button>
    <a class="btn btn-soft" href="${off}calc/">${icon('wallet', 18)} حاسبة الرسوم</a>
  </div>

  ${foot(office, { site, checked })}
</main>`;

  return page({
    title: `جدول أسعار كل الإجراءات — ${office.name}`,
    desc: `جدول كامل برسم الحكومة وأجر المكتب والإجمالي لكل إجراء وكل فئة (${ar(procedures.length)} إجراءات)، جاهز للطباعة. ${office.name}، ${office.area}.`,
    body,
    canonical: `${siteUrl}p/${office.slug}/prices/`,
    jsonld,
  });
}

/* ---------- الأسئلة الشائعة ---------- */

export function renderFaq(office, procedures, faq, { off, site, checked, siteUrl }) {
  const items = faq.map((f) => `<details class="q"><summary>${esc(f.q)}</summary><div class="a">${f.a}</div></details>`).join('\n');
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: String(f.a).replace(/<[^>]+>/g, '') },
    })),
  };

  const times = procedures.map((p) => `<div class="dur"><b>${esc(p.name)}</b><span>${esc(p.time)}</span></div>`).join('\n');

  const body = `${topBar(office, off, `${off}`, 'كل الإجراءات')}
<main class="wrap">
  ${trialNote()}
  <a class="back no-print" href="${off}">${icon('back', 16)} كل الإجراءات</a>

  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('info', 26)}</span><span class="tag">إجابات من غير لف ودوران</span></div>
    <h1>أسئلة شائعة</h1>
    <p>أكتر اللي بيتسأل: المدة، واللي بيوقف الطلب، وهل الرسوم ثابتة.</p>
  </section>

  <div style="margin-top:14px">
${items}
  </div>

  <h2 class="h2">المدة لكل إجراء <span class="rule"></span></h2>
  <div class="card">
${times}
  </div>

  <section class="cta-card">
    <h2>سؤالك مش هنا؟</h2>
    <p>ابعت على واتساب المكتب، وهنرد عليك بنفس الأرقام اللي في الدليل.</p>
    <div class="cta-row">
      <a class="btn btn-gold" href="${wa(office, 'استفسار')}">${icon('whatsapp', 18)} اسأل على واتساب</a>
      <a class="btn btn-ghost" href="${off}prices/">${icon('doc', 18)} جدول الأسعار</a>
    </div>
  </section>

  ${foot(office, { site, checked })}
</main>`;

  return page({
    title: `أسئلة شائعة — ${office.name}`,
    desc: `كم يستغرق الإجراء؟ إيه اللي بيوقف الطلب؟ هل الرسوم ثابتة؟ إجابات واضحة عن خدمات ${office.name}.`,
    body,
    canonical: `${siteUrl}p/${office.slug}/faq/`,
    jsonld,
  });
}

/* ---------- متابعة طلب بكود ---------- */

export function renderTrack(office, { off, site, checked, siteUrl }) {
  const body = `${topBar(office, off, `${off}`, 'كل الإجراءات')}
<main class="wrap">
  ${trialNote()}
  <a class="back no-print" href="${off}">${icon('back', 16)} كل الإجراءات</a>

  <section class="p-hero">
    <div class="p-hero-top"><span class="tile">${icon('clock', 26)}</span><span class="tag"><span class="badge">عرض تجريبي</span></span></div>
    <h1>متابعة طلب بكود</h1>
    <p>دي صفحة بتوريك شكل المتابعة: تدخل الكود اللي وصلك من المكتب، وتشوف طلبك واصل لفين.</p>
  </section>

  <div class="warn" style="margin-top:12px">${icon('shield', 18)}<span><b>بصراحة:</b> الصفحة دي عرض تجريبي لشكل المتابعة. مفيش قاعدة بيانات مربوطة بيها لسه، فالكود مش بيتحقق منه ومفيش بيانات حقيقية بتظهر. الكود الحقيقي والمتابعة بتيجوا على واتساب المكتب.</span></div>

  <div class="card no-print">
    <div class="field" style="margin-bottom:10px">
      <label class="lab" for="code">كود الطلب</label>
      <input id="code" type="text" inputmode="text" autocomplete="off" placeholder="مثال: NR-1042" style="width:100%;font:inherit;font-size:.95rem;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:#fff;color:var(--ink)">
      <span class="hint">الكود بيوصلك على واتساب من المكتب أول ما يستلم طلبك.</span>
    </div>
    <button class="btn btn-gold" id="go" type="button">${icon('clock', 18)} اعرض حالة الطلب</button>
    <a class="btn btn-soft" id="wa" style="margin-top:8px" href="${wa(office, 'استفسار عن حالة طلب')}">${icon('whatsapp', 18)} اسأل على واتساب بدل الكود</a>
  </div>

  <div class="card" id="res" hidden>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
      <b style="color:var(--navy);font-size:1rem">طلب <span class="code" id="shown"></span></b>
      <span class="badge">عرض تجريبي</span>
    </div>
    <p class="src" style="margin:0 0 6px">الحالة: قيد التقديم للجهة · آخر تحديث: النهارده</p>
    <ol class="tl">
      <li class="done"><b>استلمنا الطلب</b><small>الأوراق وصلت للمكتب واتفتحت.</small></li>
      <li class="done"><b>مراجعة الأوراق</b><small>المراجعة خلصت، ومفيش ناقص.</small></li>
      <li class="now"><b>قيد التقديم للجهة</b><small>الطلب اتقدم، ومستنيين رد الجهة.</small></li>
      <li><b>جاهز للاستلام</b><small>هنبعتلك رسالة على واتساب أول ما يبقى جاهز.</small></li>
    </ol>
    <div class="more" style="margin-top:14px"><b>فاكر:</b> الخطوات دي شكل توضيحي، مش طلب حقيقي. لمتابعة حقيقية كلّم المكتب على واتساب بالكود اللي معاك.</div>
  </div>

  <div class="warn no-print" style="background:#fff;border-color:var(--line);color:#3D4759">${icon('info', 18)}<span>الورق اللي في الدليل ده عرض عام، والجهة الحكومية هي اللي بتقول الكلمة الأخيرة. اتراجع في ${esc(checked)}.</span></div>

  ${foot(office, { site, checked })}
</main>

<script>
(function(){
  var code=document.getElementById('code'), res=document.getElementById('res'), shown=document.getElementById('shown'),
      go=document.getElementById('go'), waBtn=document.getElementById('wa');
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function run(){
    var v=(code.value||'').trim();
    if(!v){ code.focus(); code.style.borderColor='#B08C33'; return; }
    code.style.borderColor='';
    shown.textContent=v;
    res.hidden=false;
    waBtn.href='https://wa.me/'+${JSON.stringify(office.phone)}+'?text='+encodeURIComponent('استفسار عن حالة طلب\\nكود الطلب: '+v);
    res.scrollIntoView({behavior:'smooth',block:'start'});
  }
  go.addEventListener('click',run);
  code.addEventListener('keydown',function(e){if(e.key==='Enter')run();});
})();
</script>`;

  return page({
    title: `متابعة طلب بكود — ${office.name}`,
    desc: `ادخل كود الطلب وشوف طلبك واصل لفين. صفحة عرض تجريبي لشكل المتابعة، والمتابعة الحقيقية على واتساب ${office.name}.`,
    body,
    canonical: `${siteUrl}p/${office.slug}/track/`,
  });
}

/* ---------- 404 ---------- */

export function render404(office, procedures, { off, site, checked }) {
  const links = procedures.slice(0, 6).map((p) => `<a class="proc" href="${off}${p.id}/">
    <div class="proc-top"><span class="tile">${icon(PROC_ICON[p.id] || 'doc', 24)}</span>
    <span><span class="proc-name">${esc(p.name)}</span><span class="proc-desc">${esc(p.short)}</span></span></div>
  </a>`).join('\n');

  const body = `${topBar(office, off, `${off}`, 'كل الإجراءات')}
<main class="wrap">
  <section class="p-hero" style="text-align:center">
    <div style="font-size:2.4rem;font-weight:700;color:var(--gold2);line-height:1">٤٠٤</div>
    <h1 style="margin-top:6px">الصفحة دي مش موجودة</h1>
    <p>يمكن اللينك قديم أو فيه حرف غلط. الدليل كله لسه شغال من هنا.</p>
    <div class="row-2" style="margin-top:14px;justify-content:center">
      <a class="btn btn-gold" href="${off}">${icon('back', 16)} كل الإجراءات</a>
      <a class="btn btn-soft" href="${off}calc/">${icon('wallet', 16)} حاسبة الرسوم</a>
    </div>
  </section>
  <h2 class="h2">ممكن تكون بتدور على <span class="rule"></span></h2>
  <div class="procs">
${links}
  </div>
  ${foot(office, { site, checked })}
</main>`;

  return page({
    title: `الصفحة مش موجودة — ${office.name}`,
    desc: 'الصفحة اللي بتدور عليها مش موجودة. ارجع لدليل الإجراءات والرسوم.',
    body,
    canonical: '',
  });
}
