/* Google Tag Manager: só carrega depois que a pessoa aceita os cookies de medição (consent.js).
   Eventos enviados ao Tag Manager: whatsapp_click e instagram_click, com "local_clique". */
(function () {
  var ID = 'GTM-NRVBBG7Z', loaded = false;
  var dl = window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dl.push(arguments); };
  function state(v) { return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v }; }
  window.gtag('consent', 'default', state('denied'));

  function load() {
    loaded = true;
    dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
    document.head.appendChild(s);
  }
  function clearCookies() {
    var parts = location.hostname.split('.');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat|_gcl|_fbp|_fbc)/.test(n)) return;
      var end = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      document.cookie = end;
      for (var i = 0; i < parts.length - 1; i++) document.cookie = end + ';domain=.' + parts.slice(i).join('.');
    });
  }

  window.meloConsent.onConsent(function (c) {
    if (c.medicao) {
      window.gtag('consent', 'update', state('granted'));
      if (!loaded) load();
    } else if (loaded) {
      /* retirou a permissão: apaga os cookies e recarrega sem o Tag Manager */
      window.gtag('consent', 'update', state('denied'));
      clearCookies();
      location.reload();
    }
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !loaded) return;
    var ev = /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(a.href) ? 'whatsapp_click' : /^https:\/\/www\.instagram\.com\//.test(a.href) ? 'instagram_click' : '';
    if (!ev) return;
    var sec = a.closest('section[id]');
    dl.push({ event: ev, local_clique: a.classList.contains('fab') ? 'botao_flutuante' : a.closest('footer') ? 'rodape' : sec ? sec.id : 'pagina' });
  });
})();
