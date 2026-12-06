// lib/pages-pitch.mjs — صفحة العرض لأصحاب المكاتب، بالعربي والإنجليزي
import { esc, ar, icon, heroArt, page, trialNote, foot, wa, ld } from './_ui.mjs';

const guideHref = (site, office) => `${site}p/${office.slug}/`;

export function renderPitch(office, { site, siteUrl, checked, procedures, landing }) {
  const g = guideHref(site, office);
  const body = `<header class="top no-print">
  <div class="top-in">
    <a class="brand" href="${site}">
      <span class="seal">${icon('stamp', 20)}</span>
      <span><span class="brand-t">خلّصها لك</span><span class="brand-s">مواقع لمكاتب التخليص</span></span>
    </a>
    <a class="pill" href="${g}">الدليل</a>
  </div>
</header>
<main class="wrap pitch">
  ${trialNote()}
  <section class="hero">
    <span class="hero-kicker">${icon('spark', 13)} لأصحاب مكاتب التخليص</span>
    <h1>موقع لمكتبك، <em>جاهز يشتغل</em> من أول يوم</h1>
    <p>مش صفحة تعريف. دليل إجراءات كامل باسم مكتبك: أوراق ورسوم بمصدرها، حاسبة تكلفة، قائمة أوراق للعميل، ومتابعة طلب، وزرار واحد يوصل على واتسابك.</p>
  </section>

  ${heroArt}

  <h2 class="h2">اللي المكتب بياخده <span class="rule"></span></h2>
  <div class="card">
    <div class="feat">${icon('doc', 20)}<div><b>صفحة باسم مكتبك</b><span>منطقتك ومواعيدك، ولينك واحد تبعته لأي حد.</span></div></div>
    <div class="feat">${icon('wallet', 20)}<div><b>حاسبة رسوم للعميل</b><span>يختار الإجراء والسرعة وعدد النسخ، ويشوف رسم الحكومة وأجرك والإجمالي قبل ما يسأل.</span></div></div>
    <div class="feat">${icon('info', 20)}<div><b>بحث بكلام العميل</b><span>يكتب «جواز سفر» أو «فيش» ويوصّل للإجراء، من غير ما يلف في قايمة طويلة.</span></div></div>
    <div class="feat">${icon('check', 20)}<div><b>قائمة أوراق تفاعلية</b><span>يعلّم على اللي جهزه، الاختيار بيفضل معاه لو قفل الصفحة، ويبعتلك الناقص في رسالة واتساب جاهزة.</span></div></div>
    <div class="feat">${icon('clock', 20)}<div><b>متابعة طلب بكود</b><span>صفحة يدخل فيها كود الطلب ويشوف واصل لفين، بدل ما يسألك «وصل إيه».</span></div></div>
    <div class="feat">${icon('wallet', 20)}<div><b>جدول أسعار جاهز للطباعة</b><span>كل إجراء وكل فئة في ورقة واحدة تعلّقها على المكتب.</span></div></div>
    <div class="feat">${icon('shield', 20)}<div><b>مصدر لكل رقم</b><span>الرسوم الحكومية بمصدرها وتاريخ مراجعتها، ودي الحاجة اللي بتخلي العميل يثق.</span></div></div>
    <div class="feat">${icon('phone', 20)}<div><b>مكتبك لوحده</b><span>كل مكتب على صفحته ببياناته، ومفيش مكتب بيشوف بيانات مكتب تاني.</span></div></div>
  </div>

  <h2 class="h2">شوفه شغال <span class="rule"></span> <small>نموذج تجريبي</small></h2>
  <div class="tools">
    <a class="tool" href="${g}calc/">${icon('wallet', 18)} الحاسبة</a>
    <a class="tool" href="${g}prices/">${icon('doc', 18)} الأسعار</a>
    <a class="tool" href="${g}faq/">${icon('info', 18)} الأسئلة</a>
    <a class="tool" href="${g}track/">${icon('clock', 18)} المتابعة</a>
  </div>

  <h2 class="h2">إزاي تبدأ <span class="rule"></span></h2>
  <div class="card">
    <ol class="steps">
      <li>تكلمنا على واتساب وقولنا اسم المكتب والمنطقة.</li>
      <li>تقولنا الإجراءات اللي بتخلصها وأجرك في كل واحدة.</li>
      <li>نجهز صفحتك بالأسعار والأوراق، وتبعتلنا أي تعديل.</li>
      <li>تنشر اللينك في فيسبوك أو على كروت أو لافتة على باب المكتب.</li>
    </ol>
  </div>

  <h2 class="h2">وبصراحة، إيه اللي مش موجود <span class="rule"></span></h2>
  <div class="card">
    <div class="feat">${icon('info', 20)}<div><b>مفيش دفع على الصفحة</b><span>الطلب والدفع بيتفق عليهم على واتساب، ومفيش أي مبلغ بيتحصل من الموقع.</span></div></div>
    <div class="feat">${icon('info', 20)}<div><b>المتابعة بالكود لسه عرض</b><span>شكلها جاهز، لكن مفيش قاعدة بيانات مربوطة بيها لسه، ودي مكتوبة على الصفحة نفسها.</span></div></div>
    <div class="feat">${icon('info', 20)}<div><b>الأسعار والأوراق محتاجة مراجعة قبل النشر</b><span>الرسوم الحكومية بمصدرها، وأجر المكتب بيتحط بأرقامك إنت، والأوراق بتراجعها قبل ما تنشر.</span></div></div>
  </div>

  <section class="cta-card">
    <h2>ابدأ بمكتبك</h2>
    <p>الاشتراك وسعره بيتفق عليهم على واتساب، على حسب عدد الإجراءات اللي عايزها.</p>
    <div class="cta-row">
      <a class="btn btn-gold" href="${landing || ''}">${icon('whatsapp', 18)} اطلب موقع مكتبك</a>
      <a class="btn btn-ghost" href="${g}">${icon('back', 16)} شوف الدليل شغال</a>
    </div>
  </section>

  ${foot(office, { site, checked })}
</main>`;

  return page({
    title: 'خلّصها لك — مواقع لمكاتب التخليص',
    desc: 'موقع لمكتب التخليص بتاعك: دليل إجراءات وأوراق ورسوم بمصدرها، حاسبة تكلفة، قائمة أوراق للعميل، متابعة طلب، وزرار طلب يوصل على واتساب مكتبك.',
    body,
    canonical: `${siteUrl}lil-makatib/`,
  });
}

