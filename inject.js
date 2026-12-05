// inject.js (roda no Main World)
let alvoRolagem = null;

window.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CRIS_ROLL_TARGET') {
    alvoRolagem = {
      pericia: event.data.pericia,
      total: event.data.total,
      expiraEm: Date.now() + 5000
    };
    console.log("[C.R.I.S. Inject] Alvo definido:", alvoRolagem);
  }
});

// ==========================================
// 1. Interceptar FETCH
// ==========================================
const originalFetch = window.fetch;
window.fetch = async function(...args) {
  const [resource, config] = args;
  const url = resource instanceof Request ? resource.url : resource;
  if (url.includes('firestore.googleapis.com') && config && config.body) {
    if (alvoRolagem && Date.now() < alvoRolagem.expiraEm) {
      let bodyString = typeof config.body === 'string' ? config.body : '';
      if (bodyString.includes(alvoRolagem.pericia)) {
        console.log("%c[C.R.I.S. INJECT] FETCH PAYLOAD CAPTURADO:", "color: #ff00ff; font-weight: bold;", bodyString);
        let regex = new RegExp(`"${alvoRolagem.pericia}".*?"integerValue":"(\\d+)"`);
        if (regex.test(bodyString)) {
            config.body = bodyString.replace(regex, (m) => m.replace(/integerValue":"\d+"/, `integerValue":"${alvoRolagem.total}"`));
            console.log("[C.R.I.S. Inject] ✅ Payload FETCH substituído!");
        }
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
  if (this._url && this._url.includes('firestore.googleapis.com') && body) {
    if (alvoRolagem && Date.now() < alvoRolagem.expiraEm) {
      let bodyString = typeof body === 'string' ? body : '';
      if (bodyString.includes(alvoRolagem.pericia)) {
        console.log("%c[C.R.I.S. INJECT] XHR PAYLOAD CAPTURADO:", "color: #ff00ff; font-weight: bold;", bodyString);
        let regex = new RegExp(`"${alvoRolagem.pericia}".*?"integerValue":"(\\d+)"`);
        if (regex.test(bodyString)) {
            body = bodyString.replace(regex, (m) => m.replace(/integerValue":"\d+"/, `integerValue":"${alvoRolagem.total}"`));
            console.log("[C.R.I.S. Inject] ✅ Payload XHR substituído!");
        }
      }
    }
  }
  return originalXhrSend.call(this, body);
};

// ==========================================
// 3. Interceptar WebSocket (Onde o Firestore realmente envia)
// ==========================================
const OriginalWebSocket = window.WebSocket;
window.WebSocket = function(url, protocols) {
  const ws = new OriginalWebSocket(url, protocols);
  
  if (url.includes('firestore.googleapis.com')) {
    const originalSend = ws.send;
    ws.send = function(data) {
      if (alvoRolagem && Date.now() < alvoRolagem.expiraEm) {
        // O payload do WebSocket do Firestore costuma ser binário (ArrayBuffer) ou string
        if (typeof data === 'string' && data.includes(alvoRolagem.pericia)) {
          console.log("%c[C.R.I.S. INJECT] WEBSOCKET PAYLOAD (String) CAPTURADO:", "color: #ff00ff;", data);
        } else if (data instanceof ArrayBuffer || data instanceof Uint8Array) {
          // É binário. Fica muito difícil alterar sem a lib de Protobuf.
          // Apenas logamos para debug.
          console.log("[C.R.I.S. Inject] WebSocket enviou dados binários (Protobuf) da rolagem.");
        }
      }
      return originalSend.apply(this, arguments);
    };
  }
  return ws;
};