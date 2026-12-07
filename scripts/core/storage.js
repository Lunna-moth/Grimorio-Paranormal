// C.R.I.S. — adaptador de armazenamento (isolated world)
window.CRIS = window.CRIS || {};

window.CRIS.storage = (() => {
    function isAvailable() {
        try {
            return typeof chrome !== 'undefined' &&
                chrome.storage && chrome.storage.local &&
                chrome.runtime && typeof chrome.runtime.id === 'string';
        } catch (_) {
            return false;
        }
    }

    function get(keys, callback = () => {}) {
        if (!isAvailable()) {
            callback({});
            return false;
        }
        try {
            chrome.storage.local.get(keys, (result) => {
                // A leitura permanece no formato callback para não mudar os fluxos existentes.
                callback(result || {});
            });
            return true;
        } catch (error) {
            console.error('[C.R.I.S.] Falha ao ler armazenamento:', error);
            callback({});
            return false;
        }
    }

    function set(values, callback = () => {}) {
        if (!isAvailable()) {
            callback(false);
            return false;
        }
        try {
            chrome.storage.local.set(values, () => callback(true));
            return true;
        } catch (error) {
            console.error('[C.R.I.S.] Falha ao salvar armazenamento:', error);
            callback(false);
            return false;
        }
    }

    function onChanged(listener, areaName = 'local') {
        if (typeof listener !== 'function' || !isAvailable() || !chrome.storage.onChanged) return false;
        chrome.storage.onChanged.addListener((changes, area) => {
            if (area === areaName) listener(changes);
        });
        return true;
    }

    return { get, set, onChanged, isAvailable };
})();
