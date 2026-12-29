{
// Mesmo modelo do formulario do ecoarplay.com.br. So envia de verdade no dominio do site.
const PREVIA = !/(^|\.)ecsys\.com\.br$/.test(location.hostname);
const API_CONTATO = 'https://app.ecoarplay.com.br/api/contato/';
const ORIGEM = 'ecSys';
// Google Analytics: preencher com o ID da propriedade do ecsys.com.br (G-XXXXXXXXXX). Vazio = sem medição.
// Google Analytics: carregado por /assets/js/consentimento.js, só depois do aceite de cookies.
// ===== Origem da visita (sem dados pessoais; só fica guardada no navegador com o consentimento de estatísticas) =====
var ORIGEM_VISITA = (function(){
  function limpar(v){
    v = String(v || '').trim().toLowerCase();
    if (!v || v.length > 60 || /@|%40/.test(v) || /\d{6,}/.test(v.replace(/\D+/g, function(m){ return m.length > 1 ? ' ' : ''; }))) return '';
    return v.replace(/[^a-z0-9._\-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  }
  function ler(st, k){ try { return JSON.parse(st.getItem(k) || 'null'); } catch(e){ return null; } }
  function gravar(st, k, v){ try { st.setItem(k, JSON.stringify(v)); } catch(e){} }
  function pode(){ return !!(window.ecConsent && window.ecConsent.estatisticas); }
  var q = {}; try { new URLSearchParams(location.search).forEach(function(v, k){ q[k] = v; }); } catch(e){}
  var ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch(e){}
  if (ref && ref === location.hostname.replace(/^www\./, '')) ref = '';
  ref = limpar(ref);
  var fonte = limpar(q.utm_source) || ref || 'direto';
  var agora = { fonte: fonte, meio: limpar(q.utm_medium) || (q.gclid ? 'cpc' : (ref ? 'referencia' : '')), campanha: limpar(q.utm_campaign), site_anterior: ref, entrada: location.pathname.slice(0, 80), data: new Date().toISOString().slice(0, 10) };
  var primeira = agora, sessao = agora;
  function carregar(){
    if (!pode()) return;
    var p = ler(localStorage, 'ec_origem_primeira'); if (p) primeira = p; else gravar(localStorage, 'ec_origem_primeira', agora);
    var s = ler(sessionStorage, 'ec_origem_sessao'); if (s) sessao = s; else gravar(sessionStorage, 'ec_origem_sessao', agora);
  }
  carregar();
  document.addEventListener('ec-consentimento', function(){ if (pode()) carregar(); else { primeira = agora; sessao = agora; } });
  function txt(o){ return [o.fonte, o.meio, o.campanha].filter(Boolean).join(' / ') + ' (entrada ' + o.entrada + ', ' + o.data + ')'; }
  return {
    texto: function(){ return pode() ? 'Origem técnica: primeira visita ' + txt(primeira) + '; esta visita ' + txt(sessao) : 'Origem técnica: esta visita ' + txt(agora); },
    ga: function(){ return { fonte_primeira: primeira.fonte, fonte_sessao: sessao.fonte, campanha: sessao.campanha || primeira.campanha || '' }; }
  };
})();
const medir = (evento, dados) => { try { if (window.gtag && window.ecConsent && window.ecConsent.estatisticas) gtag('event', evento, dados || {}); } catch (_) {} };
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a'); if (!a) return;
  const sec = a.closest('section'), origem = sec && sec.id ? sec.id : 'outro';
  if (/wa\.me/.test(a.href)) medir('clique_whatsapp', Object.assign({ origem }, ORIGEM_VISITA.ga()));
  else if (/ecoarplay\.com\.br/.test(a.href)) medir('clique_ecoarplay', { origem });
  else if (a.dataset.interesse) medir('clique_cta', { acao: a.dataset.interesse });
});
const el = (id) => document.getElementById(id);
const v = (id) => el(id).value.trim();
const aviso = (texto, erro) => { el('f_feedback').textContent = texto; el('f_feedback').style.color = erro ? '#B3261E' : '#0C1524'; };
document.querySelectorAll('[data-interesse]').forEach((a) => a.addEventListener('click', () => { el('f_uso').value = a.dataset.interesse; }));
el('leadForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const ddd = v('f_ddd').replace(/\D/g, ''), tel = v('f_tel').replace(/\D/g, '');
  if (!v('f_nome') || !v('f_email')) return aviso('Preencha ao menos o nome e o e-mail.', true);
  if ((ddd || tel) && (ddd.length !== 2 || tel.length < 8 || tel.length > 9)) return aviso('Confira o telefone: DDD com 2 números e telefone com 8 ou 9.', true);
  const telefone = tel ? '(' + ddd + ') ' + tel.slice(0, -4) + '-' + tel.slice(-4) : '';
  const dados = {
    origem: ORIGEM, nome: v('f_nome'), email: v('f_email'), empresa: '[' + ORIGEM + '] ' + (v('f_empresa') || v('f_nome')), telefone,
    uso: v('f_uso') || 'Não informado', terminais: v('f_term'),
    mensagem: (telefone ? 'Telefone/WhatsApp: ' + telefone + '\n\n' : '') + (v('f_origem') ? 'Como nos conheceu: ' + v('f_origem') + '\n\n' : '') + (v('f_msg') || '-') + '\n\n' + ORIGEM_VISITA.texto(), website: v('f_site')
  };
  const comoConheceu = v('f_origem') || 'nao informado';
  const enviando = el('leadForm').querySelector('button[type=submit]'); if (enviando && enviando.disabled) return; if (enviando) enviando.disabled = true;
  if (!PREVIA) {
    aviso('Enviando…');
    try {
      const r = await fetch(API_CONTATO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
      if (!r.ok) throw new Error('http ' + r.status);
    } catch (_) { if (enviando) enviando.disabled = false; return aviso('Não foi possível enviar agora. Tente de novo em instantes ou fale pelo WhatsApp (47) 93384-9494.', true); }
  }
  if (!PREVIA) medir('generate_lead', Object.assign({ metodo: 'formulario', site: 'ecsys', interesse: dados.uso, como_conheceu: comoConheceu }, ORIGEM_VISITA.ga()));
  el('leadForm').reset();
  if (enviando) enviando.disabled = false;
  aviso(PREVIA ? 'Esta é uma prévia e nada foi enviado. No site pronto aparecerá: "Mensagem enviada. Em breve entraremos em contato."' : 'Mensagem enviada. Em breve entraremos em contato.');
});
}
