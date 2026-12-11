/* ============================================================
   CITE 2027 升级版官网 — 交互脚本
   ============================================================ */
(function () {
  'use strict';
  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  doc.documentElement.classList.add('fx');

  /* ---------- 导航阴影 ---------- */
  var nav = doc.getElementById('siteNav');
  var toTop = doc.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (toTop) toTop.classList.toggle('on', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- 移动抽屉 ---------- */
  var drawer = doc.querySelector('[data-drawer]');
  var mask = doc.querySelector('[data-mask]');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('on', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (mask) mask.classList.toggle('on', open);
    doc.body.style.overflow = open ? 'hidden' : '';
  }
  Array.prototype.forEach.call(doc.querySelectorAll('[data-burger]'), function (b) {
    b.addEventListener('click', function () {
      setDrawer(true);
      var bg = doc.querySelector('[data-burger]');
      if (bg) bg.setAttribute('aria-expanded', 'true');
    });
  });
  Array.prototype.forEach.call(doc.querySelectorAll('[data-close]'), function (b) {
    b.addEventListener('click', function () { setDrawer(false); });
  });
  if (mask) mask.addEventListener('click', function () { setDrawer(false); });
  Array.prototype.forEach.call(drawer ? drawer.querySelectorAll('a') : [], function (a) {
    a.addEventListener('click', function () { setDrawer(false); });
  });

  /* ---------- 倒计时 ---------- */
  var target = new Date('2027-04-09T09:00:00+08:00').getTime();
  var els = {
    d: doc.getElementById('cd-days'), h: doc.getElementById('cd-hours'),
    m: doc.getElementById('cd-mins'), s: doc.getElementById('cd-secs')
  };
  function pad(n, len) { return String(Math.max(0, n)).padStart(len || 2, '0'); }
  function tick() {
    var diff = target - Date.now();
    if (diff <= 0) {
      els.d.textContent = '000'; els.h.textContent = '00';
      els.m.textContent = '00'; els.s.textContent = '00';
      return;
    }
    var sec = Math.floor(diff / 1000);
    els.d.textContent = pad(Math.floor(sec / 86400), 3);
    els.h.textContent = pad(Math.floor(sec % 86400 / 3600));
    els.m.textContent = pad(Math.floor(sec % 3600 / 60));
    els.s.textContent = pad(sec % 60);
  }
  if (els.s) { tick(); setInterval(tick, 1000); }

  /* ---------- 数字滚动 ---------- */
  function runCount(el) {
    var targetNum = parseInt(el.getAttribute('data-count'), 10) || 0;
    var t0 = null, dur = 1400;
    function fmt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      el.textContent = fmt(Math.round(targetNum * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
      else { el.textContent = fmt(targetNum); el.classList.add('pop'); }
    }
    requestAnimationFrame(step);
  }
  var nums = doc.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { runCount(e.target); io2.unobserve(e.target); }
      });
    }, { threshold: .5 });
    Array.prototype.forEach.call(nums, function (el) { io2.observe(el); });
  } else {
    Array.prototype.forEach.call(nums, function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  /* ---------- 展区筛选 + 搜索 ---------- */
  var zoneCards = Array.prototype.slice.call(doc.querySelectorAll('.zone-card'));
  var zfs = doc.querySelectorAll('.zf');
  var search = doc.getElementById('zoneSearch');
  var empty = doc.getElementById('zoneEmpty');
  var curFilter = 'all';
  function applyZones() {
    var q = search ? search.value.trim().toLowerCase() : '';
    var shown = 0;
    zoneCards.forEach(function (card) {
      var catOk = curFilter === 'all' || card.getAttribute('data-cat') === curFilter;
      var text = card.textContent.toLowerCase();
      var qOk = !q || text.indexOf(q) !== -1;
      var ok = catOk && qOk;
      card.classList.toggle('hide', !ok);
      if (ok) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  }
  Array.prototype.forEach.call(zfs, function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(zfs, function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      curFilter = b.getAttribute('data-filter');
      applyZones();
    });
  });
  if (search) search.addEventListener('input', applyZones);

  /* ---------- 日程切换 ---------- */
  var schTabs = doc.querySelectorAll('.sch-tab');
  var schPanels = doc.querySelectorAll('.sch-panel');
  Array.prototype.forEach.call(schTabs, function (tab) {
    tab.addEventListener('click', function () {
      var day = tab.getAttribute('data-day');
      Array.prototype.forEach.call(schTabs, function (t) {
        t.classList.toggle('on', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      Array.prototype.forEach.call(schPanels, function (p) {
        p.classList.toggle('on', p.getAttribute('data-panel') === day);
      });
    });
  });

  /* ---------- 画廊灯箱 ---------- */
  var items = Array.prototype.slice.call(doc.querySelectorAll('[data-gal]'));
  if (items.length) {
    var lb = doc.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', '图片预览');
    lb.innerHTML =
      '<div class="lb-count"></div>' +
      '<button class="lb-close" type="button" aria-label="关闭">&times;</button>' +
      '<button class="lb-nav lb-prev" type="button" aria-label="上一张">&#8249;</button>' +
      '<img class="lb-img" src="" alt="">' +
      '<button class="lb-nav lb-next" type="button" aria-label="下一张">&#8250;</button>' +
      '<div class="lb-cap"></div>';
    doc.body.appendChild(lb);
    var lbImg = lb.querySelector('.lb-img');
    var lbCap = lb.querySelector('.lb-cap');
    var lbCount = lb.querySelector('.lb-count');
    var idx = 0;
    function show(i) {
      idx = (i + items.length) % items.length;
      var it = items[idx];
      lbImg.src = it.getAttribute('data-gal');
      lbImg.alt = (it.querySelector('img') || {}).alt || '';
      var cap = it.querySelector('figcaption span');
      lbCap.textContent = cap ? cap.textContent : '';
      lbCount.textContent = (idx + 1) + ' / ' + items.length;
    }
    function openLb(i) {
      show(i);
      lb.classList.add('on');
      doc.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    }
    function closeLb() {
      lb.classList.remove('on');
      doc.body.style.overflow = '';
    }
    lb.querySelector('.lb-close').addEventListener('click', closeLb);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    items.forEach(function (it, i) {
      it.setAttribute('tabindex', '0');
      it.setAttribute('role', 'button');
      it.addEventListener('click', function () { openLb(i); });
      it.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); }
      });
    });
    doc.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---------- 表单验证 ---------- */
  var form = doc.getElementById('bookForm');
  var success = doc.getElementById('formSuccess');
  if (form) {
    function setErr(field, on) {
      field.classList.toggle('err', on);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['name', 'phone', 'company'].forEach(function (name) {
        var f = form.elements[name];
        var bad = !f.value.trim();
        setErr(f, bad);
        if (bad) ok = false;
      });
      var phone = form.elements.phone;
      if (phone.value.trim() && !/^[\d+\-\s]{7,}$/.test(phone.value.trim())) {
        setErr(phone, true); ok = false;
      }
      var email = form.elements.email;
      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        setErr(email, true); ok = false;
      }
      if (!ok) {
        var first = form.querySelector('.err');
        if (first) first.focus();
        return;
      }
      form.hidden = true;
      if (success) success.hidden = false;
    });
    Array.prototype.forEach.call(form.querySelectorAll('input,select,textarea'), function (f) {
      f.addEventListener('input', function () { setErr(f, false); });
    });
    var reset = doc.getElementById('formReset');
    if (reset) reset.addEventListener('click', function () {
      form.reset();
      form.hidden = false;
      if (success) success.hidden = true;
    });
  }

  /* ---------- 滚动渐入 ---------- */
  var rvSel = '.sec-tag,.sec-title,.sec-rule,.sec-sub,.pt-card,.zone-card,.gal-item,' +
              '.ev-card,.contact-card,.org-card,.price-card,.price-side,.side-pts li,' +
              '.svc-card,.faq-item,.form-intro,.book-form,.sch-tabs,.stat';
  var rvs = doc.querySelectorAll(rvSel);
  Array.prototype.forEach.call(rvs, function (el, i) {
    el.classList.add('rv');
    el.style.transitionDelay = ((i % 4) * .07).toFixed(2) + 's';
  });
  function reveal(el) {
    el.classList.add('on');
    setTimeout(function () { el.style.transitionDelay = ''; }, 800);
  }
  if (!('IntersectionObserver' in window) || reduce) {
    Array.prototype.forEach.call(rvs, function (el) { el.classList.add('on'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { threshold: .1, rootMargin: '0px 0px -5% 0px' });
    Array.prototype.forEach.call(rvs, function (el) { io.observe(el); });
  }

  /* ---------- 导航滚动高亮 ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav-links a'));
  var sections = navLinks.map(function (a) { return doc.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var io3 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(function (s) { io3.observe(s); });
  }

  /* ---------- Hero 粒子网络 ---------- */
  var hero = doc.querySelector('.hero');
  var cvs = doc.querySelector('.fx-canvas');
  if (hero && cvs && cvs.getContext && !reduce) {
    var ctx = cvs.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0, H = 0, pts = [], raf = 0, running = false, visible = true;
    var mouse = { x: -9999, y: -9999 };
    function build() {
      W = hero.clientWidth; H = hero.clientHeight;
      cvs.width = W * DPR; cvs.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var n = Math.max(24, Math.min(52, Math.round(W * H / 30000)));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3,
          r: 1 + Math.random() * 1.8,
          c: ['111,227,255', '34,211,238', '255,255,255', '127,176,255'][i % 4]
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        var dx = p.x - mouse.x, dy = p.y - mouse.y;
        var md = Math.sqrt(dx * dx + dy * dy);
        if (md < 130) { p.x += dx / md * .6; p.y += dy / md * .6; }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ddx = p.x - q.x, ddy = p.y - q.y;
          var d2 = ddx * ddx + ddy * ddy;
          if (d2 < 15000) {
            ctx.strokeStyle = 'rgba(120,200,255,' + (0.14 * (1 - d2 / 15000)) + ')';
            ctx.lineWidth = .7;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(' + p.c + ',.8)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) raf = requestAnimationFrame(draw);
    }
    function start() { if (!running && visible) { running = true; draw(); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    build(); start();
    window.addEventListener('resize', function () { build(); });
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('mouseleave', function () { mouse.x = mouse.y = -9999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { visible = e.isIntersecting; visible ? start() : stop(); });
      }, { threshold: 0 }).observe(hero);
    }
    doc.addEventListener('visibilitychange', function () { doc.hidden ? stop() : start(); });
  }

  /* ---------- Esc 关闭浮层 ---------- */
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setDrawer(false);
  });
})();
