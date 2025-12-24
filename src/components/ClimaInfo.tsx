import React, { useEffect, useState } from 'react';
import { IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonSpinner, IonIcon } from '@ionic/react';
import { sunny, rainy, cloudy, thunderstorm } from 'ionicons/icons';
import { Geolocation } from '@capacitor/geolocation';

const ClimaInfo: React.FC = () => {
  const [temperatura, setTemperatura] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    obtenerClima();
  }, []);

  const obtenerClima = async () => {
    try {
      const position = await Geolocation.getCurrentPosition();
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      const data = await response.json();

      setTemperatura(data.current_weather.temperature);
      setCargando(false);
    } catch (e) {
      console.error("Error clima:", e);
      setError(true);
      setCargando(false);
    }
  };

  return (
    <IonCard>
      <IonCardHeader>
        <IonCardSubtitle>Pronóstico Actual</IonCardSubtitle>
        <IonCardTitle>Clima</IonCardTitle>
      </IonCardHeader>
      <IonCardContent style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {cargando ? (
            <IonSpinner name="crescent" />
        ) : error ? (
            <p>No se pudo cargar el clima.</p>
        ) : (
            <div style={{ textAlign: 'center' }}>
                <IonIcon icon={sunny} style={{ fontSize: '40px', color: 'orange' }} />
                <h1 style={{ margin: '0', fontSize: '48px' }}>{temperatura}°C</h1>
                <p>Ubicación Actual</p>
            </div>
        )}
      </IonCardContent>
    </IonCard>
  );
};

export default ClimaInfo;