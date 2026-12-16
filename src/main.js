(function (App) {
  'use strict';

  function initApp() {
    const page = document.body.dataset.page || 'home';
    const header = document.getElementById('site-header');
    const footer = document.getElementById('site-footer');
    if (header) App.createHeader(header, { page });
    if (footer) App.createFooter(footer);
  }

  document.addEventListener('DOMContentLoaded', initApp);
})(window.LeafKettleApp = window.LeafKettleApp || {});
