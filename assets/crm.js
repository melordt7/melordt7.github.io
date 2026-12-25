/* Liga o site ao CRM: ao clicar no WhatsApp, a mensagem ganha 3 emojis sorteados (ex.: 🌻⚡🏆),
   que faz a conversa entrar no funil como contato vindo do site.
   A campanha do anúncio só é guardada e enviada se a pessoa aceitar os cookies de medição (consent.js). */
(function () {
  var URL_CRM = 'https://xxlnwlgbscfhjalozqys.supabase.co/functions/v1/captura';
  var CHAVE = '41717e8758e74d25bb04c77df337d58c'; // chave pública: só permite criar contato, nunca ler
  var KEY = 'meloads-origem', DIAS = 90;
  var CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  var origem = {}, tem = false, p = new URLSearchParams(location.search);
  CAMPOS.forEach(function (k) { var v = p.get(k); if (v) { origem[k] = v.slice(0, 300); tem = true; } });

  function permitiu() { var c = window.meloConsent && window.meloConsent.get(); return !!(c && c.medicao); }
  if (window.meloConsent) window.meloConsent.onConsent(function (c) {
    try {
      if (!c.medicao) localStorage.removeItem(KEY);
      else if (tem) localStorage.setItem(KEY, JSON.stringify({ d: origem, t: Date.now() }));
    } catch (e) {}
  });
  function lerOrigem() {
    if (!permitiu()) return {};
    if (tem) return origem;
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && Date.now() - v.t < DIAS * 864e5) return v.d; } catch (e) {}
    return {};
  }
  // Mesma lista da função captura do CRM: mudou aqui, muda lá.
  var EMOJIS = Array.from('🌻🌟🎯🍀🔥🎈🏆⚡🚀🌵🌴🌊🍎🍋🍇🍓🥝🍍🥑🍕🍩🎁🎨🎵🎸🎲🎬📚📌📷💡💎🔔🔑🔍⏰☕⛵⚽🏀🎾🚲🚗🚁🏠🎒🌙🌎🐝🐢🐬🐧🦊🦋🐙🐞🌸🌹🍁🍪');
  function codigo() {
    var s = [], a = new Uint8Array(1);
    while (s.length < 3) { // 3 emojis diferentes; acima de 239 sorteia de novo, para todos terem a mesma chance
      crypto.getRandomValues(a);
      var e = EMOJIS[a[0] % 60];
      if (a[0] < 240 && s.indexOf(e) < 0) s.push(e);
    }
    return s.join('');
  }
  function marcar(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"],a[data-wa]');
    if (!a) return;
    try {
      var u = new URL(a.getAttribute('data-wa') || a.href), texto = u.searchParams.get('text');
      if (!texto) return; // contato de privacidade e cookies: não é pedido de orçamento
      var cod = codigo(), o = lerOrigem();
      var corpo = { chave: CHAVE, tipo: 'clique_wa', codigo: cod, pagina: location.host + location.pathname };
      for (var k in o) corpo[k] = o[k];
      var txt = JSON.stringify(corpo);
      if (!(navigator.sendBeacon && navigator.sendBeacon(URL_CRM, new Blob([txt], { type: 'text/plain' }))))
        fetch(URL_CRM, { method: 'POST', body: txt, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(function () {});
      a.setAttribute('data-wa', u.href);
      // endereço completo: o wa.me troca emoji por "\uFFFD" quando passa pela página do WhatsApp
      a.href = 'https://api.whatsapp.com/send?phone=' + u.pathname.slice(1) + '&text=' + encodeURIComponent(texto + ' ' + cod);
    } catch (err) {} // qualquer falha: o botão abre o WhatsApp normalmente
  }
  document.addEventListener('click', marcar, true);
  document.addEventListener('auxclick', marcar, true);
})();
