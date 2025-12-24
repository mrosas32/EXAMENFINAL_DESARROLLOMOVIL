import { Calendar } from '@awesome-cordova-plugins/calendar';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

// 1. SOLICITAR PERMISOS (Importante para Android 13+)
export const solicitarPermisos = async () => {
  if (Capacitor.getPlatform() === 'web') return;
  
  try {
    await LocalNotifications.requestPermissions();
  } catch (error) {
    console.error("Error pidiendo permisos:", error);
  }
};

// 2. PROGRAMAR NOTIFICACIÓN (La función que faltaba)
export const programarNotificacion = async (id: number, title: string, body: string, fecha: Date) => {
  // En Web solo mostramos un log para no romper la app
  if (Capacitor.getPlatform() === 'web') {
    console.log('🔔 [Modo Web] Notificación programada:', title, fecha);
    return;
  }

  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          title: title,
          body: body,
          id: id,
          schedule: { at: fecha },
          sound: undefined,
          attachments: undefined,
          actionTypeId: "",
          extra: null
        }
      ]
    });
  } catch (error) {
    console.error('Error programando notificación:', error);
  }
};

// 3. AGREGAR AL CALENDARIO (Protegido para Web)
export const agregarAlCalendario = async (title: string, location: string, date: string) => {
  if (Capacitor.getPlatform() === 'web') {
    alert('📅 [Modo Web] El calendario nativo solo funciona en el celular.');
    return;
  }

  try {
    // Pedir permiso primero si es necesario
    const hasPermission = await Calendar.hasReadWritePermission();
    if (!hasPermission) {
      await Calendar.requestReadWritePermission();
    }

    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setHours(startDate.getHours() + 2); // Duración de 2 horas por defecto

    await Calendar.createEvent(title, location, '', startDate, endDate);
  } catch (error) {
    console.error('Error al agregar al calendario:', error);
    throw error;
  }
};

// 4. LEER DEL CALENDARIO (Protegido para Web)
export const traerEventosCalendario = async () => {
  if (Capacitor.getPlatform() === 'web') {
    console.warn('⚠️ Estás en la Web: No podemos leer el calendario nativo.');
    return []; 
  }

  try {
    const start = new Date(); // Hoy
    const end = new Date();
    end.setDate(start.getDate() + 30); // Próximos 30 días

    const eventos = await Calendar.listEventsInRange(start, end);
    return eventos || [];
  } catch (error) {
    console.error('Error leyendo el calendario:', error);
    return [];
  }
};