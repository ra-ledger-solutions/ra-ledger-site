(function () {
  if (window.__raChatLoaded) return; // never start twice on one page
  window.__raChatLoaded = true;
  // The Free Tools page promises that nothing typed there is sent anywhere, so the chat stays off it.
  if (/^\/tools(\/|$)/.test(location.pathname)) return;
  // Set this to the URL of your chat backend (see note below). Leave empty to show a contact fallback.
  var CHAT_API_URL = 'https://ra-ledger-phone.onrender.com/chat';

  var css = ''
  + '#ra-chat-btn{position:fixed;right:16px;bottom:16px;z-index:9999;display:inline-flex;align-items:center;gap:10px;background:#c9973f;color:#0b2038;border:3px solid #fff;border-radius:999px;padding:14px 22px 14px 16px;font:700 17px system-ui,Arial,sans-serif;cursor:pointer;box-shadow:0 6px 22px rgba(11,32,56,.35);animation:ra-pulse 2.4s ease-out 1.5s 3}'
  + '#ra-chat-btn:hover{background:#dcae57;transform:translateY(-1px)}'
  + '#ra-chat-btn svg{width:26px;height:26px;flex:none}'
  + '@keyframes ra-pulse{0%{box-shadow:0 0 0 0 rgba(201,151,63,.65),0 6px 22px rgba(11,32,56,.35)}100%{box-shadow:0 0 0 18px rgba(201,151,63,0),0 6px 22px rgba(11,32,56,.35)}}'
  + '@media (prefers-reduced-motion:reduce){#ra-chat-btn{animation:none}}'
  + '@media (max-width:480px){#ra-chat-btn{font-size:16px;padding:13px 18px 13px 14px}}'
  // On phones the button sits inside the bottom call bar as an icon, so it never covers the page.
  + '#ra-chat-btn.in-bar{position:static;flex:0 0 52px;justify-content:center;padding:0;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:6px;box-shadow:none;animation:none;transform:none}'
  + '#ra-chat-btn.in-bar:hover{background:rgba(255,255,255,.12)}'
  + '#ra-chat-btn.in-bar span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
  + '#ra-chat-box{position:fixed;right:16px;bottom:72px;z-index:9999;width:min(340px,calc(100vw - 32px));height:440px;max-height:calc(100vh - 170px);display:none;flex-direction:column;background:#fff;border:1px solid #c9d1da;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.25);font:14px system-ui,Arial,sans-serif;color:#1a1a1a}'
  + '#ra-chat-box.open{display:flex}'
  + '#ra-chat-head{background:#12314f;color:#fff;padding:10px 12px;border-radius:12px 12px 0 0;font-weight:600;display:flex;justify-content:space-between;align-items:center}'
  + '#ra-chat-head button{background:none;border:0;color:#fff;font-size:22px;line-height:1;min-width:36px;min-height:32px;cursor:pointer}'
  + '#ra-chat-log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}'
  + '.ra-msg{padding:8px 10px;border-radius:10px;max-width:85%;white-space:pre-wrap;line-height:1.4}'
  + '.ra-bot{background:#f1f4f8;align-self:flex-start}.ra-user{background:#12314f;color:#fff;align-self:flex-end}'
  + '#ra-chat-form{display:flex;gap:6px;padding:8px;border-top:1px solid #e1e6ec}'
  + '#ra-chat-form input{flex:1;min-width:0;padding:10px;border:1px solid #8593a0;border-radius:8px;background:#fff;color:#1a1a1a;font:16px system-ui,Arial,sans-serif}'
  + '#ra-chat-form button{background:#c9973f;color:#0b2038;border:0;border-radius:8px;padding:0 14px;font:600 14px system-ui,Arial,sans-serif;cursor:pointer}'
  + '.ra-disc{font-size:12px;line-height:1.35;color:#555;padding:0 10px 6px}'
  + '#ra-chat-form input::placeholder{color:#5c6873;opacity:1}'
  + '@media (prefers-color-scheme:dark){#ra-chat-box{background:#152435;border-color:#3b5069;color:#e8eef5}#ra-chat-head{background:#0b2038}.ra-bot{background:#22354a}.ra-user{background:#c9973f;color:#0b2038}'
  + '#ra-chat-form{border-top-color:#2a3d52}#ra-chat-form input{background:#0f1c2b;color:#e8eef5;border-color:#6d8196}#ra-chat-form input::placeholder{color:#a5b5c5}.ra-disc{color:#a5b5c5}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'ra-chat-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Chat with us');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'ra-chat-box');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.2 1.1 4.2 3 5.6V21l3.7-2.2c1 .3 2.1.4 3.3.4 5.5 0 10-3.6 10-8.2S17.5 3 12 3zm-4.5 9.4a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm4.5 0a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm4.5 0a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6z"/></svg><span>Chat with us</span>';

  var box = document.createElement('div');
  box.id = 'ra-chat-box';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Chat with RA Ledger Solutions');
  box.innerHTML = '<div id="ra-chat-head"><span>RA Ledger Assistant</span><button type="button" aria-label="Close chat">&times;</button></div>'
    + '<div id="ra-chat-log" role="log" aria-live="polite" tabindex="0" aria-label="Conversation"></div>'
    + '<div class="ra-disc">Automated assistant. Your messages are sent to our AI service to write a reply, so please don\'t share sensitive details. Not tax or legal advice. Questions? Call <span style="white-space:nowrap">718-285-6959</span>.</div>'
    + '<form id="ra-chat-form"><input id="ra-chat-input" type="text" maxlength="500" placeholder="Ask a question..." aria-label="Your question"><button type="submit">Send</button></form>';

  // On phones the site shows a fixed call bar along the bottom: put the button in it as an icon (it used to float
  // above the bar and covered page content, e.g. the credentials in the first screen), and open the chat above it.
  function place() {
    var bar = document.querySelector('.call-bar'), inBar = false, lift = 0;
    if (bar) {
      var cs = window.getComputedStyle(bar);
      inBar = cs.display !== 'none' && cs.position === 'fixed';
    }
    if (inBar) {
      if (btn.parentNode !== bar) bar.appendChild(btn);
      btn.classList.add('in-bar'); btn.style.bottom = '';
      lift = Math.round(bar.getBoundingClientRect().height);
      box.style.bottom = (lift + 12) + 'px';
    } else {
      if (btn.parentNode !== document.body) document.body.appendChild(btn);
      btn.classList.remove('in-bar'); btn.style.bottom = '16px';
      box.style.bottom = '84px';
    }
  }

  // Stay hidden until the chat backend answers, so visitors never see a broken chat button.
  // After a quiet spell the backend sleeps and takes up to a minute to wake, so keep asking for a while.
  btn.style.display = 'none';
  document.body.appendChild(btn);
  document.body.appendChild(box);
  place();
  window.addEventListener('resize', place);
  if (CHAT_API_URL) {
    var tries = 0;
    (function check() {
      tries++;
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, 75000) : 0;
      fetch(CHAT_API_URL, { method: 'GET', cache: 'no-store', signal: ctl ? ctl.signal : undefined })
        .then(function (r) { clearTimeout(timer); if (r.ok) btn.style.display = ''; else throw new Error('HTTP ' + r.status); })
        .catch(function () { clearTimeout(timer); if (tries < 6) setTimeout(check, 10000); });
    })();
  }

  var log = box.querySelector('#ra-chat-log');
  var form = box.querySelector('#ra-chat-form');
  var input = box.querySelector('#ra-chat-input');
  var history = [];

  function add(text, who) {
    var d = document.createElement('div');
    d.className = 'ra-msg ' + (who === 'user' ? 'ra-user' : 'ra-bot');
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }

  function setOpen(open) {
    box.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () {
    setOpen(!box.classList.contains('open'));
    if (!box.classList.contains('open')) return;
    if (!log.childElementCount) {
      add('Hi! I can answer general questions about RA Ledger Solutions bookkeeping and QuickBooks services. What can I help with?', 'bot');
    }
    input.focus();
  });
  box.querySelector('#ra-chat-head button').addEventListener('click', function () { setOpen(false); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) { setOpen(false); btn.focus(); } });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) return;
    input.value = '';
    add(q, 'user');
    history.push({ role: 'user', content: q });
    if (!CHAT_API_URL) { add('The chat is not connected yet. Please email info\u0040raledgersolutions.com.', 'bot'); return; }
    var wait = document.createElement('div');
    wait.className = 'ra-msg ra-bot';
    wait.textContent = '...';
    log.appendChild(wait);
    var slow = setTimeout(function () { wait.textContent = 'One moment, the assistant is starting up...'; }, 8000);
    try {
      var res = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-10) })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      clearTimeout(slow);
      var reply = String(data.reply || 'Sorry, I could not answer that. Please email info\u0040raledgersolutions.com.');
      wait.remove();
      add(reply, 'bot');
      history.push({ role: 'assistant', content: reply });
    } catch (err) {
      clearTimeout(slow);
      wait.textContent = 'Sorry, the chat is unavailable right now. Please email info\u0040raledgersolutions.com.';
    }
  });
})();
