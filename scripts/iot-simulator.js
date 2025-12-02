const admin = require('firebase-admin');

// Carga credenciales de servicio
const serviceAccount = require('../fire-watch-922b7-firebase-adminsdk-fbsvc-992e4b146e.json');

// Inicializa el SDK de Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Obtén la instancia de Firestore
const db = admin.firestore();

const zones = [
    {
      id: 'zona-a-valle-verde',
      name: 'Zona A: Valle Verde',
      latitude: -16.405,
      longitude: -71.53,
    },
    {
      id: 'zona-b-cerro-alto',
      name: 'Zona B: Cerro Alto',
      latitude: -16.415,
      longitude: -71.54,
    },
    {
      id: 'zona-c-quebrada-seca',
      name: 'Zona C: Quebrada Seca',
      latitude: -16.395,
      longitude: -71.52,
    },
];

// --- Lógica para Calcular el Riesgo ---
/**
 * Calcula el nivel de riesgo basado en los valores de los sensores.
 * @param {number} temp - Temperatura en °C.
 * @param {number} hum - Humedad en %.
 * @param {number} co2 - Nivel de CO2 en ppm.
 * @returns {'bajo' | 'medio' | 'alto'} - El nivel de riesgo calculado.
 */
function calculateRisk(temp, hum, co2) {
  // Condiciones para riesgo ALTO (más peligrosas)
  if (temp > 32 && hum < 25) {
    return 'alto';
  }
  if (co2 > 1600) {
    return 'alto';
  }

  // Condiciones para riesgo MEDIO
  if ((temp > 28 && hum < 40) || co2 > 1200) {
    return 'medio';
  }
  
  // Si no se cumple ninguna de las anteriores, el riesgo es BAJO
  return 'bajo';
}


// Función para crear las zonas si no existen
async function createInitialZones() {
  const zonesRef = db.collection('disaster_zones');
  for (const zone of zones) {
    const docRef = zonesRef.doc(zone.id);
    const doc = await docRef.get();
    if (!doc.exists) {
      console.log(`Creando zona: ${zone.name}`);
      await docRef.set({
        name: zone.name,
        latitude: zone.latitude,
        longitude: zone.longitude,
        // Valores iniciales
        currentCo2: '0',
        currentHumidity: '0',
        currentTemperature: '0',
        lastUpdated: new Date(),
        risk: 'bajo',
        status: 'normal'
      });
    }
  }
}

// Función para generar una lectura aleatoria
function generateReading() {
  const temperature = (Math.random() * 35 + 5).toFixed(2); // 5.00 - 40.00 °C
  const humidity = (Math.random() * 70 + 20).toFixed(2); // 20.00 - 90.00 %
  const co2Level = Math.floor(Math.random() * 1600 + 400); // 400 - 2000 ppm
  return {
    temperature,
    humidity,
    co2Level: co2Level.toString(),
    timestamp: new Date(),
    sensorId: `sensor-${Math.floor(Math.random() * 3 + 1)}`
  };
}

// Simulación principal
async function simulateIoTData() {
  console.log('Iniciando simulación de IoT con cálculo de riesgo dinámico...');
  await createInitialZones();
  console.log('Zonas inicializadas. Comenzando a generar lecturas...');

  setInterval(async () => {
    for (const zone of zones) {
      const newReading = generateReading();
      const readingRef = db.collection('disaster_zones').doc(zone.id).collection('readings').doc();
      await readingRef.set(newReading);

      // Calcular el nuevo riesgo
      const newRisk = calculateRisk(
        parseFloat(newReading.temperature),
        parseFloat(newReading.humidity),
        parseInt(newReading.co2Level, 10)
      );

      // Actualizar los valores actuales y el riesgo en el documento de la zona
      const zoneRef = db.collection('disaster_zones').doc(zone.id);
      await zoneRef.update({
        currentTemperature: newReading.temperature,
        currentHumidity: newReading.humidity,
        currentCo2: newReading.co2Level,
        lastUpdated: newReading.timestamp,
        risk: newRisk // <-- Actualizar el riesgo
      });

      console.log(`Nueva lectura para ${zone.name}: Temp: ${newReading.temperature}°C, Hum: ${newReading.humidity}%, CO2: ${newReading.co2Level}ppm -> Riesgo: ${newRisk.toUpperCase()}`);
    }
  }, 15000); // Genera datos cada 15 segundos
}

simulateIoTData().catch(console.error);
