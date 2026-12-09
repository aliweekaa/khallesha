// _pages-en.mjs — الصفحة الإنجليزية للموقع (/en/)
// مفيش ترجمة آلية: الأسماء والأوصاف الإنجليزية مكتوبة هنا، والأرقام جاية من نفس الداتا اللي بيبني منها العربي.
import { esc, num, icon, PROC_ICON, page } from './_ui.mjs';

const EN = {
  passport: ['Passport', 'Regular or expedited, at the passports office.'],
  fish: ['Criminal record certificate (fish wa tashbih)', 'Computerised online, or from the police station.'],
  car: ['Car licence renewal', 'The fee depends on engine size.'],
  driving: ['Driving licence renewal', 'A ten-year renewal, with the penalty if it lapsed.'],
  nid: ['National ID card', 'Renewal or replacement, in five speeds.'],
  birth: ['Computerised birth certificate', 'From the civil registry, a smart machine, or online.'],
  family: ['Computerised family record', 'Fully online, with clear conditions.'],
  marriage: ['Computerised marriage certificate', 'From the civil registry, or online with delivery.'],
};

const feeState = (p) => {
  const withAmt = (p.fees || []).filter((f) => !f.optional && typeof f.amount === 'number');
  if (!withAmt.length) return { state: 'unknown' };
  const official = withAmt.filter((f) => f.status === 'official');
  const pool = official.length ? official : withAmt;
  return { state: official.length ? 'official' : 'estimated', min: Math.min(...pool.map((f) => f.amount)) };
};

const feeChip = (p) => {
  const s = feeState(p);
  if (s.state === 'official') return `<span class="chip">Official fee from ${num(s.min)} EGP</span>`;
  if (s.state === 'estimated') return `<span class="chip">From ${num(s.min)} EGP, estimated</span>`;
  return `<span class="chip">Fee not confirmed yet</span>`;
};

