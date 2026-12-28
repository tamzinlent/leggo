{
  document.documentElement.style.overflow = 'hidden';
  const go = () => {
    if (!self.GAMEX) {
      document.getElementById('gm').innerHTML =
        '<p style="padding:30vh 24px 0;font-size:22px">The game couldn’t load. Check your signal and try again.</p>';
      return;
    }
    GAMEX.onclose = () => {
      try {
        parent.postMessage({ tlPlay: 'close' }, '*');
      } catch (_) {}
    };
    document.fonts.ready.then(() => GAMEX.open());
  };
  go();
}
