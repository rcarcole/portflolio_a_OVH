/* PolitiCards · conexión con el servidor de partidas en línea. Solo existe si la página trae window.PC_SERVIDOR; sin él, el juego es el de siempre. */
/* la carta del rival que no se puede ver. No es enumerable: así no sale en mazos, listas ni sorteos */
Object.defineProperty(C, '?', { value: { id: '?', n: 'Carta', s: 'N', t: 'Evento', c: 0, a: 0, h: 0, x: '', sp: true } });
const RED = (() => {
  let w = null, llave = null, oye = () => { }, primero = null, corte = 0, reint = 0, vez = 0; const K = 'pc-red';
  const lee = s => { try { return JSON.parse(s.getItem(K)); } catch { return null; } }, guarda = d => { for (const s of [() => sessionStorage, () => localStorage]) try { d ? s().setItem(K, JSON.stringify(d)) : s().removeItem(K); } catch { } };
  const cajon = f => { try { return f(); } catch { return null; } };
  function abre() {
    clearTimeout(reint); const yo = ++vez, s = w = new WebSocket(`${window.PC_SERVIDOR}?sala=${encodeURIComponent(llave?.sala || primero.sala || 'nueva')}`); let abierto = false;
    s.onopen = () => { if (yo !== vez) return s.close(); abierto = true; corte = 0; s.send(JSON.stringify(llave ? { t: 'vuelve', ...llave } : primero)); };
    s.onmessage = e => { if (yo !== vez || e.data === 'pong') return; const m = JSON.parse(e.data); if (m.t === 'sala') { llave = { sala: m.sala, llave: m.llave }; guarda(llave); } if (m.t === 'error' && m.falta) { llave = null; guarda(null); } oye(m); };
    s.onclose = e => {
      if (yo !== vez) return; w = null; if (e.code === 4001) { llave = null; return oye({ t: 'echado' }); } if (e.code === 4011) { llave = null; guarda(null); return oye({ t: 'perdida' }); }
      if (!llave) return oye({ t: 'sinred' }); if (!corte) { corte = Date.now(); if (abierto) oye({ t: 'corte' }); } if (Date.now() - corte > 65e3) { return oye({ t: 'perdida' }); } reint = setTimeout(abre, 1500);
    };
  }
  /* un latido: el servidor sabe quién sigue ahí sin tener que despertarse */
  setInterval(() => { if (w?.readyState === 1) w.send('ping'); }, 25e3);
  /* al irse a otra página, el navegador puede dejar esta congelada con la conexión abierta: se corta, y si vuelve atrás se reconecta sola */
  addEventListener('pagehide', () => w?.close());
  const empieza = (m, f) => { cierra(); oye = f; primero = m; abre(); };
  function cierra(olvida = true) { vez++; clearTimeout(reint); w?.close(); w = null; llave = null; corte = 0; if (olvida) guarda(null); }
  return {
    get hay() { return !!window.PC_SERVIDOR; }, get sala() { return llave?.sala; }, cierra,
    /* aqui: guardada en esta pestaña; si no, en este navegador */
    guardada: aqui => cajon(() => lee(sessionStorage)) || (aqui ? null : cajon(() => lee(localStorage))),
    crea: (nombre, hero, deck, f) => empieza({ t: 'crea', nombre, hero, deck }, f), entra: (nombre, sala, hero, deck, f) => empieza({ t: 'entra', nombre, sala, hero, deck }, f),
    vuelve(f) { const d = RED.guardada(); if (!d) return false; cierra(false); oye = f; llave = d; abre(); return true; },
    /* aviso de partida contra la máquina. Si no hay conexión, se pierde y no pasa nada */
    apunta(d) { if (window.PC_SERVIDOR) try { fetch(window.PC_SERVIDOR.replace(/^ws/, 'http').replace(/\/?$/, '/partida'), { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify(d) }).catch(() => { }); } catch { } },
    di(m) { if (w?.readyState !== 1) return false; w.send(JSON.stringify(m)); return true; }
  };
})();
