import { db } from '@/constants/firebase';
import { DisasterZone } from '@/interfaces/DisasterZone';
import { Reading } from '@/interfaces/Reading';
import { collection, getDocs, limit, onSnapshot, orderBy, query } from 'firebase/firestore';

export async function getDisasterZones(): Promise<DisasterZone[]> {
  try {
    const zonesCollection = collection(db, 'disaster_zones');
    const snapshot = await getDocs(zonesCollection);
    
    if (snapshot.empty) {
      console.log('No disaster zones found.');
      return [];
    }

    const zones: DisasterZone[] = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        currentCo2: data.currentCo2,
        currentHumidity: data.currentHumidity,
        currentTemperature: data.currentTemperature,
        lastUpdated: data.lastUpdated.toDate(),
        latitude: data.latitude,
        longitude: data.longitude,
        risk: data.risk,
        status: data.status,
      };
    });

    return zones;
  } catch (error) {
    console.error("Error fetching disaster zones: ", error);
    return [];
  }
}

export async function getZoneReadings(zoneId: string): Promise<Reading[]> {
  try {
    const readingsCollection = collection(db, 'disaster_zones', zoneId, 'readings');
    const q = query(readingsCollection, orderBy('timestamp', 'desc'), limit(10));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      console.log(`No readings found for zone ${zoneId}.`);
      return [];
    }

    const readings: Reading[] = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        co2Level: data.co2Level,
        humidity: data.humidity,
        temperature: data.temperature,
        timestamp: data.timestamp.toDate(),
        sensorId: data.sensorId,
      };
    }).reverse();

    return readings;
  } catch (error) {
    console.error(`Error fetching readings for zone ${zoneId}: `, error);
    return [];
  }
}

export function onZoneReadingsUpdate(zoneId: string, callback: (reading: Reading) => void): () => void {
  const readingsCollection = collection(db, 'disaster_zones', zoneId, 'readings');
  const q = query(readingsCollection, orderBy('timestamp', 'desc'), limit(1));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added') {
        const data = change.doc.data();
        const newReading: Reading = {
          id: change.doc.id,
          co2Level: data.co2Level,
          humidity: data.humidity,
          temperature: data.temperature,
          timestamp: data.timestamp.toDate(),
          sensorId: data.sensorId,
        };
        callback(newReading);
      }
    });
  }, (error) => {
    console.error(`Error on snapshot listener for zone ${zoneId}: `, error);
  });

  return unsubscribe;
}

// Esta función NO devuelve una promesa, recibe un "callback"
export function subscribeToDisasterZones(onUpdate: (zones: DisasterZone[]) => void) {
  const q = query(collection(db, "disaster_zones"), orderBy("name"));

  // onSnapshot crea la conexión en vivo
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const zonesData = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as DisasterZone[];
    
    // Aquí avisamos a la pantalla que hay nuevos datos
    onUpdate(zonesData);
  });

  // Retornamos la función para "desconectarnos" cuando salgamos de la pantalla
  return unsubscribe;
}