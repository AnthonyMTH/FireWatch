import { gradientColors } from "@/constants/theme";
import { DisasterZone } from "@/interfaces/DisasterZone";
import { Reading } from "@/interfaces/Reading";
import { getDisasterZones, getZoneReadings, onZoneReadingsUpdate } from "@/lib/firebase/firestore";
import { Picker } from "@react-native-picker/picker";
import { format } from 'date-fns';
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;
const MAX_READINGS_IN_CHART = 6;

export default function DetailsScreen() {
  const params = useLocalSearchParams();
  
  // State for the list of all available zones (for the picker)
  const [zones, setZones] = useState<DisasterZone[]>([]);
  // State for the currently selected zone ID
  const [selectedZoneId, setSelectedZoneId] = useState<string | undefined>(params.zoneId as string);
  // State for the readings of the selected zone (for the charts)
  const [readings, setReadings] = useState<Reading[]>([]);
  // Loading states
  const [loading, setLoading] = useState(true);
  const [zonesLoading, setZonesLoading] = useState(true);

  // Effect to load all zones for the picker on component mount
  useEffect(() => {
    async function loadZones() {
      setZonesLoading(true);
      const fetchedZones = await getDisasterZones();
      setZones(fetchedZones);
      if (!selectedZoneId && fetchedZones.length > 0) {
        setSelectedZoneId(fetchedZones[0].id);
      }
      setZonesLoading(false);
    }
    loadZones();
  }, []);

  // Effect to fetch data and listen for updates for the selected zone
  useEffect(() => {
    if (!selectedZoneId) return;

    setLoading(true);
    let unsubscribe: () => void;

    async function setupZoneData() {
      // Fetch initial historical data
      const initialReadings = await getZoneReadings(selectedZoneId!);
      setReadings(initialReadings);
      setLoading(false);

      // Set up a real-time listener for new readings
      unsubscribe = onZoneReadingsUpdate(selectedZoneId!, (newReading) => {
        setReadings((prevReadings) => {
          const updatedReadings = [...prevReadings, newReading];
          // Keep the number of readings to a maximum
          if (updatedReadings.length > MAX_READINGS_IN_CHART) {
            return updatedReadings.slice(updatedReadings.length - MAX_READINGS_IN_CHART);
          }
          return updatedReadings;
        });
      });
    }

    setupZoneData();

    // Cleanup: Unsubscribe from the listener when the component unmounts or the zone changes
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [selectedZoneId]);

  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "5",
      strokeWidth: "2",
      stroke: "#16a34a",
    },
  };

  // Prepare data for charts, show empty state if no readings
  const chartLabels = readings.length > 0 ? readings.map(r => format(r.timestamp, 'HH:mm')) : ["-"];
  const humidityData = readings.length > 0 ? readings.map(r => parseFloat(r.humidity)) : [0];
  const tempData = readings.length > 0 ? readings.map(r => parseFloat(r.temperature)) : [0];
  const co2Data = readings.length > 0 ? readings.map(r => parseFloat(r.co2Level)) : [0];

  const humidityChartData = { labels: chartLabels, datasets: [{ data: humidityData }] };
  const tempChartData = { labels: chartLabels, datasets: [{ data: tempData }] };
  const co2ChartData = { labels: chartLabels, datasets: [{ data: co2Data }] };

  if (zonesLoading) {
    return (
      <LinearGradient colors={gradientColors} style={styles.centered}>
        <ActivityIndicator size="large" color="white" />
        <Text style={styles.loadingText}>Cargando Zonas...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.title}>Historial de Lecturas</Text>

            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Seleccionar zona</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedZoneId}
                  onValueChange={(itemValue) => setSelectedZoneId(itemValue)}
                  style={styles.picker}
                  dropdownIconColor="#16a34a"
                >
                  {zones.map((zone) => (
                    <Picker.Item
                      key={zone.id}
                      label={zone.name}
                      value={zone.id}
                    />
                  ))}
                </Picker>
              </View>
            </View>

            {loading ? (
              <View style={styles.centered}>
                <ActivityIndicator size="large" color="white" />
                <Text style={styles.loadingText}>Cargando lecturas...</Text>
              </View>
            ) : (
              <View style={styles.chartsContainer}>
                <View style={styles.chartCard}>
                  <Text style={styles.chartTitle}>Humedad (%)</Text>
                  <LineChart data={humidityChartData} width={screenWidth - 80} height={220} chartConfig={chartConfig} bezier style={styles.chart} fromZero />
                </View>

                <View style={styles.chartCard}>
                  <Text style={styles.chartTitle}>Temperatura (°C)</Text>
                  <LineChart data={tempChartData} width={screenWidth - 80} height={220} chartConfig={chartConfig} bezier style={styles.chart} fromZero />
                </View>

                <View style={styles.chartCard}>
                  <Text style={styles.chartTitle}>Nivel de CO2 (ppm)</Text>
                  <LineChart data={co2ChartData} width={screenWidth - 80} height={220} chartConfig={chartConfig} bezier style={styles.chart} fromZero />
                </View>
              </View>
            )}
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
    justifyContent: 'flex-start',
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
    paddingBottom: 30,
  },
  content: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    marginTop: 50,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
    marginBottom: 20,
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  pickerContainer: {
    width: "100%",
    marginBottom: 20,
  },
  pickerLabel: {
    fontSize: 16,
    color: "white",
    marginBottom: 8,
    fontWeight: "600",
  },
  pickerWrapper: {
    backgroundColor: "white",
    borderRadius: 8,
    overflow: "hidden",
  },
  picker: {
    height: 50,
    marginHorizontal: 4,
  },
  chartsContainer: {
    width: "100%",
    gap: 20,
  },
  chartCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 12,
  },
  chart: {
    marginVertical: 2,
    borderRadius: 2,
  },
});
