// Loads Google Tag Manager only when a container ID is configured at build time.
(function (s) {
  var id = s && s.getAttribute('data-gtm');
  if (!id) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  var j = document.createElement('script');
  j.async = true; j.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
  document.head.appendChild(j);
})(document.currentScript);
