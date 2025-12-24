import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';

export const setupNotifications = async () => {
  await LocalNotifications.requestPermissions();
};

export const scheduleReminder = async (id: number, title: string, body: string, date: Date) => {
  await LocalNotifications.schedule({
    notifications: [
      {
        title,
        body,
        id,
        schedule: { at: date },
        sound: 'res://platform_default',
        extra: {
          eventId: id
        }
      }
    ]
  });
};

export const syncToGoogleCalendar = async (evento: any) => {
  const startStr = new Date(evento.fecha).toISOString().replace(/-|:|\.\d\d\d/g, "");
  const endStr = new Date(new Date(evento.fecha).getTime() + 3600000).toISOString().replace(/-|:|\.\d\d\d/g, "");
  const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(evento.nombre)}
  &dates=${startStr}/${endStr}&details=${encodeURIComponent(evento.descripcion)}&location=${encodeURIComponent(evento.ubicacion)}`;
  window.open(url, '_blank');
};

export const compartirEvento = async (nombre: string, texto: string) => {
  await Share.share({
    title: nombre,
    text: texto,
    url: window.location.href,
    dialogTitle: 'Compartir Panorama',
  });
};