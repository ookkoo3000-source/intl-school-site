/* 나도 국제학교(가칭) — shared behaviour */
(function () {
  'use strict';

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Mobile nav
  var mnav = document.getElementById('mobileNav');
  var burger = document.getElementById('burger');
  if (mnav && burger) {
    var close = mnav.querySelector('.mclose');
    var open = function () { mnav.classList.add('open'); document.body.style.overflow = 'hidden'; };
    var shut = function () { mnav.classList.remove('open'); document.body.style.overflow = ''; };
    burger.addEventListener('click', open);
    if (close) close.addEventListener('click', shut);
    mnav.addEventListener('click', function (e) { if (e.target === mnav) shut(); });
    mnav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', shut); });
  }

  // Reveal on scroll
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Accordion
  document.querySelectorAll('.acc-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.acc-item');
      var ans = item.querySelector('.acc-a');
      var isOpen = item.classList.contains('open');
      if (isOpen) {
        item.classList.remove('open');
        ans.style.maxHeight = null;
      } else {
        item.classList.add('open');
        ans.style.maxHeight = ans.scrollHeight + 'px';
      }
    });
  });

  // Lead form -> FormSubmit.co (email set per-deploy)
  var form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var endpoint = form.getAttribute('data-endpoint');
      var btn = form.querySelector('button[type="submit"]');
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = '전송 중…'; }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) throw new Error('failed');
        var fields = document.getElementById('formFields');
        var ok = document.getElementById('formSuccess');
        if (fields) fields.style.display = 'none';
        if (ok) ok.style.display = 'block';
      }).catch(function () {
        alert('전송 중 문제가 발생했어요. 전화로 문의해주시면 바로 도와드릴게요.');
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  }

  // Footer year
  var y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
})();

/* ChannelTalk — 실시간 상담 위젯 */
(function () {
  var w = window;
  if (w.ChannelIO) { return w.console.error('ChannelIO script included twice.'); }
  var ch = function () { ch.c(arguments); };
  ch.q = [];
  ch.c = function (args) { ch.q.push(args); };
  w.ChannelIO = ch;
  function l() {
    if (w.ChannelIOInitialized) { return; }
    w.ChannelIOInitialized = true;
    var s = document.createElement('script');
    s.type = 'text/javascript';
    s.async = true;
    s.src = 'https://cdn.channel.io/plugin/ch-plugin-web.js';
    var x = document.getElementsByTagName('script')[0];
    if (x.parentNode) { x.parentNode.insertBefore(s, x); }
  }
  if (document.readyState === 'complete') { l(); }
  else { w.addEventListener('DOMContentLoaded', l); w.addEventListener('load', l); }

  ChannelIO('boot', {
    pluginKey: '5546e3e5-970c-45c6-bd6e-94493260a4d3',
    hideChannelButtonOnBoot: true
  });

  function addConsultBtn() {
    if (document.getElementById('consultBtn')) { return; }
    var btn = document.createElement('button');
    btn.id = 'consultBtn';
    btn.type = 'button';
    btn.className = 'consult-btn';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg><span>실시간 상담하기</span>';
    btn.addEventListener('click', function () { ChannelIO('showMessenger'); });
    document.body.appendChild(btn);
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') { addConsultBtn(); }
  else { document.addEventListener('DOMContentLoaded', addConsultBtn); }
})();

/* 방문 보고(텔레그램): 페이지 주소·유입 경로·무작위 방문자 번호만 보냅니다. 이름·연락처 같은 입력 내용은 보내지 않습니다. */
(function () {
  var EP = 'https://visit-report.ookkoo12.workers.dev/e';
  if (window.__vr || navigator.webdriver || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])|\.github\.io$/.test(location.hostname)) return;
  window.__vr = 1;
  function send(t) {
    try {
      var v = localStorage.getItem('vr_id');
      if (!v) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('vr_id', v); }
      if (!sessionStorage.getItem('vr_l')) { sessionStorage.setItem('vr_l', location.href); sessionStorage.setItem('vr_r', document.referrer || ''); }
      var b = JSON.stringify({ t: t, p: location.pathname, l: sessionStorage.getItem('vr_l'), r: sessionStorage.getItem('vr_r'), v: v });
      if (!(navigator.sendBeacon && navigator.sendBeacon(EP, b))) fetch(EP, { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }).catch(function () {});
    } catch (e) {}
  }
  var first = false;
  try { first = !sessionStorage.getItem('vr_l'); } catch (e) {}
  send('pageview');
  if (!first && /\/thanks(\.html)?\/?$/.test(location.pathname)) send('form_submit_success');
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^tel:/i.test(h)) send('tel_click');
    else if (/^sms:/i.test(h)) send('sms_click');
    else if (/kakao\.com/i.test(h)) send('kakao_click');
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.getAttribute) return;
    var act = (f.getAttribute('action') || '') + (f.getAttribute('data-endpoint') || '');
    if (!/formsubmit|script\.google/i.test(act) && f.id !== 'leadForm') return;
    var nx = f.querySelector('input[name="_next"]');
    if (nx && /thanks/.test(nx.value)) return;
    if (!f.checkValidity || f.checkValidity()) send('form_submit');
  }, true);
  window.addEventListener('load', function () {
    try { if (typeof window.ChannelIO === 'function') window.ChannelIO('onShowMessenger', function () { send('chat_click'); }); } catch (e) {}
  });
})();

/* 방문 통계(site-stats): 통계 화면용 스크립트를 불러옵니다. 입력 내용·이름·연락처는 보내지 않습니다. */
(function () { try { if (window.__va) return; window.__va = 1; var s = document.createElement('script'); s.async = true;
  s.src = 'https://site-stats.ookkoo12.workers.dev/v.js';
  document.head.appendChild(s); } catch (e) {} })();
