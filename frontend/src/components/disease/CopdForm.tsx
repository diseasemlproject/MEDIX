import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cigarette,
  FileText,
  Flame,
  FlaskConical,
  HeartPulse,
  HelpCircle,
  ImageIcon,
  Info,
  Layers,
  Pill,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Thermometer,
  User,
  Wind,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface CopdFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const CopdForm: React.FC<CopdFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Information & Anthropometrics
    age: 66,
    gender: 'male',
    sex: 'male',
    height_cm: 172,
    height: 172,
    body_weight: 68.0,
    weight_kg: 68.0,
    weight: 68.0,
    bmi: 23.0,

    // Section 2: Tobacco Smoke & Inhalational Exposure
    smoking_status: 'current',
    cigarettes_per_day: 25,
    years_smoked: 36,
    smoking_pack_years: 45.0,
    tobacco_pack_years: 45.0,
    pack_years: 45.0,
    secondhand_smoke: 'frequent',
    biomass_smoke: 'no',
    occupational_exposure: 'mining_silica',
    occupational_dust_type: 'silica',

    // Section 3: Objective Spirometry
    spirometry_available: 'yes',
    pre_fev1: 1.30,
    pre_fvc: 2.50,
    pre_fev1_fvc_ratio: 52.0,
    post_fev1: 1.45,
    post_fvc: 2.65,
    post_fev1_fvc_ratio: 54.7,
    fev1_fvc_ratio: 54.7,
    fev1_percent_predicted: 44.0,
    post_fev1_predicted: 44.0,

    // Section 4: Functional Symptoms & CAT Questionnaire
    mmrc_dyspnea_grade: '3',
    mmrc: '3',
    cat_cough: 3,
    cat_phlegm: 4,
    cat_tightness: 3,
    cat_breathlessness: 4,
    cat_activities: 3,
    cat_confidence: 2,
    cat_sleep: 2,
    cat_energy: 3,
    cat_score: 24,

    // Section 5: Chronic Cough & Sputum
    chronic_cough: 'yes',
    cough_frequency: 'daily',
    cough_type: 'productive',
    sputum_production: 'daily',
    sputum_amount: 'moderate',
    sputum_appearance: 'yellow',
    wheezing: 'frequent',
    chest_tightness: 'yes',
    exercise_limitation: 'severe',
    breathlessness_at_rest: 'no',

    // Section 6: Exacerbation History & Acute Events
    exacerbations_12m: 2,
    previous_exacerbations: 2,
    moderate_exacerbations: 1,
    severe_exacerbations: 1,
    copd_hospitalization: 'yes',
    ed_visit: 'yes',
    steroid_treatment: 'yes',
    antibiotic_treatment: 'yes',

    // Section 7: Oxygenation & Biomarkers
    resting_spo2: 93.0,
    spo2: 93.0,
    heart_rate: 84,
    respiratory_rate: 22,
    blood_eosinophils: 280,
    eosinophils_pct: 3.5,

    // Section 8: Medications & Comorbidities
    current_copd_medication: ['laba', 'ics'],
    rescue_inhaler_use: 'daily',
    inhaler_technique: 'correct',
    medication_adherence: 'regular',
    ltot_oxygen: 'no',
    niv_support: 'no',
    cardiovascular_disease: 'yes',
    hypertension: 'yes',
    osteoporosis: 'no',
    anxiety_depression: 'no',
    alpha1_testing: 'not_performed',
    previous_asthma: 'no',
  });

  const [showAdvancedSpirometry, setShowAdvancedSpirometry] = useState(true);
  const [showCatQuestions, setShowCatQuestions] = useState(true);
  const [showAdvancedComorbidities, setShowAdvancedComorbidities] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // Auto-calculate BMI
  const heightM = Number(formData.height_cm) > 0 ? Number(formData.height_cm) / 100 : 0;
  const weightKg = Number(formData.body_weight || formData.weight_kg);
  const calculatedBMI = heightM > 0 && weightKg > 0 ? +(weightKg / (heightM * heightM)).toFixed(1) : null;

  // Auto-calculate Pack-Years
  const cigs = Number(formData.cigarettes_per_day);
  const yrs = Number(formData.years_smoked);
  const calculatedPackYears =
    formData.smoking_status === 'never' ? 0 : cigs > 0 && yrs > 0 ? +((cigs / 20.0) * yrs).toFixed(1) : Number(formData.smoking_pack_years || 0);

  // Auto-calculate Post-BD FEV1/FVC %
  const postFev1 = Number(formData.post_fev1);
  const postFvc = Number(formData.post_fvc);
  const calculatedFev1Fvc =
    postFev1 > 0 && postFvc > 0 ? +((postFev1 / postFvc) * 100).toFixed(1) : null;

  // Auto-calculate Total CAT Score (8 items, 0 to 5 each)
  const catTotal =
    Number(formData.cat_cough || 0) +
    Number(formData.cat_phlegm || 0) +
    Number(formData.cat_tightness || 0) +
    Number(formData.cat_breathlessness || 0) +
    Number(formData.cat_activities || 0) +
    Number(formData.cat_confidence || 0) +
    Number(formData.cat_sleep || 0) +
    Number(formData.cat_energy || 0);

  useEffect(() => {
    if (calculatedBMI && calculatedBMI !== formData.bmi) {
      setFormData((prev) => ({ ...prev, bmi: calculatedBMI }));
    }
  }, [calculatedBMI]);

  useEffect(() => {
    if (calculatedPackYears !== formData.smoking_pack_years) {
      setFormData((prev) => ({
        ...prev,
        smoking_pack_years: calculatedPackYears,
        tobacco_pack_years: calculatedPackYears,
        pack_years: calculatedPackYears,
      }));
    }
  }, [calculatedPackYears]);

  useEffect(() => {
    if (calculatedFev1Fvc && calculatedFev1Fvc !== formData.post_fev1_fvc_ratio) {
      setFormData((prev) => ({
        ...prev,
        post_fev1_fvc_ratio: calculatedFev1Fvc,
        fev1_fvc_ratio: calculatedFev1Fvc,
      }));
    }
  }, [calculatedFev1Fvc]);

  useEffect(() => {
    if (catTotal !== formData.cat_score) {
      setFormData((prev) => ({ ...prev, cat_score: catTotal }));
    }
  }, [catTotal]);

  // GOLD Airflow Obstruction Classification (FEV1/FVC < 70%)
  const ratioVal = Number(formData.post_fev1_fvc_ratio || formData.fev1_fvc_ratio);
  const isObstructive = ratioVal > 0 && ratioVal < 70.0;

  // GOLD Airflow Limitation Grade (based on FEV1 % pred)
  const fev1PredVal = Number(formData.fev1_percent_predicted || formData.post_fev1_predicted);
  const getGoldGrade = () => {
    if (!isObstructive && ratioVal >= 70.0) return { label: 'No Obstruction (FEV1/FVC >= 70%)', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
    if (fev1PredVal >= 80.0) return { label: 'GOLD 1 (Mild Airflow Limitation)', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
    if (fev1PredVal >= 50.0) return { label: 'GOLD 2 (Moderate Airflow Limitation)', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    if (fev1PredVal >= 30.0) return { label: 'GOLD 3 (Severe Airflow Limitation)', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' };
    if (fev1PredVal > 0) return { label: 'GOLD 4 (Very Severe Airflow Limitation)', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
    return { label: 'Spirometry Pending', color: 'bg-slate-700 text-slate-300 border-slate-600' };
  };

  const goldGrade = getGoldGrade();

  // GOLD Clinical Group (2024/2026 Framework: A, B, E)
  const mmrcNum = Number(formData.mmrc_dyspnea_grade || formData.mmrc || 0);
  const isHighSymptoms = catTotal >= 10 || mmrcNum >= 2;
  const exacCount = Number(formData.exacerbations_12m || formData.previous_exacerbations || 0);
  const hasHospitalization = formData.copd_hospitalization === 'yes';
  const isExacProne = exacCount >= 2 || hasHospitalization;

  const getGoldGroup = () => {
    if (isExacProne) return { group: 'Group E', label: 'Group E (Exacerbation-Prone)', desc: 'High exacerbation risk (>=2 exacerbations or >=1 hospitalization)' };
    if (isHighSymptoms) return { group: 'Group B', label: 'Group B (High Symptoms)', desc: 'High symptom burden (CAT >= 10 or mMRC >= 2), 0-1 exacerbations' };
    return { group: 'Group A', label: 'Group A (Low Symptoms)', desc: 'Low symptom burden (CAT < 10, mMRC 0-1), 0-1 exacerbations' };
  };

  const goldGroup = getGoldGroup();

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'mmrc_dyspnea_grade') next.mmrc = value;
      if (field === 'fev1_percent_predicted') next.post_fev1_predicted = value;
      if (field === 'exacerbations_12m') next.previous_exacerbations = value;
      if (field === 'resting_spo2') next.spo2 = value;
      return next;
    });
  };

  const applyPreset = (presetName: string, presetValues: Record<string, any>) => {
    setActivePreset(presetName);
    setFormData((prev) => ({
      ...prev,
      ...presetValues,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const copdPresets = SAMPLE_PRESETS['copd'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
                Spirometric &amp; Clinical SVM AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.2.0 GOLD 2024/2026 Multi-Aspect Framework
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Chronic Obstructive Pulmonary Disease (COPD) Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Assesses airflow obstruction, symptom burden, exacerbation history and COPD-related clinical risk using spirometric and clinical features.
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {copdPresets.map((preset) => {
              const isSelected = activePreset === preset.name;
              const isHigh = preset.expectedRisk === 'HIGH';
              const isMod = preset.expectedRisk === 'MODERATE';
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset.name, preset.values)}
                  className={`relative p-3.5 rounded-xl text-left transition-all border ${
                    isSelected
                      ? 'border-sky-500 ring-2 ring-sky-500/20 bg-sky-50/50 dark:bg-sky-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {preset.name}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isHigh
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                          : isMod
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                      }`}
                    >
                      {preset.expectedRisk} RISK
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Multi-Aspect GOLD Classification & Spirometric Dashboard */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              GOLD Multi-Aspect Stratification &amp; Spirometric Dashboard
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${goldGrade.color}`}>
            {goldGrade.label}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Aspect 1: Spirometric Obstruction */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">1. Spirometric Obstruction</span>
              <span className="text-[10px] text-sky-400 font-semibold">Post-BD FEV1/FVC</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Ratio: {formData.post_fev1_fvc_ratio || '--'}% {isObstructive ? '(Obstruction Confirmed < 70%)' : '(No Airflow Obstruction)'}
            </p>
            <p className="text-[11px] text-slate-400">
              FEV1: {formData.post_fev1}L • FVC: {formData.post_fvc}L • {formData.fev1_percent_predicted}% Predicted
            </p>
          </div>

          {/* Aspect 2: Symptom Burden (CAT & mMRC) */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">2. Symptom Burden</span>
              <span className="text-[10px] text-amber-400 font-semibold">CAT &amp; mMRC</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              CAT: {formData.cat_score}/40 • mMRC: Grade {formData.mmrc_dyspnea_grade}
            </p>
            <p className="text-[11px] text-slate-400">
              {isHighSymptoms ? 'Higher Symptom Burden (CAT >= 10 or mMRC >= 2)' : 'Low Symptom Burden (CAT < 10, mMRC 0-1)'}
            </p>
          </div>

          {/* Aspect 3: GOLD Clinical Group (A, B, E) */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">3. GOLD Clinical Group</span>
              <span className="text-[10px] text-emerald-400 font-semibold">2024/2026 Framework</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {goldGroup.label}
            </p>
            <p className="text-[11px] text-slate-400">
              {exacCount} Exacerbations • {formData.copd_hospitalization === 'yes' ? 'Hospitalized' : 'No Hospitalizations'}
            </p>
          </div>
        </div>
      </div>

      {/* Acute Severe Hypoxemia Warning */}
      {Number(formData.resting_spo2) < 92 && Number(formData.resting_spo2) > 0 && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-300">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Urgent Oxygenation Warning: </span>
            Resting pulse oximetry is concerningly low (SpO₂: {formData.resting_spo2}%). Hypoxemia in COPD patients requires prompt arterial blood gas evaluation and clinical assessment.
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Information & Physical Anthropometrics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              1. Patient Demographics &amp; Physical Anthropometrics
            </h3>
          </div>
          {calculatedBMI && (
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
              BMI: {calculatedBMI} kg/m²
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Age */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Patient Age <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="18"
                max="100"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
          </div>

          {/* Biological Sex */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Biological Sex <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          {/* Height */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Height
            </label>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="272"
                step="0.5"
                value={formData.height_cm}
                onChange={(e) => handleInputChange('height_cm', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                placeholder="172"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">cm</span>
            </div>
          </div>

          {/* Weight */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Body Weight
            </label>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="650"
                step="0.5"
                value={formData.body_weight}
                onChange={(e) => handleInputChange('body_weight', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                placeholder="68.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 🚬 Tobacco Smoke & Inhalational Exposure */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Cigarette className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Tobacco Smoke Burden &amp; Inhalational Irritant Exposure
            </h3>
          </div>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
            Pack-Years: {calculatedPackYears}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Smoking Status */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Smoking Status <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.smoking_status}
              onChange={(e) => handleInputChange('smoking_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="never">Never smoker</option>
              <option value="former">Former smoker</option>
              <option value="current">Current smoker</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Cigarettes Per Day */}
          {formData.smoking_status !== 'never' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Cigarettes Per Day
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.cigarettes_per_day}
                  onChange={(e) => handleInputChange('cigarettes_per_day', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                  placeholder="25"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Years Smoked
                </label>
                <input
                  type="number"
                  min="0"
                  max="80"
                  step="1"
                  value={formData.years_smoked}
                  onChange={(e) => handleInputChange('years_smoked', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                  placeholder="36"
                />
              </div>
            </>
          )}

          {/* Occupational Exposure */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Occupational Dust / Fumes
            </label>
            <select
              value={formData.occupational_exposure}
              onChange={(e) => handleInputChange('occupational_exposure', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="none">None known</option>
              <option value="mining_silica">Mining / Silica dust exposure</option>
              <option value="construction">Construction / Industrial dust</option>
              <option value="chemical_fumes">Chemical fumes / Welding</option>
              <option value="biomass">Biomass fuel / Indoor cooking smoke</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: 🧪 Objective Spirometry & Pulmonary Function Testing */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. Objective Spirometry &amp; Post-Bronchodilator Airflow Mechanics
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">GOLD Diagnostic Criterion: FEV1/FVC &lt; 70%</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Post-BD FEV1 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Post-BD FEV1 <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.4"
                max="7.0"
                step="0.01"
                required
                value={formData.post_fev1}
                onChange={(e) => handleInputChange('post_fev1', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">L</span>
            </div>
          </div>

          {/* Post-BD FVC */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Post-BD FVC <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.5"
                max="8.0"
                step="0.01"
                required
                value={formData.post_fvc}
                onChange={(e) => handleInputChange('post_fvc', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">L</span>
            </div>
          </div>

          {/* Calculated Post-BD FEV1/FVC */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Calculated Post-BD FEV1/FVC
            </label>
            <div className="relative">
              <input
                type="number"
                readOnly
                value={formData.post_fev1_fvc_ratio || ''}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm font-bold text-sky-700 dark:text-sky-300 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
            </div>
          </div>

          {/* Post-BD FEV1 % Predicted */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Post-BD FEV1 % Predicted <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="10.0"
                max="150.0"
                step="1.0"
                required
                value={formData.fev1_percent_predicted}
                onChange={(e) => handleInputChange('fev1_percent_predicted', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
            </div>
          </div>
        </div>

        {/* Spirometry Inconsistency Warning */}
        {postFev1 > 0 && postFvc > 0 && postFev1 > postFvc && (
          <p className="text-xs text-rose-500 font-semibold mb-3 flex items-center gap-1">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Please verify spirometry values: Forced Expiratory Volume (FEV1) cannot physically exceed Forced Vital Capacity (FVC).
          </p>
        )}

        {/* Pre-Bronchodilator Expandable Panel */}
        <div className="border-t border-slate-100 dark:border-slate-700 pt-3">
          <button
            type="button"
            onClick={() => setShowAdvancedSpirometry(!showAdvancedSpirometry)}
            className="flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 transition-colors"
          >
            <span>{showAdvancedSpirometry ? 'Hide' : 'Show'} Pre-Bronchodilator Spirometry Values</span>
            {showAdvancedSpirometry ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAdvancedSpirometry && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Pre-BD FEV1 (L)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.pre_fev1}
                  onChange={(e) => handleInputChange('pre_fev1', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  placeholder="1.30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Pre-BD FVC (L)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.pre_fvc}
                  onChange={(e) => handleInputChange('pre_fvc', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  placeholder="2.50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Pre-BD FEV1/FVC (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.pre_fev1_fvc_ratio}
                  onChange={(e) => handleInputChange('pre_fev1_fvc_ratio', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  placeholder="52.0"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 4: 📊 Functional Symptoms & 8-Item CAT Assessment Questionnaire */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Functional Symptom Burden: mMRC Dyspnea Scale &amp; CAT Questionnaire
            </h3>
          </div>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
            CAT Score: {catTotal}/40 ({catTotal >= 10 ? 'High Symptom Burden' : 'Low Symptom Burden'})
          </span>
        </div>

        {/* mMRC Dyspnea Grade */}
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            mMRC Dyspnea Grade (Breathlessness Severity) <span className="text-rose-500">*</span>
          </label>
          <select
            value={formData.mmrc_dyspnea_grade}
            onChange={(e) => handleInputChange('mmrc_dyspnea_grade', e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <option value="0">Grade 0: Only breathless with strenuous exercise</option>
            <option value="1">Grade 1: Short of breath when hurrying on level ground or walking up slight hill</option>
            <option value="2">Grade 2: Walks slower than contemporaries on level ground or stops for breath</option>
            <option value="3">Grade 3: Stops for breath after walking ~100 meters or after few minutes on level</option>
            <option value="4">Grade 4: Too breathless to leave the house, or breathless when dressing/undressing</option>
          </select>
        </div>

        {/* 8-Item CAT Questionnaire */}
        <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Complete 8-Item COPD Assessment Test (CAT) Items (0 to 5 each)
            </span>
            <button
              type="button"
              onClick={() => setShowCatQuestions(!showCatQuestions)}
              className="text-xs text-sky-600 dark:text-sky-400 font-bold hover:underline"
            >
              {showCatQuestions ? 'Collapse' : 'Expand Questionnaire'}
            </button>
          </div>

          {showCatQuestions && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Item 1: Cough */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>1. Cough</span>
                  <span className="font-bold text-sky-600">{formData.cat_cough}/5</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>0 (Never cough)</span>
                  <span>5 (Cough all the time)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.cat_cough}
                  onChange={(e) => handleInputChange('cat_cough', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              {/* Item 2: Phlegm */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>2. Phlegm / Mucus</span>
                  <span className="font-bold text-sky-600">{formData.cat_phlegm}/5</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>0 (Chest completely clear)</span>
                  <span>5 (Chest full of phlegm)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.cat_phlegm}
                  onChange={(e) => handleInputChange('cat_phlegm', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              {/* Item 3: Chest Tightness */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>3. Chest Tightness</span>
                  <span className="font-bold text-sky-600">{formData.cat_tightness}/5</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>0 (No chest tightness)</span>
                  <span>5 (Chest feels very tight)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.cat_tightness}
                  onChange={(e) => handleInputChange('cat_tightness', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              {/* Item 4: Breathlessness climbing hills/stairs */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>4. Breathlessness on Stairs</span>
                  <span className="font-bold text-sky-600">{formData.cat_breathlessness}/5</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>0 (Not breathless on hill/stairs)</span>
                  <span>5 (Very breathless climbing)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.cat_breathlessness}
                  onChange={(e) => handleInputChange('cat_breathlessness', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              {/* Item 5: Activity limitation at home */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>5. Home Activity Limitation</span>
                  <span className="font-bold text-sky-600">{formData.cat_activities}/5</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>0 (Not limited at home)</span>
                  <span>5 (Very limited doing activities)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.cat_activities}
                  onChange={(e) => handleInputChange('cat_activities', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              {/* Item 6: Confidence leaving home */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>6. Confidence Leaving Home</span>
                  <span className="font-bold text-sky-600">{formData.cat_confidence}/5</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>0 (Confident leaving home)</span>
                  <span>5 (Not confident at all)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.cat_confidence}
                  onChange={(e) => handleInputChange('cat_confidence', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              {/* Item 7: Sleep quality */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>7. Sleep Quality</span>
                  <span className="font-bold text-sky-600">{formData.cat_sleep}/5</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>0 (Sleep soundly)</span>
                  <span>5 (Don't sleep soundly)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.cat_sleep}
                  onChange={(e) => handleInputChange('cat_sleep', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              {/* Item 8: Energy level */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>8. Energy Level</span>
                  <span className="font-bold text-sky-600">{formData.cat_energy}/5</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>0 (Lots of energy)</span>
                  <span>5 (No energy at all)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={formData.cat_energy}
                  onChange={(e) => handleInputChange('cat_energy', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 5: 🚑 Exacerbation History & Acute Events (GOLD Grouping) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5. Exacerbation History &amp; Acute Hospitalizations (Previous 12 Months)
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">GOLD Exacerbation Risk Stratification</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Total Exacerbations */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Total Exacerbations (12m) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              max="20"
              step="1"
              required
              value={formData.exacerbations_12m}
              onChange={(e) => handleInputChange('exacerbations_12m', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          {/* Moderate Exacerbations */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Moderate Exacerbations (Oral Steroids/Antibiotics)
            </label>
            <input
              type="number"
              min="0"
              max="20"
              step="1"
              value={formData.moderate_exacerbations}
              onChange={(e) => handleInputChange('moderate_exacerbations', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Hospitalizations Due to COPD */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Hospitalized Due to COPD (Severe Exacerbation)
            </label>
            <select
              value={formData.copd_hospitalization}
              onChange={(e) => handleInputChange('copd_hospitalization', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No hospitalizations</option>
              <option value="yes">Yes (&ge; 1 Inpatient Hospitalization)</option>
            </select>
          </div>

          {/* Emergency Department Visits */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Emergency Department Visit
            </label>
            <select
              value={formData.ed_visit}
              onChange={(e) => handleInputChange('ed_visit', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 6: 🩸 Oxygenation, Biomarkers & Medications */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6. Oxygenation Mechanics &amp; Blood Eosinophils (Biomarkers)
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">GOLD Biomarker Guidance</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Resting SpO2 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Resting Pulse Oximetry (SpO₂) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="70.0"
                max="100.0"
                step="0.5"
                required
                value={formData.resting_spo2}
                onChange={(e) => handleInputChange('resting_spo2', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
            </div>
          </div>

          {/* Blood Eosinophils */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Blood Eosinophil Count
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="2000"
                step="10"
                value={formData.blood_eosinophils}
                onChange={(e) => handleInputChange('blood_eosinophils', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                placeholder="280"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">cells/µL</span>
            </div>
          </div>

          {/* Rescue Inhaler Use */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Rescue Inhaler Frequency
            </label>
            <select
              value={formData.rescue_inhaler_use}
              onChange={(e) => handleInputChange('rescue_inhaler_use', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="never">Never</option>
              <option value="weekly">Weekly / As needed</option>
              <option value="daily">Daily</option>
              <option value="multiple_daily">Multiple times / day</option>
            </select>
          </div>
        </div>
      </div>

      {/* Educational Note Card: How GOLD Classification Works */}
      <div className="bg-sky-50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-800/40 rounded-2xl p-5 flex items-start gap-4 text-xs text-slate-700 dark:text-slate-300">
        <Info className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-sky-900 dark:text-sky-300 block mb-1">
            How GOLD Multi-Aspect COPD Stratification Works (Viva Presentation Reference):
          </span>
          <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
            <strong>1. Spirometric Obstruction:</strong> Confirmed exclusively when post-bronchodilator FEV1/FVC &lt; 70%.<br />
            <strong>2. Airflow Limitation Grade (GOLD 1–4):</strong> Graded by post-BD FEV1 % predicted (GOLD 1: &ge; 80%, GOLD 2: 50–79%, GOLD 3: 30–49%, GOLD 4: &lt; 30%).<br />
            <strong>3. Clinical Grouping (Group A, B, E):</strong> Group E is assigned if &ge; 2 exacerbations or &ge; 1 hospitalization occurred in the past 12 months; otherwise Group A (low symptoms) vs Group B (high symptoms).
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-bold text-base shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Executing Spirometric &amp; Clinical SVM Inference...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute COPD AI Risk Stratification (v1.2.0 SVM Engine)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
