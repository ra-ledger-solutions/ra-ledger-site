(function () {
  'use strict';
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('nav.main-nav');
  if (!toggle || !nav) return;
  if (!nav.id) nav.id = 'primary-nav';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  function setOpen(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  toggle.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(!nav.classList.contains('open'));
  });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setOpen(false); });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('open') && !nav.contains(e.target) && e.target !== toggle) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); }
  });
  var mq = window.matchMedia('(min-width: 681px)');
  var reset = function (ev) { if (ev.matches) setOpen(false); };
  if (mq.addEventListener) mq.addEventListener('change', reset); else if (mq.addListener) mq.addListener(reset);
})();

// Load the chat box on every page. It stays hidden until the chat service responds.
(function () {
  if (document.querySelector('script[src="/assets/chat-widget.js"]')) return;
  var s = document.createElement('script');
  s.src = '/assets/chat-widget.js';
  document.body.appendChild(s);
})();

// Lead source: remember the first page of this visit and the referring site (this tab only, no cookies),
// and include them with a contact form message so we know which pages bring inquiries.
(function () {
  try {
    if (!sessionStorage.getItem('ra_first_page')) {
      sessionStorage.setItem('ra_first_page', location.pathname);
      var ref = '';
      try { if (document.referrer) { var h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h; } } catch (_) {}
      sessionStorage.setItem('ra_referrer', ref || '(direct)');
    }
    var form = document.querySelector('form.contact-form');
    if (!form) return;
    var fp = form.querySelector('input[name="First page visited"]');
    var rs = form.querySelector('input[name="Referred by site"]');
    if (fp) fp.value = sessionStorage.getItem('ra_first_page') || '';
    if (rs) rs.value = sessionStorage.getItem('ra_referrer') || '';
  } catch (_) {}
})();

// Contact form: send without leaving the page, then show the thank-you page.
(function () {
  var form = document.querySelector('form.contact-form');
  if (!form || !window.fetch) return;
  var formLoadedAt = Date.now();
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var status = form.querySelector('.form-status');
    var ts = form.querySelector('input[name="_ts"]');
    if (ts && !ts.value) ts.value = String(Date.now() - formLoadedAt);
    var captcha = form.querySelector('.cf-turnstile');
    var captchaOn = captcha && captcha.getAttribute('data-sitekey') !== 'TURNSTILE_SITE_KEY';
    if (captchaOn && !form.querySelector('[name="cf-turnstile-response"]').value) {
      if (status) status.textContent = 'Please wait a moment for the security check to finish, then send again.';
      return;
    }
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    if (status) status.textContent = 'Sending...';
    fetch(form.action, {
      method: 'POST',
      body: new URLSearchParams(new FormData(form)),
      headers: { Accept: 'application/json' }
    })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); window.location.href = '/thank-you/'; })
      .catch(function () {
        if (btn) btn.disabled = false;
        if (window.turnstile) try { window.turnstile.reset(); } catch (_) {}
        if (status) status.textContent = 'Sorry, your message could not be sent. Please call 718-285-6959 or email info@raledgersolutions.com.';
      });
  });
})();

/* Holiday greeting bar: shows automatically before each US federal holiday, every year.
   Preview any date with ?holiday=YYYY-MM-DD */
