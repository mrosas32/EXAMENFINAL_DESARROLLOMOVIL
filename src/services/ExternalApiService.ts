import { db } from './firebaseConfig';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

export const obtenerUbicacionDetallada = async (direccion: string) => {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(direccion)}`);
    const data = await response.json();
    return data[0];
  } catch (error) {
    return null;
  }
};

export const obtenerRecomendacionesSimilares = async (categoria: string, eventoActualId: string) => {
  const q = query(
    collection(db, 'panoramas'),
    where('categoria', '==', categoria),
    limit(3)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs
    .map(doc => ({ id: doc.id, ...doc.data() }))
    .filter(evento => evento.id !== eventoActualId);
};