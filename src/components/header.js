(function (App) {
  'use strict';

  function createHeader(root, { page }) {
    const site = App.SITE;
    const links = site.nav
      .map((item) => {
        const active = item.id === page;
        return `<a href="${item.href}" class="site-nav__link${active ? ' is-active' : ''}"${active ? ' aria-current="page"' : ''}>${item.label}</a>`;
      })
      .join('');

    root.innerHTML = `
      <div class="site-header__inner">
        <a href="index.html" class="brand" aria-label="${site.brand_full} home">
          <span class="brand__mark" aria-hidden="true">${site.initials}</span>
          <span class="brand__text">
            <span class="brand__name">${site.brand}</span>
            <span class="brand__tag">${site.tagline}</span>
          </span>
        </a>
        <button type="button" class="nav-toggle" data-nav-toggle aria-controls="site-nav" aria-expanded="false" aria-label="Open navigation">
          <span></span><span></span><span></span>
        </button>
        <nav class="site-nav" id="site-nav" aria-label="Primary">${links}</nav>
      </div>
    `;

    const toggle = root.querySelector('[data-nav-toggle]');
    toggle.addEventListener('click', () => {
      const open = !root.classList.contains('is-nav-open');
      root.classList.toggle('is-nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
  }

  App.createHeader = createHeader;
})(window.LeafKettleApp = window.LeafKettleApp || {});
