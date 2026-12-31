// Automatic entry after the first complete intro cycle. The intro canvas keeps animating.
(() => {
  let entered = false;
  addEventListener('introfinish', () => {
    if (entered) return;
    entered = true;
    document.documentElement.classList.add('armed');
    document.documentElement.classList.remove('locked');
    dispatchEvent(new Event('siteenter'));
  }, { once: true });
})();
