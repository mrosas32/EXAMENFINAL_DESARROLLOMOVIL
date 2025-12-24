import React, { useState } from 'react';
import { 
  IonModal, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonItem, IonLabel, IonInput, IonButton, IonButtons, 
  IonTextarea, IonDatetime, IonDatetimeButton, IonIcon, 
  IonImg, useIonToast, IonSpinner 
} from '@ionic/react';
import { camera, location as mapIcon } from 'ionicons/icons';
import { Camera, CameraResultType } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation'; // <--- IMPORTANTE
import { guardarEventoLocal } from '../services/StorageService';
import { programarNotificacion } from '../services/NativeService';

interface ModalCrearProps {
  isOpen: boolean;
  onClose: () => void;
}

const ModalCrear: React.FC<ModalCrearProps> = ({ isOpen, onClose }) => {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [fecha, setFecha] = useState(new Date().toISOString());
  const [foto, setFoto] = useState<string | undefined>();
  const [cargandoUbicacion, setCargandoUbicacion] = useState(false); // <--- Loading para el GPS
  const [presentToast] = useIonToast();

  const tomarFoto = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64
      });
      setFoto(`data:image/jpeg;base64,${image.base64String}`);
    } catch (error) {
      console.error('Error foto:', error);
    }
  };

  // --- FUNCIÓN GPS NUEVA ---
  const obtenerUbicacionGPS = async () => {
    setCargandoUbicacion(true);
    setUbicacion('Buscando satélites...');
    try {
      const coordinates = await Geolocation.getCurrentPosition();
      // Guardamos Latitud y Longitud en el campo de texto
      setUbicacion(`Lat: ${coordinates.coords.latitude}, Long: ${coordinates.coords.longitude}`);
      presentToast({ message: '¡Ubicación detectada!', duration: 1500, color: 'success' });
    } catch (error) {
      console.error('Error GPS:', error);
      setUbicacion(''); // Limpiamos si falla
      presentToast({ message: 'No se pudo obtener la ubicación. Activa el GPS.', duration: 2000, color: 'danger' });
    } finally {
      setCargandoUbicacion(false);
    }
  };

  const handleGuardar = async () => {
    if (!nombre || !descripcion || !ubicacion) {
        presentToast({ message: 'Completa todos los campos', duration: 2000, color: 'warning' });
        return;
    }

    const nuevoEvento = {
      id: Date.now().toString(),
      nombre,
      descripcion,
      ubicacion,
      fecha,
      foto,
      sincronizado: false
    };

    await guardarEventoLocal(nuevoEvento);

    // Notificación
    const notifId = Math.floor(Date.now() / 1000);
    await programarNotificacion(notifId, nombre, descripcion, new Date(fecha));

    // Limpiar formulario
    setNombre('');
    setDescripcion('');
    setUbicacion('');
    setFoto(undefined);
    setFecha(new Date().toISOString());
    onClose();
    
    presentToast({ message: 'Evento guardado correctamente', duration: 2000, color: 'success' });
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Nuevo Evento</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Cancelar</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        
        {/* NOMBRE */}
        <IonItem>
          <IonLabel position="stacked">Nombre del Evento</IonLabel>
          <IonInput value={nombre} onIonChange={e => setNombre(e.detail.value!)} placeholder="Ej: Asado fin de año" />
        </IonItem>

        {/* DESCRIPCIÓN */}
        <IonItem>
          <IonLabel position="stacked">Descripción</IonLabel>
          <IonTextarea value={descripcion} onIonChange={e => setDescripcion(e.detail.value!)} placeholder="Detalles..." />
        </IonItem>

        {/* UBICACIÓN CON GPS */}
        <IonItem>
          <IonLabel position="stacked">Ubicación</IonLabel>
          <IonInput value={ubicacion} onIonChange={e => setUbicacion(e.detail.value!)} placeholder="Escribe o usa GPS ->" />
          
          <IonButton slot="end" size="small" onClick={obtenerUbicacionGPS} disabled={cargandoUbicacion}>
            {cargandoUbicacion ? <IonSpinner name="crescent" /> : <IonIcon icon={mapIcon} />}
          </IonButton>
        </IonItem>

        {/* FECHA */}
        <IonItem>
          <IonLabel>Fecha y Hora</IonLabel>
          <IonDatetimeButton datetime="datetime"></IonDatetimeButton>
          <IonModal keepContentsMounted={true}>
            <IonDatetime id="datetime" presentation="date-time" value={fecha} onIonChange={e => setFecha(e.detail.value as string)}></IonDatetime>
          </IonModal>
        </IonItem>

        {/* FOTO */}
        <IonItem lines="none" style={{ marginTop: '10px' }}>
            <IonLabel>Foto (Opcional)</IonLabel>
            <IonButton slot="end" onClick={tomarFoto} color="secondary">
                <IonIcon icon={camera} slot="start" />
                Cámara
            </IonButton>
        </IonItem>

        {foto && (
            <div style={{ textAlign: 'center', margin: '10px' }}>
                <IonImg src={foto} style={{ borderRadius: '8px', maxHeight: '180px', border: '1px solid #ccc' }} />
            </div>
        )}

        <div style={{ marginTop: '20px' }}>
          <IonButton expand="block" onClick={handleGuardar}>
            Guardar Evento
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default ModalCrear;