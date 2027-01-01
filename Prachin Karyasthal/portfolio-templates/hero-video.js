(() => {
  const videos = document.querySelectorAll('[data-hero-video]');
  if (!videos.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileViewport = window.matchMedia('(max-width: 740px)');

  videos.forEach((video) => {
    const source = video.querySelector('source[data-src]');
    if (!source) return;

    const loadSource = () => {
      if (mobileViewport.matches && video.dataset.mobilePosterOnly === 'true') {
        source.removeAttribute('src');
        video.load();
        video.pause();
        video.classList.add('is-mobile-poster');
        return;
      }
      const nextSource = mobileViewport.matches
        ? source.dataset.mobileSrc || source.dataset.src
        : source.dataset.src;
      if (!nextSource || source.getAttribute('src') === nextSource) return;
      source.setAttribute('src', nextSource);
      video.load();
      video.classList.remove('is-mobile-poster');
    };

    const syncPlayback = () => {
      if (reducedMotion.matches) {
        video.pause();
        video.classList.add('is-reduced-motion');
        return;
      }
      if (video.classList.contains('is-mobile-poster')) {
        video.pause();
        return;
      }
      video.classList.remove('is-reduced-motion');
      void video.play().catch(() => undefined);
    };

    video.addEventListener('error', () => video.classList.add('is-failed'), { once: true });
    video.addEventListener('loadeddata', () => video.classList.remove('is-failed'));
    loadSource();
    syncPlayback();
    reducedMotion.addEventListener?.('change', syncPlayback);
    mobileViewport.addEventListener?.('change', loadSource);
  });
})();
