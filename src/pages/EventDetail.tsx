import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonToolbar,
  IonTitle,
  IonImg,
  IonIcon,
  IonLabel,
  IonItem,
  IonCard,
  IonCardContent,
  IonFab,
  IonFabButton,
  IonFabList,
  IonButton
} from '@ionic/react';
import {
  calendarOutline,
  locationOutline,
  textOutline,
  mapOutline,
  pencilOutline,
  shareSocialOutline
} from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { obtenerPanoramas, Panorama } from '../services/StorageService';
import ModalEditar from '../components/ModalEditar';
import { Share } from '@capacitor/share';

const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [evento, setEvento] = useState<Panorama | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const cargarEvento = async () => {
    const eventos = await obtenerPanoramas();
    const encontrado = eventos.find(e => e.id === id);
    if (encontrado) setEvento(encontrado);
  };

  useEffect(() => {
    cargarEvento();
  }, [id]);

  const abrirMapaInteligente = () => {
    if (!evento) return;

    let query = evento.ubicacion;

    if (query.includes('Lat:') && query.includes('Long:')) {
      query = query.replace('Lat: ', '').replace(', Long: ', ',');
    }

    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    window.open(url, '_system');
  };

  const compartirEvento = async () => {
    if (!evento) return;

    await Share.share({
      title: `Evento: ${evento.nombre}`,
      text: `¡Hola! Te invito a: ${evento.nombre}.\n📅 ${new Date(evento.fecha).toLocaleString()}\n📍 ${evento.ubicacion}`,
      dialogTitle: 'Compartir evento con...'
    });
  };

  if (!evento) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/home" />
            </IonButtons>
            <IonTitle>Cargando...</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">Buscando evento...</IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" text="Atrás" />
          </IonButtons>
          <IonTitle>Detalle</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => setIsEditOpen(true)} aria-label="Editar evento">
              <IonIcon icon={pencilOutline} aria-hidden="true" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {evento.foto ? (
          <IonCard
            style={{
              margin: '0 0 20px 0',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
            }}
          >
            <IonImg
              src={evento.foto}
              style={{ width: '100%', height: '300px', objectFit: 'cover' }}
            />
          </IonCard>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '40px',
              background: 'var(--ion-color-light)',
              borderRadius: '16px',
              marginBottom: '20px',
              color: 'var(--ion-color-medium)'
            }}
          >
            <IonIcon icon={calendarOutline} style={{ fontSize: '40px' }} />
            <p>Sin imagen referencial</p>
          </div>
        )}

        <IonCard>
          <IonCardContent>
            <IonItem lines="full">
              <IonIcon icon={calendarOutline} slot="start" color="primary" />
              <IonLabel className="ion-text-wrap">
                <h2>Fecha y Hora</h2>
                <p>{new Date(evento.fecha).toLocaleString()}</p>
              </IonLabel>
            </IonItem>

            <IonItem lines="full" button onClick={abrirMapaInteligente} detail>
              <IonIcon icon={locationOutline} slot="start" color="secondary" />
              <IonLabel className="ion-text-wrap">
                <h2>Ubicación</h2>
                <p style={{ color: 'var(--ion-color-secondary)', fontWeight: 'bold' }}>
                  {evento.ubicacion}
                </p>
              </IonLabel>
            </IonItem>

            <IonItem lines="none">
              <IonIcon icon={textOutline} slot="start" color="tertiary" />
              <IonLabel className="ion-text-wrap">
                <h2>Descripción</h2>
                <p>{evento.descripcion}</p>
              </IonLabel>
            </IonItem>
          </IonCardContent>
        </IonCard>

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton color="primary">
            <IonIcon icon={shareSocialOutline} />
          </IonFabButton>
          <IonFabList side="top">
            <IonFabButton color="secondary" onClick={abrirMapaInteligente}>
              <IonIcon icon={mapOutline} />
            </IonFabButton>
            <IonFabButton color="tertiary" onClick={compartirEvento}>
              <IonIcon icon={shareSocialOutline} />
            </IonFabButton>
          </IonFabList>
        </IonFab>

        <ModalEditar
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          evento={evento}
          onUpdate={cargarEvento}
        />
      </IonContent>
    </IonPage>
  );
};

export default EventDetail;