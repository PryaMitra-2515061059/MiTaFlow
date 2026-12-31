/* MiTaFlow PWA: install prompt and update-aware service-worker registration. */
(() => {
  let installPrompt = null;
  const installButton = document.getElementById('installApp');

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const updateInstallButton = () => {
    if (!installButton) return;
    installButton.hidden = isStandalone() || !installPrompt;
  };

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    updateInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    updateInstallButton();
    if (installButton) installButton.textContent = 'Terpasang';
  });

  if (installButton) {
    installButton.addEventListener('click', async () => {
      if (!installPrompt) {
        alert('Untuk memasang MiTaFlow, buka menu Chrome lalu pilih “Tambahkan ke layar utama” atau “Instal aplikasi”.');
        return;
      }
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      updateInstallButton();
    });
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('./sw.js', {
          scope: './',
          updateViaCache: 'none'
        });

        // Check for a new deployment on initial load and when the app returns
        // to the foreground. The new worker activates automatically; the page
        // is not forcibly reloaded, avoiding loss of an unfinished form.
        const checkForUpdate = () => registration.update().catch(error => {
          console.warn('MiTaFlow: Pemeriksaan pembaruan gagal.', error);
        });

        checkForUpdate();
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') checkForUpdate();
        });
      } catch (error) {
        console.warn('MiTaFlow: Service Worker belum dapat didaftarkan.', error);
      }
    });
  }

  updateInstallButton();
})();
