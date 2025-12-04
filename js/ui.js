
const db = new AppointmentDB();
const $ = id => document.getElementById(id);

function escapeHtml(str) {
  return str ? str.replace(/[&<>"']/g, m => (
    {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]
  )) : '';
}

function formatDateLocal(d) {
  if (!d) return '';
  try {
    const dt = new Date(d);
    if (isNaN(dt)) return d;
    return dt.toLocaleString();
  } catch (e) { return d; }
}

// --- Limpiar formulario ---
function clearForm() {
  [
    'appointment-id', 'clientName', 'service', 'stylist', 'phone', 'email',
    'date', 'duration', 'price', 'notes'
  ].forEach(id => $(id).value = '');

  $('status').value = 'pendiente';
  $('category').value = '';
  $('payment').value = '';
  $('form-title').textContent = 'Crear cita';
  $('save-btn').textContent = 'Guardar';
}

// --- Render lista con botones ---
async function renderAppointments(list) {
  const container = $('appointments-list');
  container.innerHTML = '';
  if (!list || list.length === 0) {
    container.innerHTML = '<li class="app-item"><div class="app-main small">No hay citas.</div></li>';
    return;
  }

  list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  list.forEach(app => {
    const li = document.createElement('li');
    li.className = 'app-item';

    // Info resumida
    const main = document.createElement('div');
    main.className = 'app-main';
    main.innerHTML = `
      <strong>${escapeHtml(app.clientName)} — ${escapeHtml(app.service)}</strong>
      <div class="small">Estilista: ${escapeHtml(app.stylist || '—')}</div>
      <div class="small">Fecha: ${app.date ? formatDateLocal(app.date) : '—'}</div>
    `;
    main.style.cursor = 'pointer';
    main.onclick = () => showAppointmentModal(app);

    // Botones de acción
    const meta = document.createElement('div');
    meta.className = 'app-meta';

    const badge = document.createElement('span');
    badge.className = 'badge badge-' + (app.status || 'pendiente');
    badge.textContent = app.status || 'pendiente';

    const syncBadge = document.createElement('span');
    syncBadge.className = 'small';
    syncBadge.textContent = app.syncStatus === 'sincronizado' ? '✓ sincronizado' : '📴 local';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Editar';
    editBtn.className = 'ghost';
    editBtn.onclick = () => loadAppointmentToForm(app);

    const delBtn = document.createElement('button');
delBtn.textContent = 'Eliminar';
delBtn.className = 'ghost'; 
delBtn.onclick = async () => {
  const result = await Swal.fire({
    title: '¿Eliminar cita?',
    text: `Cliente: ${app.clientName} — Servicio: ${app.service}`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#b33ce0',
    cancelButtonColor: '#aaa',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  });

  if (result.isConfirmed) {
    try {
      await db.deleteAppointment(app.id);
      loadAndRender();
      Swal.fire({
        icon: 'success',
        title: 'Cita eliminada',
        showConfirmButton: false,
        timer: 1500
      });
    } catch (err) {
      Swal.fire('Error', 'No se pudo eliminar la cita', 'error');
    }
  }
};


    const toggleBtn = document.createElement('button');
    toggleBtn.textContent = app.status === 'realizada' ? 'Marcar pendiente' : 'Marcar realizada';
    toggleBtn.onclick = async () => {
      const newStatus = app.status === 'realizada' ? 'pendiente' : 'realizada';
      await db.updateAppointment(app.id, { status: newStatus });
      loadAndRender();
    };

    meta.append(badge, syncBadge, toggleBtn, editBtn, delBtn);

    li.append(main, meta);
    container.appendChild(li);
  });
}

// --- Modal con info completa ---
function showAppointmentModal(app) {
  const modal = $('appointment-modal');
  modal.classList.add('show');

  $('modal-clientName').textContent = app.clientName + ' — ' + (app.service || 'Servicio');

  $('modal-details').innerHTML = `
    <p><b>Estilista:</b> ${escapeHtml(app.stylist || '—')}</p>
    <p><b>Teléfono:</b> ${escapeHtml(app.phone || '—')}</p>
    <p><b>Correo:</b> ${escapeHtml(app.email || '—')}</p>
    <p><b>Categoría:</b> ${escapeHtml(app.category || '—')}</p>
    <p><b>Fecha y hora:</b> ${app.date ? formatDateLocal(app.date) : '—'}</p>
    <p><b>Duración:</b> ${app.duration ? app.duration + ' min' : '—'}</p>
    <p><b>Precio:</b> $${(app.price || 0).toFixed(2)}</p>
    <p><b>Método de pago:</b> ${escapeHtml(app.payment || '—')}</p>
    <p><b>Estado:</b> ${escapeHtml(app.status || 'pendiente')}</p>
    <p><b>Sincronización:</b> ${app.syncStatus || 'local'}</p>
    ${app.notes ? `<p><b>Notas:</b> ${escapeHtml(app.notes)}</p>` : ''}
  `;
}

