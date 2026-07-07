/* ============================================================
   Page interactions: reveals, copy, tabs, timelines, counters,
   terminal typewriter, gauge, scroll-to-top.
   ============================================================ */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(el => io.observe(el));
    }
  }

  /* ---------- Copy buttons ---------- */
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const block = btn.closest('.code-block');
      const pre = block && block.querySelector('pre');
      if (!pre) return;
      const text = pre.innerText;
      const done = () => {
        const orig = btn.dataset.label || 'Copy';
        btn.classList.add('copied');
        btn.querySelector('.cl').textContent = 'Copied';
        setTimeout(() => { btn.classList.remove('copied'); btn.querySelector('.cl').textContent = orig; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else { fallback(); }
      function fallback() {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------- Tabs ---------- */
  document.querySelectorAll('.tabs').forEach(tabs => {
    const btns = tabs.querySelectorAll('.tab-btn');
    const panels = tabs.querySelectorAll('.tab-panel');
    const indicator = tabs.querySelector('.tab-indicator');

    function moveIndicator(btn) {
      if (!indicator) return;
      indicator.style.left = btn.offsetLeft + 'px';
      indicator.style.width = btn.offsetWidth + 'px';
    }
    function activate(i) {
      btns.forEach((b, j) => b.classList.toggle('active', i === j));
      panels.forEach((p, j) => p.classList.toggle('active', i === j));
      moveIndicator(btns[i]);
    }
    btns.forEach((b, i) => b.addEventListener('click', () => activate(i)));
    // init
    const start = [...btns].findIndex(b => b.classList.contains('active'));
    requestAnimationFrame(() => activate(start < 0 ? 0 : start));
    window.addEventListener('resize', () => {
      const cur = [...btns].findIndex(b => b.classList.contains('active'));
      if (btns[cur]) moveIndicator(btns[cur]);
    });
  });

  /* ---------- Step timeline progress ---------- */
  document.querySelectorAll('.steps').forEach(steps => {
    const line = steps.querySelector('.progress-line');
    const items = steps.querySelectorAll('.step');
    if (!items.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(s => s.classList.add('on'));
      if (line) line.style.height = '100%';
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); });
      // grow the line to the last active step
      const active = steps.querySelectorAll('.step.on');
      if (line && active.length) {
        const last = active[active.length - 1];
        const top = steps.getBoundingClientRect().top;
        const h = last.offsetTop + last.querySelector('.step-num').offsetHeight / 2;
        line.style.height = h + 'px';
      }
    }, { threshold: 0.5, rootMargin: '0px 0px -20% 0px' });
    items.forEach(s => io.observe(s));
  });

  /* ---------- Count-up ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const dur = 1300; const start = performance.now();
      const isInt = Number.isInteger(target);
      function frame(now) {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = prefix + (isInt ? Math.round(val) : val.toFixed(1)) + suffix;
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    };
    if (reduce || !('IntersectionObserver' in window)) {
      counters.forEach(el => el.textContent = (el.dataset.prefix || '') + el.dataset.count + (el.dataset.suffix || ''));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.6 });
      counters.forEach(el => io.observe(el));
    }
  }

  /* ---------- Gauge fill ---------- */
  document.querySelectorAll('.gauge .fill').forEach(fill => {
    const len = fill.getTotalLength ? fill.getTotalLength() : 300;
    const pct = parseFloat(fill.dataset.pct || '70') / 100;
    fill.style.strokeDasharray = len;
    fill.style.strokeDashoffset = len;
    if (reduce) { fill.style.strokeDashoffset = len - len * pct; return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          fill.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(0.22,1,0.36,1)';
          fill.style.strokeDashoffset = len - len * pct;
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    io.observe(fill);
  });

  /* ---------- Terminal typewriter ---------- */
  const term = document.querySelector('[data-typewriter]');
  if (term) {
    const lines = JSON.parse(term.dataset.lines || '[]');
    const host = term.querySelector('.tw-out');
    const cursor = term.querySelector('.cursor');
    if (host && lines.length && !reduce) {
      let li = 0;
      function typeLine() {
        if (li >= lines.length) { if (cursor) cursor.style.display = 'none'; return; }
        const item = lines[li];
        const el = document.createElement('div');
        el.className = 'line';
        host.appendChild(el);
        if (item.instant) {
          el.innerHTML = item.html;
          li++; setTimeout(typeLine, item.pause || 300);
          return;
        }
        const raw = item.text;
        let ci = 0;
        (function typeChar() {
          el.textContent = raw.slice(0, ci);
          if (item.cls) el.className = 'line ' + item.cls;
          ci++;
          if (ci <= raw.length) { setTimeout(typeChar, 26 + Math.random() * 34); }
          else { li++; setTimeout(typeLine, item.pause || 480); }
        })();
      }
      setTimeout(typeLine, 500);
    } else if (host && reduce) {
      host.innerHTML = lines.map(l => `<div class="line ${l.cls || ''}">${l.html || l.text || ''}</div>`).join('');
      if (cursor) cursor.style.display = 'none';
    }
  }

  /* ---------- Scroll-to-top ---------- */
  const top = document.querySelector('.scroll-top');
  if (top) {
    window.addEventListener('scroll', () => {
      top.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }

  /* ---------- Animate SVG branch paths when visible ---------- */
  document.querySelectorAll('[data-animate-branch]').forEach(svg => {
    const paths = svg.querySelectorAll('.bpath');
    paths.forEach(p => {
      const len = p.getTotalLength ? p.getTotalLength() : 200;
      p.style.strokeDasharray = len; p.style.strokeDashoffset = reduce ? 0 : len;
    });
    if (reduce) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          paths.forEach((p, i) => {
            p.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(0.22,1,0.36,1)';
            p.style.transitionDelay = (i * 0.18) + 's';
            p.style.strokeDashoffset = '0';
          });
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.35 });
    io.observe(svg);
  });
})();
