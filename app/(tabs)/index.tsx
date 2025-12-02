import { gradientColors } from '@/constants/theme';
import { DisasterZone } from '@/interfaces/DisasterZone';
import { subscribeToDisasterZones } from '@/lib/firebase/firestore';
import { getRiskColor, getRiskText } from '@/src/utils/detailsUtils';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const [zones, setZones] = useState<DisasterZone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToDisasterZones((newZones) => {
      console.log("Datos recibidos en tiempo real", newZones.length);
      setZones(newZones);
      setLoading(false);
    });

    // Cuando el usuario cierre la app o cambie de pantalla, 
    // ejecutamos unsubscribe para dejar de escuchar y no gastar datos/batería
    return () => unsubscribe();
  }, []);

  const handleCardPress = (zone: DisasterZone) => {
    // Navegar a la pantalla de detalles con el ID de la zona
    router.push(`/(tabs)/details?zoneId=${zone.id}`);
  };

  if (loading) {
    return (
      <LinearGradient colors={gradientColors} style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="white" />
          <Text style={styles.loadingText}>Cargando Zonas...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.title}>Estado de zonas</Text>

            {zones.map((zone) => (
              <TouchableOpacity
                key={zone.id}
                style={styles.card}
                onPress={() => handleCardPress(zone)}
                activeOpacity={0.8}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.zoneName}>{zone.name}</Text>
                  <Text style={[styles.riskBadge, { color: getRiskColor(zone.risk) }]}>
                    {getRiskText(zone.risk)}
                  </Text>
                </View>

                <View style={styles.dataContainer}>
                  <View style={styles.dataItem}>
                    <Ionicons name="thermometer-outline" size={18} color="#666" />
                    <Text style={styles.dataText}>Temp: {zone.currentTemperature}°C</Text>
                  </View>

                  <View style={styles.dataItem}>
                    <Ionicons name="water-outline" size={18} color="#666" />
                    <Text style={styles.dataText}>Humedad: {zone.currentHumidity}%</Text>
                  </View>

                  <View style={styles.dataItem}>
                    <Ionicons name="cloud-outline" size={18} color="#666" />
                    <Text style={styles.dataText}>CO2: {zone.currentCo2}ppm</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: 'white',
    fontSize: 16,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginTop: 50,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 30,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    marginBottom: 12,
  },
  zoneName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 6,
  },
  riskBadge: {
    fontSize: 14,
    fontWeight: '700',
  },
  dataContainer: {
    backgroundColor: '#fef9e7',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  dataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dataText: {
    fontSize: 14,
    color: '#4b5563',
    fontWeight: '500',
  },
});