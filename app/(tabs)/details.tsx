import { zonesDataDetails } from "@/components/tempData/data";
import { gradientColors } from "@/constants/theme";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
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

export default function DetailsScreen() {
  const params = useLocalSearchParams();
  const initialZoneId = params.zoneId ? parseInt(params.zoneId as string) : 1;

  const [selectedZoneId, setSelectedZoneId] = useState(initialZoneId);

  const selectedZone = zonesDataDetails.find((z) => z.id === selectedZoneId) || zonesDataDetails[0];

  useEffect(() => {
    if (params.zoneId) {
      setSelectedZoneId(parseInt(params.zoneId as string));
    }
  }, [params.zoneId]);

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

  const chartData = {
    labels: ["0", "1", "2", "3", "4"],
    datasets: [
      {
        data: selectedZone.humidityData,
        color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const tempChartData = {
    labels: ["0", "1", "2", "3", "4"],
    datasets: [
      {
        data: selectedZone.tempData,
        color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const windChartData = {
    labels: ["0", "1", "2", "3", "4"],
    datasets: [
      {
        data: selectedZone.windData,
        color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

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
            <Text style={styles.title}>Historial</Text>

            {/* Selector de zona */}
            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Seleccionar zona</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedZoneId}
                  onValueChange={(itemValue) => setSelectedZoneId(itemValue)}
                  style={styles.picker}
                  dropdownIconColor="#16a34a"
                >
                  {zonesDataDetails.map((zone) => (
                    <Picker.Item
                      key={zone.id}
                      label={zone.name}
                      value={zone.id}
                    />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Gráficos */}
            <View style={styles.chartsContainer}>
              {/* Humedad */}
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Humedad</Text>
                <LineChart
                  data={chartData}
                  width={screenWidth - 80}
                  height={220}
                  chartConfig={chartConfig}
                  bezier
                  style={styles.chart}
                  withInnerLines={true}
                  withOuterLines={true}
                  withVerticalLabels={true}
                  withHorizontalLabels={true}
                  fromZero={true}
                  segments={4}
                />
              </View>

              {/* Temperatura */}
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Temperatura</Text>
                <LineChart
                  data={tempChartData}
                  width={screenWidth - 80}
                  height={220}
                  chartConfig={chartConfig}
                  bezier
                  style={styles.chart}
                  withInnerLines={true}
                  withOuterLines={true}
                  withVerticalLabels={true}
                  withHorizontalLabels={true}
                  fromZero={true}
                  segments={4}
                />
              </View>

              {/* Viento */}
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Viento</Text>
                <LineChart
                  data={windChartData}
                  width={screenWidth - 80}
                  height={220}
                  chartConfig={chartConfig}
                  bezier
                  style={styles.chart}
                  withInnerLines={true}
                  withOuterLines={true}
                  withVerticalLabels={true}
                  withHorizontalLabels={true}
                  fromZero={true}
                  segments={4}
                />
              </View>
            </View>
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
  },
  chartsContainer: {
    width: "100%",
    gap: 20,
  },
  chartCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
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
    marginVertical: 8,
    borderRadius: 8,
  },
});