export function renderPitchEn(office, { site, siteUrl, checked, procedures, landing }) {
  const g = guideHref(site, office);
  const body = `<header class="top no-print">
  <div class="top-in">
    <a class="brand" href="${site}">
      <span class="seal">${icon('stamp', 20)}</span>
      <span><span class="brand-t">Khallesha</span><span class="brand-s">Websites for paperwork offices</span></span>
    </a>
    <a class="pill" href="${g}">The guide</a>
  </div>
</header>
<main class="wrap pitch en">
  <div class="trial no-print">${icon('info', 16)}
    <div><b>Demo office</b><span>The office, its name, address and prices are illustrative. Buttons open the demo owner's WhatsApp, not a real office.</span></div>
  </div>

  <section class="hero">
    <span class="hero-kicker">${icon('spark', 13)} For paperwork offices</span>
    <h1>A website for your office, <em>ready on day one</em></h1>
    <p>Not a business card page. A full procedure guide under your office name: documents, government fees with sources, a fee calculator, a customer checklist, order tracking, and one button that opens your WhatsApp.</p>
  </section>

  ${heroArt}

  <h2 class="h2">What the office gets <span class="rule"></span></h2>
  <div class="card">
    <div class="feat">${icon('doc', 20)}<div><b>Your own page</b><span>Your area, your hours, one link to share anywhere.</span></div></div>
    <div class="feat">${icon('wallet', 20)}<div><b>A fee calculator for customers</b><span>They pick the procedure, the speed and the number of copies, and see the government fee, your fee and the total before they ask.</span></div></div>
    <div class="feat">${icon('info', 20)}<div><b>Search in plain words</b><span>They type what they need in Arabic and land on the right procedure instead of scrolling a list.</span></div></div>
    <div class="feat">${icon('check', 20)}<div><b>An interactive document checklist</b><span>Ticks survive closing the browser, and the missing items turn into a ready WhatsApp message.</span></div></div>
    <div class="feat">${icon('clock', 20)}<div><b>Order tracking by code</b><span>A page where a customer enters the code you gave them and sees where the order stands.</span></div></div>
    <div class="feat">${icon('wallet', 20)}<div><b>A printable price list</b><span>Every procedure and every tier on one sheet you can pin at the desk.</span></div></div>
    <div class="feat">${icon('shield', 20)}<div><b>A source next to every number</b><span>Government fees carry their source and review date, which is what makes customers trust the page.</span></div></div>
    <div class="feat">${icon('phone', 20)}<div><b>One office per site</b><span>Each office has its own page and its own data. No office sees another's.</span></div></div>
  </div>

  <h2 class="h2">See it working <span class="rule"></span> <small>demo</small></h2>
  <div class="tools">
    <a class="tool" href="${g}calc/">${icon('wallet', 18)} Calculator</a>
    <a class="tool" href="${g}prices/">${icon('doc', 18)} Prices</a>
    <a class="tool" href="${g}faq/">${icon('info', 18)} FAQ</a>
    <a class="tool" href="${g}track/">${icon('clock', 18)} Tracking</a>
  </div>

  <h2 class="h2">How it starts <span class="rule"></span></h2>
  <div class="card">
    <ol class="steps">
      <li>Message us on WhatsApp with the office name and area.</li>
      <li>Send the procedures you handle and your fee for each one.</li>
      <li>We set up the page with your prices and documents, and you send any changes.</li>
      <li>Share the link on Facebook, on cards, or on a sign at your desk.</li>
    </ol>
  </div>

  <h2 class="h2">And honestly, what it does not do <span class="rule"></span></h2>
  <div class="card">
    <div class="feat">${icon('info', 20)}<div><b>No payments on the page</b><span>Orders and payment are agreed on WhatsApp. Nothing is charged from the website.</span></div></div>
    <div class="feat">${icon('info', 20)}<div><b>Tracking is a preview</b><span>The layout is built, but no database is connected to it yet, and the page says so.</span></div></div>
    <div class="feat">${icon('info', 20)}<div><b>Fees and documents need a review before launch</b><span>Government fees carry their source, your fee is your own number, and you approve the document lists.</span></div></div>
  </div>

  <section class="cta-card">
    <h2>Start with your office</h2>
    <p>The subscription and its price are agreed on WhatsApp, based on how many procedures you need.</p>
    <div class="cta-row">
      <a class="btn btn-gold" href="${landing || ''}">${icon('whatsapp', 18)} Request your office site</a>
      <a class="btn btn-ghost" href="${g}">${icon('back', 16)} See the guide</a>
    </div>
  </section>

  <footer class="foot">
    <div class="row">${icon('pin', 18)}<span>${esc(office.area)}</span></div>
    <div class="row">${icon('clock', 18)}<span>${esc(office.hours)}</span></div>
    <div class="row">${icon('whatsapp', 18)}<span>Orders go to the office WhatsApp. No app to install.</span></div>
    <div class="disc"><b>This page is not a government body.</b> Official figures were reviewed on ${esc(checked)} and each one carries its source. Fees can change and the government body's word is final. The office fee shown here is illustrative for the demo. No order or payment happens on this page.</div>
    <div class="row" style="margin-top:14px;font-size:.78rem">${icon('info', 16)}<span><a href="${site}lil-makatib/" hreflang="ar" lang="ar">النسخة العربية</a> · <a href="${g}">The guide</a></span></div>
  </footer>
</main>`;

  return page({
    title: 'Khallesha — Websites for paperwork offices',
    desc: 'A website for your paperwork office: procedure guides with sourced government fees, a fee calculator, a customer checklist, order tracking and a WhatsApp order button.',
    body,
    lang: 'en',
    dir: 'ltr',
    canonical: `${siteUrl}en/`,
  });
}
