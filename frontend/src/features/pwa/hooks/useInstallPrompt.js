import { useCallback, useSyncExternalStore } from 'react';

// El navegador avisa con "beforeinstallprompt" que la app se puede instalar.
// El evento llega una sola vez y puede llegar antes de que React dibuje, por eso
// se guarda fuera del componente (en este módulo) y React se suscribe a él.
let deferredPrompt = null;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // usamos nuestro propio botón "Instalar app"
    deferredPrompt = event;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Custom Hook: ¿se puede instalar la app? y función para abrir el diálogo de instalación
export function useInstallPrompt() {
  const prompt = useSyncExternalStore(subscribe, () => deferredPrompt, () => null);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null; // el evento solo se puede usar una vez
    notify();
    return outcome === 'accepted';
  }, []);

  return { canInstall: Boolean(prompt), install };
}
