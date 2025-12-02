import { getDisasterZones } from '@/lib/firebase/firestore';
import { getRiskColor } from '@/src/utils/detailsUtils';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Heatmap, PROVIDER_GOOGLE } from 'react-native-maps';

// Helper to convert risk level to a numeric weight for the heatmap
const riskToWeight = (risk: string): number => {
  switch (risk.toLowerCase()) {
    case 'alto':
      return 1.0;
    case 'medio':
      return 0.6;
    case 'bajo':
      return 0.3;
    default:
      return 0.1;
  }
};

export default function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [heatmapPoints, setHeatmapPoints] = useState<{ latitude: number; longitude: number; weight: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      await requestLocationPermission();
      const fetchedZones = await getDisasterZones();
      
      // Transform Firestore data into heatmap points
      const points = fetchedZones.map(zone => ({
        latitude: zone.latitude,
        longitude: zone.longitude,
        weight: riskToWeight(zone.risk),
      }));
      setHeatmapPoints(points);
      setLoading(false);

      // Animate to fit all points after fetching
      if (points.length > 0 && mapRef.current) {
        const coordinates = points.map(p => ({ latitude: p.latitude, longitude: p.longitude }));
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
          animated: true,
        });
      }
    }
    fetchData();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso requerido', 'Se necesita acceso a la ubicación para mostrarte en el mapa.');
        return;
      }
      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    } catch (error) {
      console.error("Error getting location:", error);
    }
  };

  const goToMyLocation = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }, 1000);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mapa de Calor de Riesgo</Text>
        <View style={styles.legend}>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: getRiskColor('bajo') }]} /><Text style={styles.legendText}>Riesgo bajo</Text></View>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: getRiskColor('medio') }]} /><Text style={styles.legendText}>Riesgo medio</Text></View>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: getRiskColor('alto') }]} /><Text style={styles.legendText}>Riesgo alto</Text></View>
        </View>
      </View>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#16a34a" />
          <Text>Cargando mapa y zonas...</Text>
        </View>
      ) : (
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: -16.409047, // Arequipa, Peru
            longitude: -71.537451,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
          showsUserLocation={true}
          showsMyLocationButton={false}
        >
          {heatmapPoints.length > 0 && (
            <Heatmap
              points={heatmapPoints}
              radius={50} // Increased radius for better visibility
              opacity={0.8}
              gradient={{
                colors: ['#22c55e', '#eab308', '#f97316', '#ef4444'],
                startPoints: [0.1, 0.4, 0.7, 0.9],
                colorMapSize: 256,
              }}
            />
          )}
        </MapView>
      )}

      <TouchableOpacity style={styles.locationButton} onPress={goToMyLocation}>
        <Ionicons name="locate" size={28} color="#16a34a" />
      </TouchableOpacity>

      {/* Controles de zoom */}
      <View style={styles.zoomControls}>
        <TouchableOpacity
          style={styles.zoomButton}
          onPress={() => {
            mapRef.current?.getCamera().then((cam) => {
              if (cam.zoom) {
                mapRef.current?.animateCamera({ zoom: cam.zoom + 1 }, { duration: 300 });
              }
            });
          }}
        >
          <Ionicons name="add" size={24} color="#333" />
        </TouchableOpacity>
        
        <View style={styles.zoomDivider} />
        
        <TouchableOpacity
          style={styles.zoomButton}
          onPress={() => {
            mapRef.current?.getCamera().then((cam) => {
              if (cam.zoom) {
                mapRef.current?.animateCamera({ zoom: cam.zoom - 1 }, { duration: 300 });
              }
            });
          }}
        >
          <Ionicons name="remove" size={24} color="#333" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#16a34a',
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
    zIndex: 1,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 15,
  },
  legend: { gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendText: { color: 'white', fontSize: 13, fontWeight: '500' },
  map: { flex: 1 },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationButton: {
    position: 'absolute',
    bottom: 120,
    right: 20,
    backgroundColor: 'white',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  zoomControls: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 5,
  },
  zoomButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: '#e5e5e5',
  },
});