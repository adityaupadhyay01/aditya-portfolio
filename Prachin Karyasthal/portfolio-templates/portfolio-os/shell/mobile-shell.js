(function () {
  'use strict';

  var mobileQuery = window.matchMedia('(max-width: 740px)');

  function promoteScreen() {
    if (!mobileQuery.matches) return;

    var frame = document.getElementById('computer-screen');
    if (!frame) return;

    /* The source runtime nests the iframe in a CSS3D transform tree. Moving
       the live document out of that tree is the only reliable way to prevent
       the renderer from shrinking it back onto the virtual monitor. */
    if (frame.parentElement && frame.parentElement !== document.body) {
      document.body.appendChild(frame);
    }

    frame.style.setProperty('position', 'fixed', 'important');
    frame.style.setProperty('inset', '0', 'important');
    frame.style.setProperty('width', '100vw', 'important');
    frame.style.setProperty('height', '100vh', 'important');
    frame.style.setProperty('padding', '0', 'important');
    frame.style.setProperty('border', '0', 'important');
    frame.style.setProperty('transform', 'none', 'important');
  }

  var observer = new MutationObserver(promoteScreen);
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', promoteScreen, { passive: true });
  promoteScreen();
})();
