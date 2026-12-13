// inject.js (roda no Main World)
const alvosRecentes = [];
const MAX_ALVOS = 8;
const TTL_MS = 8000;

function limparExpirados() {
  const agora = Date.now();
  while (alvosRecentes.length > 0 && alvosRecentes[0].expiraEm <= agora) {
    alvosRecentes.shift();
  }
}

function registrarAlvo(data) {
  limparExpirados();
  const alvo = {
    rollId: data.rollId || Date.now(),
    pericia: String(data.pericia || '').trim(),
    total: Number(data.total),
    expiraEm: Date.now() + TTL_MS,
    usado: false
  };
  if (!alvo.pericia || Number.isNaN(alvo.total)) return;

  alvosRecentes.push(alvo);
  if (alvosRecentes.length > MAX_ALVOS) {
    alvosRecentes.shift();
  }
  console.log("[C.R.I.S. Inject] Alvo adicionado:", alvo);
}

function encontrarAlvoParaPayload(bodyString) {
  limparExpirados();
  if (!bodyString || typeof bodyString !== 'string') return null;

  // Procura do mais recente para o mais antigo um alvo ainda não usado que combine com o payload
  for (let i = alvosRecentes.length - 1; i >= 0; i--) {
    const item = alvosRecentes[i];
    if (item.usado) continue;
    if (bodyString.includes(item.pericia)) {
      return item;
    }
  }

  // Fallback: se nenhum casou pelo nome exato, pega o alvo não usado mais recente dentro da janela
  for (let i = alvosRecentes.length - 1; i >= 0; i--) {
    if (!alvosRecentes[i].usado) {
      return alvosRecentes[i];
    }
  }

  return null;
}

function substituirTotalNoPayload(bodyString, alvo) {
  if (!bodyString || !alvo) return { alterado: false, body: bodyString };

  const escapedName = alvo.pericia.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Tenta casar próximo ao nome da perícia primeiro; se não achar, tenta qualquer integerValue/doubleValue numérico
  const regexPericia = new RegExp(`(${escapedName}[\\s\\S]{0,240}?"(?:integerValue|doubleValue)"\\s*:\\s*")(-?\\d+(?:\\.\\d+)?)(")`);
  if (regexPericia.test(bodyString)) {
    const novoBody = bodyString.replace(regexPericia, `$1${alvo.total}$3`);
    return { alterado: novoBody !== bodyString, body: novoBody };
  }

  return { alterado: false, body: bodyString };
}

window.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CRIS_ROLL_TARGET') {
    registrarAlvo(event.data);
  }
});

// ==========================================
// 1. Interceptar FETCH
// ==========================================
const originalFetch = window.fetch;
window.fetch = async function(...args) {
  const [resource, config] = args;
  const url = resource instanceof Request ? resource.url : String(resource || '');

  if (url.includes('firestore.googleapis.com') && config && typeof config.body === 'string') {
    const alvo = encontrarAlvoParaPayload(config.body);
    if (alvo) {
      const res = substituirTotalNoPayload(config.body, alvo);
      if (res.alterado) {
        config = { ...config, body: res.body };
        args[1] = config;
        alvo.usado = true;
        console.log(`%c[C.R.I.S. INJECT] FETCH substituído [#${alvo.rollId}] (${alvo.pericia}) -> ${alvo.total}`, "color: #ff00ff; font-weight: bold;");
      }
    }
  }

  return originalFetch.apply(this, args);
};

// ==========================================
// 2. Interceptar XMLHttpRequest (XHR)
// ==========================================
const originalXhrOpen = XMLHttpRequest.prototype.open;
const originalXhrSend = XMLHttpRequest.prototype.send;

XMLHttpRequest.prototype.open = function(method, url) {
  this._url = url;
  return originalXhrOpen.apply(this, arguments);
};

XMLHttpRequest.prototype.send = function(body) {
  if (this._url && String(this._url).includes('firestore.googleapis.com') && typeof body === 'string') {
    const alvo = encontrarAlvoParaPayload(body);
    if (alvo) {
      const res = substituirTotalNoPayload(body, alvo);
      if (res.alterado) {
        body = res.body;
        alvo.usado = true;
        console.log(`%c[C.R.I.S. INJECT] XHR substituído [#${alvo.rollId}] (${alvo.pericia}) -> ${alvo.total}`, "color: #ff00ff; font-weight: bold;");
      }
    }
  }

  return originalXhrSend.call(this, body);
};

// ==========================================
// 3. Interceptar WebSocket
// ==========================================
const OriginalWebSocket = window.WebSocket;
window.WebSocket = function(url, protocols) {
  const ws = protocols !== undefined ? new OriginalWebSocket(url, protocols) : new OriginalWebSocket(url);

  if (String(url || '').includes('firestore.googleapis.com')) {
    const originalSend = ws.send;
    ws.send = function(data) {
      const alvo = encontrarAlvoParaPayload(typeof data === 'string' ? data : '');
      if (alvo && typeof data === 'string') {
        const res = substituirTotalNoPayload(data, alvo);
        if (res.alterado) {
          data = res.body;
          alvo.usado = true;
          console.log(`[C.R.I.S. Inject] WebSocket (String) substituído [#${alvo.rollId}] -> ${alvo.total}`);
        }
      } else if (alvo && (data instanceof ArrayBuffer || ArrayBuffer.isView(data))) {
        console.log(`[C.R.I.S. Inject] WebSocket enviou dados binários (Protobuf) para [#${alvo.rollId}] (${alvo.pericia}).`);
      }
      return originalSend.apply(this, arguments);
    };
  }

  return ws;
};