/* Paisa Samjho Raj: book cart (adapted from the Tech site cart, 25 Nov 2026). Items are ids only (no prices stored). Prices below are display-only and must match the Dodo products;
   the Worker action "checkout" maps ids to Dodo products and Dodo charges its own price. English by default.
   API: Cart.add(id) Cart.remove(id) Cart.items() Cart.count() Cart.clear() Cart.open() Cart.close() Cart.checkout() Cart.total() Cart.info(id)
   Events on window: "cart:change" (detail {items}), "cart:login" (cancelable; fired when checkout needs a login first). */
(function () {
  var WORKER = window.CART_WORKER || "https://naukri-saathi.techsamjhoraj.workers.dev", KEY = "psr-cart";   // CART_WORKER is only set on local test pages
  var PRODUCTS = window.CART_PRODUCTS = window.CART_PRODUCTS || [
    { id: "paisa-book-1-en", title: "Money Made Simple: From Salary to Savings (English PDF)", price: 249, cover: "img/book/cover-en.jpg?v=4" },
    { id: "money-bundle", title: "Money Made Simple + Paisa Samjho (English + Hindi PDF)", price: 399, cover: "img/book/book-3d-en.jpg?v=2" },
    { id: "paisa-planner", title: "Family Money Planner (Excel + Google Sheets)", price: 199, cover: "img/gullak3d/full.webp" },
    { id: "paisa-tracker", title: "Budget + EMI + Goals Tracker (Excel + Google Sheets)", price: 149, cover: "img/gullak3d/read.webp" },
    { id: "paisa-book-1-hi", title: "Paisa Samjho, Hindi edition (PDF)", price: 249, cover: "img/book/cover-hindi.jpg?v=2" }
  ];
  var ALIAS = {};
  function norm(id) { id = String(id || ""); return ALIAS[id] || id; }
  function info(id) { id = norm(id); for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; return null; }
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a.filter(function (x) { return info(x); }) : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function fire() { badge(); render(); try { window.dispatchEvent(new CustomEvent("cart:change", { detail: { items: items() } })); } catch (e) {} }
  function items() {
    var a = load();
    if (a.indexOf("paisa-book-1-en") >= 0 && a.indexOf("paisa-book-1-hi") >= 0 && a.indexOf("money-bundle") < 0) a.push("money-bundle");   // English + Hindi singles are charged as the Rs 399 bundle
    if (a.indexOf("money-bundle") >= 0) a = a.filter(function (x) { return x !== "paisa-book-1-en" && x !== "paisa-book-1-hi"; });   // the bundle replaces its two books
    return a;
  }
  function add(id) { id = norm(id); if (!info(id)) return false; var a = load(); if (a.indexOf(id) < 0) a.push(id); save(a); fire(); return true; }
  function remove(id) { id = norm(id); save(load().filter(function (x) { return x !== id && !(id === "money-bundle" && (x === "paisa-book-1-en" || x === "paisa-book-1-hi")); })); fire(); }   // removing the bundle also drops the two singles it was made from
  function clear() { save([]); fire(); }
  function total() { return items().reduce(function (s, id) { return s + info(id).price; }, 0); }
  function user() { try { var u = JSON.parse(localStorage.getItem("psr-user") || "null"), ss = JSON.parse(localStorage.getItem("psr-session") || "null"); if (!(u && u.email)) return null; if (!(ss && ss.at && (!ss.exp || ss.exp * 1000 > Date.now()))) return null; return u; } catch (e) { return null; } }   // logged in = email AND an unexpired session, the same rule as the login page

  /* ---- drawer + badge (Tech drawer layout, Paisa colours) ---- */
  var box, st;
  function withAuto(c) {   // dark rules also apply when the visitor's system is dark and the site theme is not forced light
    var m = c.match(/:root\[data-theme="dark"\][^{]*\{[^}]*\}/g) || [];
    return c + "@media (prefers-color-scheme:dark){" + m.map(function (r) { return r.split(':root[data-theme="dark"]').join(':root:not([data-theme="light"])'); }).join("") + "}";
  }
  function css() {
    if (st) return; st = document.createElement("style");
    st.textContent = ".tsr-cart-badge{display:inline-block;min-width:18px;padding:0 5px;margin-left:4px;border-radius:9px;background:#eca722;color:#2a1b00;font:700 12px/18px system-ui,sans-serif;text-align:center}.tsr-cart-badge:empty,.tsr-cart-badge[data-n=\"0\"]{display:none}" +
      ".tsr-cart{position:fixed;inset:0;z-index:99999;display:none}.tsr-cart.on{display:block}.tsr-cart .bg{position:absolute;inset:0;background:rgba(10,25,18,.5)}" +
      ".tsr-cart .pn{position:absolute;right:0;top:0;bottom:0;width:min(440px,100%);background:#fffdf8;color:#153c2a;overflow:auto;font:15px/1.45 system-ui,sans-serif;box-shadow:-6px 0 30px rgba(0,0,0,.28);display:flex;flex-direction:column}" +
      ".tsr-cart .hd{display:flex;align-items:center;gap:10px;padding:18px 20px;border-bottom:1px solid #dfe3d2}.tsr-cart .hd h2{margin:0;font-size:24px;color:#153c2a!important}:root[data-theme=\"dark\"] .tsr-cart .hd h2{color:#e9f1ec!important}.tsr-cart .cnt{min-width:26px;height:26px;border-radius:13px;background:#eca722;color:#2a1b00;font:700 14px/26px system-ui,sans-serif;text-align:center;padding:0 7px}" +
      ".tsr-cart .xx{margin-left:auto;width:38px;height:38px;border-radius:50%;border:0;background:transparent;font-size:26px;line-height:1;cursor:pointer;color:inherit}" +
      ".tsr-cart .strip{background:#e7edd9;padding:11px 20px;font-size:14px;text-align:center;color:#2f4a3a}.tsr-cart .strip b{color:#15803d}" +
      ".tsr-cart .items{padding:6px 20px;flex:1}.tsr-cart .row{display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;padding:14px 0;border-bottom:1px solid #dfe3d2}" +
      ".tsr-cart .row img{width:52px;height:68px;object-fit:contain;border-radius:6px;background:#e7edd9}.tsr-cart .row .tt{font-weight:600}.tsr-cart .row .pr{font-weight:700;text-align:right}" +
      ".tsr-cart .rm{border:0;background:none;color:#b91c1c;padding:4px 0;font:inherit;font-size:13px;cursor:pointer;text-decoration:underline}" +
      ".tsr-cart .sum{padding:14px 20px 20px;border-top:1px solid #dfe3d2}.tsr-cart .ln{display:flex;justify-content:space-between;gap:10px;margin:6px 0}.tsr-cart .ln.big{font-size:20px;font-weight:700;margin:10px 0}" +
      ".tsr-cart .note{font-size:13px;color:#536459;margin:8px 0 0}.tsr-cart .go{display:block;width:100%;box-sizing:border-box;margin-top:12px;min-height:52px;line-height:52px;border-radius:14px;border:0;background:#104732;color:#fff!important;font:700 17px system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer;padding:0 10px}.tsr-cart .go[disabled]{opacity:.6}.tsr-cart a.go{margin-top:8px;display:flex;align-items:center;justify-content:center;line-height:1.25;padding:10px}" +
      ".tsr-cart .trust{margin-top:12px;text-align:center;font-size:13px;color:#536459}.tsr-cart .empty{padding:40px 20px;text-align:center}.tsr-cart .empty a{color:#104732;font-weight:700}.tsr-cart .soon{margin:12px 0 0}" +
      ":root[data-theme=\"dark\"] .tsr-cart .pn{background:#101915;color:#e9f1ec}:root[data-theme=\"dark\"] .tsr-cart .hd,:root[data-theme=\"dark\"] .tsr-cart .row,:root[data-theme=\"dark\"] .tsr-cart .sum{border-color:#24332b}:root[data-theme=\"dark\"] .tsr-cart .strip{background:#16241d;color:#c9dacf}:root[data-theme=\"dark\"] .tsr-cart .strip b{color:#4ade80}:root[data-theme=\"dark\"] .tsr-cart .row img{background:#1d2c24}:root[data-theme=\"dark\"] .tsr-cart .go{background:#3ccf8e;color:#04140c!important}:root[data-theme=\"dark\"] .tsr-cart .note,:root[data-theme=\"dark\"] .tsr-cart .trust{color:#9fb1a7}:root[data-theme=\"dark\"] .tsr-cart .rm{color:#f87171}:root[data-theme=\"dark\"] .tsr-cart .empty a{color:#3ccf8e}";
    st.textContent = withAuto(st.textContent); document.head.appendChild(st);
  }
  function ensure() {
    if (box) return; css(); coCss(); box = document.createElement("div"); box.className = "tsr-cart"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Your cart");
    box.innerHTML = "<div class='bg'></div><div class='pn'></div>"; document.body.appendChild(box);
    box.querySelector(".bg").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function render() {
    if (!box) return; var a = items(), p = box.querySelector(".pn"), off = window.CART_LIVE === false;
    p.innerHTML = "<div class='hd'><h2>Cart</h2>" + (a.length ? "<span class='cnt'>" + a.length + "</span>" : "") + "<button type='button' class='xx' data-close aria-label='Close cart'>&times;</button></div>" +
      (a.length ? "<div class='strip'><b>Instant download</b> after payment &middot; ebooks, nothing is shipped</div><div class='items'>" +
        a.map(function (id) { var i = info(id); return "<div class='row'>" + (i.cover ? "<img src='" + esc(i.cover) + "' alt='' width='52' height='68'>" : "<span></span>") + "<div><div class='tt'>" + esc(i.title) + "</div><button type='button' class='rm' data-rm='" + id + "'>Remove</button></div><div class='pr'>Rs " + i.price + "</div></div>"; }).join("") + "</div>" +
        "<div class='sum'><div class='ln big'><span>Estimated total</span><span>Rs " + total() + "</span></div>" +
        "<p class='note'>Plus tax. Have a coupon? Enter it on the secure Dodo Payments page, where the final amount is shown.</p>" +
        (off
          ? "<p class='soon'><b>Checkout on this site opens soon.</b></p>"
          : "<button type='button' class='go' data-go>" + (user() ? "Check out" : "Log in to check out") + "</button>" + (user() ? "" : "<p class='note'>A free login with a 6-digit code sent to your email, no password. You come back here to finish paying.</p>") + "<p class='pay' aria-label='Payment methods shown on the secure page'><svg viewBox='0 0 24 24' width='26' height='26' aria-hidden='true'><rect x='2' y='5' width='20' height='14' rx='3' fill='none' stroke='currentColor' stroke-width='1.8'/><path d='M2 10h20' stroke='currentColor' stroke-width='1.8'/><rect x='5' y='13.5' width='6' height='2' rx='1' fill='currentColor'/></svg><svg viewBox='0 0 24 24' width='24' height='24' aria-hidden='true'><rect x='5' y='10' width='14' height='10' rx='2.5' fill='none' stroke='currentColor' stroke-width='1.8'/><path d='M8 10V7.5a4 4 0 0 1 8 0V10' fill='none' stroke='currentColor' stroke-width='1.8'/></svg><span>Cards and other methods on the secure page</span></p><p class='trust'>Secure payment by Dodo Payments</p>") + "<p class='note' id='tsrCartMsg' aria-live='polite'></p></div>"
        : "<div class='empty'><p>Your cart is empty.</p><p><a href='#books' data-close>See the books</a></p></div>");
    p.onclick = function (e) {
      var t = e.target; if (t.hasAttribute("data-close")) close(); var r = t.getAttribute("data-rm"); if (r) remove(r); if (t.hasAttribute("data-go")) { if (user()) review(); else checkout(); }
    };
  }
  function badge() { var n = items().length; [].forEach.call(document.querySelectorAll("[data-cart-count]"), function (el) { el.textContent = n ? String(n) : ""; el.setAttribute("data-n", String(n)); if (!/tsr-cart-badge/.test(el.className)) el.className += " tsr-cart-badge"; }); }
  var last; function open() { ensure(); render(); last = document.activeElement; box.classList.add("on"); var f = box.querySelector("[data-close]"); if (f) f.focus(); }
  function close() { if (box) box.classList.remove("on"); try { if (last && last.focus) last.focus(); } catch (e) {} }
  function msg(t) { var m = document.getElementById("tsrCartMsg"); if (m) m.textContent = t; }

  /* ---- Dodo checkout inside our page (overlay, same tab). Pattern from the Tech cart; own styles are injected first so the panel is never unstyled. ---- */
  var co, coSt, dodoLoad, dodoInit, dodoMode, RETURN_URL = "";
  function coCss() {
    if (coSt) return; coSt = document.createElement("style");
    coSt.textContent = ".tsr-co{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;background:rgba(10,25,18,.55);padding:12px}.tsr-co.on{display:flex}" +
      ".tsr-co .md{width:min(480px,100%);max-height:calc(100vh - 24px);overflow:auto;border-radius:24px;background:#fffdf8;color:#153c2a;font:15px/1.45 system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.4)}" +
      ".tsr-co .top{background:#104732;color:#fff;padding:16px 18px 14px;border-radius:24px 24px 0 0}.tsr-co .brand{display:flex;align-items:center;gap:10px;font-size:19px;font-weight:700}" +
      ".tsr-co .brand button{border:0;background:rgba(255,255,255,.18);color:#fff;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer}" +
      ".tsr-co .steps{display:flex;gap:8px;align-items:center;margin-top:12px;font-size:14px}.tsr-co .steps b{background:rgba(255,255,255,.22);padding:7px 14px;border-radius:99px}" +
      ".tsr-co .frame{padding:8px 12px;min-height:540px}.tsr-co .frame iframe{width:100%!important;border:0;min-height:520px}" +
      ".tsr-co .bd{margin:0 16px;padding:10px 14px;border-radius:14px;background:#eef3e6}.tsr-co .bd .ln{display:flex;justify-content:space-between;margin:4px 0}.tsr-co .bd .ln.big{font-weight:700;font-size:17px}" +
      ".tsr-co .ok{margin:12px 16px 0;padding:9px 14px;border-radius:12px;background:#e7f4ea;color:#15803d;font-weight:600;font-size:14px}.tsr-co .os{margin:12px 16px 0;padding:12px 14px;border:1px solid #dfe3d2;border-radius:14px}.tsr-co .os h3{margin:0 0 8px;font-size:16px}.tsr-co .thumbs{display:flex;align-items:center;justify-content:space-between;gap:10px}.tsr-co .thumbs div{display:flex;gap:6px;flex-wrap:wrap}.tsr-co .thumbs img{width:40px;height:52px;object-fit:contain;border-radius:6px;background:#e7edd9}.tsr-co .thumbs b{font-size:18px}.tsr-co .cp{display:flex;gap:12px;align-items:center;margin:12px 16px 0;padding:10px 14px;border:1px dashed #104732;border-radius:14px}.tsr-co .cp i{font-style:normal;font-weight:700;color:#104732;font-size:20px}.tsr-co .cp b{display:block}.tsr-co .cp span{font-size:13px;color:#536459}.tsr-co .bt{padding:14px 16px 4px}.tsr-co .bt .cont{width:100%;min-height:52px;border-radius:14px;border:0;background:#104732;color:#fff;font:700 17px system-ui,sans-serif;cursor:pointer}.tsr-co .bt .cont[disabled]{opacity:.6}.tsr-cart .pay{display:flex;align-items:center;justify-content:center;gap:10px;margin:12px 0 0;color:#104732;font-size:13px}:root[data-theme=\"dark\"] .tsr-co .fine a{color:#3ccf8e}:root[data-theme=\"dark\"] .tsr-co .os{border-color:#24332b}:root[data-theme=\"dark\"] .tsr-co .ok{background:#16241d;color:#4ade80}:root[data-theme=\"dark\"] .tsr-co .thumbs img{background:#1d2c24}:root[data-theme=\"dark\"] .tsr-co .cp{border-color:#3ccf8e}:root[data-theme=\"dark\"] .tsr-co .cp i{color:#3ccf8e}:root[data-theme=\"dark\"] .tsr-co .cp span{color:#9fb1a7}:root[data-theme=\"dark\"] .tsr-co .bt .cont{background:#3ccf8e;color:#04140c}:root[data-theme=\"dark\"] .tsr-cart .pay{color:#3ccf8e}" +
      ".tsr-co .fine{padding:8px 16px 16px;margin:0;font-size:13px;color:#536459}.tsr-co .fine a{color:#104732}" +
      ".tsr-co .ex{padding:28px 22px 22px;text-align:center}.tsr-co .ex h3{margin:0 0 8px;font-size:20px;color:#153c2a}.tsr-co .ex p{margin:0 0 16px;color:#536459}" +
      ".tsr-co .row{display:grid;gap:10px}.tsr-co .row button{min-height:48px;border-radius:14px;border:1.5px solid #104732;background:#fff;color:#104732;font:700 16px system-ui,sans-serif;cursor:pointer}.tsr-co .row button.cont{background:#104732;color:#fff}" +
      ":root[data-theme=\"dark\"] .tsr-co .md{background:#101915;color:#e9f1ec}:root[data-theme=\"dark\"] .tsr-co .top{background:#16563d}:root[data-theme=\"dark\"] .tsr-co .bd{background:#16241d}:root[data-theme=\"dark\"] .tsr-co .ex h3{color:#e9f1ec}:root[data-theme=\"dark\"] .tsr-co .ex p,:root[data-theme=\"dark\"] .tsr-co .fine{color:#9fb1a7}:root[data-theme=\"dark\"] .tsr-co .row button{background:#101915;color:#3ccf8e;border-color:#3ccf8e}:root[data-theme=\"dark\"] .tsr-co .row button.cont{background:#3ccf8e;color:#04140c}";
    coSt.textContent = withAuto(coSt.textContent); document.head.appendChild(coSt);
  }
  function ensureCo() {
    css(); coCss();
    if (co) return;
    co = document.createElement("div"); co.className = "tsr-co"; co.setAttribute("role", "dialog"); co.setAttribute("aria-modal", "true"); document.body.appendChild(co);
    co.addEventListener("click", function (e) {
      var t = e.target;
      if (t === co || t.hasAttribute("data-co-x")) { showExit(); return; }
      if (t.hasAttribute("data-co-stay")) { co.classList.add("on"); if (co.querySelector("#dodo-inline-checkout")) return; if (lastUrl) openOverlay(lastUrl, RETURN_URL); return; }
      if (t.hasAttribute("data-co-leave")) { sdkClose(); co.classList.remove("on"); co.innerHTML = ""; open(); }
      if (t.hasAttribute("data-co-back")) { sdkClose(); co.classList.remove("on"); co.innerHTML = ""; open(); }
      if (t.hasAttribute("data-co-go")) { t.disabled = true; t.textContent = "Opening payment..."; checkout().then(function (ok) { if (!ok) { t.disabled = false; t.textContent = "Continue to payment"; } }); }
    });
  }
  var lastUrl = "";
  function review() {   // Tech flow: cart drawer, then Review, then payment (6 Dec 2026)
    var a = items(); if (!a.length) return; ensureCo(); close();
    co.innerHTML = "<div class='md'><div class='top'><div class='brand'><button type='button' data-co-back aria-label='Back to cart'>&larr;</button>Paisa Samjho Raj</div><div class='steps'><b>Review</b><span>&rsaquo;</span><span>Payment</span></div></div>" +
      "<div class='ok'>Instant download after payment</div>" +
      "<div class='os'><h3>Order summary &bull; " + a.length + (a.length === 1 ? " item" : " items") + "</h3><div class='thumbs'><div>" + a.map(function (id) { var i = info(id); return i.cover ? "<img src='" + esc(i.cover) + "' alt=''>" : ""; }).join("") + "</div><b>Rs " + total() + "</b></div></div>" +
      "<div class='cp'><i>%</i><div><b>Have a coupon code?</b><span>Enter it on the next secure payment page.</span></div></div>" +
      "<div class='bt'><button type='button' class='cont' data-co-go>Continue to payment</button><p class='fine'>By continuing you agree to our <a href='terms.html'>Terms</a> and <a href='refund.html'>Refund policy</a>. Payment is handled by Dodo Payments.</p><p class='fine'>After payment, Dodo Payments emails your receipt and download link to your login email (check Spam too).</p><p class='fine'>Prices are shown in INR, plus tax. Outside India, the secure payment page shows your local currency.</p></div></div>";
    co.classList.add("on");
  }
  var sdkBusy = false;
  function sdkClose() { if (sdkBusy) return; sdkBusy = true; try { var s = window.DodoPaymentsCheckout; if (s && s.DodoPayments.Checkout.isOpen()) s.DodoPayments.Checkout.close(); } catch (e) {} sdkBusy = false; }   // the SDK must be closed before a re-open, else the next open() shows nothing (DM QC, 9 Dec)
  function showProblem(m) {
    sdkClose(); ensureCo();
    co.innerHTML = "<div class='md'><div class='ex'><h3>" + m + "</h3><p>Nothing was charged unless you saw a payment confirmation. Go back to the cart and try again.</p><div class='row'><button type='button' class='cont' data-co-leave>Back to the cart</button></div></div></div>";
    co.classList.add("on");
  }
  function showExit() {
    sdkClose(); ensureCo();
    co.innerHTML = "<div class='md'><div class='ex'><h3>Leave the payment?</h3><p>Nothing has been charged. Your cart is saved on this device, so you can come back and pay any time.</p><div class='row'><button type='button' data-co-stay>Continue to payment</button><button type='button' class='cont' data-co-leave>Back to the cart</button></div></div></div>";
    co.classList.add("on");
  }
  function money(v, cur) { try { if (typeof v !== "number") return ""; return new Intl.NumberFormat(undefined, { style: "currency", currency: cur || "INR" }).format(v / 100); } catch (e) { return ""; } }
  var INLINE_CHECKOUT = true;   // 9 Dec: Raj asked to match Dimaag Dada, whose in-page Dodo frame works in real purchases (same SDK 2.2.0 pattern). If the SDK fails to load, openOverlay falls back to the full Dodo page.
  function openOverlay(url, returnUrl) {
    RETURN_URL = returnUrl || RETURN_URL; lastUrl = url;
    if (!INLINE_CHECKOUT) { location.href = url; return true; }
    var mode = /^https:\/\/test\./.test(url) ? "test" : "live";
    function paint() {
      ensureCo();
      co.innerHTML = "<div class='md pay'><div class='top'><div class='brand'><button type='button' data-co-x aria-label='Close payment'>&times;</button>Paisa Samjho Raj</div><div class='steps'><span>Cart</span><span>&rsaquo;</span><b>Payment</b></div></div>" +
        "<div class='frame'><div id='dodo-inline-checkout'></div></div><div class='bd' id='tsr-bd' hidden></div><p class='fine'>Items: " + items().map(function (id) { return esc(info(id).title); }).join(" &middot; ") + ". Secure payment by Dodo Payments. <a href='refund.html'>Refund policy</a></p></div>";
      co.classList.add("on");
    }
    function go() {
      try {
        var D = window.DodoPaymentsCheckout && window.DodoPaymentsCheckout.DodoPayments; if (!D) throw new Error("sdk");
        sdkClose(); paint(); close();
        if (!dodoInit || dodoMode !== mode) {
          D.Initialize({ mode: mode, displayType: "inline", onEvent: function (ev) {
            try {
              var t = ev && ev.event_type || "";
              if (t === "checkout.breakdown") { var m = ev.data && ev.data.message, bd = document.getElementById("tsr-bd"); if (m && bd) { var cur = m.currency || m.currencyCode, parts = [["Subtotal", m.subTotal], ["Tax", m.tax], ["Total", m.total]].filter(function (x) { return typeof x[1] === "number"; }); if (parts.length) { bd.hidden = false; bd.innerHTML = parts.map(function (x) { return "<div class='ln" + (x[0] === "Total" ? " big" : "") + "'><span>" + x[0] + "</span><span>" + money(x[1], cur) + "</span></div>"; }).join(""); } } }
              else if (/succe|complet|paid/i.test(t) && !/fail|error|cancel/i.test(t)) { try { window.dispatchEvent(new CustomEvent("cart:paid")); } catch (e) {} clear(); if (RETURN_URL) setTimeout(function () { location.href = RETURN_URL + (RETURN_URL.indexOf("?") < 0 ? "?" : "&") + "status=succeeded"; if (co) { co.classList.remove("on"); co.innerHTML = ""; } }, 600); }
              else if (t === "checkout.closed") { showExit(); }
              else if (t === "checkout.link_expired") { showProblem("This checkout link expired."); }
              else if (t === "checkout.error") { try { console.warn("Dodo checkout error", ev); } catch (e) {} showProblem("Checkout hit a problem."); }
            } catch (e) {}
          } });
          dodoInit = true; dodoMode = mode;
        }
        D.Checkout.open({ checkoutUrl: url, elementId: "dodo-inline-checkout" }); return true;
      } catch (e) { location.href = url; return false; }   // fallback: the normal Dodo page
    }
    if (window.DodoPaymentsCheckout) return go();
    if (!dodoLoad) dodoLoad = new Promise(function (res, rej) { var sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/dodopayments-checkout@2.2.0/dist/index.js"; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
    dodoLoad.then(go, function () { location.href = url; });
    return true;
  }

  function checkout(opts) {
    opts = opts || {}; if (window.CART_LIVE === false) { open(); return Promise.resolve(false); } var a = items(); if (!a.length) { msg("Your cart is empty."); return Promise.resolve(false); }
    var u = user();
    if (!u) {   // log in first, so the key email is a verified one
      var ok = true; try { ok = window.dispatchEvent(new CustomEvent("cart:login", { cancelable: true })); } catch (e) {}
      close(); try { if (co) { co.classList.remove("on"); co.innerHTML = ""; } } catch (e) {}   // never leave the cart panel on top of the login page (it looked dead on phones)
      if (ok) { try { var cur = location.hash || "#books"; if (!/^#(login|account)/.test(cur)) sessionStorage.setItem("psr-return", cur); } catch (e) {} try { window.scrollTo(0, 0); } catch (e) {} location.hash = "#login?next=cart"; }
      return Promise.resolve(false);
    }
    var btn = box && box.querySelector("[data-go]"); if (btn) { btn.disabled = true; btn.textContent = "Opening payment..."; }
    return fetch(WORKER, { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "checkout", items: a, email: u.email, return_url: opts.return_url || "https://www.paisasamjhoraj.com/#thanks" }) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (x.ok && x.d.checkout_url) { try { window.dispatchEvent(new CustomEvent("cart:checkout")); } catch (e) {} openOverlay(x.d.checkout_url, opts.return_url || "https://www.paisasamjhoraj.com/#thanks"); return true; }
        throw new Error(x.d && x.d.error || "failed");
      }).catch(function (e) {
        if (btn) { btn.disabled = false; btn.textContent = "Check out"; }
        msg(String(e.message) === "limit" ? "Too many tries. Please wait a little and try again." : "Payment could not be opened right now. Please try again in a minute.");
        return false;
      });
  }

  window.Cart = { review: review, worker: WORKER, add: add, remove: remove, items: items, count: function () { return items().length; }, clear: clear, open: open, close: close, checkout: checkout, total: total, info: info, products: PRODUCTS };
  document.addEventListener("DOMContentLoaded", function () { badge(); });
  window.addEventListener("storage", function (e) { if (e.key === KEY) fire(); });
  badge();
})();