function closeModal() {
  $('appointment-modal').classList.remove('show');
}

// --- Cargar cita al formulario ---
async function loadAppointmentToForm(app) {
  $('appointment-id').value = app.id;
  $('clientName').value = app.clientName || '';
  $('phone').value = app.phone || '';
  $('email').value = app.email || '';
  $('service').value = app.service || '';
  $('category').value = app.category || '';
  $('stylist').value = app.stylist || '';
  $('date').value = app.date ? app.date.split(':').slice(0, 2).join(':') : '';
  $('duration').value = app.duration || '';
  $('price').value = app.price || '';
  $('payment').value = app.payment || '';
  $('status').value = app.status || 'pendiente';
  $('notes').value = app.notes || '';
  $('form-title').textContent = 'Editar cita';
  $('save-btn').textContent = 'Actualizar';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
// Cerrar modal
function closeModal() {
  $('appointment-modal').classList.remove('show');
}

// Eventos DOM
document.addEventListener('DOMContentLoaded', async () => {
  await db.openDB();
  bindUI();
  loadAndRender();
  updateConnectionUI();
  if (navigator.onLine) sincronizarPendientes();
});

function bindUI() {
  $('appointment-form').addEventListener('submit', async e => {
    e.preventDefault();
    const id = $('appointment-id').value;

    const payload = {
      id: id || undefined,
      clientName: $('clientName').value.trim(),
      phone: $('phone').value.trim(),
      email: $('email').value.trim(),
      service: $('service').value.trim(),
      category: $('category').value,
      stylist: $('stylist').value.trim(),
      date: $('date').value || null,
      duration: $('duration').value ? Number($('duration').value) : 0,
      price: $('price').value ? Number($('price').value) : 0,
      payment: $('payment').value,
      status: $('status').value,
      notes: $('notes').value.trim(),
    };

    if (!payload.clientName) return alert('El nombre del cliente es requerido.');
    if (!payload.service) return alert('El servicio es requerido.');

    try {
      if (id) {
        if (navigator.onLine) {
          await db.updateAppointment(id, payload);
          await db.markAsSynced(id);
        } else {
          await guardarOActualizarCitaLocal({ ...payload, id }, true);
        }
      } else {
        if (navigator.onLine) {
          await db.addAppointment({ ...payload, syncStatus: 'sincronizado' });
        } else {
          await guardarOActualizarCitaLocal({ ...payload, syncStatus: 'local' }, false);
        }
      }
      clearForm();
      loadAndRender();
    } catch (err) {
      console.error(err);
      alert('Error al guardar la cita');
    }
  });

  $('reset-btn').addEventListener('click', clearForm);
  $('apply-filters').addEventListener('click', loadAndRender);
  $('clear-filters').addEventListener('click', () => {
    $('filter-status').value = '';
    $('filter-stylist').value = '';
    if ($('filter-client')) $('filter-client').value = '';
    loadAndRender();
  });

  const modalClose = document.querySelector('.modal-close');
  if (modalClose) modalClose.onclick = closeModal;

  window.addEventListener('online', () => {
    updateConnectionUI();
    sincronizarPendientes();
  });
  window.addEventListener('offline', updateConnectionUI);
}

async function getFilters() {
  return {
    status: $('filter-status').value,
    stylist: $('filter-stylist').value.trim(),
    clientName: $('filter-client') ? $('filter-client').value.trim() : ''
  };
}

async function loadAndRender() {
  const filters = await getFilters();
  const list = await db.query(filters);
  renderAppointments(list);
}

// --- Offline y sincronización ---
async function guardarOActualizarCitaLocal(payload, isUpdate = false) {
  if (isUpdate) {
    await db.updateAppointment(payload.id, payload);
    alert('Cita actualizada localmente.');
  } else {
    await db.addAppointment(payload);
    alert('Cita guardada localmente.');
  }
  loadAndRender();
}

async function sincronizarPendientes() {
  if (!navigator.onLine) return;
  const pend = await db.getPendingSync();
  if (!pend?.length) return;
  for (const p of pend) {
    try { await db.markAsSynced(p.id); } 
    catch (err) { console.error('Error sincronizando', err); }
  }
  if (pend.length) loadAndRender();
}

function updateConnectionUI() {
  const el = $('connection');
  if (navigator.onLine) {
    el.className = 'status online';
    el.textContent = 'Conectado';
  } else {
    el.className = 'status offline';
    el.textContent = 'Sin conexión';
  }
}
