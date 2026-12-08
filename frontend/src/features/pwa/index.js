// API pública de la feature PWA (Integrante 2): instalación, estado de conexión y actualizaciones
export { default as InstallAppButton } from './components/InstallAppButton.jsx';
export { default as OfflineBanner } from './components/OfflineBanner.jsx';
export { default as PwaUpdatePrompt } from './components/PwaUpdatePrompt.jsx';
export { useInstallPrompt } from './hooks/useInstallPrompt.js';
export { useOnlineStatus } from './hooks/useOnlineStatus.js';
