
class AppointmentDB {
  constructor() {
    this.DB_NAME = 'BeautyMasterDB';
    this.DB_VERSION = 1;
    this.STORE = 'appointments';
    this.db = null;
  }

  async openDB() {
    if (this.db) return this.db;
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(this.DB_NAME, this.DB_VERSION);
      req.onerror = e => reject(e);
      req.onsuccess = e => {
        this.db = req.result;
        resolve(this.db);
      };
      req.onupgradeneeded = e => {
        const db = req.result;
        if (!db.objectStoreNames.contains(this.STORE)) {
          const store = db.createObjectStore(this.STORE, { keyPath: 'id' });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('stylist', 'stylist', { unique: false });
          store.createIndex('date', 'date', { unique: false });
        }
      };
    });
  }

  _uuidv4() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  _tx(storeName = this.STORE, mode = 'readonly') {
    return this.openDB().then(db => db.transaction(storeName, mode).objectStore(storeName));
  }

  async addAppointment(data) {
    const now = new Date().toISOString();
    const appointment = {
      id: data.id || this._uuidv4(),
      clientName: data.clientName || '',
      phone: data.phone || '',
      email: data.email || '',
      service: data.service || '',
      category: data.category || '',
      stylist: data.stylist || '',
      date: data.date || null,
      duration: data.duration || 0,
      price: typeof data.price === 'number' ? data.price : (data.price ? Number(data.price) : 0),
      payment: data.payment || '',
      notes: data.notes || '',
      status: data.status || 'pendiente',
      createdAt: data.createdAt || now,
      updatedAt: now,
      syncStatus: data.syncStatus || 'local' // local | sincronizado | pendiente
    };
    return new Promise(async (resolve, reject) => {
      const store = await this._tx(this.STORE, 'readwrite');
      const req = store.add(appointment);
      req.onsuccess = () => resolve(appointment);
      req.onerror = e => reject(e);
    });
  }

  async getAppointment(id) {
    return new Promise(async (resolve, reject) => {
      const store = await this._tx(this.STORE, 'readonly');
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = e => reject(e);
    });
  }

  async getAllAppointments() {
    return new Promise(async (resolve, reject) => {
      const store = await this._tx(this.STORE, 'readonly');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = e => reject(e);
    });
  }

  async updateAppointment(id, updates = {}) {
    const existing = await this.getAppointment(id);
    if (!existing) throw new Error('Cita no encontrada');
    const updated = { ...existing, ...updates, updatedAt: new Date().toISOString(), syncStatus: 'local' };
    return new Promise(async (resolve, reject) => {
      const store = await this._tx(this.STORE, 'readwrite');
      const req = store.put(updated);
      req.onsuccess = () => resolve(updated);
      req.onerror = e => reject(e);
    });
  }

  async deleteAppointment(id) {
    return new Promise(async (resolve, reject) => {
      const store = await this._tx(this.STORE, 'readwrite');
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = e => reject(e);
    });
  }

  async query({ status, stylist, clientName } = {}) {
    const all = await this.getAllAppointments();
    return all.filter(a => {
      if (status && a.status !== status) return false;
      if (stylist && stylist.trim() !== '' && a.stylist.toLowerCase().indexOf(stylist.toLowerCase()) === -1) return false;
      if (clientName && clientName.trim() !== '' && a.clientName.toLowerCase().indexOf(clientName.toLowerCase()) === -1) return false;
      return true;
    });
  }

  async getPendingSync() {
    const all = await this.getAllAppointments();
    return all.filter(a => a.syncStatus !== 'sincronizado');
  }

  async markAsSynced(id) {
    const ap = await this.getAppointment(id);
    if (!ap) throw new Error('Cita no encontrada');
    ap.syncStatus = 'sincronizado';
    ap.updatedAt = new Date().toISOString();
    return new Promise(async (resolve, reject) => {
      const store = await this._tx(this.STORE, 'readwrite');
      const req = store.put(ap);
      req.onsuccess = () => resolve(ap);
      req.onerror = e => reject(e);
    });
  }
}

window.AppointmentDB = AppointmentDB;