(function () {
  'use strict';
  try {
    var q = /[?&]holiday=(\d{4})-(\d{2})-(\d{2})/.exec(location.search);
    var now = q ? new Date(+q[1], +q[2] - 1, +q[3]) : new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var Y = today.getFullYear();
    function nth(y, m, wd, n) { var d = new Date(y, m, 1); d.setDate(1 + (wd - d.getDay() + 7) % 7 + (n - 1) * 7); return d; }
    function last(y, m, wd) { var d = new Date(y, m + 1, 0); d.setDate(d.getDate() - (d.getDay() - wd + 7) % 7); return d; }
    function observed(d) { var o = new Date(d); if (o.getDay() === 6) o.setDate(o.getDate() - 1); if (o.getDay() === 0) o.setDate(o.getDate() + 1); return o; }
    function list(y) {
      return [
        ['Happy New Year', '🎆', 'Fireworks', new Date(y, 0, 1), 1],
        ['Honoring Martin Luther King Jr. Day', '🕊️', 'Dove', nth(y, 0, 1, 3), 0],
        ["Happy Presidents' Day", '🇺🇸', 'Classical building', nth(y, 1, 1, 3), 0],
        ['Remembering on Memorial Day', '🇺🇸', 'Reminder ribbon', last(y, 4, 1), 0],
        ['Celebrating Juneteenth', '🎉', 'Party popper', new Date(y, 5, 19), 1],
        ['Happy Independence Day', '🎇', 'Statue of liberty', new Date(y, 6, 4), 1],
        ['Happy Labor Day', '🛠️', 'Hammer and wrench', nth(y, 8, 1, 1), 0],
        ['Happy Columbus Day', '⛵', 'Sailboat', nth(y, 9, 1, 2), 0],
        ['Thank you, veterans, on Veterans Day', '🇺🇸', 'Military medal', new Date(y, 10, 11), 1],
        ['Happy Thanksgiving', '🦃', 'Turkey', nth(y, 10, 4, 4), 0],
        ['Merry Christmas and Happy Holidays', '🎄', 'Christmas tree', new Date(y, 11, 25), 1]
      ];
    }
    var hit = null;
    [Y - 1, Y, Y + 1].forEach(function (y) {
      list(y).forEach(function (h) {
        var day = h[3], off = h[4] ? observed(day) : day;
        var start = new Date(Math.min(day, off)); start.setDate(start.getDate() - 3);
        var end = new Date(Math.max(day, off));
        if (today >= start && today <= end && !hit) hit = { text: h[0], icon: h[1], art: h[2], off: off };
      });
    });
    if (!hit) return;
    function art(size) {
      var img = new Image(size, size);
      img.alt = ''; img.decoding = 'async';
      img.src = '/assets/holiday/' + hit.art.toLowerCase().replace(/ /g, '-') + '.png';
      img.onerror = function () { var t = document.createTextNode(hit.icon); if (img.parentNode) img.parentNode.replaceChild(t, img); };
      return img;
    }
    var brand = document.querySelector('.site-header .brand');
    if (brand) {
      var badge = document.createElement('span');
      badge.className = 'holiday-badge'; badge.setAttribute('aria-hidden', 'true'); badge.appendChild(art(28));
      brand.appendChild(badge);
      var bs = document.createElement('style');
      bs.textContent = '.site-header .brand{position:relative}.holiday-badge{position:absolute;left:28px;top:-16px;width:28px;height:28px;font-size:20px;line-height:1;pointer-events:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.18));animation:raBadge .6s ease-out both}@keyframes raBadge{from{opacity:0;transform:translateY(-6px) scale(.8)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.holiday-badge{animation:none}}@media(max-width:600px){.holiday-badge{left:22px;top:-13px;width:24px;height:24px}.holiday-badge img{width:24px;height:24px}}';
      document.head.appendChild(bs);
    }
    var key = 'ra-holiday-' + hit.off.toISOString().slice(0, 10);
    try { if (sessionStorage.getItem(key)) return; } catch (e) {}
    var bar = document.createElement('div');
    bar.className = 'holiday-bar';
    bar.setAttribute('role', 'note');
    bar.innerHTML = '<span class="holiday-icon" aria-hidden="true"></span>' +
      '<span class="holiday-text">' + hit.text + ' from RA Ledger Solutions</span>' +
      '<button type="button" class="holiday-close" aria-label="Dismiss holiday message">×</button>';
    bar.querySelector('.holiday-icon').appendChild(art(22));
    bar.querySelector('button').addEventListener('click', function () {
      bar.remove(); try { sessionStorage.setItem(key, '1'); } catch (e) {}
    });
    var style = document.createElement('style');
    style.textContent = '.holiday-bar{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 12px;padding:8px 44px 8px 16px;background:#0f2a44;color:#fff;font-size:14px;line-height:1.4;text-align:center;position:relative;border-bottom:2px solid #c9973f}' +
      '.holiday-icon{display:inline-flex}.holiday-icon img{display:block}.holiday-text{font-weight:600}' +
      '.holiday-close{position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:rgba(255,255,255,.7);font-size:20px;line-height:1;padding:6px 10px;cursor:pointer}.holiday-close:hover,.holiday-close:focus-visible{color:#fff}' +
      '@media(max-width:600px){.holiday-bar{font-size:13px;padding:7px 40px 7px 14px}.holiday-icon{display:none}}';
    document.head.appendChild(style);
    var skip = document.querySelector('.skip-link');
    if (skip && skip.parentNode === document.body) skip.after(bar); else document.body.insertBefore(bar, document.body.firstChild);
  } catch (e) {}
})();

/* Mobile bottom bar: one tap to call or book a free call online */
(function () {
  try {
    var msg = document.querySelector('.call-bar .call-msg');
    if (!msg) return;
    msg.textContent = 'Book a free call';
    msg.href = 'https://calendar.app.google/5dUvX5a5fVK2CixQ8';
    msg.target = '_blank';
    msg.rel = 'noopener';
    var call = document.querySelector('.call-bar .call-now');
    if (call) call.textContent = 'Call now';
  } catch (e) {}
})();
