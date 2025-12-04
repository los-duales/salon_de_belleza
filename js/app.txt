
window.addEventListener('load', () => {
  registerServiceWorker();
  setupConnectionBanner();
});

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
      .then(() => console.log('✅ Service Worker registrado'))
      .catch(err => console.error('Error registrando SW', err));
  }
}

// Muestra mensajes de conexión/desconexión
function setupConnectionBanner() {
  const banner = document.createElement('div');
  banner.id = 'connection-banner';
  banner.style.position = 'fixed';
  banner.style.bottom = '0';
  banner.style.left = '0';
  banner.style.width = '100%';
  banner.style.textAlign = 'center';
  banner.style.padding = '10px';
  banner.style.color = 'white';
  banner.style.fontWeight = 'bold';
  banner.style.zIndex = '1000';
  banner.style.display = 'none';
  document.body.appendChild(banner);

  function showBanner(msg, color) {
    banner.textContent = msg;
    banner.style.background = color;
    banner.style.display = 'block';
    setTimeout(() => { banner.style.display = 'none'; }, 4000);
  }

  //Detecta cambios de conexión
  function updateStatus() {
    if (navigator.onLine) {
      showBanner('💚 Conexión restablecida. Los datos se sincronizarán.', '#2ecc71');
    } else {
      showBanner('🔴 Sin conexión. Puedes seguir usando la app offline.', '#e74c3c');
    }
  }

  window.addEventListener('online', updateStatus);
  window.addEventListener('offline', updateStatus);

  // Estado inicial
  updateStatus();
}
