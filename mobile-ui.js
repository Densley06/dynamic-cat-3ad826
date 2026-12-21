(() => {
  const mobile = window.matchMedia('(max-width: 620px)');
  const folds = [...document.querySelectorAll('.responsive-fold')];
  function setLayout() {
    folds.forEach(fold => { fold.open = !mobile.matches; });
  }
  setLayout();
  mobile.addEventListener('change', setLayout);
  document.querySelectorAll('.site-menu a').forEach(link => {
    link.addEventListener('click', () => {
      if (mobile.matches) link.closest('details').open = false;
    });
  });
  const copyPhone = document.querySelector('[data-copy-phone]');
  if (copyPhone) {
    copyPhone.addEventListener('click', async () => {
      const status = document.querySelector('.phone-copy-status');
      try {
        await navigator.clipboard.writeText('570-441-3637');
        status.textContent = 'Phone number copied.';
      } catch {
        status.textContent = 'To copy, press and hold: 570-441-3637';
      }
    });
  }
})();
