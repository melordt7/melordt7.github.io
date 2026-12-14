/* Aviso de cookies (LGPD + guia da ANPD): aceitar, recusar e configurar com o mesmo destaque;
   medição desligada por padrão; a escolha fica guardada 12 meses e pode ser mudada pelo rodapé.
   Para ligar Google Ads ou Meta no futuro: carregue a tag só dentro de onConsent, quando c.medicao for true. */
(function () {
  var KEY = 'meloads-cookies', DAYS = 365, mem = null;
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && Date.now() - v.t < DAYS * 864e5) return v; } catch (e) { return mem; }
    return null;
  }
  function write(medicao) {
    var v = { v: 1, medicao: !!medicao, t: Date.now() }; mem = v;
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('melo:consent', { detail: v }));
    return v;
  }
  var listeners = [];
  window.meloConsent = {
    get: read,
    onConsent: function (fn) { listeners.push(fn); var c = read(); if (c) fn(c); }
  };
  document.addEventListener('melo:consent', function (e) { listeners.forEach(function (fn) { fn(e.detail); }); });

  var css = '.ck{position:fixed;left:16px;right:16px;bottom:16px;z-index:60;max-width:560px;background:#0a1222;border:1px solid #1d3159;border-radius:16px;padding:20px;box-shadow:0 24px 60px -20px rgba(10,75,255,.55);color:#dbe2ec;font:15px/1.55 Inter,system-ui,sans-serif}' +
    '.ck h2{font:600 18px "Space Grotesk",Inter,sans-serif;margin:0 0 6px;color:#fff;letter-spacing:-.01em}' +
    '.ck p{margin:0 0 14px;color:#c9d2e0}.ck a{color:#29A3FF}' +
    '.ck .bt{display:flex;flex-wrap:wrap;gap:8px}' +
    '.ck button{flex:1 1 120px;min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #29A3FF;background:transparent;color:#fff;font:600 15px Inter,sans-serif;cursor:pointer}' +
    '.ck button:hover{background:rgba(41,163,255,.12)}' +
    '.ck .opt{border-top:1px solid #17233a;margin:4px 0 14px;padding-top:12px}' +
    '.ck label{display:flex;gap:12px;align-items:flex-start;padding:8px 0;cursor:pointer}' +
    '.ck input{width:20px;height:20px;margin-top:2px;accent-color:#29A3FF;flex:none}' +
    '.ck small{display:block;color:#a7b2c4;font-size:13px}' +
    '@media(max-width:600px){.ck{left:10px;right:10px;bottom:10px;padding:16px}}';
  var box = null;
  function close() { if (box) { box.remove(); box = null; } }
  function open(showOptions) {
    close();
    if (!document.getElementById('ck-css')) { var s = document.createElement('style'); s.id = 'ck-css'; s.textContent = css; document.head.appendChild(s); }
    var cur = read();
    box = document.createElement('section');
    box.className = 'ck'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Aviso de cookies');
    box.innerHTML =
      '<h2>Cookies</h2>' +
      '<p>Uso só o necessário para o site funcionar. Com a sua permissão, posso usar cookies de medição para saber quais anúncios trazem contato. Veja a <a href="cookies.html">Política de Cookies</a>.</p>' +
      '<div class="opt" hidden>' +
        '<label><input type="checkbox" checked disabled><span><b>Necessários</b><small>Guardam a sua escolha sobre cookies. Sempre ligados.</small></span></label>' +
        '<label><input type="checkbox" id="ck-med"><span><b>Medição e anúncios</b><small>Mostram quais anúncios trouxeram visitas e contatos. Desligado até você ligar.</small></span></label>' +
      '</div>' +
      '<div class="bt"><button type="button" data-a="no">Recusar</button><button type="button" data-a="cfg">Configurar</button><button type="button" data-a="yes">Aceitar</button></div>';
    document.body.appendChild(box);
    var opt = box.querySelector('.opt'), med = box.querySelector('#ck-med'), cfg = box.querySelector('[data-a="cfg"]');
    med.checked = !!(cur && cur.medicao);
    function showOpt() { opt.hidden = false; cfg.textContent = 'Salvar escolha'; cfg.dataset.a = 'save'; }
    if (showOptions) showOpt();
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.dataset.a;
      if (a === 'yes') { write(true); close(); }
      else if (a === 'no') { write(false); close(); }
      else if (a === 'cfg') { showOpt(); med.focus(); }
      else if (a === 'save') { write(med.checked); close(); }
    });
  }
  function init() {
    document.querySelectorAll('[data-cookie-prefs]').forEach(function (b) { b.addEventListener('click', function () { open(true); }); });
    if (!read()) open(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
