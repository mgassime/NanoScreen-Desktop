'use strict';

// The APK is published separately from this site. Only offer this exact build,
// even if a later release reuses the filename or has a different tag.
(() => {
  const section = document.getElementById('android');
  const link = document.getElementById('android-action');
  const status = document.getElementById('android-status');
  const repository = 'mgassime/NanoScreen-Desktop';
  const downloads = 'https://github.com/' + repository + '/releases/download/';
  const digest = 'sha256:5ca3c1048a09a652c306277b69684d48f70e0d50229e00982b8e0821da6f88ca';

  async function checkPreview() {
    try {
      // The list includes published pre-releases as well as stable releases.
      const response = await fetch('https://api.github.com/repos/' + repository + '/releases', {
        credentials: 'omit', referrerPolicy: 'no-referrer'
      });
      if (!response.ok) return;
      const releases = await response.json();
      const apk = releases.filter(release => !release.draft)
        .flatMap(release => release.assets)
        .find(asset => asset.state === 'uploaded' && asset.digest === digest &&
          asset.browser_download_url.startsWith(downloads) && /\.apk$/i.test(asset.browser_download_url));

      if (apk) {
        link.href = apk.browser_download_url;
        link.textContent = 'Download Android APK ↓';
        status.querySelector('span').textContent = 'Android Preview 1.1.1 is available on GitHub.';
      } else {
        link.href = './app/';
        link.textContent = 'Try the web app';
        status.replaceChildren('The Android APK is not available yet. You can practice in the web app.');
      }
    } catch {
      // Keep the manual GitHub Releases link if the check is unavailable.
    }
  }

  // Avoid contacting GitHub for visitors who only use the screening demo.
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    checkPreview();
  }, {rootMargin: '250px 0px'});
  observer.observe(section);
})();
