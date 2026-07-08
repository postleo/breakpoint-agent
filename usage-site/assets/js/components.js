/* ============================================================
   Shared layout components: header + footer.
   Injected on every page so nav/footer stay in one place.
   Works over file:// (no fetch) — pure DOM injection.
   ============================================================ */
(function () {
  const REPO = 'https://github.com/devbydeni/breakpoint-agent';

  const NAV = [
    { href: 'index.html', label: 'Home', page: 'home' },
    { href: 'setup.html', label: 'Setup', page: 'setup' },
    { href: 'cli.html', label: 'CLI', page: 'cli' },
    { href: 'api.html', label: 'API', page: 'api' },
    { href: 'telegram.html', label: 'Telegram', page: 'telegram' },
    { href: 'reference.html', label: 'Reference', page: 'reference' },
  ];

  const current = document.body.dataset.page || 'home';

  const ghIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.5v-1.7c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z"/></svg>';

  /* ---------- Header ---------- */
  const headerHost = document.getElementById('site-header');
  if (headerHost) {
    const links = NAV.map(n =>
      `<a href="${n.href}"${n.page === current ? ' class="active"' : ''}>${n.label}</a>`
    ).join('');

    headerHost.outerHTML = `
      <div class="scroll-progress" id="scrollProgress"></div>
      <header class="site-header" id="siteHeader">
        <div class="container nav">
          <a class="brand" href="index.html" aria-label="BreakPoint Agent home">
            <span class="brand-mark"></span>
            <span>BreakPoint<small>Docs · stress-test</small></span>
          </a>
          <nav class="nav-links" id="navLinks" aria-label="Primary">${links}</nav>
          <div class="nav-right">
            <a class="nav-gh" href="${REPO}" target="_blank" rel="noopener">${ghIcon}<span class="gh-label">GitHub</span></a>
            <button class="nav-toggle" id="navToggle" aria-label="Toggle menu" aria-expanded="false">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>`;
  }

  /* ---------- Footer ---------- */
  const footerHost = document.getElementById('site-footer');
  if (footerHost) {
    footerHost.outerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <a class="brand" href="index.html"><span class="brand-mark"></span><span>BreakPoint</span></a>
              <p>The docs for BreakPoint Agent — an AI engine that stress-tests your business model across every access channel.</p>
            </div>
            <div class="footer-col">
              <h4>Access</h4>
              <a href="cli.html">Command line</a>
              <a href="api.html">REST API</a>
              <a href="telegram.html">Telegram bot</a>
            </div>
            <div class="footer-col">
              <h4>Learn</h4>
              <a href="setup.html">Setup</a>
              <a href="reference.html">Input reference</a>
              <a href="reference.html#troubleshooting">Troubleshooting</a>
            </div>
            <div class="footer-col">
              <h4>Project</h4>
              <a href="${REPO}" target="_blank" rel="noopener">GitHub</a>
              <a href="${REPO}/blob/main/USAGE.md" target="_blank" rel="noopener">USAGE.md</a>
              <a href="${REPO}/blob/main/README.md" target="_blank" rel="noopener">README</a>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© <span id="year"></span> BreakPoint Agent · GPL-3.0</span>
            <span class="tag">inputs → scenarios → break-even → resilience</span>
          </div>
        </div>
      </footer>`;
    const yr = document.getElementById('year');
    if (yr) yr.textContent = new Date().getFullYear();
  }

  /* ---------- Nav interactions ---------- */
  const header = document.getElementById('siteHeader');
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  const progress = document.getElementById('scrollProgress');
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
