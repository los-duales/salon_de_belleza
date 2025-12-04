// ======================
// REGISTRAR SERVICE WORKER
// ======================
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js")
    .then(() => console.log("SW Registrado correctamente"))
    .catch(err => console.error("Error registrando SW", err));
}

// ======================
// OBTENER ELEMENTOS
// ======================
const btnSubscribe = document.getElementById("btnSubscribe");
const pushActions = document.getElementById("pushActions");
const btnPromo = document.getElementById("btnPromo");
const btnReminder = document.getElementById("btnReminder");

// ======================
// BOTÓN: SOLICITAR PERMISO
// ======================
btnSubscribe.addEventListener("click", async () => {
  const permission = await Notification.requestPermission();

  if (permission === "granted") {
    Swal.fire({
      icon: "success",
      title: "Suscripción activada",
      text: "Las notificaciones están habilitadas."
    });

    pushActions.style.display = "block"; // Mostrar botones
  } else {
    Swal.fire({
      icon: "error",
      title: "Permiso denegado",
      text: "No podrás recibir notificaciones."
    });
  }
});

// ======================
// BOTÓN: ENVIAR PROMOCIÓN
// ======================
btnPromo.addEventListener("click", () => {
  sendLocalNotification(
    "Nueva Promoción ★",
    "Aprovecha nuestras ofertas especiales de Crystal Beauty"
  );
});

// ======================
// BOTÓN: RECORDAR CITA
// ======================
btnReminder.addEventListener("click", () => {
  sendLocalNotification(
    "Recordatorio de Cita",
    "No olvides tu cita programada en Crystal Beauty ✂️✨"
  );
});

// ======================
// FUNCIÓN LOCAL DE NOTIFICACIÓN
// ======================
function sendLocalNotification(title, body) {
  navigator.serviceWorker.ready
    .then(sw => {
      sw.showNotification(title, {
        body: body,
        icon: "icons/icon-192.png",
        badge: "icons/icon-192.png",
        vibrate: [100, 50, 100]
      });
    });
}
