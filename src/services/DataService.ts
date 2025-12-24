import { db } from './firebaseConfig';
import { collection, addDoc, onSnapshot, query } from 'firebase/firestore';

const LOCAL_STORAGE_KEY = 'eventos_offline';

export const guardarEvento = async (evento: any) => {
  if (!navigator.onLine) {
    const offlineData = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
    offlineData.push(evento);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(offlineData));
    return;
  }
  await addDoc(collection(db, 'panoramas'), evento);
};

export const sincronizarOffline = async () => {
  if (navigator.onLine) {
    const offlineData = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
    if (offlineData.length > 0) {
      for (const item of offlineData) {
        await addDoc(collection(db, 'panoramas'), item);
      }
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  }
};

export const suscripcionTiempoReal = (callback: (data: any[]) => void) => {
  const q = query(collection(db, 'panoramas'));
  return onSnapshot(q, (snapshot) => {
    const eventos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(eventos);
  });
};