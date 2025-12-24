import { 
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar, 
  IonList, IonItem, IonLabel, IonFab, IonFabButton, 
  IonIcon, IonButtons, IonButton, IonThumbnail, IonImg,
  IonItemSliding, IonItemOptions, IonItemOption, useIonAlert, useIonToast
} from '@ionic/react';
import { 
  add, cloudUploadOutline, checkmarkCircle, trash, 
  calendarNumberOutline, shareSocialOutline, mapOutline, 
  personCircleOutline, downloadOutline, chevronForwardOutline 
} from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { Share } from '@capacitor/share';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { getAuth } from 'firebase/auth';
import { obtenerPanoramas, Panorama, sincronizarConNube, eliminarEvento, guardarEventoLocal } from '../services/StorageService';
import { agregarAlCalendario, traerEventosCalendario } from '../services/NativeService';
import ModalCrear from '../components/ModalCrear';
import ModalPerfil from '../components/ModalPerfil';

const Home: React.FC = () => {
  const [listaPanoramas, setListaPanoramas] = useState<Panorama[]>([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const [userEmail, setUserEmail] = useState('Cargando...');
  const [presentAlert] = useIonAlert();
  const [presentToast] = useIonToast();

  const cargarDatos = async () => {
    const datosCargados = await obtenerPanoramas();
    setListaPanoramas(datosCargados);
  };

  useEffect(() => {
    cargarDatos();

    const auth = getAuth();
    if (auth.currentUser?.email) {
      setUserEmail(auth.currentUser.email);
    } else {
      setUserEmail('Invitado');
    }

    const unsubscribe = onSnapshot(collection(db, 'eventos'), () => {});
    return () => unsubscribe();
  }, []);

  const ejecutarSincronizacion = async () => {
    const btn = document.getElementById('sync-btn');
    if (btn) btn.setAttribute('disabled', 'true');
    await sincronizarConNube();
    await cargarDatos();
    if (btn) btn.removeAttribute('disabled');
    presentToast({ message: 'Sincronización completada', duration: 1500, color: 'success' });
  };

  const importarDelCalendario = async () => {
    const eventosExternos = await traerEventosCalendario();
    if (eventosExternos.length > 0) {
      let count = 0;
      for (const ev of eventosExternos) {
        const nuevo: Panorama = {
          id: Date.now().toString() + Math.random(),
          nombre: ev.title,
          descripcion: ev.message || 'Importado del calendario',
          ubicacion: ev.location || 'Sin ubicación',
          fecha: new Date(ev.startDate).toISOString(),
          sincronizado: false
        };
        await guardarEventoLocal(nuevo);
        count++;
      }
      await cargarDatos();
      presentToast({ message: `${count} eventos importados`, duration: 2000, color: 'success' });
    } else {
      presentToast({ message: 'No se encontraron eventos en el calendario', duration: 2000, color: 'warning' });
    }
  };

  const confirmarBorrado = (id: string) => {
    presentAlert({
      header: '¿Borrar evento?',
      message: 'Esta acción lo borrará de tu lista local.',
      buttons: [
        'Cancelar',
        {
          text: 'Borrar',
          role: 'destructive',
          handler: async () => {
            await eliminarEvento(id);
            await cargarDatos();
          }
        }
      ]
    });
  };

  const compartirEvento = async (p: Panorama) => {
    await Share.share({
      title: '¡Vamos a este evento!',
      text: `Te invito a: ${p.nombre}`,
      dialogTitle: 'Compartir'
    });
  };

  const abrirMapa = (ubicacion: string) => {
    let query = ubicacion;
    if (query.includes('Lat:') && query.includes('Long:')) {
      query = query.replace('Lat: ', '').replace(', Long: ', ',');
    }
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    window.open(url, '_system');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonButton onClick={() => setMostrarPerfil(true)}>
              <IonIcon slot="icon-only" icon={personCircleOutline} />
            </IonButton>
          </IonButtons>
          <IonTitle>Eventos Pro</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={importarDelCalendario}>
              <IonIcon slot="icon-only" icon={downloadOutline} />
            </IonButton>
            <IonButton id="sync-btn" onClick={ejecutarSincronizacion}>
              <IonIcon slot="icon-only" icon={cloudUploadOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonList>
          {listaPanoramas.length === 0 ? (
            <div style={{ textAlign: 'center', marginTop: '50px', color: '#666' }}>
              <p>No hay eventos locales.</p>
              <p>Prueba el botón de nube para bajar tus datos.</p>
            </div>
          ) : (
            listaPanoramas.map(p => (
              <IonItemSliding key={p.id}>
                <IonItem routerLink={`/evento/${p.id}`} detail={false}>
                  <IonThumbnail slot="start">
                    {p.foto ? (
                      <IonImg src={p.foto} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IonIcon icon={calendarNumberOutline} style={{ fontSize: '24px', color: '#888' }} />
                      </div>
                    )}
                  </IonThumbnail>
                  <IonLabel>
                    <h2>{p.nombre}</h2>
                    <p>{new Date(p.fecha).toLocaleDateString()} - {p.ubicacion}</p>
                  </IonLabel>
                  
                  {p.sincronizado && <IonIcon icon={checkmarkCircle} color="success" slot="end" style={{ marginRight: '10px' }} />}
                  
                  <IonButton 
                    fill="clear" 
                    color="danger" 
                    slot="end" 
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmarBorrado(p.id);
                    }} 
                    aria-label={`Borrar evento ${p.nombre}`}
                  >
                    <IonIcon icon={trash} aria-hidden="true" />
                  </IonButton>

                  <IonIcon icon={chevronForwardOutline} slot="end" color="medium" />
                </IonItem>

                <IonItemOptions side="end">
                  <IonItemOption color="tertiary" onClick={e => { e.stopPropagation(); compartirEvento(p); }}>
                    <IonIcon slot="icon-only" icon={shareSocialOutline} />
                  </IonItemOption>
                  <IonItemOption color="warning" onClick={e => { e.stopPropagation(); abrirMapa(p.ubicacion); }}>
                    <IonIcon slot="icon-only" icon={mapOutline} />
                  </IonItemOption>
                  <IonItemOption color="secondary" onClick={e => { e.stopPropagation(); agregarAlCalendario(p.nombre, p.ubicacion, p.fecha); }}>
                    <IonIcon slot="icon-only" icon={calendarNumberOutline} />
                  </IonItemOption>
                  <IonItemOption color="danger" onClick={e => { e.stopPropagation(); confirmarBorrado(p.id); }}>
                    <IonIcon slot="icon-only" icon={trash} />
                  </IonItemOption>
                </IonItemOptions>
              </IonItemSliding>
            ))
          )}
        </IonList>

        <ModalCrear isOpen={mostrarModal} onClose={() => { setMostrarModal(false); cargarDatos(); }} />
        <ModalPerfil isOpen={mostrarPerfil} onClose={() => setMostrarPerfil(false)} userEmail={userEmail} />

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => setMostrarModal(true)}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default Home;