import { Reading } from "./Reading";

export interface DisasterZone {
  id: string;
  name: string;
  currentCo2: string;
  currentHumidity: string;
  currentTemperature: string;
  lastUpdated: Date;
  latitude: number;
  longitude: number;
  risk: string;
  status: string;
  // OJO: En base de datos este campo NO existe. 
  // En tu app lo llenas haciendo una segunda consulta si lo necesitas.
  readings?: Reading[];
}