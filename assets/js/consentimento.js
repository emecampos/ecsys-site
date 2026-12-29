/* Aviso de cookies + Google Consent Mode (modo básico: o Google Analytics só carrega depois do "Aceitar").
   Uso: <script src="/assets/js/consentimento.js" data-ga="G-XXXX" data-host="dominio.com.br"></script> */
(function () {
  var tag = document.currentScript;
  var GA = tag && tag.getAttribute('data-ga');
  var HOST = tag && tag.getAttribute('data-host');
  var CHAVE = 'ec_consentimento', VERSAO = 1;
  var noDominio = !HOST || new RegExp('(^|\\.)' + HOST.replace(/\./g, '\\.') + '$').test(location.hostname);

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });

  function ler() { try { var v = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (!v || v.v !== VERSAO) return null; if (v.data && (Date.now() - Date.parse(v.data)) > 365 * 864e5) return null; return v; } catch (e) { return null; } }
  function gravar(estat) { var v = { v: VERSAO, estatisticas: !!estat, data: new Date().toISOString().slice(0, 10) }; try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) {} return v; }

  var carregado = false;
  function carregarGA() {
    if (carregado || !GA || !noDominio) return; carregado = true;
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; document.head.appendChild(s);
    gtag('js', new Date()); gtag('config', GA);
  }
  function apagarCookiesGA() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) { var d = location.hostname.split('.'); for (var i = 0; i < d.length - 1; i++) { var dom = d.slice(i).join('.'); document.cookie = n + '=; Max-Age=0; path=/; domain=.' + dom; } document.cookie = n + '=; Max-Age=0; path=/'; }
    });
    try { localStorage.removeItem('ec_origem_primeira'); sessionStorage.removeItem('ec_origem_sessao'); } catch (e) {}
  }
  function aplicar(v) {
    window.ecConsent = { estatisticas: !!(v && v.estatisticas), decidido: !!v };
    if (window.ecConsent.estatisticas) { gtag('consent', 'update', { analytics_storage: 'granted' }); carregarGA(); }
    else if (v) { gtag('consent', 'update', { analytics_storage: 'denied' }); apagarCookiesGA(); }
    try { document.dispatchEvent(new CustomEvent('ec-consentimento', { detail: window.ecConsent })); } catch (e) {}
  }

  var css = '#ec-cookies{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:760px;margin:0 auto;background:#0C1524;color:#F4F6F8;border-radius:12px;padding:18px 20px;box-shadow:0 8px 32px rgba(0,0,0,.35);font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}'
    + '#ec-cookies p{margin:0 0 12px}#ec-cookies a{color:#FFC931}#ec-cookies .b{display:flex;flex-wrap:wrap;gap:8px}'
    + '#ec-cookies p,#ec-cookies label,#ec-cookies span{color:#F4F6F8}#ec-cookies button{font:inherit;font-weight:700;border-radius:6px;padding:9px 16px;cursor:pointer;border:2px solid #FFC931;background:transparent;color:#FFFFFF}'
    + '#ec-cookies button:focus-visible{outline:3px solid #FFFFFF;outline-offset:2px}'
    + '#ec-cookies fieldset{border:1px solid #3B4F6B;border-radius:8px;margin:0 0 12px;padding:10px 14px}#ec-cookies label{display:flex;gap:10px;align-items:flex-start;margin:6px 0}#ec-cookies input{margin-top:4px;width:18px;height:18px}#ec-cookies small{color:#C9D3E0;display:block}';
  function abrir(personalizar) {
    var atual = ler();
    var box = document.getElementById('ec-cookies');
    if (!box) {
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      box = document.createElement('div'); box.id = 'ec-cookies'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite'); box.setAttribute('aria-label', 'Preferências de cookies');
      document.body.appendChild(box);
    }
    box.innerHTML = '<p>Usamos cookies do Google Analytics para contar visitas e saber de onde vêm os contatos. Eles só são ativados se você aceitar. O site e o formulário funcionam do mesmo jeito se você recusar. <a href="/privacidade/">Política de privacidade</a></p>'
      + (personalizar ? '<fieldset><legend>Escolha o que permitir</legend>'
        + '<label><input type="checkbox" checked disabled><span><b>Necessários</b><small>Funcionamento do site, do formulário e o registro desta escolha. Sempre ativos.</small></span></label>'
        + '<label><input type="checkbox" id="ec-c-estat"' + (atual && atual.estatisticas ? ' checked' : '') + '><span><b>Estatísticas</b><small>Google Analytics e a origem da visita guardada no navegador (por exemplo, se você veio do Google ou do ChatGPT).</small></span></label>'
        + '</fieldset><div class="b"><button type="button" class="p" data-a="salvar">Salvar escolha</button><button type="button" data-a="aceitar">Aceitar todos</button><button type="button" data-a="recusar">Recusar</button></div>'
        : '<div class="b"><button type="button" class="p" data-a="aceitar">Aceitar</button><button type="button" data-a="recusar">Recusar</button><button type="button" data-a="personalizar">Personalizar</button></div>');
    box.hidden = false;
    box.onclick = function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'personalizar') return abrir(true);
      var estat = a === 'aceitar' ? true : a === 'recusar' ? false : !!(document.getElementById('ec-c-estat') || {}).checked;
      aplicar(gravar(estat)); box.hidden = true;
    };
    var b = box.querySelector('button'); if (b) b.focus({ preventScroll: true });
  }
  window.ecCookies = { abrir: function () { abrir(true); } };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cookies]'); if (!a) return; e.preventDefault(); abrir(true);
  });
  var escolha = ler(); aplicar(escolha);
  if (!escolha) { if (document.body) abrir(false); else document.addEventListener('DOMContentLoaded', function () { abrir(false); }); }
})();
