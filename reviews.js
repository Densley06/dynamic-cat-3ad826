document.querySelectorAll('.review-toggle').forEach(button => {
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    document.getElementById(button.getAttribute('aria-controls')).classList.toggle('is-expanded', expanded);
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Read less' : 'Read more';
  });
});

document.querySelectorAll('[data-close-reviews], [data-close-addons]').forEach(button => {
  button.addEventListener('click', () => {
    const reviews = button.closest('details');
    reviews.open = false;
    const heading = reviews.querySelector('summary');
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'center', behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  });
});
