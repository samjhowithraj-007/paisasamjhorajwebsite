/* Paisa Samjho Raj (www.paisasamjhoraj.com): Books store, book pages, email-code login and account (25 Nov 2026).
   Same shape as the Tech site Books store (cart.js + Dodo checkout via the Worker, Supabase email code), Paisa theme.
   English only. Prices are display-only and must match the Dodo products (Dodo adds tax on top).
   Rules: financial education only, no promised returns, no discount codes on the site, book PDFs never in this repo (only the free sample).
   Exposes window.PSRBOOKS.route(page, id, query) -> {html, title}. Loaded before app.js; uses BOOK, SHOP, LANG and openSample from app.js at call time. */
(function () {
  // Turn on only when Raj has made the Dodo product, the Worker knows it and accepts this site, and Raj says yes.
  const CART_LIVE = true;   // localhost test: ?cart=1
  const AUTH = { supabaseUrl: "https://vnktvgiordacnyxbwaae.supabase.co", anonKey: "sb_publishable_e4fMGkoBfVsvvWudF9JTsQ_iWj-l8iT" };   // public key, same account system as techsamjhoraj.com
  const K_USER = "psr-user", K_SESS = "psr-session";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const user = () => { const u = get(K_USER, null); return u && u.email ? u : null; };

  const PG = "img/book/pages/";
  const BOOKS = [
    { id: "money-book-1", status: "live", fam: "family", price: 249,
      eds: [{ k: "en", label: "English", cart: "paisa-book-1-en", price: 249, sample: "en", cover: "img/book/cover-en.jpg?v=4" },
            { k: "hi", label: "Hindi", cart: "paisa-book-1-hi", price: 249, sample: "hindi", cover: "img/book/cover-hindi.jpg?v=2" }],
      title: "Money Made Simple: From Salary to Savings", short: "Money Book 1", pill: "English · Hindi",
      cover: "img/book/book-3d-en.jpg?v=2", w: 388, h: 520,
      meta: "PDF · 174 pages (English) · 172 pages (Hindi) · 20 chapters",
      blurb: "A money book for Indian families. Follow the Verma family through 20 chapters: the rule, worked rupee examples, real money mistakes, practice with answers, a worksheet and a free calculator in every chapter.",
      more: "Each edition is a separate PDF, so pick English, Hindi or both. The Verma family is fictional and every number is an example to redo with your own. Financial education, not advice.",
      gallery: [["img/book/cover-en.jpg?v=4", "Money Made Simple: From Salary to Savings, English edition cover"], ["img/book/cover-hindi.jpg?v=2", "Paisa Samjho, Hindi edition cover"], [PG + "paisa-a4-en-p2.webp", "Chapter 1 opening page, English"], [PG + "paisa-a4-en-p4.webp", "A worked example page, English"], [PG + "paisa-a4-hindi-p2.webp", "Chapter 1 opening page, Hindi edition"]],
      pills: ["20 chapters, A4 PDF", "Worked rupee examples", "Free sample: chapters 1 to 3", "English and Hindi"],
      why: [["The Verma family", "One fictional family from Lucknow, so every idea is a real-life rupee example and not a lecture."], ["Rule, example, mistake", "Each chapter gives the rule, worked examples and the real mistakes families make, with a better habit."], ["Practice with answers", "Do the practice page first, then check the answers at the back."], ["A worksheet and a calculator", "Fill the worksheet in pencil, then try the free calculator on this site."]],
      who: ["Salaried families who reach the 25th with an empty account", "Couples starting a first family budget", "First-time savers who want plain words, not jargon", "Parents who want to talk money with the family", "Anyone who wants to learn before choosing any product"],
      learn: ["Where the salary goes, with a 30-day expense log and 3 jars", "Needs, wants and social pressure", "Whether 50-30-20 fits your family", "Inflation and why savings must grow", "How big an emergency fund should be, and where to keep it", "Health and term insurance basics", "Credit card minimum due, EMIs and which loan to repay first", "UPI fraud and 20 rules for a family money plan"],
      details: [["Title", "Money Made Simple: From Salary to Savings"], ["Author", "Pragya Raj"], ["Language", "English and Hindi, as separate PDFs"], ["Format", "PDF, instant download"], ["Pages", "174 (English), 172 (Hindi)"], ["Page size", "A4"], ["Chapters", "20"], ["Free sample", "Chapters 1 to 3, in English and Hindi"]],
      stats: [["20", "chapters"], ["174", "pages in English"], ["2", "editions"]],
      levels: [["Basic", [["Where does the salary go?", 6], ["Need, want or pressure?", 15], ["Does 50-30-20 fit your family?", 24], ["Diwali doesn't come \"suddenly\"", 32], ["Inflation: the silent thief", 40], ["The salary went up. Why didn't the savings?", 48], ["The 15-minute money meeting", 56]]],
               ["Intermediate", [["The family report card: net worth", 64], ["How big should the emergency fund be?", 72], ["How to save your first ₹50,000", 80], ["Where to keep the emergency money", 88], ["Is the company health insurance enough?", 95], ["How much term insurance?", 102], ["Keep insurance and investment separate", 110]]],
               ["Expert", [["The credit card minimum due is a trap", 117], ["Three loans: which one first?", 125], ["Is no-cost EMI really free?", 133], ["The repo rate went up: same EMI, longer loan?", 140], ["UPI fraud: 5 mistakes", 148], ["20 rules, 1 family plan", 155]]]],
      pages: [[PG + "paisa-a4-en-p2.webp", "Chapter opener", "Chapter 1, English: what you will learn"], [PG + "paisa-a4-en-p3.webp", "The Verma family story", "Chapter 1, English"], [PG + "paisa-a4-en-p4.webp", "A worked example", "Chapter 1: the 3 jars with rupee sums"], [PG + "paisa-a4-hindi-p3.webp", "Hindi edition", "Chapter 1 in Hindi: the Verma family story"]],
      faq: [["Which language should I pick?", "Money Book 1 comes in English and Hindi. Each is a separate PDF with the same 20 chapters, so pick the one you read easiest, or both."], ["Can I read a free preview first?", "Yes. Chapters 1 to 3 are free, in English and Hindi. Use the Read free buttons on this page."], ["Will this make me rich or promise returns?", "No. It is financial education, not advice. The numbers are examples with a fictional family, and nothing here is a promise of returns."], ["What do I get after paying?", "A PDF ebook. The download link is shown after payment and also sent to your email. Nothing is printed or shipped."], ["Something wrong with my copy?", "If the file does not arrive or does not open, write to us within 7 days. See the <a href=\"refund.html\">refund policy</a>."]],
      sample: true },
    { id: "kauri-pocket-money", status: "soon", fam: "kids", title: "Kauri's Pocket Money Adventure", short: "For kids", pill: "Ages 9–13",
      cover: "img/book/kauri-pocket-money.jpg", w: 600, h: 600, meta: "Kids' money book · ages 9 to 13 · English",
      blurb: "A story book for kids about pocket money: three jars, saving for something special and smart choices, with Kauri as the guide.",
      gallery: [["img/book/kauri-pocket-money.jpg", "Kauri's Pocket Money Adventure, book art"]], pills: ["Ages 9 to 13", "Story format", "English edition"] },
    { id: "kauri-levels-up", status: "soon", fam: "kids", title: "Kauri Levels Up: Money Smarts for Teens", short: "For teens", pill: "Teens",
      cover: "img/gullak3d/read.webp", w: 128, h: 128, icon: true, meta: "Teen money book · English",
      blurb: "Kauri is back for teens: first earnings, UPI and online spending, saving goals and avoiding money traps.",
      gallery: [["img/gullak3d/read.webp", "Gullak Bhai reading, placeholder art while the cover is made"]], pills: ["For teens", "UPI and online spending", "English edition"] }
  ];
  const find = id => BOOKS.find(b => b.id === id);
  const canCart = () => !!window.Cart;   // the cart always works; CART_LIVE only decides whether checkout is open
  window.CART_LIVE = CART_LIVE;

  /* Buy buttons. While checkout is off, the cart still collects items and the drawer sends people to Gumroad. */
  function buyBtns(b, big) {
    if (b.status !== "live") return `<span class="bk-btn" aria-disabled="true">Coming soon</span>`;
    if (canCart()) return b.eds.map((e, i) => `<button type="button" class="bk-btn${i ? "" : " pri"}" data-bk-cart="${e.cart}" aria-label="Add ${e.label} edition to cart, ₹${e.price}">${big ? "Add " : "+ "}${e.label} · ₹${e.price}</button>`).join("");
    return `<a class="bk-btn pri" href="#books/${b.id}">See the book and buy</a>`;   // only if the cart script failed to load
  }
  const gumNote = () => "";

  function card(b) {
    const stage = b.icon ? `<img class="ic" src="${b.cover}" alt="" width="${b.w}" height="${b.h}" loading="lazy">` : `<img class="cv" src="${b.cover}" alt="${esc(b.title)} book cover" width="${b.w}" height="${b.h}" loading="lazy">`;
    return `<article class="bk-card" data-cats="${b.fam}"><div class="bk-stage${b.icon ? " gold" : ""}"><span class="bk-pill">${esc(b.pill)}</span><span class="bk-badge">${b.status === "live" ? "Out now" : "Coming soon"}</span>${stage}</div>
      <div class="bk-body"><h3><a href="#books/${b.id}">${esc(b.title)}</a></h3><p class="bk-meta">${esc(b.meta)}</p>
      ${b.status === "live" ? `<div class="bk-price"><b>₹${b.price}</b><span>per edition · plus tax at checkout</span></div>` : `<div class="bk-price"><span>Price announced at launch</span></div>`}
      <div class="bk-btns" style="display:grid;grid-template-columns:${b.status === "live" ? "1fr 1fr" : "1fr"};gap:8px">${buyBtns(b)}</div>
      ${b.sample ? `<div class="bk-links"><a class="bk-link" href="#books/${b.id}">Read the free sample →</a></div>` : ""}</div></article>`;
  }
  function sheetCard(x) {
    return `<article class="bk-card" data-cats="sheets"><div class="bk-stage gold"><span class="bk-pill">${esc(x.tag)}</span><img class="ic" src="img/gullak3d/${x.pose}.webp" alt="" width="128" height="128" loading="lazy"></div>
      <div class="bk-body"><h3>${x.cart && canCart() ? esc(x.title) : `<a href="${x.link}" target="_blank" rel="noopener">${esc(x.title)}</a>`}</h3><p class="bk-meta">${esc(x.sub)}</p>
      <div class="bk-price"><b>₹${x.price}</b><span>${x.cart && canCart() ? "plus tax at checkout" : "sold on Gumroad"}</span></div>${x.cart && canCart() ? `<button type="button" class="bk-btn pri" data-bk-cart="${x.cart}">Add to cart · ₹${x.price}</button>` : `<a class="bk-btn pri" href="${x.link}" target="_blank" rel="noopener">${esc(x.cta)} ↗</a>`}</div></article>`;
  }
  function store() {
    const sheets = typeof SHOP !== "undefined" ? SHOP : [];
    const B = BOOKS[0];
    return `<div class="bk" id="bk-top">
      <div class="hm-hero"><div class="hm-copy"><div class="bk-eyebrow">Books by Raj</div><h1>Money books for Indian families, in <em>plain words.</em></h1>
        <p class="bk-lead">Follow the Verma family from the salary credit to a family plan. Worked rupee examples, real mistakes and practice with answers, in English and Hindi. Read the first chapters free before you buy.</p>
        <div class="bk-btns"><a class="bk-btn pri" href="#bk-lib" data-bk-go="bk-lib">Shop all books →</a><a class="bk-btn" href="#books/${B.id}">See inside Money Book 1</a></div>
        <ul class="hm-facts"><li><b>Instant</b> PDF download</li><li><b>Free</b> sample chapters</li><li><b>English</b> and <b>Hindi</b></li></ul></div>
        <div class="hm-art hm-pic"><img src="img/book/hero-paisa-books.webp?v=3" alt="Money Made Simple: Money Book 1 in English and Hindi, with the back cover" width="1600" height="1200" fetchpriority="high"></div></div>
      <section class="hm-trust" aria-label="Why buy here"><div><b>Instant download</b><span>Ebooks, nothing is shipped</span></div><div><b>Free previews</b><span>Read chapters 1 to 3 first</span></div><div><b>Your own numbers</b><span>Examples you redo for your family</span></div><div><b>Secure checkout</b><span>Payments by Dodo Payments</span></div></section>
      <section aria-labelledby="hm-g"><div class="bk-eyebrow">Pick a goal</div><h2 id="hm-g">What do you want to do?</h2>
        <div class="hm-gcards"><a class="hm-g" href="#bk-lib" data-bk-tab="family"><b>Fix the family budget</b><span>Salary, jars, emergency fund, insurance and loans.</span><i>Money Book 1 →</i></a><a class="hm-g" href="#bk-lib" data-bk-tab="kids"><b>Teach kids and teens</b><span>Pocket money and first earnings with Kauri, coming soon.</span><i>See the kids books →</i></a>${sheets.length ? `<a class="hm-g" href="#bk-lib" data-bk-tab="sheets"><b>Track it in a sheet</b><span>Ready-made Excel and Google Sheets files.</span><i>See the sheets →</i></a>` : ""}</div></section>
      <section id="bk-lib" aria-labelledby="bk-l"><div class="bk-libhead"><div><div class="bk-eyebrow">Our books</div><h2 id="bk-l">Every book, one shelf.</h2></div>
        <div class="bk-tabs" role="tablist" aria-label="Filter books">${[["all", "All"], ["family", "Family money"], ["kids", "Kids and teens"]].concat(sheets.length ? [["sheets", "Sheets"]] : []).map((t, i) => `<button type="button" class="bk-tab" role="tab" data-tab="${t[0]}" aria-selected="${i === 0}">${t[1]}</button>`).join("")}</div></div>
        <div class="bk-grid" id="bk-grid">${BOOKS.map(card).join("")}${sheets.map(sheetCard).join("")}</div>
        ${gumNote(B)}<p class="bk-note" style="margin-top:8px">Prices are in rupees, plus tax at checkout. Technology and exam books are on <a href="https://www.techsamjhoraj.com/#shop">our Tech site</a> and <a href="https://www.dimaagdada.com/reasoning-puzzles/">Dimaag Dada</a>.</p></section>
      <section aria-labelledby="bk-sets"><div class="bk-eyebrow">Sets</div><h2 id="bk-sets">Both editions together</h2>
        <div class="bk-set" style="margin-top:12px"><div class="im" aria-hidden="true"><img src="img/book/cover-en.jpg?v=4" alt="" width="60" height="85"><img src="img/book/cover-hindi.jpg?v=2" alt="" width="60" height="85"></div>
          <div class="tx"><h3>Money Book 1: English + Hindi</h3><p>Both PDFs, English and Hindi, in one purchase, plus tax at checkout.</p><div class="pr"><b>₹399</b> <span class="bk-note">for both editions, plus tax</span></div>${canCart() ? `<button type="button" class="bk-btn pri" data-bk-cart="money-bundle">Add both to cart · ₹399</button>` : `<a class="bk-btn pri" href="#books/money-book-1">See the book and buy</a>`}</div></div></section>
      <section aria-labelledby="bk-i"><h2 id="bk-i">Real pages from Money Book 1</h2><p class="bk-lead" style="margin:6px 0 0">Pages from the free sample. Swipe to see more.</p>
        <div class="bk-pages" role="list">${B.pages.map(g => `<figure role="listitem"><img src="${g[0]}" alt="${esc(g[1])}" width="642" height="909" loading="lazy"><figcaption><b>${esc(g[1])}</b> ${esc(g[2])}</figcaption></figure>`).join("")}</div>
        <div class="bk-btns" style="margin-top:8px"><button class="bk-btn" type="button" onclick="openSample('en')">Read free: English</button><button class="bk-btn" type="button" onclick="openSample('hindi')">Read free: Hindi</button></div></section>
      <section aria-labelledby="bk-w"><h2 id="bk-w">Why our books</h2><ul class="bk-ticks"><li>Plain words and one family you can picture</li><li>Every sum uses rupees, and you redo it with your own numbers</li><li>A free sample of chapters 1 to 3 before you pay</li><li>Written by Raj, a technology architect with 20 years of experience</li></ul></section>
      ${faq()}
      <p class="bk-disc">Financial education only, not advice. No product tips and no promised returns. ${CART_LIVE ? "Checkout is by Dodo Payments and needs a free login; tax is added on the payment page. We never see your card or UPI details." : "Checkout on this site opens soon; until then payment is on Gumroad. We never see your card or UPI details."}</p></div>`;
  }
  function faq(list) {
    list = list || [["What do I get after paying?", "A PDF ebook. The download link is shown after payment and also sent to your email. Nothing is printed or shipped."],
      ["Why do I need to log in?", CART_LIVE ? "So your download goes to an email you have confirmed. Register or log in with your email and a 6-digit code; no password." : "Checkout on this site opens soon and will ask you to register or log in with your email (a 6-digit code, no password). Buying on Gumroad today needs no login."],
      ["Which languages?", "Money Book 1 comes in English and Hindi (Hindi). Each edition is a separate PDF; pick the one you want, or both."],
      ["Refunds?", "If the file does not arrive or does not open, write to us within 7 days. See the <a href=\"refund.html\">refund policy</a>."]];
    return `<section class="bk-faq" aria-labelledby="bk-f"><h2 id="bk-f" style="margin-bottom:12px">Questions</h2>${list.map(q => `<details><summary>${esc(q[0])}</summary><p>${/<a /.test(q[1]) ? q[1] : esc(q[1])}</p></details>`).join("")}</section>`;
  }
  function page(b) {
    const live = b.status === "live", g = b.gallery;
    const imgs = g.map((x, i) => `<img src="${x[0]}" alt="${esc(x[1])}" ${i ? 'loading="lazy"' : ""} decoding="async">`).join("");
    const nav = g.length > 1 ? `<button type="button" class="pp-arrow l" data-pp-nav="-1" disabled aria-label="Previous picture">‹</button><button type="button" class="pp-arrow r" data-pp-nav="1" aria-label="Next picture">›</button>` : "";
    const price = live ? `<div class="pp-price"><b>₹${b.price}</b><span>per edition · plus tax at checkout</span></div>` : `<div class="pp-price"><span class="pp-soon">Price announced at launch</span></div>`;
    const rows = live ? b.eds.map((e, i) => `<label class="pp-row"><input type="checkbox" data-pp-pick="${e.cart}" ${i ? "" : "checked"}><img src="${e.cover}" alt="" width="40" height="52" loading="lazy"><span class="t">${esc(b.short)}: ${esc(e.label)}</span><span class="p">₹${e.price}</span></label>`).join("") : "";
    const others = BOOKS.filter(x => x.id !== b.id);
    const chap = b.levels ? `<section aria-labelledby="pp-ch"><h2 id="pp-ch">Inside the book: 20 chapters</h2><p class="bk-note" style="margin-top:6px">Page numbers are for the English edition.</p><ol class="pp-chs" style="margin-top:12px">${b.levels.map(l => `<li class="lvl">${l[0]}</li>` + l[1].map(c => `<li><small>p.${c[1]}</small>${esc(c[0])}</li>`).join("")).join("")}</ol></section>` : "";
    return `<div class="bk bk-has-sticky pp">
      <p class="bk-note"><a class="bk-link" href="#books">← All books</a></p>
      <section class="pp-hero"><div class="pp-left"><div class="pp-gal"><span class="pp-badge">${live ? "Out now" : "Coming soon"}</span><div class="pp-track" tabindex="0" aria-label="Book pictures">${imgs}</div>${nav}${g.length > 1 ? `<span class="pp-count" id="pp-count">1 / ${g.length}</span>` : ""}</div>
        ${g.length > 1 ? `<div class="pp-thumbs" role="tablist" aria-label="All pictures">${g.map((x, i) => `<button type="button" class="pp-th" data-pp-th="${i}" aria-label="Show ${esc(x[1])}" aria-selected="${i === 0}"><img src="${x[0]}" alt="" width="58" height="72" loading="lazy"></button>`).join("")}</div>` : ""}</div>
        <div class="pp-info"><div class="bk-eyebrow">E-book · by Raj · ${esc(b.short)}</div><h1>${esc(b.title)}</h1>${price}
          <p class="pp-desc">${esc(b.blurb)}</p>${b.more ? `<details class="pp-more"><summary>View more</summary><p>${esc(b.more)}</p></details>` : ""}
          <ul class="pp-pills">${b.pills.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          <div class="bk-btns" id="pp-cta">${buyBtns(b, true)}</div>${gumNote(b)}
          ${b.sample ? `<div class="bk-btns">${b.eds.map(e => `<button class="bk-btn" type="button" onclick="openSample('${e.sample}')">Read free: ${e.label}</button>`).join("")}</div><p class="bk-note">Free sample: chapters 1 to 3. Or download the PDF: <a href="books/paisa-samjho-sample-en.pdf" download>English</a> · <a href="books/paisa-samjho-sample-hindi.pdf" download>Hindi</a></p>` : ""}
          <p class="bk-note">Ebook: nothing is printed or shipped. Financial education, not advice. No promised returns.</p></div></section>
      ${live ? `<section class="pp-pick" aria-labelledby="pp-h"><h2 id="pp-h">Choose your editions</h2><p class="bk-lead" style="margin:6px 0 12px">Tick the editions you want and add them to your cart together.</p><div class="pp-rows">${rows}</div><div class="pp-sum"><span id="pp-sum">1 selected · ₹${b.price} + tax</span><button type="button" class="bk-btn pri" data-pp-add>Add selected to cart</button></div><p class="bk-note" id="pp-msg" aria-live="polite"></p></section>` : ""}
      ${b.stats ? `<section class="pp-stats" aria-label="At a glance">${b.stats.map(t => `<div><b>${esc(t[0])}</b><span>${esc(t[1])}</span></div>`).join("")}</section>` : ""}
      ${b.why ? `<section aria-labelledby="pp-why"><h2 id="pp-why">Why choose this book</h2><div class="pp-cards">${b.why.map(t => `<div class="pp-card"><b>${esc(t[0])}</b><p>${esc(t[1])}</p></div>`).join("")}</div></section>` : ""}
      ${b.who ? `<section aria-labelledby="pp-who"><h2 id="pp-who">Who is it for</h2><ul class="pp-pills">${b.who.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
      ${b.learn ? `<section aria-labelledby="pp-learn"><h2 id="pp-learn">What you will learn</h2><ul class="pp-ticks">${b.learn.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
      ${b.details ? `<section aria-labelledby="pp-det"><h2 id="pp-det">Book details</h2><table class="pp-table"><tbody>${b.details.map(t => `<tr><th scope="row">${esc(t[0])}</th><td>${esc(t[1])}</td></tr>`).join("")}</tbody></table></section>` : ""}
      ${chap}
      ${b.pages ? `<section aria-labelledby="pp-pg"><h2 id="pp-pg">See a real page</h2><div class="pp-pages">${b.pages.map(x => `<figure><img src="${x[0]}" alt="${esc(x[1])}" width="642" height="909" loading="lazy"><figcaption><b>${esc(x[1])}</b> ${esc(x[2])}</figcaption></figure>`).join("")}</div></section>` : ""}
      ${b.faq ? faq(b.faq) : ""}
      <section aria-labelledby="pp-like"><h2 id="pp-like">You may also like</h2><div class="pp-like">${others.map(o => `<a class="pp-lk" href="#books/${o.id}"><img src="${o.cover}" alt="" width="64" height="64" loading="lazy"><b>${esc(o.short)}</b><span>${o.status === "live" ? "₹" + o.price : "Coming soon"}</span></a>`).join("")}</div></section>
      <div class="pp-bar" role="region" aria-label="Buy"><img src="${b.cover}" alt="" width="36" height="48"><div class="t"><b>${esc(b.short)}</b><span>${live ? "₹" + b.price + " · plus tax" : "Coming soon"}</span></div>${live ? (canCart() ? `<button type="button" class="bk-btn pri" data-bk-scroll="pp-cta">Buy</button>` : `<a class="bk-btn pri" href="${b.eds[0].gum}" target="_blank" rel="noopener">Buy on Gumroad</a>`) : `<span class="bk-btn" aria-disabled="true">Coming soon</span>`}</div>
      </div>`;
  }
  function thanks() {
    const u = user();
    try { if (window.Cart) Cart.clear(); } catch (e) {}
    return `<div class="page-head"><div><div class="eyebrow">Books</div><h1>Thank you!</h1>
      <p class="lead">If your payment went through, Dodo Payments shows the download link on the payment page and emails it${u ? ` to <b>${esc(u.email)}</b>` : ""}. Check your spam folder if it isn't there in a few minutes.</p></div></div>
      <p>Didn't get it within an hour? <a href="contact.html">Write to us</a> with the email you used and we'll send it again.</p>
      <p><a class="btn" href="#books">Back to the books</a></p>`;
  }

  /* ---- login: email, then a 6-digit code (Supabase email OTP) ---- */
  async function sb(path, body) {
    const r = await fetch(AUTH.supabaseUrl + "/auth/v1/" + path, { method: "POST", headers: { "Content-Type": "application/json", apikey: AUTH.anonKey }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.msg || j.error_description || "Something went wrong. Please try again."); return j;
  }
  function login(q) {
    const u = tokenNow() ? user() : null;   // an expired session is not logged in: show the code form, never bounce back to My Products
    if (u) {   // already logged in: never leave the buyer on a dead-end page, send them where they were going
      const dest = /(^|&)next=cart/.test(q || "") ? (() => { let b = "#books"; try { b = sessionStorage.getItem("psr-return") || b; sessionStorage.removeItem("psr-return"); } catch (e) {} return /^#[a-z]/i.test(b) && !/^#(login|account)/.test(b) ? b : "#books"; })() : "#my-products";
      setTimeout(() => { location.hash = dest; if (/(^|&)next=cart/.test(q || "")) setTimeout(() => window.Cart && Cart.open(), 700); });
    }
    if (u) return `<div class="page-head"><div><div class="eyebrow">Account</div><h1>You're logged in</h1><p class="lead">As <b>${esc(u.email)}</b>.</p></div></div><p><a class="btn cta" href="#books">Go to the books</a> <a class="btn" href="#account">Account</a></p>`;
    setTimeout(() => wireLogin(q));
    const fromCart = /(^|&)next=cart/.test(q || "");
    return `<div class="bk-login item">${fromCart ? `<div class="bk-banner" role="status"><b>Log in or create your account to check out.</b> Your cart is saved.</div>` : ""}<div class="eyebrow">Register or log in</div><h1>Register or log in with your email</h1>
      <p>New here? Enter your email and we will create your account. Coming back? It works the same: we send a 6-digit code to your email. No password needed.</p>
      <form id="bk-l1"><label>Email<input id="bk-em" type="email" required maxlength="80" autocomplete="email" placeholder="you@example.com"></label><button class="btn cta" type="submit">Send the code</button></form>
      <form id="bk-l2" hidden><p id="bk-sent"></p><label>6-digit code<input id="bk-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button class="btn cta" type="submit">Log in</button> <button class="btn ghost sm" type="button" id="bk-re">Send a new code</button></form>
      <p class="bk-err" id="bk-err" role="alert"></p>
      <small>We use your email only to log you in and deliver your books. See the <a href="privacy.html">privacy policy</a>.</small></div>`;
  }
  function wireLogin(q) {
    const f1 = document.getElementById("bk-l1"), f2 = document.getElementById("bk-l2"), err = document.getElementById("bk-err"); if (!f1) return;
    let email = "";
    const send = async btn => { if (btn) btn.disabled = true; err.textContent = ""; try { await sb("otp", { email, create_user: true }); f1.hidden = true; f2.hidden = false; document.getElementById("bk-sent").textContent = "We sent a code to " + email + "."; document.getElementById("bk-code").focus(); } catch (x) { err.textContent = x.message; } if (btn) btn.disabled = false; };
    f1.addEventListener("submit", e => { e.preventDefault(); email = document.getElementById("bk-em").value.trim().toLowerCase(); send(f1.querySelector("button")); });
    document.getElementById("bk-re").addEventListener("click", () => send().then(() => { err.textContent = "A new code is on its way."; }));
    f2.addEventListener("submit", async e => {
      e.preventDefault(); const b = f2.querySelector("button[type=submit]"); b.disabled = true; err.textContent = "";
      try { const j = await sb("verify", { type: "email", email, token: document.getElementById("bk-code").value.trim() }); put(K_SESS, { at: j.access_token, exp: j.expires_at }); put(K_USER, { email });
        if (/(^|&)next=cart/.test(q || "")) { let back = "#books"; try { back = sessionStorage.getItem("psr-return") || back; sessionStorage.removeItem("psr-return"); } catch (e) {} if (!/^#[a-z]/i.test(back) || /^#(login|account)/.test(back)) back = "#books"; location.hash = back; try { window.scrollTo(0, 0); } catch (e) {} setTimeout(() => window.Cart && Cart.open(), 700); } else if (/(^|&)next=my-products/.test(q || "")) location.hash = "#my-products"; else location.hash = "#books"; }
      catch (x) { err.textContent = x.message; b.disabled = false; }
    });
  }
  function account() {
    const u = user(); if (!u) { setTimeout(() => { location.hash = "#login"; }); return ""; }
    return `<div class="page-head"><div><div class="eyebrow">Account</div><h1>Your account</h1><p class="lead">Logged in as <b>${esc(u.email)}</b>.</p></div></div>
      <div class="item"><h3>My Products</h3><p>Everything you bought with this email, with a Download button for each. Dodo Payments also emails a receipt after each purchase.</p><p><a class="btn cta" href="#my-products">Open My Products</a></p></div>
      <p style="margin-top:14px"><a class="btn" href="#books">Books</a> <button class="btn ghost" type="button" data-bk-logout>Log out</button></p>`;
  }

  function ppSum() {
    const el = document.getElementById("pp-sum"); if (!el) return;
    const n = document.querySelectorAll("[data-pp-pick]:checked").length;
    el.textContent = n ? `${n} selected · ₹${n === 2 ? 399 : 249} + tax` : "Nothing selected";
  }
  function ppSync(t) {
    const i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)), n = t.children.length, c = document.getElementById("pp-count");
    if (c) c.textContent = (i + 1) + " / " + n;
    document.querySelectorAll("[data-pp-th]").forEach(b => b.setAttribute("aria-selected", String(+b.dataset.ppTh === i)));
    const l = document.querySelector(".pp-arrow.l"), r = document.querySelector(".pp-arrow.r"); if (l) l.disabled = i === 0; if (r) r.disabled = i >= n - 1;
  }
  document.addEventListener("scroll", e => { if (e.target && e.target.classList && e.target.classList.contains("pp-track")) ppSync(e.target); }, true);
  document.addEventListener("keydown", e => { const t = e.target; if (t && t.classList && t.classList.contains("pp-track") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); t.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * t.clientWidth, behavior: "smooth" }); } });
  document.addEventListener("change", e => { if (e.target.closest && e.target.closest("[data-pp-pick]")) ppSum(); });
  function setTab(t) {
    document.querySelectorAll(".bk-tab").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === t)));
    document.querySelectorAll("#bk-grid .bk-card").forEach(c => { c.hidden = !(t === "all" || c.dataset.cats.split(" ").indexOf(t) >= 0); });
  }
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function goTo(id) { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); }
  document.addEventListener("click", e => {
    const n = e.target.closest("[data-pp-nav]"); if (n) { const t = document.querySelector(".pp-track"); if (t) t.scrollBy({ left: +n.dataset.ppNav * t.clientWidth, behavior: "smooth" }); return; }
    const th = e.target.closest("[data-pp-th]"); if (th) { const t = document.querySelector(".pp-track"); if (t) t.scrollTo({ left: +th.dataset.ppTh * t.clientWidth, behavior: "smooth" }); return; }
    if (e.target.closest("[data-pp-add]")) {
      const ids = [...document.querySelectorAll("[data-pp-pick]:checked")].map(r => r.dataset.ppPick), m = document.getElementById("pp-msg");
      if (!ids.length) { if (m) m.textContent = "Tick at least one edition first."; return; }
      if (!window.Cart) { if (m) m.textContent = "The cart is not available right now. Please reload the page."; return; }
      if (ids.indexOf("paisa-book-1-en") >= 0 && ids.indexOf("paisa-book-1-hi") >= 0) Cart.add("money-bundle"); else ids.forEach(id => Cart.add(id));
      Cart.open(); return;
    }
    if (e.target.closest("[data-bk-um]")) { accountBox(); return; }
    const tab = e.target.closest(".bk-tab"); if (tab) { setTab(tab.dataset.tab); return; }
    const gt = e.target.closest("[data-bk-tab]"); if (gt) { e.preventDefault(); setTab(gt.dataset.bkTab); goTo("bk-lib"); return; }
    const sc = e.target.closest("[data-bk-go]"); if (sc) { e.preventDefault(); goTo(sc.dataset.bkGo); return; }
    const sb = e.target.closest("[data-bk-scroll]"); if (sb) { goTo(sb.dataset.bkScroll); return; }
    const c = e.target.closest("[data-bk-cart]"); if (c && window.Cart) { Cart.add(c.dataset.bkCart); Cart.open(); return; }
    const b = e.target.closest("[data-bk-buy]"); if (b && window.Cart) { Cart.add(b.dataset.bkBuy); Cart.open(); Cart.checkout(); return; }
    if (e.target.closest("[data-bk-open]") && window.Cart) { Cart.open(); return; }
    if (e.target.closest("[data-bk-logout]")) { put(K_USER, null); put(K_SESS, null); try { header(); } catch (x) {} location.hash = "#books"; return; }
    if (e.target.closest("[data-bk-lo-yes]")) { put(K_USER, null); put(K_SESS, null); closeLogoutBox(); try { header(); } catch (x) {} location.hash = "#books"; return; }
    if (e.target.closest("[data-bk-lo-no]") || e.target.id === "bk-lo") { closeLogoutBox(); return; }
  });

  /* ---- header: Register / log in + cart, on every page (desktop bar and phone title bar) ---- */
  function closeLogoutBox() { const b = document.getElementById("bk-lo"); if (b) b.remove(); }
  function accountBox() {   // like Dimaag Dada: click your name, a "Your account" box opens with Log out and Done (Raj, 9 Dec 2026)
    closeLogoutBox(); const u = user(); if (!u) return;
    const b = document.createElement("div"); b.id = "bk-lo"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-labelledby", "bk-lo-t");
    b.innerHTML = `<div class="bk-lo-pn"><button type="button" class="bk-lo-x" data-bk-lo-no aria-label="Close">&times;</button><h3 id="bk-lo-t">Your account</h3><p>Signed in as <b>${esc(u.email)}</b></p><p id="bk-lo-own" class="bk-lo-n">Checking your products…</p><p><a class="bk-link" href="#my-products" data-bk-lo-no>Open My Products</a></p><div class="bk-lo-row"><button type="button" class="btn ghost" data-bk-lo-yes>Log out</button><button type="button" class="btn cta" data-bk-lo-no>Done</button></div></div>`;
    document.body.appendChild(b); const d = b.querySelector(".bk-lo-row .cta"); if (d) d.focus();
    const tok = tokenNow(), own = document.getElementById("bk-lo-own");
    if (!tok) { own.textContent = "Your login has expired. Log in again to see your products."; return; }
    post({ action: "purchases", token: tok }).then(r => { const list = (Array.isArray(r && r.purchases) ? r.purchases : []).filter(x => isPaisa(x.cart_id) && okStatus(x.status)).map(x => x.title); if (document.getElementById("bk-lo-own")) document.getElementById("bk-lo-own").innerHTML = list.length ? "You own: <b>" + list.map(esc).join(", ") + "</b>." : "Nothing bought yet. Purchases will appear here."; })
      .catch(err => { const el = document.getElementById("bk-lo-own"); if (!el) return; if (err && err.status === 401) { put(K_SESS, null); el.textContent = "Your login has expired. Log in again to see your products."; } else el.textContent = "Could not load your products right now."; });
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeLogoutBox(); });
  function header() {
    const u = user(), acct = u ? `<button type="button" class="hdr-acct" data-bk-um title="${esc(u.email)}">👤 <span>${esc(String(u.email).split("@")[0])}</span></button>` : `<a class="hdr-acct" href="#login"><span>Register / Log in</span></a>`;
    const cart = `<button type="button" class="hdr-cart" data-bk-open aria-label="Cart">🛒<span data-cart-count></span></button>`;
    document.querySelectorAll(".bar-right, .app-title").forEach(el => {
      let h = el.querySelector(":scope > .hdr-acts"); if (!h) { h = document.createElement("div"); h.className = "hdr-acts"; el.classList.contains("app-title") ? el.querySelector("details").before(h) : el.prepend(h); }
      h.innerHTML = acct + cart;
    });
    try { window.dispatchEvent(new Event("storage")); } catch (e) {}
    if (window.Cart) { const n = Cart.count(); document.querySelectorAll("[data-cart-count]").forEach(x => { x.textContent = n ? String(n) : ""; x.setAttribute("data-n", String(n)); }); }
  }
  document.addEventListener("DOMContentLoaded", header);
  addEventListener("hashchange", () => setTimeout(header));
  addEventListener("cart:change", header);


  /* ---- Payment received + My Products (Dec 2026). Same Worker contract as the Tech site: POST {action:"purchases", token} -> {email, purchases:[{payment_id, cart_id, title, date, status}]};
     POST {action:"download", token, payment_id, cart_id} -> {url, files:[{name,url,kind}]} (fresh short-lived link, fetched on click, never stored); POST {action:"payment", payment_id} -> {status, cart_ids, titles}.
     Nothing is shown that the Worker does not return. A logged-out visitor sees only the login prompt. ---- */
  const WORKER = () => (window.Cart && Cart.worker) || window.CART_WORKER || "https://naukri-saathi.techsamjhoraj.workers.dev";
  const tokenNow = () => { const s = get(K_SESS, null); return s && s.at && (!s.exp || s.exp * 1000 > Date.now()) ? s.at : ""; };
  const post = (body, ms) => {
    const ac = typeof AbortController === "function" ? new AbortController() : null, t = ac ? setTimeout(() => ac.abort(), ms || 20000) : 0;
    return fetch(WORKER(), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined })
      .finally(() => clearTimeout(t)).then(r => r.json().catch(() => ({})).then(d => { if (!r.ok) { const e = new Error("x" + r.status); e.status = r.status; e.data = d; throw e; } return d; }));
  };
  const PAISA_IDS = ["paisa-book-1-en", "paisa-book-1-hi", "money-bundle", "paisa-tracker", "paisa-planner"];   // this site shows ONLY Paisa Samjho Raj products; the same login also owns Tech and Dada products, which are never listed here
  const isPaisa = id => PAISA_IDS.indexOf(String(id || "")) >= 0;
  const okStatus = s => /^(paid|succe|complet)/i.test(String(s || ""));
  const MAIL = subject => `mailto:samjhowithraj@gmail.com?subject=${encodeURIComponent(subject)}`;
  const isLab = f => f && (f.kind === "labs" || (f.kind !== "book" && /lab|\.zip/i.test(f.name || "")));

  function myProductsHtml(embedded) {
    return `<div class="mp${embedded ? " mp-emb" : ""}" id="${embedded ? "mp-emb" : "mp-root"}"><div class="bk-card mp-card"><p>Loading your products…</p></div></div>`;
  }
  function fillMyProducts(embedded) {
    const root = document.getElementById(embedded ? "mp-emb" : "mp-root"); if (!root) return;
    const u = user(), tok = tokenNow();
    const wrap = h => { root.innerHTML = h; };
    const loginBox = why => {
      wrap(`<div class="bk-card mp-card"><h2>Log in to see your products</h2><p>${why || "Your purchases are linked to your login email."} Log in with the 6-digit code we email you.</p><a class="bk-btn pri" href="#login?next=my-products">Log in</a></div>`);
    };
    if (!u || !tok) { loginBox(u ? "Your login has expired." : ""); return; }
    post({ action: "purchases", token: tok }).then(d => {
      const list = (Array.isArray(d && d.purchases) ? d.purchases : []).map(x => { if (Array.isArray(x.items) && x.items.length) { const its = x.items.filter(i => isPaisa(i.id)); return its.length ? Object.assign({}, x, { cart_id: its[0].id, title: its[0].title || x.title }) : null; } return x; }).filter(x => x && isPaisa(x.cart_id) && (!x.brand || /paisa/i.test(String(x.brand)))), em = (d && d.email) || u.email;   // only this site's products; anything the Worker marks with another brand is dropped too
      if (!list.length) { wrap(`<div class="bk-card mp-card"><h2>No products from Paisa Samjho Raj on this email yet</h2><p>Logged in as <b>${esc(em)}</b>. Bought on another email? <a href="${MAIL("My products")}">Contact us</a> and we will help.</p><a class="bk-btn" href="#books">Browse the books</a></div>`); return; }
      try { if (window.Cart && Cart.remove) list.forEach(x => { if (okStatus(x.status)) { Cart.remove(x.cart_id); if (x.cart_id === "money-bundle") { Cart.remove("paisa-book-1-en"); Cart.remove("paisa-book-1-hi"); } } }); } catch (e) {}
      const cards = list.map(x => {
        const when = x.date ? new Date(x.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "", st = String(x.status || "").toLowerCase();
        const ok = okStatus(st), stt = ok ? "Paid" : st === "refunded" ? "Refunded" : st === "disputed" ? "Under review" : (x.status || "Status unknown");
        const i = (window.Cart && Cart.info && Cart.info(x.cart_id)) || {}, title = x.title || i.title || x.cart_id;
        const off = st === "refunded" ? "This purchase was refunded, so the download is turned off." : st === "disputed" ? "This payment is under review, so the download is turned off for now. Write to us if you think this is a mistake." : "";
        return `<article class="bk-card mp-card mp-item">${i.cover ? `<img src="${esc(i.cover)}" alt="" width="72" height="96" loading="lazy">` : ""}<div class="mp-main"><h2>${esc(title)}</h2><p class="mp-meta">${when ? "Bought " + esc(when) + " · " : ""}<span class="mp-st${ok ? " ok" : ""}">${esc(stt)}</span></p>
          ${ok ? `<div class="bk-btns"><button type="button" class="bk-btn pri" data-mp-dl data-pay="${esc(x.payment_id)}" data-item="${esc(x.cart_id)}">Download</button><button type="button" class="bk-btn" data-mp-open data-pay="${esc(x.payment_id)}" data-item="${esc(x.cart_id)}">Open the file</button></div>` : `<p class="bk-note">${esc(off)}</p>`}
          <p class="bk-note" data-mp-msg>${ok ? `The download link is also in the receipt email from Dodo Payments, sent to ${esc(em)} (check Spam too).` : ""}</p><div class="mp-files" data-mp-files></div></div></article>`;
      }).join("");
      wrap(`<p class="mp-who">Logged in as <b>${esc(em)}</b>. Only purchases made with this email are shown.</p>${cards}<p class="bk-note">Missing a product? Bought on another email? <a href="${MAIL("My products")}">Contact us</a>.</p>`);
    }).catch(err => {
      if (err && err.status === 401) { put(K_SESS, null); loginBox("Your login has expired."); return; }
      wrap(`<div class="bk-card mp-card"><h2>Your products will appear here shortly</h2><p>We are still setting up this page. Your payment is not affected: Dodo Payments emailed your receipt and download link to <b>${esc(u.email)}</b> (check Spam and Promotions too). Please check back soon, or <a href="${MAIL("My products")}">write to us</a> and we will help.</p></div>`);
    });
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".hdr-um.open").forEach(x => { x.classList.remove("open"); x.querySelector("[data-bk-um]").setAttribute("aria-expanded", "false"); }); });
  function myProducts() { document.title = "My Products · Paisa Samjho Raj"; setTimeout(() => fillMyProducts(false)); return `<div class="bk"><p class="bk-note"><a class="bk-link" href="#books">← All books</a></p><h1>My Products</h1>${myProductsHtml(false)}</div>`; }

  function thanksPage(q) {
    const u = user(), em = u && u.email ? `<b>${esc(u.email)}</b>` : "the email you used at checkout";
    const p = new URLSearchParams(location.search + (q ? "&" + q : "")), st = (p.get("status") || "").toLowerCase(), pid = p.get("payment_id") || "";
    const ok = /succe|paid|complet/.test(st) && !/fail|cancel|error/.test(st), bad = !!st && !ok;
    if (ok) setTimeout(() => { try { window.Cart && Cart.clear(); } catch (e) {} }, 1500);
    setTimeout(() => {
      if (!bad) fillMyProducts(true);
      if (pid) post({ action: "payment", payment_id: pid }).then(d => { const el = document.getElementById("th-items"); const ids = Array.isArray(d && d.cart_ids) ? d.cart_ids : [], ts = Array.isArray(d && d.titles) ? d.titles : [], mine = ts.filter((t, i) => isPaisa(ids[i])); if (el && mine.length) el.innerHTML = "You bought: <b>" + mine.map(esc).join(", ") + "</b>"; }).catch(() => {});
    }, 700);
    const head = ok ? "Payment received" : bad ? "Payment not completed" : "Thank you";
    const lead = ok ? "Thank you! Your payment went through." : bad ? `Dodo Payments says this payment was not completed (status: ${esc(st)}). Check your bank or UPI app. If money was taken, write to us with the reference below.` : "If your payment went through, your products are below in a minute.";
    document.title = head + " · Paisa Samjho Raj";
    return `<div class="bk"><section class="bk-card mp-card mp-thanks"><h1>${head}</h1><p>${lead}</p>
      ${bad ? "" : `<p><b>Payment done.</b> Dodo emails your receipt and download link to ${em}. No email in 10 minutes? Contact us at <a href="mailto:samjhowithraj@gmail.com?subject=My%20product%20download">samjhowithraj@gmail.com</a>. You can also download your files below, and every time you log in with ${em}. (Check Spam and Promotions too.)</p>`}
      <p id="th-items"></p>${pid ? `<p class="bk-note">Payment reference: <b style="user-select:all">${esc(pid)}</b></p>` : ""}</section>
      ${bad ? "" : `<h2>My Products</h2>${myProductsHtml(true)}`}
      <p class="bk-note">No email in 10 minutes? Contact us at <a href="${MAIL("My product download" + (pid ? " " + pid : ""))}">samjhowithraj@gmail.com</a> with the email you paid with${pid ? " and the reference above" : ""}, and we will send it to you.</p>
      <div class="bk-btns"><a class="bk-btn pri" href="#my-products">Open My Products</a><a class="bk-btn" href="#books">Back to the books</a></div></div>`;
  }

  /* downloads: one click fetches a fresh link; several files (the bundle) are listed under the card */
  document.addEventListener("click", e => {
    const dl = e.target.closest("[data-mp-dl]"), op = e.target.closest("[data-mp-open]"), b = dl || op; if (!b || b.disabled) return;
    if (!isPaisa(b.dataset.item)) return;   // only Paisa products can be fetched from this site
    const main = b.closest(".mp-main"), msg = main && main.querySelector("[data-mp-msg]"), list = main && main.querySelector("[data-mp-files]"), tok = tokenNow(), t0 = b.textContent;
    if (!tok) { if (msg) msg.innerHTML = "Your login has expired. <a href=\"#login?next=my-products\">Log in again</a>, then tap the button."; return; }
    const w = op ? window.open("", "_blank") : null;
    b.disabled = true; b.textContent = "Getting your link…"; if (msg) msg.textContent = "Getting a fresh link for you…"; if (list) list.innerHTML = "";
    const slow = setTimeout(() => { if (msg && b.disabled) msg.textContent = "This is taking a little longer than usual. Please wait a moment…"; }, 6000);
    post({ action: "download", token: tok, payment_id: b.dataset.pay, cart_id: b.dataset.item, item: b.dataset.item }, 25000).then(r => {
      clearTimeout(slow); b.disabled = false; b.textContent = t0;
      const files = (Array.isArray(r && r.files) ? r.files.filter(f => f && f.url) : []).filter(f => !isLab(f) || true);
      if (!files.length && !(r && r.url)) throw new Error("nourl");
      const all = files.length ? files : [{ name: "Your file", url: r.url }];
      if (all.length > 1) {
        try { if (w) w.close(); } catch (x) {}
        if (msg) msg.textContent = "Your files are ready. Tap each one:";
        if (list) list.innerHTML = all.map(f => `<p><a class="bk-btn" href="${esc(f.url)}" rel="noopener"${op ? ' target="_blank"' : ""}>${esc(f.name || "Download")}</a></p>`).join("");
        return;
      }
      const u = all[0].url;
      if (msg) msg.textContent = op ? "Your file is opening in a new tab. If it does not, tap Download." : "Your download is starting. If nothing happens, tap Download again.";
      if (op) { if (w) { try { w.location = u; } catch (x) { location.href = u; } } else location.href = u; } else location.href = u;
    }).catch(err => {
      clearTimeout(slow); try { if (w) w.close(); } catch (x) {} b.disabled = false; b.textContent = t0;
      const st = err && err.status;
      if (!msg) return;
      msg.innerHTML = st === 401 ? "Your login has expired. <a href=\"#login?next=my-products\">Log in again</a>, then tap the button." : st === 403 ? "This purchase was refunded or is under review, so the download is turned off. Write to us if you think this is a mistake." : st === 404 ? "We could not find this purchase on your login email. Write to us and we will help." : st === 502 ? "The link is not available just yet. Please use the link in the receipt email from Dodo Payments, or try again in a few minutes." : "We could not get your file just yet. Please try again in a moment.";
    });
  });

  window.PSRBOOKS = {
    books: BOOKS, user,
    route(p, id, q) {
      if (p === "thanks") return { html: thanksPage(q), title: "Payment received · Paisa Samjho Raj" };
      if (p === "my-products" || p === "my-books") return { html: myProducts(), title: "My Products · Paisa Samjho Raj" };
      if (p === "login") return { html: login(q), title: "Register or log in · Paisa Samjho Raj" };
      if (p === "account") return { html: account(), title: "Account · Paisa Samjho Raj" };
      if (id === "thanks") return { html: thanksPage(q), title: "Payment received · Paisa Samjho Raj" };
      const b = id && find(id);
      if (b) return { html: page(b), title: `${b.title} · Paisa Samjho Raj` };
      return { html: store(), title: "Money books by Raj · Paisa Samjho Raj" };
    }
  };
})();
