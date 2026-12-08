import {MENU} from './data/menu';

const DB_NAME = 'restaurant-pos-local';
const DB_VERSION = 2;
let database;

export const DEFAULT_SETTINGS = {
  id: 'main', restaurantName: 'Restaurant POS', phone: '', address: '',
  logo: null, taxPercent: 13, paperWidth: '80mm', thankYou: 'Thank you for dining with us',
  adminPin: '1234', cashierPin: '0000'
};

function openDatabase() {
  if (database) return Promise.resolve(database);
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('orders')) db.createObjectStore('orders', {keyPath: 'no'});
      if (!db.objectStoreNames.contains('menu')) db.createObjectStore('menu', {keyPath: 'id'});
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', {keyPath: 'id'});
      if (!db.objectStoreNames.contains('closures')) db.createObjectStore('closures', {keyPath: 'date'});
    };
    request.onsuccess = () => {
      database = request.result;
      database.onversionchange = () => { database.close(); database = undefined; };
      resolve(database);
    };
    request.onerror = () => reject(request.error || new Error('Could not open local database.'));
    request.onblocked = () => reject(new Error('Database upgrade is blocked by another open POS tab. Close other POS tabs and reload.'));
  });
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Database request failed.'));
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error || new Error('Database transaction was cancelled.'));
    transaction.onerror = () => reject(transaction.error || new Error('Database transaction failed.'));
  });
}

export async function initializeDatabase() {
  const db = await openDatabase();
  const transaction = db.transaction(['orders', 'menu', 'settings', 'closures'], 'readonly');
  const done = transactionDone(transaction);
  const [orders, savedMenu, savedSettings, closures] = await Promise.all([
    requestResult(transaction.objectStore('orders').getAll()),
    requestResult(transaction.objectStore('menu').getAll()),
    requestResult(transaction.objectStore('settings').get('main')),
    requestResult(transaction.objectStore('closures').getAll())
  ]);
  await done;

  let menu = savedMenu;
  if (!menu.length) {
    const seed = db.transaction('menu', 'readwrite');
    const seedDone = transactionDone(seed);
    MENU.forEach(item => seed.objectStore('menu').put({...item, available: true, image: null}));
    await seedDone;
    menu = MENU.map(item => ({...item, available: true, image: null}));
  }

  let settings = savedSettings || {...DEFAULT_SETTINGS};
  if (!savedSettings) await saveSettings(settings);
  else settings = {...DEFAULT_SETTINGS, ...savedSettings};

  return {
    orders: orders.sort((a, b) => a.no - b.no),
    menu: menu.sort((a, b) => a.id - b.id), settings, closures
  };
}

export async function saveOrder(order) {
  const db = await openDatabase();
  const transaction = db.transaction('orders', 'readwrite');
  transaction.objectStore('orders').put(order);
  await transactionDone(transaction);
}

export async function updateSavedOrder(order) { return saveOrder(order); }

export async function saveMenuItem(item) {
  const db = await openDatabase();
  const transaction = db.transaction('menu', 'readwrite');
  transaction.objectStore('menu').put(item);
  await transactionDone(transaction);
}

export async function deleteMenuItem(id) {
  const db = await openDatabase();
  const transaction = db.transaction('menu', 'readwrite');
  transaction.objectStore('menu').delete(id);
  await transactionDone(transaction);
}

export async function saveSettings(settings) {
  const db = await openDatabase();
  const transaction = db.transaction('settings', 'readwrite');
  transaction.objectStore('settings').put({...settings, id: 'main'});
  await transactionDone(transaction);
}

export async function saveDailyClosure(closure) {
  const db = await openDatabase();
  const transaction = db.transaction('closures', 'readwrite');
  transaction.objectStore('closures').put(closure);
  await transactionDone(transaction);
}

export async function readAllData() {
  const db = await openDatabase();
  const transaction = db.transaction(['orders', 'menu', 'settings', 'closures'], 'readonly');
  const done = transactionDone(transaction);
  const [orders, menu, settings, closures] = await Promise.all([
    requestResult(transaction.objectStore('orders').getAll()),
    requestResult(transaction.objectStore('menu').getAll()),
    requestResult(transaction.objectStore('settings').get('main')),
    requestResult(transaction.objectStore('closures').getAll())
  ]);
  await done;
  return {orders, menu, settings: settings || {...DEFAULT_SETTINGS}, closures};
}

export async function replaceAllData(data) {
  const db = await openDatabase();
  const transaction = db.transaction(['orders', 'menu', 'settings', 'closures'], 'readwrite');
  ['orders', 'menu', 'settings', 'closures'].forEach(name => transaction.objectStore(name).clear());
  (data.orders || []).forEach(item => transaction.objectStore('orders').put(item));
  (data.menu || []).forEach(item => transaction.objectStore('menu').put(item));
  transaction.objectStore('settings').put({...DEFAULT_SETTINGS, ...(data.settings || {}), id: 'main'});
  (data.closures || []).forEach(item => transaction.objectStore('closures').put(item));
  await transactionDone(transaction);
}
