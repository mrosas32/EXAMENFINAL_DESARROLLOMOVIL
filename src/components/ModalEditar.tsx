import React, { useState, useEffect } from 'react';
import { 
  IonModal, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonItem, IonLabel, IonInput, IonButton, IonButtons, 
  IonTextarea, IonDatetime, IonDatetimeButton, IonIcon, 
  IonImg, useIonToast 
} from '@ionic/react';
import { camera } from 'ionicons/icons';
import { Camera, CameraResultType } from '@capacitor/camera';
import { Panorama, actualizarEvento } from '../services/StorageService';

interface ModalEditarProps {
  isOpen: boolean;
  onClose: () => void;
  evento: Panorama | null;
  onUpdate: () => void;
}

const ModalEditar: React.FC<ModalEditarProps> = ({ isOpen, onClose, evento, onUpdate }) => {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [fecha, setFecha] = useState('');
  const [foto, setFoto] = useState<string | undefined>();
  const [presentToast] = useIonToast();

  useEffect(() => {
    if (evento) {
      setNombre(evento.nombre);
      setDescripcion(evento.descripcion);
      setUbicacion(evento.ubicacion);
      setFecha(evento.fecha);
      setFoto(evento.foto);
    }
  }, [evento, isOpen]);

  const tomarFoto = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64
      });
      setFoto(`data:image/jpeg;base64,${image.base64String}`);
    } catch (error) {}
  };

  const handleEditar = async () => {
    if (!evento) return;

    const eventoEditado: Panorama = {
      ...evento,
      nombre,
      descripcion,
      ubicacion,
      fecha,
      foto,
      sincronizado: evento.sincronizado
    };

    await actualizarEvento(eventoEditado);

    presentToast({ message: 'Evento actualizado correctamente', duration: 2000, color: 'success' });
    onUpdate();
    onClose();
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar color="tertiary">
          <IonTitle>Editar Evento</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Cancelar</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonItem>
          <IonLabel position="stacked">Nombre</IonLabel>
          <IonInput value={nombre} onIonChange={e => setNombre(e.detail.value!)} />
        </IonItem>

        <IonItem>
          <IonLabel position="stacked">Descripción</IonLabel>
          <IonTextarea value={descripcion} onIonChange={e => setDescripcion(e.detail.value!)} />
        </IonItem>

        <IonItem>
          <IonLabel position="stacked">Ubicación</IonLabel>
          <IonInput value={ubicacion} onIonChange={e => setUbicacion(e.detail.value!)} />
        </IonItem>

        <IonItem>
          <IonLabel>Fecha</IonLabel>
          <IonDatetimeButton datetime="datetime-edit" />
          <IonModal keepContentsMounted>
            <IonDatetime
              id="datetime-edit"
              presentation="date-time"
              value={fecha}
              onIonChange={e => setFecha(e.detail.value as string)}
            />
          </IonModal>
        </IonItem>

        <IonItem lines="none" style={{ marginTop: '10px' }}>
          <IonLabel>Cambiar Foto</IonLabel>
          <IonButton slot="end" onClick={tomarFoto}>
            <IonIcon icon={camera} />
          </IonButton>
        </IonItem>

        {foto && (
          <div style={{ textAlign: 'center', margin: '10px' }}>
            <IonImg src={foto} style={{ borderRadius: '10px', maxHeight: '150px' }} />
          </div>
        )}

        <div style={{ marginTop: '20px' }}>
          <IonButton expand="block" onClick={handleEditar} color="tertiary">
            Guardar Cambios
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default ModalEditar;
