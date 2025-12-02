const mqtt = require('mqtt');
const admin = require('firebase-admin');

// CONFIGURACIÓN FIREBASE
const serviceAccount = require('../fire-watch-922b7-firebase-adminsdk-fbsvc-992e4b146e.json'); // Tu ruta original

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
const db = admin.firestore();

// CONFIGURACIÓN MQTT
const connectUrl = 'mqtts://c1c41c5c.ala.us-east-1.emqxsl.com:8883'; 
const options = {
  clientId: 'backend_bridge_' + Math.random().toString(16).substr(2, 8),
  username: 'testuser', 
  password: 'testpass123',
};

const client = mqtt.connect(connectUrl, options);

// LÓGICA DE RIESGO
function calculateRisk(temp, hum, co2) {
  if (temp > 30 && hum < 30) return 'alto';
  if (co2 > 1600) return 'alto';
  if ((temp > 28 && hum < 40) || co2 > 1200) return 'medio';
  return 'bajo';
}

// CONEXIÓN Y SUSCRIPCIÓN
client.on('connect', () => {
  console.log('Puente conectado a MQTT. Esperando datos...');
  
  // Suscribirse usando (+) para escuchar TODAS las zonas
  client.subscribe('firewatch/+/lectura', (err) => {
    if (!err) console.log('Escuchando en: firewatch/+/lectura');
  });
});

// PROCESAMIENTO DE MENSAJES
client.on('message', async (topic, message) => {
  // Convertir a String y luego a JSON
  const payload = JSON.parse(message.toString());
  
  // Extraer el ID de la zona desde el topic
  // Topic: "firewatch/zona-a-valle-verde/lectura"
  const topicParts = topic.split('/'); 
  const zoneId = topicParts[1]; // "zona-a-valle-verde"

  console.log(`Recibido para ${zoneId}`);

  try {
    // Calcular riesgo
    const newRisk = calculateRisk(
      parseFloat(payload.temperature),
      parseFloat(payload.humidity),
      parseInt(payload.co2Level, 10)
    );

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // Referencia a la zona
    const zoneRef = db.collection('disaster_zones').doc(zoneId);

    // Agregar al historial (Subcolección readings)
    await zoneRef.collection('readings').add({
      temperature: payload.temperature,
      humidity: payload.humidity,
      co2Level: payload.co2Level,
      sensorId: payload.sensorId,
      timestamp: timestamp
    });

    // Actualizar estado actual de la zona
    await zoneRef.update({
      currentTemperature: payload.temperature,
      currentHumidity: payload.humidity,
      currentCo2: payload.co2Level,
      lastUpdated: timestamp,
      risk: newRisk
    });

    console.log(`Guardado en Firestore: Riesgo ${newRisk.toUpperCase()}`);

  } catch (error) {
    console.error("Error escribiendo en Firestore:", error);
  }
});