import { LocalNotifications } from '@capacitor/local-notifications';
import { scheduleReminder, syncToGoogleCalendar } from '../services/IonService';

jest.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    schedule: jest.fn(() => Promise.resolve()),
    requestPermissions: jest.fn(() => Promise.resolve())
  }
}));

describe('Pruebas de Notificaciones y Sincronización', () => {
  it('debe programar una notificación correctamente', async () => {
    const fecha = new Date(Date.now() + 10000);
    await scheduleReminder(1, 'Test', 'Body', fecha);
    
    expect(LocalNotifications.schedule).toHaveBeenCalledWith(
      expect.objectContaining({
        notifications: expect.arrayContaining([
          expect.objectContaining({ title: 'Test' })
        ])
      })
    );
  });

  it('debe generar URL de Google Calendar correctamente', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    const evento = {
      nombre: 'Boda',
      fecha: '2025-12-31T20:00:00',
      descripcion: 'Fiesta',
      ubicacion: 'Chile'
    };

    syncToGoogleCalendar(evento);
    expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('google.com/calendar'), '_blank');
  });
});