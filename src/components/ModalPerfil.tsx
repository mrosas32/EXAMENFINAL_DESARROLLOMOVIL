import React, { useState, useEffect } from 'react';
import { 
  IonModal, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButton, IonButtons, IonList, IonItem, IonLabel, 
  IonAvatar, IonToggle, IonIcon, useIonToast 
} from '@ionic/react';
import { moon, logOutOutline } from 'ionicons/icons';
import { getAuth, signOut } from 'firebase/auth';
import { useHistory } from 'react-router-dom';
import { limpiarDatosLocales } from '../services/StorageService'; // <--- IMPORTAR ESTO

interface ModalPerfilProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
}

const ModalPerfil: React.FC<ModalPerfilProps> = ({ isOpen, onClose, userEmail }) => {
  const [esOscuro, setEsOscuro] = useState(false);
  const history = useHistory();
  const [presentToast] = useIonToast();

  useEffect(() => {
    const isDark = document.body.classList.contains('dark');
    setEsOscuro(isDark);
  }, []);

  const toggleDarkMode = (ev: any) => {
    const checked = ev.detail.checked;
    setEsOscuro(checked);
    document.body.classList.toggle('dark', checked);
  };

  const cerrarSesion = async () => {
    try {
      const auth = getAuth();
      
      // 1. Borrar datos locales del usuario actual
      await limpiarDatosLocales();
      
      // 2. Desconectar de Firebase
      await signOut(auth);
      
      onClose();
      history.push('/login');
      presentToast({ message: 'Sesión cerrada. Datos locales limpiados.', duration: 2000, color: 'primary' });
    } catch (error) {
      console.error("Error al salir:", error);
    }
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} initialBreakpoint={0.5} breakpoints={[0, 0.5, 0.75]}>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Mi Perfil</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Cerrar</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '20px' }}>
          <IonAvatar style={{ width: '80px', height: '80px', marginBottom: '10px' }}>
             <img src="https://ionicframework.com/docs/img/demos/avatar.svg" alt="Avatar" />
          </IonAvatar>
          <h3>{userEmail ? userEmail.split('@')[0] : 'Usuario'}</h3>
          <p style={{ color: 'var(--ion-color-medium)' }}>{userEmail}</p>
        </div>

        <IonList inset={true} style={{ marginTop: '30px' }}>
          
          <IonItem>
            <IonIcon icon={moon} slot="start" color="medium" />
            <IonLabel>Modo Oscuro</IonLabel>
            <IonToggle 
              checked={esOscuro} 
              onIonChange={toggleDarkMode} 
            />
          </IonItem>

          <IonItem button onClick={cerrarSesion} lines="none">
            <IonIcon icon={logOutOutline} slot="start" color="danger" />
            <IonLabel color="danger">Cerrar Sesión</IonLabel>
          </IonItem>

        </IonList>
      </IonContent>
    </IonModal>
  );
};

export default ModalPerfil;