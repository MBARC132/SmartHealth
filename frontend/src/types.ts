export type UserRole =
  | 'Admin'
  | 'Health Worker (ASHA)'
  | 'District Officer'
  | 'Village Volunteer'

export interface User {
  id: number
  full_name: string
  email: string
  role: UserRole
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface Village {
  id: number
  name: string
  district: string
  state: string
  population: number
  latitude: number
  longitude: number
  water_source: string
  connectivity_status: string
}

export interface VillagePayload {
  name: string
  district: string
  state: string
  population: number
  latitude: number
  longitude: number
  water_source: string
  connectivity_status: string
}

export interface AlertItem {
  id: number
  village_id: number
  village_name: string
  level: 'Green' | 'Amber' | 'Red'
  title: string
  message: string
  is_active: boolean
  sms_sent: boolean
  voice_call_triggered: boolean
  created_at: string
}

export interface ReportItem {
  id: number
  village_id: number
  village_name: string
  reporter_name: string | null
  reporter_role: UserRole | null
  diarrhea_cases: number
  fever_cases: number
  vomiting_cases: number
  water_source_details: string
  notes: string
  location_hint: string
  reported_at: string
}

export interface SensorReading {
  id: number
  village_id: number
  ph: number
  turbidity: number
  tds: number
  temperature: number
  dissolved_oxygen: number
  bod: number
  cod: number
  nitrate: number
  phosphate: number
  conductivity: number
  fecal_coliform: number
  recorded_at: string
}

export interface PredictionHistoryItem {
  id: number
  village_id: number
  village_name: string
  model_name: string
  wqi_score: number
  contamination_probability: number
  risk_classification: 'Safe' | 'Moderate' | 'High'
  recommended_action: string
  created_at: string
}

export interface DashboardMetric {
  label: string
  value: string
  trend: string
  tone: string
}

export interface DashboardVillageCard {
  village: Village
  latest_wqi: number
  risk_level: string
  contamination_probability: number
  active_alerts: number
  weekly_cases: number
}

export interface DashboardSummary {
  metrics: DashboardMetric[]
  villages: DashboardVillageCard[]
  active_alerts: AlertItem[]
  recent_reports: ReportItem[]
  recent_readings: SensorReading[]
  prediction_history: PredictionHistoryItem[]
}

export interface TrendPoint {
  label: string
  value: number
}

export interface OutbreakLog {
  id: number
  village_id: number
  village_name: string
  moving_average: number
  standard_deviation: number
  cusum_score: number
  outbreak_score: number
  risk_label: 'Green' | 'Amber' | 'Red'
  created_at: string
}

export interface AnalyticsResponse {
  weekly_outbreaks: TrendPoint[]
  wqi_trends: TrendPoint[]
  contamination_frequency: TrendPoint[]
  seasonal_patterns: TrendPoint[]
  outbreak_logs: OutbreakLog[]
}

export interface PredictionEnvelope {
  latest_prediction: {
    village_id: number
    village_name: string
    wqi_score: number
    risk_classification: 'Safe' | 'Moderate' | 'High'
    contamination_probability: number
    recommended_action: string
    model_name: string
    created_at: string
  }
  history: PredictionHistoryItem[]
}
