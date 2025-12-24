import { Preferences } from '@capacitor/preferences';
import { db } from './firebaseConfig';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const STORAGE_KEY = 'panoramas_data';

export interface Panorama {
  id: string;
  nombre: string;
  descripcion: string;
  fecha: string;
  ubicacion: string;
  foto?: string;
  sincronizado: boolean;
  firebaseId?: string;
  userId?: string;
}

export const guardarEventoLocal = async (evento: Panorama) => {
  const auth = getAuth();
  const user = auth.currentUser;

  if (user) {
    evento.userId = user.uid;
  }

  const eventos = await obtenerTodosLosEventosRaw();
  eventos.push(evento);
  await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(eventos) });
};

const obtenerTodosLosEventosRaw = async (): Promise<Panorama[]> => {
  const { value } = await Preferences.get({ key: STORAGE_KEY });
  return value ? JSON.parse(value) : [];
};

export const obtenerPanoramas = async (): Promise<Panorama[]> => {
  const auth = getAuth();
  const user = auth.currentUser;
  const eventos = await obtenerTodosLosEventosRaw();

  if (!user) {
    return [];
  }

  return eventos.filter(e => e.userId === user.uid);
};

export const limpiarDatosLocales = async () => {
  await Preferences.remove({ key: STORAGE_KEY });
};

export const eliminarEvento = async (id: string) => {
  let eventos = await obtenerTodosLosEventosRaw();
  const eventoAEliminar = eventos.find(e => e.id === id);

  if (eventoAEliminar && eventoAEliminar.firebaseId) {
    try {
      await deleteDoc(doc(db, 'eventos', eventoAEliminar.firebaseId));
    } catch (e) {}
  }

  eventos = eventos.filter(p => p.id !== id);
  await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(eventos) });
};

export const actualizarEvento = async (eventoActualizado: Panorama) => {
  const eventos = await obtenerTodosLosEventosRaw();
  const index = eventos.findIndex(e => e.id === eventoActualizado.id);

  if (index !== -1) {
    eventos[index] = eventoActualizado;
    await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(eventos) });

    if (eventoActualizado.firebaseId) {
      try {
        const docRef = doc(db, 'eventos', eventoActualizado.firebaseId);
        await updateDoc(docRef, {
          nombre: eventoActualizado.nombre,
          descripcion: eventoActualizado.descripcion,
          fecha: eventoActualizado.fecha,
          ubicacion: eventoActualizado.ubicacion,
          foto: eventoActualizado.foto || null
        });
      } catch (e) {}
    }
  }
};

export const sincronizarConNube = async () => {
  const auth = getAuth();
  const user = auth.currentUser;

  if (!user) return;

  const eventosLocales = await obtenerTodosLosEventosRaw();
  let huboCambios = false;

  for (const evento of eventosLocales) {
    if (!evento.sincronizado && (!evento.userId || evento.userId === user.uid)) {
      try {
        const docRef = await addDoc(collection(db, 'eventos'), {
          nombre: evento.nombre,
          descripcion: evento.descripcion,
          fecha: evento.fecha,
          ubicacion: evento.ubicacion,
          foto: evento.foto || null,
          originalId: evento.id,
          userId: user.uid
        });

        evento.sincronizado = true;
        evento.firebaseId = docRef.id;
        evento.userId = user.uid;
        huboCambios = true;
      } catch (error) {}
    }
  }

  try {
    const q = query(collection(db, 'eventos'), where('userId', '==', user.uid));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach(docRemoto => {
      const data = docRemoto.data();

      const existe = eventosLocales.find(
        local =>
          local.firebaseId === docRemoto.id ||
          (local.nombre === data.nombre && local.fecha === data.fecha)
      );

      if (!existe) {
        eventosLocales.push({
          id: Date.now().toString() + Math.random(),
          nombre: data.nombre,
          descripcion: data.descripcion,
          fecha: data.fecha,
          ubicacion: data.ubicacion,
          foto: data.foto,
          sincronizado: true,
          firebaseId: docRemoto.id,
          userId: data.userId
        });
        huboCambios = true;
      }
    });
  } catch (error) {}

  if (huboCambios) {
    await Preferences.set({
      key: STORAGE_KEY,
      value: JSON.stringify(eventosLocales)
    });
  }
};
