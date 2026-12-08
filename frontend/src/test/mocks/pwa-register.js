// Sustituto de 'virtual:pwa-register/react' para las pruebas (Integrante 1).
// Ese módulo lo crea vite-plugin-pwa al compilar y no existe dentro de Vitest.
// Las pruebas pueden cambiar pwaRegisterMock antes de dibujar un componente.
import { useState } from 'react';

export const pwaRegisterMock = {
  needRefresh: false,
  offlineReady: false,
  updateServiceWorker: () => Promise.resolve(),
};

export function useRegisterSW() {
  const needRefresh = useState(pwaRegisterMock.needRefresh);
  const offlineReady = useState(pwaRegisterMock.offlineReady);
  return {
    needRefresh,
    offlineReady,
    updateServiceWorker: (...args) => pwaRegisterMock.updateServiceWorker(...args),
  };
}
