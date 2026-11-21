export type DelhiZone =
  | 'East'
  | 'West'
  | 'North'
  | 'South'
  | 'Central'
  | 'North-West'
  | 'South-West';

export type MonitoringAgency = 'DPCC' | 'CPCB' | 'IMD';

export interface CaaqmsStation {
  stationId: string;
  stationName: string;
  operatingAgency: MonitoringAgency;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  zone: DelhiZone;
  isPollutionHotspot: boolean;
  hotspotDominantSource: string;
  winterBaselinePm25: number; // ug/m3
  winterBaselinePm10: number; // ug/m3
  winterBaselineNo2: number;  // ug/m3
  typicalWinterAqi: number;
}

export class StationRegistry {
  private static readonly STATIONS: CaaqmsStation[] = [
    {
      stationId: 'DL-DPCC-001',
      stationName: 'Anand Vihar',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.6473, longitude: 77.3158 },
      zone: 'East',
      isPollutionHotspot: true,
      hotspotDominantSource: 'ISBT interstate diesel buses, freight transit corridor, and resuspension dust',
      winterBaselinePm25: 420,
      winterBaselinePm10: 680,
      winterBaselineNo2: 95,
      typicalWinterAqi: 440,
    },
    {
      stationId: 'DL-DPCC-002',
      stationName: 'Punjabi Bagh',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.674, longitude: 77.131 },
      zone: 'West',
      isPollutionHotspot: true,
      hotspotDominantSource: 'Ring Road vehicular bottlenecks, flyover convergence, and commercial diesel traffic',
      winterBaselinePm25: 340,
      winterBaselinePm10: 510,
      winterBaselineNo2: 88,
      typicalWinterAqi: 385,
    },
    {
      stationId: 'DL-DPCC-003',
      stationName: 'R K Puram',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.5632, longitude: 77.1869 },
      zone: 'South',
      isPollutionHotspot: false,
      hotspotDominantSource: 'Institutional & government housing zone with local vehicular circulation',
      winterBaselinePm25: 310,
      winterBaselinePm10: 460,
      winterBaselineNo2: 76,
      typicalWinterAqi: 360,
    },
    {
      stationId: 'DL-DPCC-004',
      stationName: 'Jahangirpuri',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.7328, longitude: 77.1706 },
      zone: 'North-West',
      isPollutionHotspot: true,
      hotspotDominantSource: 'Heavy freight GT Karnal bypass corridor, scrap processing, and unpaved roads',
      winterBaselinePm25: 445,
      winterBaselinePm10: 720,
      winterBaselineNo2: 102,
      typicalWinterAqi: 465,
    },
    {
      stationId: 'DL-DPCC-005',
      stationName: 'Rohini',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.7325, longitude: 77.1199 },
      zone: 'North-West',
      isPollutionHotspot: true,
      hotspotDominantSource: 'High population density, unpaved shoulders, and urban construction dust',
      winterBaselinePm25: 385,
      winterBaselinePm10: 580,
      winterBaselineNo2: 84,
      typicalWinterAqi: 415,
    },
    {
      stationId: 'DL-DPCC-006',
      stationName: 'Bawana',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.7762, longitude: 77.0511 },
      zone: 'North',
      isPollutionHotspot: true,
      hotspotDominantSource: 'Non-conforming industrial estate emissions, furnace fuel burning, and plastic scrap',
      winterBaselinePm25: 460,
      winterBaselinePm10: 750,
      winterBaselineNo2: 110,
      typicalWinterAqi: 475,
    },
    {
      stationId: 'DL-DPCC-007',
      stationName: 'Narela',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.8228, longitude: 77.1019 },
      zone: 'North',
      isPollutionHotspot: true,
      hotspotDominantSource: 'Agro-industrial border region, food grain milling, and local biomass waste burning',
      winterBaselinePm25: 430,
      winterBaselinePm10: 690,
      winterBaselineNo2: 92,
      typicalWinterAqi: 445,
    },
    {
      stationId: 'DL-DPCC-008',
      stationName: 'Mundka',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.6846, longitude: 77.021 },
      zone: 'West',
      isPollutionHotspot: true,
      hotspotDominantSource: 'Plastic recycling depots, commercial transport hub, and unpaved logistics terminals',
      winterBaselinePm25: 450,
      winterBaselinePm10: 710,
      winterBaselineNo2: 98,
      typicalWinterAqi: 455,
    },
    {
      stationId: 'DL-DPCC-009',
      stationName: 'Okhla Phase-2',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.5308, longitude: 77.2713 },
      zone: 'South',
      isPollutionHotspot: true,
      hotspotDominantSource: 'Heavy fabrication factories, Waste-to-Energy plant emissions, and freight movement',
      winterBaselinePm25: 360,
      winterBaselinePm10: 540,
      winterBaselineNo2: 86,
      typicalWinterAqi: 395,
    },
    {
      stationId: 'DL-DPCC-010',
      stationName: 'Wazirpur',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.6997, longitude: 77.1654 },
      zone: 'North-West',
      isPollutionHotspot: true,
      hotspotDominantSource: 'Metal finishing, electroplating industrial pickling fumes, and heavy freight traffic',
      winterBaselinePm25: 435,
      winterBaselinePm10: 670,
      winterBaselineNo2: 96,
      typicalWinterAqi: 450,
    },
    {
      stationId: 'DL-CPCB-001',
      stationName: 'ITO',
      operatingAgency: 'CPCB',
      coordinates: { latitude: 28.631, longitude: 77.241 },
      zone: 'Central',
      isPollutionHotspot: false,
      hotspotDominantSource: 'High-density institutional traffic crossroads with continuous vehicular idling',
      winterBaselinePm25: 325,
      winterBaselinePm10: 480,
      winterBaselineNo2: 82,
      typicalWinterAqi: 375,
    },
    {
      stationId: 'DL-IMD-001',
      stationName: 'Lodhi Road',
      operatingAgency: 'IMD',
      coordinates: { latitude: 28.5918, longitude: 77.2273 },
      zone: 'Central',
      isPollutionHotspot: false,
      hotspotDominantSource: 'Low-density green buffer surrounded by gardens and government complexes',
      winterBaselinePm25: 240,
      winterBaselinePm10: 360,
      winterBaselineNo2: 58,
      typicalWinterAqi: 290,
    },
    {
      stationId: 'DL-DPCC-011',
      stationName: 'Mandir Marg',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.6365, longitude: 77.201 },
      zone: 'Central',
      isPollutionHotspot: false,
      hotspotDominantSource: 'Central Ridge forest buffer boundary with lower ground emissions',
      winterBaselinePm25: 265,
      winterBaselinePm10: 390,
      winterBaselineNo2: 64,
      typicalWinterAqi: 315,
    },
    {
      stationId: 'DL-IMD-002',
      stationName: 'IGI Airport (T3)',
      operatingAgency: 'IMD',
      coordinates: { latitude: 28.562, longitude: 77.092 },
      zone: 'South-West',
      isPollutionHotspot: false,
      hotspotDominantSource: 'Aviation traffic corridor and meteorological radiation fog monitoring baseline',
      winterBaselinePm25: 290,
      winterBaselinePm10: 420,
      winterBaselineNo2: 68,
      typicalWinterAqi: 340,
    },
    {
      stationId: 'DL-DPCC-012',
      stationName: 'Siri Fort',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.5504, longitude: 77.2159 },
      zone: 'South',
      isPollutionHotspot: false,
      hotspotDominantSource: 'Sports complex and urban forested pocket with moderate surrounding traffic',
      winterBaselinePm25: 280,
      winterBaselinePm10: 410,
      winterBaselineNo2: 62,
      typicalWinterAqi: 330,
    },
    {
      stationId: 'DL-DPCC-013',
      stationName: 'Shadipur',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.6515, longitude: 77.1581 },
      zone: 'West',
      isPollutionHotspot: false,
      hotspotDominantSource: 'Mixed commercial area and major metro/road interchange point',
      winterBaselinePm25: 370,
      winterBaselinePm10: 550,
      winterBaselineNo2: 85,
      typicalWinterAqi: 405,
    },
    {
      stationId: 'DL-DPCC-014',
      stationName: 'Patparganj',
      operatingAgency: 'DPCC',
      coordinates: { latitude: 28.6237, longitude: 77.2872 },
      zone: 'East',
      isPollutionHotspot: false,
      hotspotDominantSource: 'Light industrial cluster adjacent to dense group housing societies',
      winterBaselinePm25: 390,
      winterBaselinePm10: 600,
      winterBaselineNo2: 88,
      typicalWinterAqi: 420,
    },
  ];

  public static getAllStations(): CaaqmsStation[] {
    return [...this.STATIONS];
  }

  public static getStationById(stationId: string): CaaqmsStation | undefined {
    return this.STATIONS.find((s) => s.stationId === stationId);
  }

  public static getHotspotStations(): CaaqmsStation[] {
    return this.STATIONS.filter((s) => s.isPollutionHotspot);
  }

  public static getStationsByZone(zone: DelhiZone): CaaqmsStation[] {
    return this.STATIONS.filter((s) => s.zone === zone);
  }

  public static getHotspotsCount(): number {
    return this.STATIONS.filter((s) => s.isPollutionHotspot).length;
  }

  public static getTotalStationCount(): number {
    return this.STATIONS.length;
  }
}
