export interface User {
  userId: number;
  email: string;
  fullName: string;
  roles: string[];
}

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  dateOfBirth?: string;
  gender?: string;
  heightCm?: number;
  weightKg?: number;
  bmi?: number;
  phone?: string;
  bloodGroup?: string;
  profileImageUrl?: string;
  emergencyContact?: string;
  bio?: string;
  totalAssessments: number;
  memberSince?: string;
}

export interface DiseaseFieldOption {
  label: string;
  value: string;
}

export interface DiseaseField {
  id: number;
  fieldName: string;
  label: string;
  fieldType: 'NUMBER' | 'SELECT' | 'RADIO' | 'SLIDER' | 'CHECKBOX' | 'IMAGE';
  minVal?: number;
  maxVal?: number;
  stepVal?: number;
  unit?: string;
  optionsJson?: string;
  tooltip?: string;
  defaultValue?: string;
  required: boolean;
  displayOrder: number;
}

export interface DiseaseSummary {
  id: number;
  code: string;
  name: string;
  category: string;
  description: string;
  assessmentType: 'TABULAR' | 'IMAGE' | 'HYBRID';
  modelName: string;
  modelVersion: string;
  iconName: string;
  displayOrder: number;
  totalFields: number;
}

export interface DiseaseDetail extends DiseaseSummary {
  fields: DiseaseField[];
}

export interface FactorExplanation {
  feature: string;
  featureName: string;
  patientValue: string | number;
  referenceRange: string;
  impact: string;
  description: string;
}

export interface PredictionResponse {
  predictionId: number;
  diseaseCode: string;
  diseaseName: string;
  category: string;
  predictionResult: string;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH';
  riskScore: number;
  probability?: number;
  modelName: string;
  modelVersion: string;
  topFactors: FactorExplanation[];
  clinicalNotes: string;
  disclaimer: string;
  assessmentDate: string;
}

export interface PredictionInputItem {
  fieldName: string;
  fieldLabel: string;
  fieldValue: string;
  unit: string;
}

export interface PredictionDetail {
  id: number;
  patientName: string;
  patientEmail: string;
  diseaseCode: string;
  diseaseName: string;
  category: string;
  predictionResult: string;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH';
  riskScore: number;
  probability?: number;
  modelName: string;
  modelVersion: string;
  topFactors: FactorExplanation[];
  inputs: PredictionInputItem[];
  clinicalNotes: string;
  disclaimer: string;
  uploadedImageUrl?: string;
  createdAt: string;
}

export interface PredictionHistoryItem {
  id: number;
  diseaseCode: string;
  diseaseName: string;
  category: string;
  predictionResult: string;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH';
  riskScore: number;
  probability?: number;
  modelName: string;
  createdAt: string;
}

export interface CategoryStat {
  category: string;
  count: number;
}

export interface RiskStat {
  riskLevel: string;
  count: number;
}

export interface PersonalAnalytics {
  totalAssessments: number;
  highRiskCount: number;
  moderateRiskCount: number;
  lowRiskCount: number;
  mostAssessedCategory: string;
  categoryDistribution: CategoryStat[];
  riskDistribution: RiskStat[];
  recentTimeline: PredictionHistoryItem[];
}

export interface ModelMetric {
  id: number;
  diseaseCode: string;
  diseaseName: string;
  category: string;
  modelName: string;
  version: string;
  algorithm: string;
  trainingDataset: string;
  datasetSource: string;
  sampleSize: number;
  accuracy: number;
  precisionVal: number;
  recallVal: number;
  f1Score: number;
  rocAuc?: number;
  status: string;
  trainingDate: string;
  inputType: string;
}

export interface AdminDashboardData {
  totalUsers: number;
  activeUsers: number;
  totalPredictions: number;
  predictionsToday: number;
  totalModelsActive: number;
  categoryBreakdown: CategoryStat[];
  riskBreakdown: RiskStat[];
  diseasePopularity: { name: string; count: number }[];
  systemHealth: string;
}

export interface AdminUser {
  id: number;
  email: string;
  fullName: string;
  gender?: string;
  active: boolean;
  roles: string[];
  assessmentCount: number;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  userId?: number;
  userEmail?: string;
  action: string;
  details: string;
  ipAddress?: string;
  status: string;
  timestamp: string;
}
