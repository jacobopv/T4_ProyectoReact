import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InstallAppButton from '../components/InstallAppButton.jsx';
import OfflineBanner from '../components/OfflineBanner.jsx';
import PwaUpdatePrompt from '../components/PwaUpdatePrompt.jsx';
import { renderWithProviders } from '../../../test/utils.jsx';
import { pwaRegisterMock } from '../../../test/mocks/pwa-register.js';

// Simula el evento que lanza Chrome/Edge cuando la app se puede instalar
function fireInstallPrompt(outcome = 'accepted') {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = vi.fn();
  event.userChoice = Promise.resolve({ outcome });
  act(() => window.dispatchEvent(event));
  return event;
}

describe('InstallAppButton / useInstallPrompt', () => {
  it('no aparece si el navegador no ofrece instalar', () => {
    renderWithProviders(<InstallAppButton />);
    expect(screen.queryByRole('button', { name: 'Instalar app' })).not.toBeInTheDocument();
  });

  it('aparece con el evento beforeinstallprompt y abre el diálogo del navegador', async () => {
    renderWithProviders(<InstallAppButton />);
    const event = fireInstallPrompt('accepted');
    expect(event.defaultPrevented).toBe(true); // se usa nuestro botón en vez de la barra del navegador

    await userEvent.click(screen.getByRole('button', { name: 'Instalar app' }));
    expect(event.prompt).toHaveBeenCalledTimes(1);
    // el evento solo sirve una vez: el botón desaparece
    expect(screen.queryByRole('button', { name: 'Instalar app' })).not.toBeInTheDocument();
  });

  it('se oculta cuando la app ya quedó instalada', () => {
    renderWithProviders(<InstallAppButton />);
    fireInstallPrompt();
    expect(screen.getByRole('button', { name: 'Instalar app' })).toBeInTheDocument();
    act(() => window.dispatchEvent(new Event('appinstalled')));
    expect(screen.queryByRole('button', { name: 'Instalar app' })).not.toBeInTheDocument();
  });
});

describe('OfflineBanner / useOnlineStatus', () => {
  it('avisa al perder la conexión y desaparece al recuperarla', () => {
    const onLine = vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(true);
    renderWithProviders(<OfflineBanner />);
    expect(screen.queryByText(/sin conexión/i)).not.toBeInTheDocument();

    onLine.mockReturnValue(false);
    act(() => window.dispatchEvent(new Event('offline')));
    expect(screen.getByText(/sin conexión a internet/i)).toBeInTheDocument();

    onLine.mockReturnValue(true);
    act(() => window.dispatchEvent(new Event('online')));
    expect(screen.queryByText(/sin conexión/i)).not.toBeInTheDocument();
  });
});

describe('PwaUpdatePrompt', () => {
  afterEach(() => {
    pwaRegisterMock.needRefresh = false;
    pwaRegisterMock.offlineReady = false;
  });

  it('ofrece actualizar cuando hay una versión nueva', async () => {
    pwaRegisterMock.needRefresh = true;
    const update = vi.spyOn(pwaRegisterMock, 'updateServiceWorker');
    renderWithProviders(<PwaUpdatePrompt />);
    expect(screen.getByText('Hay una versión nueva de la app.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar' }));
    expect(update).toHaveBeenCalledWith(true);
  });

  it('avisa que la app ya funciona sin conexión', () => {
    pwaRegisterMock.offlineReady = true;
    renderWithProviders(<PwaUpdatePrompt />);
    expect(screen.getByText('La app ya está lista para usarse sin conexión.')).toBeInTheDocument();
  });

  it('no muestra nada si no hay novedades', () => {
    renderWithProviders(<PwaUpdatePrompt />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
