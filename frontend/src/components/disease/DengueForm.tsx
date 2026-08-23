import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Droplets,
  Eye,
  FileText,
  Flame,
  FlaskConical,
  HeartPulse,
  HelpCircle,
  Info,
  Layers,
  Microscope,
  Pill,
  Radio,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Thermometer,
  TrendingDown,
  TrendingUp,
  User,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface DengueFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const DengueForm: React.FC<DengueFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Information
    age: 32,
    gender: 'male',
    sex: 'male',
    pregnancy_status: 'not_pregnant',
    body_weight: 68.0,

    // Section 2: Fever Timeline & Symptoms
    days_since_fever_started: 5,
    fever_duration_days: 5,
    current_fever_status: 'fever recently resolved',
    max_temperature: 40.1,
    temperature_today: 37.2,
    severe_joint_pain: 'severe',
    breakbone_pain: 'severe',
    joint_pain: 'severe',
    headache: 'severe',
    retro_orbital_pain: 'yes',
    muscle_pain: 'yes',
    skin_rash: 'yes',
    rash: 'yes',
    nausea: 'yes',
    vomiting: 'persistent',
    nausea_vomiting: 'yes',

    // Section 3: WHO Dengue Warning Signs
    severe_abdominal_pain: 'yes',
    abdominal_tenderness: 'yes',
    persistent_vomiting: 'yes',
    mucosal_bleeding: 'yes',
    bleeding_gums: 'yes',
    nose_bleeding: 'no',
    blood_in_vomit: 'no',
    blood_in_stool: 'no',
    lethargy: 'yes',
    restlessness: 'yes',
    clinical_fluid_accumulation: 'yes',
    pleural_effusion: 'yes',
    ascites: 'no',
    enlarged_liver: 'yes',
    bleeding_symptoms: ['gum_bleeding', 'petechiae'],

    // Section 4: Hematology & Trends
    platelet_count: 42000,
    previous_platelet_count: 110000,
    hematocrit_pct: 49.0,
    hematocrit: 49.0,
    previous_hematocrit: 40.0,
    baseline_hematocrit: 40.0,
    wbc_count: 2800,
    hemoglobin: 16.2,
    tourniquet_test: 'positive',

    // Section 5: Serology & Testing
    ns1_antigen: 'positive',
    ns1_result: 'positive',
    dengue_pcr: 'positive',
    dengue_igm: 'positive',
    dengue_igg: 'positive',
    denv_serotype: 'DENV-2',

    // Section 6: Organ Function
    ast_sgot: 180,
    alt_sgpt: 145,
    total_bilirubin: 1.2,
    albumin: 3.1,

    // Section 7: Vital Signs & Shock
    systolic_bp: 94,
    diastolic_bp: 76,
    heart_rate: 112,
    respiratory_rate: 24,
    spo2: 96.0,
    resting_spo2: 96.0,
    dizziness_fainting: 'yes',
    cold_clammy_skin: 'yes',
    reduced_urine_output: 'yes',
    altered_mental_status: 'no',

    // Section 8: Exposure & History
    previous_dengue: 'yes',
    travel_endemic_area: 'yes',
  });

  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [showAdvancedLabs, setShowAdvancedLabs] = useState(false);

  // --- Auto-Calculations ---

  // 1. Pulse Pressure (mmHg)
  const systolic = Number(formData.systolic_bp || 120);
  const diastolic = Number(formData.diastolic_bp || 80);
  const pulsePressure = systolic - diastolic;
  const isNarrowPulsePressure = pulsePressure <= 20 && systolic > 0 && diastolic > 0;

  // 2. Hematocrit Hemoconcentration Change (%)
  const currentHct = Number(formData.hematocrit_pct || formData.hematocrit || 45);
  const baselineHct = Number(formData.baseline_hematocrit || formData.previous_hematocrit || 40);
  const hctChangePct = baselineHct > 0 ? ((currentHct - baselineHct) / baselineHct) * 100 : 0;
  const isSevereHemoconcentration = hctChangePct >= 20.0;

  // 3. Platelet Trend
  const currentPlat = Number(formData.platelet_count || 95000);
  const previousPlat = Number(formData.previous_platelet_count || currentPlat);
  const platDiff = currentPlat - previousPlat;
  const isRapidPlateletDrop = currentPlat < 100000 && platDiff < -30000;

  // 4. WHO Warning Signs Count
  const warningSignsList = [
    formData.severe_abdominal_pain === 'yes',
    formData.abdominal_tenderness === 'yes',
    formData.persistent_vomiting === 'yes' || formData.vomiting === 'persistent',
    formData.clinical_fluid_accumulation === 'yes' || formData.pleural_effusion === 'yes' || formData.ascites === 'yes',
    formData.mucosal_bleeding === 'yes' || formData.bleeding_gums === 'yes' || formData.nose_bleeding === 'yes',
    formData.lethargy === 'yes' || formData.restlessness === 'yes',
    formData.enlarged_liver === 'yes',
    isSevereHemoconcentration,
  ];
  const warningSignsCount = warningSignsList.filter(Boolean).length;

  // 5. WHO 3-Level Clinical Classification
  const getWhoClassification = () => {
    if (
      isNarrowPulsePressure ||
      formData.cold_clammy_skin === 'yes' ||
      formData.blood_in_vomit === 'yes' ||
      formData.blood_in_stool === 'yes' ||
      Number(formData.ast_sgot || 0) >= 1000 ||
      Number(formData.alt_sgpt || 0) >= 1000
    ) {
      return { status: 'Severe Dengue', level: 'CRITICAL', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
    }
    if (warningSignsCount > 0 || isRapidPlateletDrop || isSevereHemoconcentration) {
      return { status: 'Dengue with Warning Signs', level: 'HIGH RISK', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    }
    return { status: 'Dengue without Warning Signs', level: 'MONITOR', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
  };

  const whoClassification = getWhoClassification();

  // Handle Input Changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'days_since_fever_started') next.fever_duration_days = value;
      if (field === 'severe_joint_pain') {
        next.breakbone_pain = value;
        next.joint_pain = value;
      }
      if (field === 'skin_rash') next.rash = value;
      if (field === 'hematocrit_pct') next.hematocrit = value;
      if (field === 'ns1_antigen') next.ns1_result = value;
      if (field === 'resting_spo2') next.spo2 = value;
      return next;
    });
  };

  // Apply Demo Preset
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

  const denguePresets = SAMPLE_PRESETS['dengue'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
                Arboviral Diagnostic AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.3.0 Random Forest Classifier
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Dengue Fever Risk &amp; Clinical Severity Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Evaluates acute arboviral Dengue infection, thrombocytopenia, and plasma leakage signs to identify early severe Dengue risk.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {denguePresets.map((preset) => {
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
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {preset.name}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        isHigh
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                          : isMod
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                      }`}
                    >
                      {preset.expectedRisk}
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

      {/* Multi-Aspect Separation Dashboard */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              WHO Multi-Aspect Clinical Stratification &amp; Dynamic Indices
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${whoClassification.color}`}>
            WHO Status: {whoClassification.status}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Aspect A: Infection Serology */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">A. Serology &amp; PCR</span>
              <span className="text-[10px] text-sky-400 font-semibold">Testing</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              NS1: {formData.ns1_antigen?.toUpperCase() || 'NOT PERFORMED'}
            </p>
            <p className="text-[11px] text-slate-400">
              RT-PCR: {formData.dengue_pcr?.toUpperCase() || 'Not Done'} • {formData.denv_serotype || 'Serotype N/A'}
            </p>
          </div>

          {/* Aspect B: Platelets & Trend */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">B. Platelet Dynamics</span>
              <span className="text-[10px] text-amber-400 font-semibold">Thrombocytopenia</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {Number(currentPlat).toLocaleString()} /µL
            </p>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              {platDiff < 0 ? (
                <span className="text-rose-400 font-semibold">
                  ↓ {Math.abs(platDiff).toLocaleString()} drop
                </span>
              ) : (
                <span className="text-emerald-400 font-semibold">Stable / Baseline</span>
              )}
            </p>
          </div>

          {/* Aspect C: Hematocrit Hemoconcentration */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">C. Plasma Extravasation</span>
              <span className="text-[10px] text-teal-400 font-semibold">Hematocrit</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              HCT: {currentHct.toFixed(1)}%
            </p>
            <p className="text-[11px] text-slate-400">
              {hctChangePct > 0 ? (
                <span className={hctChangePct >= 20 ? 'text-rose-400 font-bold' : 'text-amber-400'}>
                  +{hctChangePct.toFixed(1)}% Hemoconcentration
                </span>
              ) : (
                'Euvolemic Baseline'
              )}
            </p>
          </div>

          {/* Aspect D: Hemodynamic Shock Index */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">D. Hemodynamics</span>
              <span className="text-[10px] text-rose-400 font-semibold">Pulse Pressure</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {systolic}/{diastolic} mmHg
            </p>
            <p className="text-[11px] text-slate-400">
              PP: {pulsePressure} mmHg {isNarrowPulsePressure && <span className="text-rose-400 font-bold">(Narrow &le;20)</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Critical Alert Banners */}
      {isNarrowPulsePressure && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-500 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-200 shadow-md">
          <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0 mt-0.5 animate-pulse" />
          <div>
            <span className="font-black uppercase tracking-wider text-rose-700 dark:text-rose-300">
              CRITICAL EMERGENCY: Hemodynamic Shock / Narrow Pulse Pressure ({pulsePressure} mmHg &le; 20 mmHg)
            </span>
            <p className="mt-1">
              Narrowing of pulse pressure with tachycardia or hypotension is a hallmark sign of decompensating Dengue Shock Syndrome (DSS) secondary to plasma leakage. Immediate emergency resuscitation and parenteral fluid management are required.
            </p>
          </div>
        </div>
      )}

      {warningSignsCount > 0 && !isNarrowPulsePressure && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">
              WHO Dengue Warning Signs Detected ({warningSignsCount} High-Priority Findings):
            </span>
            <p className="mt-0.5">
              Presence of warning signs indicates heightened risk of clinical deterioration to severe dengue during the critical defervescence phase. Close inpatient observation and frequent serial hematocrit monitoring are recommended.
            </p>
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Information & Clinical Context */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <User className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Patient Demographics &amp; Context
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {/* Age */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Patient Age <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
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
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          {/* Body Weight */}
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
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>

          {/* Pregnancy Status */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Pregnancy Status
            </label>
            <select
              value={formData.pregnancy_status}
              onChange={(e) => handleInputChange('pregnancy_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_pregnant">Not pregnant / N/A</option>
              <option value="pregnant">Currently pregnant (High Priority)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: 🌡️ Fever Timeline & Core Dengue Symptoms */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Fever Timeline &amp; Core Febrile Presentation
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Critical Phase: Days 3–7 (Defervescence)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Days Since Fever Started */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Days Since Fever Started <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="30"
                step="1"
                required
                value={formData.days_since_fever_started}
                onChange={(e) => handleInputChange('days_since_fever_started', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">days</span>
            </div>
          </div>

          {/* Current Fever Status */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Current Fever Status <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.current_fever_status}
              onChange={(e) => handleInputChange('current_fever_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="fever ongoing">Fever ongoing (Febrile phase)</option>
              <option value="fever recently resolved">Fever recently resolved (Critical Defervescence!)</option>
              <option value="fever returned">Fever returned (Biphasic / Saddleback)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Max Temperature */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Maximum Temperature (°C) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="35.0"
              max="43.0"
              step="0.1"
              required
              value={formData.max_temperature}
              onChange={(e) => handleInputChange('max_temperature', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Temperature Today */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Temperature Today (°C)
            </label>
            <input
              type="number"
              min="35.0"
              max="43.0"
              step="0.1"
              value={formData.temperature_today}
              onChange={(e) => handleInputChange('temperature_today', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Symptoms Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-slate-100 dark:border-slate-700">
          {/* Breakbone Joint Pain */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Breakbone Joint / Bone Pain <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.severe_joint_pain}
              onChange={(e) => handleInputChange('severe_joint_pain', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="none">None</option>
              <option value="mild">Mild arthralgia</option>
              <option value="moderate">Moderate joint pain</option>
              <option value="severe">Severe &quot;Breakbone&quot; Pain</option>
            </select>
          </div>

          {/* Headache */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Severe Frontal Headache
            </label>
            <select
              value={formData.headache}
              onChange={(e) => handleInputChange('headache', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </div>

          {/* Retro-Orbital Pain */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Retro-Orbital Pain (Behind Eyes)
            </label>
            <select
              value={formData.retro_orbital_pain}
              onChange={(e) => handleInputChange('retro_orbital_pain', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Pain on eye movement)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Skin Rash */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Dengue Rash (Maculopapular / Petechial)
            </label>
            <select
              value={formData.skin_rash}
              onChange={(e) => handleInputChange('skin_rash', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No rash</option>
              <option value="yes">Yes (Flushing / Maculopapular / Petechiae)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: ⚠️ WHO Dengue Warning Signs (Highest Priority) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border-2 border-amber-300 dark:border-amber-700/60 shadow-sm">
        <div className="flex items-center justify-between border-b border-amber-200 dark:border-amber-800/60 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. WHO Dengue Warning Signs (Critical Progression Screen)
            </h3>
          </div>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
            {warningSignsCount} Detected
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          {/* Severe Abdominal Pain */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Severe Abdominal Pain / Tenderness
            </label>
            <select
              value={formData.severe_abdominal_pain}
              onChange={(e) => handleInputChange('severe_abdominal_pain', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Continuous intense pain)</option>
            </select>
          </div>

          {/* Persistent Vomiting */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Persistent Vomiting (&ge; 3 episodes/day)
            </label>
            <select
              value={formData.persistent_vomiting}
              onChange={(e) => handleInputChange('persistent_vomiting', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Unable to retain oral fluids)</option>
            </select>
          </div>

          {/* Mucosal Bleeding */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Mucosal Bleeding (Gums, Nose, Menorrhagia)
            </label>
            <select
              value={formData.mucosal_bleeding}
              onChange={(e) => handleInputChange('mucosal_bleeding', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No bleeding</option>
              <option value="yes">Yes (Spontaneous mucosal bleed)</option>
            </select>
          </div>

          {/* Fluid Accumulation */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Clinical Fluid Accumulation (Pleural/Ascites)
            </label>
            <select
              value={formData.clinical_fluid_accumulation}
              onChange={(e) => handleInputChange('clinical_fluid_accumulation', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Pleural effusion / Ascites)</option>
            </select>
          </div>

          {/* Lethargy / Restlessness */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Lethargy / Drowsiness / Restlessness
            </label>
            <select
              value={formData.lethargy}
              onChange={(e) => handleInputChange('lethargy', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No (Alert)</option>
              <option value="yes">Yes (Profound lethargy or agitation)</option>
            </select>
          </div>

          {/* Hepatomegaly */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Liver Enlargement (Hepatomegaly &gt; 2 cm)
            </label>
            <select
              value={formData.enlarged_liver}
              onChange={(e) => handleInputChange('enlarged_liver', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No (&le; 2 cm)</option>
              <option value="yes">Yes (&gt; 2 cm tender liver edge)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🩸 Hematology, Platelets & Hematocrit Trends */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Complete Blood Count (CBC) &amp; Dynamic Trends
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
            Gold Standard Laboratory Monitoring
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Current Platelet Count */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Current Platelet Count <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="5000"
                max="800000"
                step="1000"
                required
                value={formData.platelet_count}
                onChange={(e) => handleInputChange('platelet_count', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">/µL</span>
            </div>
          </div>

          {/* Previous Platelet Count */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Previous Platelet Count
            </label>
            <div className="relative">
              <input
                type="number"
                min="5000"
                max="800000"
                step="1000"
                value={formData.previous_platelet_count}
                onChange={(e) => handleInputChange('previous_platelet_count', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">/µL</span>
            </div>
          </div>

          {/* Current Hematocrit (%) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Current Hematocrit (HCT) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="20.0"
                max="65.0"
                step="0.1"
                required
                value={formData.hematocrit_pct}
                onChange={(e) => handleInputChange('hematocrit_pct', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
            </div>
          </div>

          {/* Baseline Hematocrit (%) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Baseline / Previous HCT (%)
            </label>
            <div className="relative">
              <input
                type="number"
                min="20.0"
                max="65.0"
                step="0.1"
                value={formData.baseline_hematocrit}
                onChange={(e) => handleInputChange('baseline_hematocrit', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
            </div>
          </div>
        </div>

        {/* Second Row: WBC, Tourniquet, Hemoglobin */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-700">
          {/* WBC Count */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              WBC Count (Leukopenia Screen)
            </label>
            <div className="relative">
              <input
                type="number"
                min="500"
                max="30000"
                step="100"
                value={formData.wbc_count}
                onChange={(e) => handleInputChange('wbc_count', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">/µL</span>
            </div>
          </div>

          {/* Tourniquet Test */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Tourniquet Capillary Fragility Test <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.tourniquet_test}
              onChange={(e) => handleInputChange('tourniquet_test', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_performed">Not performed</option>
              <option value="negative">Negative (&lt; 10-20 petechiae/sq inch)</option>
              <option value="positive">POSITIVE (&ge; 10-20 petechiae/sq inch)</option>
            </select>
          </div>

          {/* Hemoglobin */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Hemoglobin (g/dL)
            </label>
            <input
              type="number"
              min="4.0"
              max="24.0"
              step="0.1"
              value={formData.hemoglobin}
              onChange={(e) => handleInputChange('hemoglobin', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Section 5: 🧪 Dengue Laboratory Serology & Molecular Testing */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <FlaskConical className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            5. Dengue Serological &amp; Molecular Testing (WHO 2025 Guidance)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* NS1 Antigen */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Dengue NS1 Antigen Test <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.ns1_antigen}
              onChange={(e) => handleInputChange('ns1_antigen', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_performed">Not performed</option>
              <option value="positive">POSITIVE (Antigen Detected)</option>
              <option value="negative">Negative</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {/* RT-PCR / NAAT */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Dengue RT-PCR / NAAT
            </label>
            <select
              value={formData.dengue_pcr}
              onChange={(e) => handleInputChange('dengue_pcr', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_performed">Not performed</option>
              <option value="positive">Positive (RNA Detected)</option>
              <option value="negative">Negative</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {/* Dengue IgM */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Dengue IgM Antibody
            </label>
            <select
              value={formData.dengue_igm}
              onChange={(e) => handleInputChange('dengue_igm', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_performed">Not performed</option>
              <option value="positive">Positive</option>
              <option value="negative">Negative</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {/* DENV Serotype */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              DENV Serotype (Optional)
            </label>
            <select
              value={formData.denv_serotype}
              onChange={(e) => handleInputChange('denv_serotype', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="Not identified">Not identified</option>
              <option value="DENV-1">DENV-1</option>
              <option value="DENV-2">DENV-2 (Hyper-endemic / Severe)</option>
              <option value="DENV-3">DENV-3</option>
              <option value="DENV-4">DENV-4</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 6: ❤️ Vital Signs & Hemodynamic Stability */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6. Vital Signs, Hemodynamics &amp; Shock Warning
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
            Pulse Pressure: {pulsePressure} mmHg
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Systolic BP */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Systolic BP (mmHg) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="50"
              max="240"
              required
              value={formData.systolic_bp}
              onChange={(e) => handleInputChange('systolic_bp', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Diastolic BP */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Diastolic BP (mmHg) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="30"
              max="150"
              required
              value={formData.diastolic_bp}
              onChange={(e) => handleInputChange('diastolic_bp', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Heart Rate */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Heart Rate (bpm)
            </label>
            <input
              type="number"
              min="40"
              max="200"
              value={formData.heart_rate}
              onChange={(e) => handleInputChange('heart_rate', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* SpO2 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              SpO2 (%)
            </label>
            <input
              type="number"
              min="70"
              max="100"
              step="0.5"
              value={formData.resting_spo2}
              onChange={(e) => handleInputChange('resting_spo2', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Shock Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Cold, Clammy Skin / Delayed Refill
            </label>
            <select
              value={formData.cold_clammy_skin}
              onChange={(e) => handleInputChange('cold_clammy_skin', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No (Warm &amp; Well Perfused)</option>
              <option value="yes">Yes (Cold/Clammy Extremities)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Dizziness / Postural Hypotension
            </label>
            <select
              value={formData.dizziness_fainting}
              onChange={(e) => handleInputChange('dizziness_fainting', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Presyncope / Syncope)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Reduced Urine Output (Oliguria)
            </label>
            <select
              value={formData.reduced_urine_output}
              onChange={(e) => handleInputChange('reduced_urine_output', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">Normal urine output</option>
              <option value="yes">Yes (&lt; 0.5 mL/kg/h)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 7: 🧬 Liver Function & Organ Involvement */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              7. Hepatic Transaminases &amp; Organ Function
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvancedLabs(!showAdvancedLabs)}
            className="text-xs text-sky-600 dark:text-sky-400 font-bold hover:underline"
          >
            {showAdvancedLabs ? 'Hide Detailed Labs' : 'Show Detailed Labs'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              AST / SGOT (U/L)
            </label>
            <input
              type="number"
              value={formData.ast_sgot}
              onChange={(e) => handleInputChange('ast_sgot', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              ALT / SGPT (U/L)
            </label>
            <input
              type="number"
              value={formData.alt_sgpt}
              onChange={(e) => handleInputChange('alt_sgpt', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Total Bilirubin (mg/dL)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.total_bilirubin}
              onChange={(e) => handleInputChange('total_bilirubin', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Serum Albumin (g/dL)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.albumin}
              onChange={(e) => handleInputChange('albumin', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-bold text-base shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Evaluating Dengue Clinical &amp; Serological Severity...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Dengue AI Assessment (v1.3.0 Classifier)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
