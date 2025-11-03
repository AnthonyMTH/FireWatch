import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Heatmap, PROVIDER_GOOGLE } from 'react-native-maps';

// Datos de ejemplo para el mapa de calor (Victoria, Australia)
const heatmapData = [
  // Zona de alto riesgo (rojo) - Melbourne área
  { latitude: -37.8136, longitude: 144.9631, weight: 1.0 },
  { latitude: -37.8236, longitude: 144.9731, weight: 0.95 },
  { latitude: -37.8036, longitude: 144.9531, weight: 0.9 },
  { latitude: -37.8336, longitude: 144.9831, weight: 0.85 },
  
  // Zona de riesgo medio (amarillo)
  { latitude: -37.7536, longitude: 144.9031, weight: 0.6 },
  { latitude: -37.8736, longitude: 145.0331, weight: 0.55 },
  { latitude: -37.7836, longitude: 144.8831, weight: 0.5 },
  { latitude: -37.8436, longitude: 145.0531, weight: 0.45 },
  
  // Zona de bajo riesgo (verde)
  { latitude: -37.6936, longitude: 144.8431, weight: 0.3 },
  { latitude: -37.9336, longitude: 145.1131, weight: 0.25 },
  { latitude: -37.6536, longitude: 144.7831, weight: 0.2 },
  { latitude: -37.9736, longitude: 145.1731, weight: 0.15 },
];

export default function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setErrorMsg('Permiso de ubicación denegado');
        Alert.alert(
          'Permiso requerido',
          'Necesitamos acceso a tu ubicación para mostrarte en el mapa',
          [{ text: 'OK' }]
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    } catch (error) {
      setErrorMsg('Error al obtener ubicación');
      console.error(error);
    }
  };

  const goToMyLocation = async () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }, 1000);
    } else {
      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
      
      if (mapRef.current && currentLocation) {
        mapRef.current.animateToRegion({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }, 1000);
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Mapa de Zonas{'\n'}Monitoreadas</Text>
        
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#22c55e' }]} />
            <Text style={styles.legendText}>Verde = Riesgo bajo</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#eab308' }]} />
            <Text style={styles.legendText}>Amarillo = Riesgo medio</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
            <Text style={styles.legendText}>Rojo = Riesgo alto</Text>
          </View>
        </View>
      </View>

      {/* Mapa */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: -37.8136,
          longitude: 144.9631,
          latitudeDelta: 2.5,
          longitudeDelta: 2.5,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        <Heatmap
          points={heatmapData}
          radius={50}
          opacity={0.7}
          gradient={{
            colors: ['#22c55e', '#eab308', '#f97316', '#ef4444'],
            startPoints: [0.1, 0.4, 0.7, 0.9],
            colorMapSize: 256,
          }}
        />
      </MapView>

      {/* Botón de mi ubicación */}
      <TouchableOpacity
        style={styles.locationButton}
        onPress={goToMyLocation}
      >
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 15,
  },
  legend: {
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '500',
  },
  map: {
    flex: 1,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  zoomControls: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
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