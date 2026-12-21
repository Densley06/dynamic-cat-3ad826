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
})();
