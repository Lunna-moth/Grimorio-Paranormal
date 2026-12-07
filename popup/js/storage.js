// C.R.I.S. — adaptador de armazenamento do popup (contexto separado)
window.CRISPopupStorage = {
  get(keys, callback = () => {}) {
    chrome.storage.local.get(keys, (result) => callback(result || {}));
  },
  set(values, callback = () => {}) {
    chrome.storage.local.set(values, () => callback(true));
  }
};
