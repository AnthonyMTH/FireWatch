const mqtt = require('mqtt');

// --- CONFIGURACIÓN EMQX (De tu captura) ---
// OJO: En 'host' pon tu dirección sin 'https://' ni puerto. 
// Ejemplo según tu foto: 'c1c41c5c.ala.us-east-1.emqxsl.com'
const connectUrl = 'mqtts://c1c41c5c.ala.us-east-1.emqxsl.com:8883'; 

const options = {
  clientId: 'simulador_iot_' + Math.random().toString(16).substr(2, 8),
  username: 'testuser',
  password: 'testpass123',
  clean: true,
  connectTimeout: 4000,
  reconnectPeriod: 1000,
};

const client = mqtt.connect(connectUrl, options);

// Las mismas zonas que tenías
const zones = [
  'zona-a-valle-verde',
  'zona-b-cerro-alto',
  'zona-c-quebrada-seca'
];

// Tu función de generación de datos
function generateReading() {
  const temperature = (Math.random() * 35 + 5).toFixed(2);
  const humidity = (Math.random() * 70 + 20).toFixed(2);
  const co2Level = Math.floor(Math.random() * 1600 + 400);
  
  return {
    temperature,
    humidity,
    co2Level: co2Level.toString(),
    // Nota: El sensor suele enviar su propia fecha, o dejamos que el servidor la ponga
    sensorId: `sensor-${Math.floor(Math.random() * 3 + 1)}`
  };
}

client.on('connect', () => {
  console.log('Simulador conectado al Broker MQTT');

  // Loop infinito de envío de datos cada 5 segundos
  setInterval(() => {
    zones.forEach(zoneId => {
      const data = generateReading();
      
      // TEMA (Topic): firewatch/zona-id/lectura
      const topic = `firewatch/${zoneId}/lectura`;
      
      // Publicar mensaje
      client.publish(topic, JSON.stringify(data), { qos: 0, retain: false }, (error) => {
        if (error) {
          console.error(error);
        } else {
          console.log(`Enviado a [${topic}]: T:${data.temperature} CO2:${data.co2Level}`);
        }
      });
    });
  }, 5000); // 5 segundos
});

client.on('error', (error) => {
  console.error('Error de conexión:', error);
});