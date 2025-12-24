import { 
  IonContent, IonPage, IonInput, IonButton, IonItem, 
  IonLabel, IonCard, IonCardContent, IonHeader, 
  IonToolbar, IonTitle, useIonToast, useIonLoading,
  IonSegment, IonSegmentButton
} from '@ionic/react';
import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [modo, setModo] = useState<'login' | 'registro'>('login');
  const [presentToast] = useIonToast();
  const [present, dismiss] = useIonLoading();
  const history = useHistory();
  const auth = getAuth();

  useEffect(() => {
    const limpiarSesionAnterior = async () => {
      await signOut(auth);
    };
    limpiarSesionAnterior();
  }, []);

  const limpiarCampos = () => {
    setEmail('');
    setPassword('');
  };

  const cambioModo = (nuevoModo: string) => {
    setModo(nuevoModo as 'login' | 'registro');
    limpiarCampos();
  };

  const manejarAccion = async (e: any) => {
    e.preventDefault();
    
    if (!email.includes('@') || !email.includes('.')) {
      presentToast({
        message: 'Por favor, ingresa un correo válido (ej: usuario@ipss.cl)',
        duration: 2000,
        color: 'warning'
      });
      return;
    }

    if (password.length < 6) {
      presentToast({
        message: 'La contraseña debe tener al menos 6 caracteres',
        duration: 2000,
        color: 'warning'
      });
      return;
    }

    await present({ message: modo === 'login' ? 'Iniciando sesión...' : 'Creando cuenta...' });

    try {
      if (modo === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
        dismiss();
        history.push('/home');
        presentToast({ message: '¡Bienvenido!', duration: 1500, color: 'success' });
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        dismiss();
        history.push('/home');
        presentToast({ message: 'Cuenta creada exitosamente', duration: 1500, color: 'success' });
      }
    } catch (error: any) {
      dismiss();
      console.error(error);
      
      let msg = 'Ocurrió un error inesperado';
      
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        msg = 'Correo o contraseña incorrectos';
      } else if (error.code === 'auth/email-already-in-use') {
        msg = 'Este correo ya está registrado.';
      } else if (error.code === 'auth/weak-password') {
        msg = 'La contraseña es muy débil (mínimo 6 caracteres).';
      } else if (error.code === 'auth/network-request-failed') {
        msg = 'Error de conexión. Revisa tu internet.';
      }

      presentToast({ message: msg, duration: 3000, color: 'danger' });
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Gestor de Panoramas</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding" fullscreen>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100%', flexDirection: 'column' }}>
          
          <IonCard style={{ width: '100%', maxWidth: '400px' }}>
            
            <IonSegment value={modo} onIonChange={e => cambioModo(e.detail.value as any)}>
              <IonSegmentButton value="login">
                <IonLabel>Iniciar Sesión</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="registro">
                <IonLabel>Registrarse</IonLabel>
              </IonSegmentButton>
            </IonSegment>

            <div style={{ textAlign: 'center', padding: '20px 20px 0 20px' }}>
              <h2 style={{ color: 'var(--ion-color-primary)', marginTop: '0' }}>
                {modo === 'login' ? 'Bienvenido' : 'Crear Cuenta'}
              </h2>
            </div>

            <IonCardContent>
              <form onSubmit={manejarAccion}>
                <IonItem>
                  <IonLabel position="stacked">Correo Electrónico</IonLabel>
                  <IonInput 
                    type="email" 
                    value={email} 
                    onIonInput={e => setEmail(e.detail.value!)} 
                    placeholder="ejemplo@ipss.cl" 
                    required
                  />
                </IonItem>
                
                <IonItem>
                  <IonLabel position="stacked">Contraseña</IonLabel>
                  <IonInput 
                    type="password" 
                    value={password} 
                    onIonInput={e => setPassword(e.detail.value!)} 
                    placeholder="Mínimo 6 caracteres" 
                    required
                  />
                </IonItem>

                <div style={{ marginTop: '25px' }}>
                  <IonButton expand="block" type="submit" color={modo === 'login' ? 'primary' : 'secondary'}>
                    {modo === 'login' ? 'Ingresar' : 'Registrarme'}
                  </IonButton>
                </div>
              </form>
            </IonCardContent>
          </IonCard>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;