export function enBody({ site, procs, checked, sales = true }) {
  const cards = procs.map((p) => {
    const [name, desc] = EN[p.id] || [p.title, ''];
    return `<a class="proc" href="${site}p/${p.id}/" hreflang="ar" lang="ar">
      <div class="proc-top">
        <span class="tile">${icon(PROC_ICON[p.id] || 'doc', 24)}</span>
        <span><span class="proc-name" lang="en">${esc(name)}</span><span class="proc-desc" lang="en">${esc(desc)}</span></span>
      </div>
      <div class="proc-meta">${feeChip(p)}<span class="price"><span>steps in Arabic</span></span></div>
    </a>`;
  }).join('\n');

  return `<style>
.top .navlink{color:#E3C579;border:1px solid rgba(200,162,74,.45);border-radius:999px;padding:6px 11px;line-height:1.4;font-size:.74rem;font-weight:700;text-decoration:none;white-space:nowrap}
.top .navlink:hover{background:rgba(200,162,74,.12)}
@media(max-width:359px){.top .navlink{display:none}}
</style>
<header class="top no-print en"><div class="top-in">
  <a class="brand" href="${site}en/">
    <span class="seal">${icon('doc', 20)}</span>
    <span><span class="brand-t">Khallesha</span><span class="brand-s">Paperwork guide and service</span></span>
  </a>
  <a class="navlink" href="${site}" hreflang="ar" lang="ar">العربية</a>
  <a class="pill" href="${site}calc/">Fees</a>
</div></header>
<main class="wrap en">
  <section class="hero">
    <span class="hero-kicker">${icon('shield', 13)} Independent guide, not a government body</span>
    <h1>Egyptian paperwork, <em>with numbers you can trace</em></h1>
    <p>Every procedure here is published after we read its documents and fees on an official source, or had them confirmed at an office counter, and we record the date we checked. Anything we could not confirm says so. We never put a zero where the real figure is unknown.</p>
    <div class="stats">
      <div class="stat"><b>${num(procs.length)} procedures</b><span>in the guide today</span></div>
      <div class="stat"><b>A source per fee</b><span>and a review date</span></div>
      <div class="stat"><b>Unconfirmed is not zero</b><span>we say we do not know</span></div>
    </div>
    <div class="hero-actions no-print">
      <a class="btn btn-gold" href="${site}calc/">${icon('wallet', 18)} Calculate a fee</a>
      <a class="btn btn-ghost" href="${site}order/">${icon('doc', 18)} Order a service</a>
    </div>
  </section>

  <h2 class="h2">What the guide covers <span class="rule"></span> <small>${num(procs.length)} procedures</small></h2>
  <p class="lede">Government fees only. The office fee for handling the paperwork is agreed with the office, on WhatsApp, before any work starts.</p>
  <div class="procs">${cards}</div>
  <div class="more">
    <b>Why the detail pages are in Arabic.</b> The forms, the document names and the conversation at the counter are Arabic. A translated page that gets one document name wrong sends a customer on a wasted trip, so the step-by-step pages stay in the language the counter uses. This page carries the same procedures, the same fees and the same sources.
  </div>

  <h2 class="h2">How a number gets published <span class="rule"></span></h2>
  <div class="card">
    <div class="feat">${icon('shield', 20)}<div><b>Official source</b><span>The government body's own page or a published decision, with the link and the date we read it.</span></div></div>
    <div class="feat">${icon('phone', 20)}<div><b>Office confirmation</b><span>Many fees in Egypt are only confirmed at the counter. We record who confirmed it, how, and when.</span></div></div>
    <div class="feat">${icon('info', 20)}<div><b>Three states for every figure</b><span>Official, estimated from reporting and marked as such, or unconfirmed. Unconfirmed never gets a number.</span></div></div>
    <div class="feat">${icon('clock', 20)}<div><b>Reviewed on ${esc(checked)}</b><span>Fees change by decree. Each figure carries its review date and the official body's word is final.</span></div></div>
  </div>

  ${sales ? `<h2 class="h2">For offices <span class="rule"></span></h2>
  <div class="card">
    <div class="feat">${icon('doc', 20)}<div><b>A page like this under your office name</b><span>Your procedures, your fees, the fee calculator, the document checklist, search in Arabic, and orders that land on your own WhatsApp. Monthly subscription, agreed in a conversation.</span></div></div>
    <a class="btn btn-soft" href="${site}lil-makatib/" hreflang="ar" lang="ar" style="margin-top:12px">صفحة المكاتب (بالعربي)</a>
  </div>` : ''}

  <h2 class="h2">Ordering <span class="rule"></span></h2>
  <div class="card">
    <div class="feat">${icon('whatsapp', 20)}<div><b>No payment on this site</b><span>You send the request, the office replies on WhatsApp, and payment is agreed with the office. No card details are taken here.</span></div></div>
    <div class="feat">${icon('shield', 20)}<div><b>No national ID, no document photos</b><span>The request form asks which procedure, where, and how to reach you. Nothing else.</span></div></div>
    <div class="hero-actions no-print" style="margin-top:14px">
      <a class="btn btn-gold" href="${site}order/">${icon('doc', 18)} Order a service</a>
      <a class="btn btn-soft" href="${site}how-we-verify/" hreflang="ar" lang="ar">${icon('shield', 18)} قواعد التحقق</a>
    </div>
  </div>

  <footer class="foot en">
    <div class="row">${icon('shield', 18)}<span><b>Khallesha is not a government body.</b> It is an independent guide and service, not affiliated with any government body. Figures are quoted from their sources and the official body's word is final.</span></div>
    <div class="row">${icon('clock', 18)}<span>Guide last reviewed ${esc(checked)}.</span></div>
    <div class="row">${icon('info', 18)}<span><a href="${site}" hreflang="ar" lang="ar">النسخة العربية</a> · ${sales ? `<a href="${site}lil-makatib/" hreflang="ar" lang="ar">للمكاتب</a> · ` : ''}<a href="${site}how-we-verify/" hreflang="ar" lang="ar">How we verify</a></span></div>
  </footer>
</main>`;
}

export const enPage = ({ site, procs, checked, sales = true }) => page({
  title: 'Khallesha — Egyptian paperwork guide with sourced fees',
  desc: 'Independent guide to Egyptian government paperwork: passport, criminal record, car and driving licences, national ID, birth, family and marriage certificates, with the official fee and its source.',
  body: enBody({ site, procs, checked, sales }),
  canonical: `${site}en/`,
  lang: 'en',
  dir: 'ltr',
  siteName: 'Khallesha',
  jsonld: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Khallesha',
    url: `${site}en/`,
    inLanguage: 'en',
  },
});
