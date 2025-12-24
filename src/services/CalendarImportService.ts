import { guardarEvento } from './DataService';

export const importarDesdeICS = async (archivo: File) => {
  const texto = await archivo.text();
  
  const tituloMatch = texto.match(/SUMMARY:(.*)/);
  const descripcionMatch = texto.match(/DESCRIPTION:(.*)/);
  const fechaMatch = texto.match(/DTSTART:(.*)/);

  if (tituloMatch && fechaMatch) {
    const nuevoEvento = {
      nombre: tituloMatch[1].trim(),
      descripcion: descripcionMatch ? descripcionMatch[1].trim() : '',
      fecha: fechaMatch[1].trim(),
      ubicacion: 'Importado de Calendario',
      categoria: 'General'
    };

    await guardarEvento(nuevoEvento);
    return true;
  }
  return false;
};