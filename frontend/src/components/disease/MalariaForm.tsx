import React, { useState, useRef } from 'react';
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
  Eye,
  FileText,
  Flame,
  FlaskConical,
  HeartPulse,
  HelpCircle,
  ImageIcon,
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
  Upload,
  User,
  X,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface MalariaFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const MalariaForm: React.FC<MalariaFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Information
    age: 28,
    gender: 'male',
    sex: 'male',
    pregnancy_status: 'not_pregnant',

    // Section 2: Febrile Paroxysm, Rigors & Sweating
    fever_with_chills: 'severe shaking chills',
    chills: 'severe',
    max_temperature: 39.8,
    fever_duration: '1-3 days',
    fever_pattern: 'intermittent',
    sweating: 'profuse sweating after fever',
    profuse_sweating: 'yes',
    sweating_episodes: 3,

    // Section 3: Headache & Constitutional Symptoms
    headache: 'severe',
    throbbing_headache: 'severe',
    headache_duration_days: 3,
    general_weakness: 'severe',
    fatigue: 'severe',
    muscle_aches: 'yes',
    body_aches: 'yes',
    nausea: 'yes',
    vomiting: 'yes',
    abdominal_pain: 'yes',
    diarrhea: 'no',
    loss_of_appetite: 'yes',

    // Section 4: Malaria Exposure & Travel History
    travel_endemic_area: 'travel within last 30 days',
    recent_travel: 'travel within last 30 days',
    residence_endemic: 'no',
    mosquito_exposure: 'high',
    bed_net_use: 'never',
    repellent_use: 'never',
    previous_malaria: 'never',
    currently_taking_antimalarial: 'no',

    // Section 5: Rapid Diagnostic Test (RDT)
    rdt_result: 'positive',
    rdt: 'positive',
    antigen_detected: 'HRP2 (P. falciparum)',

    // Section 6: Blood Smear Microscopy
    microscopy_performed: 'yes',
    microscopy_result: 'Plasmodium detected',
    blood_smear_result: 'Plasmodium detected',
    parasitemia_count: '18,500/µL',
    parasitemia_pct: '1.2%',
    suspected_species: 'P. falciparum',

    // Section 7: Blood Smear Image Upload
    blood_smear_available: 'yes',

    // Section 8: Laboratory Biomarkers & Vitals
    platelet_count: 68,
    hemoglobin: 10.4,
    wbc_count: 4.8,
    total_bilirubin: 1.8,
    serum_creatinine: 1.1,
    blood_glucose: 92,
    systolic_bp: 110,
    diastolic_bp: 72,
    heart_rate: 106,
    respiratory_rate: 22,
    resting_spo2: 97.0,
    spo2: 97.0,

    // Section 9: Severe Illness Warning Indicators
    altered_mental_status: 'no',
    seizure: 'no',
    severe_weakness: 'no',
    respiratory_difficulty: 'no',
    jaundice: 'no',
    reduced_urine_output: 'no',
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [showAdvancedLabs, setShowAdvancedLabs] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Severe Warning Count
  const severeCount = [
    formData.altered_mental_status,
    formData.seizure,
    formData.severe_weakness,
    formData.respiratory_difficulty,
    formData.jaundice,
    formData.reduced_urine_output,
  ].filter((val) => val === 'yes').length;

  // Assessment Mode Determination
  const getAssessmentMode = () => {
    if (imageFile || formData.blood_smear_available === 'yes') {
      return { mode: 'Full Multi-Modal', desc: 'Blood Smear Image + RDT + Clinical Paroxysm Engine', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
    }
    if (formData.rdt_result && formData.rdt_result !== 'not_performed') {
      return { mode: 'Clinical + RDT', desc: 'Serological Antigen + Clinical Paroxysm Engine', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
    }
    return { mode: 'Clinical-Only', desc: 'Febrile Paroxysm & Exposure Clinical Screen', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
  };

  const currentMode = getAssessmentMode();

  // Handle Input Changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'fever_with_chills') next.chills = value;
      if (field === 'headache') next.throbbing_headache = value;
      if (field === 'sweating') next.profuse_sweating = value === 'profuse sweating after fever' ? 'yes' : 'no';
      if (field === 'travel_endemic_area') next.recent_travel = value;
      if (field === 'rdt_result') next.rdt = value;
      if (field === 'microscopy_result') next.blood_smear_result = value;
      if (field === 'resting_spo2') next.spo2 = value;
      return next;
    });
  };

  // Image Upload Handling (Strict Blood Smear Validation)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageError(null);

    // Validate MIME type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setImageError('Unsupported image format. Please upload a peripheral blood smear microscopy image in PNG or JPEG/JPG format.');
      return;
    }

    // Validate size (max 15 MB)
    if (file.size > 15 * 1024 * 1024) {
      setImageError('File size exceeds the 15 MB limit. Please upload an optimized microscopy image.');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    handleInputChange('blood_smear_available', 'yes');
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    handleInputChange('blood_smear_available', 'no');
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
    onSubmit(formData, imageFile || undefined);
  };

  const malariaPresets = SAMPLE_PRESETS['malaria'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                Multi-Modal Parasitology AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v2.0.0 Hybrid Diagnostic Engine
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Malaria Infection Multi-Modal Screening
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Identifies Plasmodium parasitic infection utilizing peripheral blood smear microscopy and clinical febrile paroxysm markers.
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {malariaPresets.map((preset) => {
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
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/30'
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

      {/* Multi-Modal Evidence & Diagnostic Status Dashboard */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
              Multi-Modal Evidence Synthesis &amp; Diagnostic Pipeline
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${currentMode.color}`}>
            Mode: {currentMode.mode}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Branch 1: RDT */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">1. Rapid Antigen Test</span>
              <span className="text-[10px] text-emerald-400 font-semibold">RDT</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Result: {formData.rdt_result?.toUpperCase() || 'NOT PERFORMED'}
            </p>
            <p className="text-[11px] text-slate-400">
              Target: {formData.antigen_detected || 'None'}
            </p>
          </div>

          {/* Branch 2: Microscopy */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">2. Blood Smear Smear</span>
              <span className="text-[10px] text-sky-400 font-semibold">Microscopy</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {formData.microscopy_result || 'Pending'}
            </p>
            <p className="text-[11px] text-slate-400">
              Species: {formData.suspected_species || 'Unidentified'}
            </p>
          </div>

          {/* Branch 3: Parasitemia */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">3. Quantitative Parasitemia</span>
              <span className="text-[10px] text-amber-400 font-semibold">Density</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {formData.parasitemia_count || '0/µL'}
            </p>
            <p className="text-[11px] text-slate-400">
              Infected RBCs: {formData.parasitemia_pct || '0.0%'}
            </p>
          </div>

          {/* Branch 4: Clinical Paroxysm */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">4. Febrile Paroxysm</span>
              <span className="text-[10px] text-rose-400 font-semibold">Clinical</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Max Temp: {formData.max_temperature}°C
            </p>
            <p className="text-[11px] text-slate-400">
              Chills: {formData.fever_with_chills}
            </p>
          </div>
        </div>
      </div>

      {/* Severe Illness Alert */}
      {severeCount > 0 && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-300">
          <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Severe Illness Warning ({severeCount} Alert Findings): </span>
            Concerning clinical features (altered mental status, severe prostration, respiratory distress, or severe jaundice) are reported. Immediate emergency medical evaluation and inpatient parenteral management are critically indicated.
          </div>
        </div>
      )}

      {/* Pregnancy Advisory */}
      {formData.pregnancy_status === 'pregnant' && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-300">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">High-Risk Clinical Context (Pregnancy): </span>
            Malaria during pregnancy confers heightened risks of maternal severe anemia, spontaneous abortion, low birth weight, and congenital transmission. Prompt clinical specialist management is essential.
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Information & Clinical Context */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Patient Demographics &amp; Clinical Context
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          {/* Pregnancy Status (Visible for Females / Context) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Pregnancy Status
            </label>
            <select
              value={formData.pregnancy_status}
              onChange={(e) => handleInputChange('pregnancy_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_pregnant">Not pregnant / Not applicable</option>
              <option value="pregnant">Currently pregnant (High Priority)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: 🌡️ Febrile Paroxysm, Rigors & Sweating */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Flame className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            2. Core Febrile Paroxysm &amp; Shaking Rigors Assessment
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Rigors / Chills */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              High Fever with Rigors/Chills <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.fever_with_chills}
              onChange={(e) => handleInputChange('fever_with_chills', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="no">No chills / shivering</option>
              <option value="mild chills">Mild chills</option>
              <option value="moderate chills">Moderate chills</option>
              <option value="severe shaking chills">Severe shaking chills (Teeth chattering)</option>
            </select>
          </div>

          {/* Maximum Temperature */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Maximum Temperature <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="35.0"
                max="43.0"
                step="0.1"
                required
                value={formData.max_temperature}
                onChange={(e) => handleInputChange('max_temperature', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">°C</span>
            </div>
          </div>

          {/* Fever Duration */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Fever Duration
            </label>
            <select
              value={formData.fever_duration}
              onChange={(e) => handleInputChange('fever_duration', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="<1 day">&lt; 1 day</option>
              <option value="1-3 days">1–3 days</option>
              <option value="4-7 days">4–7 days</option>
              <option value="> 7 days">&gt; 7 days</option>
            </select>
          </div>

          {/* Profuse Sweating Episodes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Profuse Sweating Episode <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.sweating}
              onChange={(e) => handleInputChange('sweating', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="no">No sweating episodes</option>
              <option value="mild">Mild sweating</option>
              <option value="moderate">Moderate diaphoresis</option>
              <option value="profuse sweating after fever">Profuse sweating after fever (Hot-to-Wet stage)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: 🧠 Headache & Common Symptoms */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            3. Throbbing Headache &amp; Constitutional Symptoms
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Headache */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Severe Throbbing Headache <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.headache}
              onChange={(e) => handleInputChange('headache', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="no">No headache</option>
              <option value="mild">Mild headache</option>
              <option value="moderate">Moderate headache</option>
              <option value="severe">Severe throbbing frontal/retro-orbital</option>
            </select>
          </div>

          {/* General Weakness / Fatigue */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              General Weakness / Prostration
            </label>
            <select
              value={formData.general_weakness}
              onChange={(e) => handleInputChange('general_weakness', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">None</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate fatigue</option>
              <option value="severe">Severe (Inability to sit/walk)</option>
            </select>
          </div>

          {/* Muscle Pain / Myalgia */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Myalgia / Body Aches
            </label>
            <select
              value={formData.muscle_aches}
              onChange={(e) => handleInputChange('muscle_aches', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No muscle pain</option>
              <option value="yes">Yes (Generalized myalgia / arthralgia)</option>
            </select>
          </div>

          {/* GI Symptoms (Nausea/Vomiting) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nausea / Vomiting
            </label>
            <select
              value={formData.nausea}
              onChange={(e) => handleInputChange('nausea', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">None</option>
              <option value="yes">Yes (Nausea or emesis present)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🦟 Exposure & Travel History */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            4. Epidemiological Exposure &amp; Endemic Travel History
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Travel to Endemic Zone */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Recent Travel to Malaria-Endemic Zone <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.travel_endemic_area}
              onChange={(e) => handleInputChange('travel_endemic_area', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="no travel">No travel to endemic area</option>
              <option value="travel within last 7 days">Travel within last 7 days</option>
              <option value="travel within last 30 days">Travel within last 30 days (High Risk)</option>
              <option value="travel within last 3 months">Travel within last 3 months</option>
              <option value="travel > 3 months ago">Travel &gt; 3 months ago</option>
            </select>
          </div>

          {/* Mosquito Exposure */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mosquito Bite Exposure Level
            </label>
            <select
              value={formData.mosquito_exposure}
              onChange={(e) => handleInputChange('mosquito_exposure', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="low">Low exposure</option>
              <option value="moderate">Moderate outdoor exposure</option>
              <option value="high">High / Night-time outdoor exposure</option>
            </select>
          </div>

          {/* Bed Net Use */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Insecticide-Treated Bed Net Use
            </label>
            <select
              value={formData.bed_net_use}
              onChange={(e) => handleInputChange('bed_net_use', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="consistent">Consistent nightly use</option>
              <option value="sometimes">Intermittent / Sometimes</option>
              <option value="never">Never used</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 5: 🧪 Rapid Diagnostic Test (RDT) & Blood Smear Microscopy */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5. Rapid Antigen Testing (RDT) &amp; Laboratory Microscopy
            </h3>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Gold Standard: Giemsa Blood Film
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* RDT Result */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Rapid Diagnostic Test (RDT) <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.rdt_result}
              onChange={(e) => handleInputChange('rdt_result', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="not_performed">Not performed</option>
              <option value="positive">POSITIVE (Antigen Captured)</option>
              <option value="negative">Negative (No Antigen Detected)</option>
              <option value="pending">Pending</option>
              <option value="invalid">Invalid / Retest required</option>
            </select>
          </div>

          {/* Antigen Detected */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Antigen Target
            </label>
            <select
              value={formData.antigen_detected}
              onChange={(e) => handleInputChange('antigen_detected', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="None">None / Not detected</option>
              <option value="HRP2 (P. falciparum)">HRP2 (P. falciparum specific)</option>
              <option value="pLDH (Pan-Plasmodium)">pLDH (Pan-Plasmodium)</option>
              <option value="Aldolase">Aldolase</option>
              <option value="Combination (HRP2 + pLDH)">Combination (HRP2 + pLDH)</option>
            </select>
          </div>

          {/* Microscopy Smear Result */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Microscopy Result
            </label>
            <select
              value={formData.microscopy_result}
              onChange={(e) => handleInputChange('microscopy_result', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="No parasites detected">No parasites detected</option>
              <option value="Plasmodium detected">Plasmodium detected (Positive)</option>
              <option value="Pending">Pending</option>
              <option value="Indeterminate">Indeterminate</option>
            </select>
          </div>

          {/* Suspected Species */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Identified / Suspected Species
            </label>
            <select
              value={formData.suspected_species}
              onChange={(e) => handleInputChange('suspected_species', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="None">None</option>
              <option value="P. falciparum">Plasmodium falciparum (Most Severe)</option>
              <option value="P. vivax">Plasmodium vivax (Relapsing)</option>
              <option value="P. malariae">Plasmodium malariae</option>
              <option value="P. ovale">Plasmodium ovale</option>
              <option value="P. knowlesi">Plasmodium knowlesi (Zoonotic)</option>
              <option value="Mixed infection">Mixed Plasmodium infection</option>
              <option value="Plasmodium species not identified">Species not identified</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 6: 🩻 Peripheral Blood Smear Upload (Dedicated Control) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Microscope className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6. Peripheral Blood Smear Upload (Microscopy Radiomics)
            </h3>
          </div>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
            Accepts: PNG, JPEG/JPG (Max 15 MB)
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Upload a peripheral blood smear microscopy image for AI-assisted Plasmodium intraerythrocytic ring-form and trophozoite detection.
        </p>

        {/* Upload Box */}
        {!imagePreview ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-emerald-500 dark:hover:border-emerald-400 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-900/30"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Click to upload Giemsa-stained Peripheral Blood Smear
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Supports high-resolution thin/thick film microscopy (PNG, JPEG up to 15 MB).
            </p>
          </div>
        ) : (
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 p-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <img
                src={imagePreview}
                alt="Blood Smear Preview"
                className="w-32 h-32 object-cover rounded-xl border border-slate-700 shadow-md"
              />
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800/50">
                    Microscopy Film Ready
                  </span>
                  <span className="text-xs text-slate-400">
                    {imageFile ? `${(imageFile.size / 1024 / 1024).toFixed(2)} MB` : 'Preset Image'}
                  </span>
                </div>
                <p className="text-xs font-bold text-white mb-1">
                  {imageFile?.name || 'Giemsa_stained_thin_film.png'}
                </p>
                <p className="text-[11px] text-slate-400">
                  Target: Intraerythrocytic Plasmodium trophozoites, schizonts &amp; gametocytes.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded-xl transition-colors cursor-pointer"
                title="Remove image"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {imageError && (
          <p className="text-xs text-rose-500 font-semibold mt-2 flex items-center gap-1">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {imageError}
          </p>
        )}
      </div>

      {/* Section 7: 🩸 Laboratory Biomarkers & CBC */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              7. Complete Blood Count (CBC) &amp; Hematological Indices
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvancedLabs(!showAdvancedLabs)}
            className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
          >
            {showAdvancedLabs ? 'Hide Advanced CBC' : 'Show Advanced CBC'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Platelet Count */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Platelet Count (Thrombocytopenia Screen)
            </label>
            <div className="relative">
              <input
                type="number"
                min="5"
                max="800"
                step="1"
                value={formData.platelet_count}
                onChange={(e) => handleInputChange('platelet_count', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                placeholder="68"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">10³/µL</span>
            </div>
          </div>

          {/* Hemoglobin */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Hemoglobin (Hb)
            </label>
            <div className="relative">
              <input
                type="number"
                min="3.0"
                max="22.0"
                step="0.1"
                value={formData.hemoglobin}
                onChange={(e) => handleInputChange('hemoglobin', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                placeholder="10.4"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">g/dL</span>
            </div>
          </div>

          {/* Total Bilirubin */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Total Bilirubin (Hemolysis Indicator)
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                max="30.0"
                step="0.1"
                value={formData.total_bilirubin}
                onChange={(e) => handleInputChange('total_bilirubin', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                placeholder="1.8"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>
        </div>

        {/* Expandable Advanced Labs */}
        {showAdvancedLabs && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                WBC Count (10³/µL)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.wbc_count}
                onChange={(e) => handleInputChange('wbc_count', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Serum Creatinine (mg/dL)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.serum_creatinine}
                onChange={(e) => handleInputChange('serum_creatinine', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Blood Glucose (mg/dL)
              </label>
              <input
                type="number"
                step="1"
                value={formData.blood_glucose}
                onChange={(e) => handleInputChange('blood_glucose', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Section 8: ⚠️ Severe Illness Indicators & Warning Signs */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              8. Severe Malaria Warning Indicators &amp; Clinical Complications
            </h3>
          </div>
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400">Emergency Evaluation Screen</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          {/* Altered Mental Status */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Altered Mental Status (Cerebral Malaria Screen)
            </label>
            <select
              value={formData.altered_mental_status}
              onChange={(e) => handleInputChange('altered_mental_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No (Alert &amp; Oriented)</option>
              <option value="yes">Yes (Confusion / Delirium / Stupor)</option>
            </select>
          </div>

          {/* Seizures */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Convulsions / Seizures
            </label>
            <select
              value={formData.seizure}
              onChange={(e) => handleInputChange('seizure', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No seizures</option>
              <option value="yes">Yes (&ge; 1 Seizure Episode)</option>
            </select>
          </div>

          {/* Respiratory Difficulty */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Respiratory Distress / Acidotic Breathing
            </label>
            <select
              value={formData.respiratory_difficulty}
              onChange={(e) => handleInputChange('respiratory_difficulty', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No respiratory distress</option>
              <option value="yes">Yes (Deep acidotic / Kussmaul breathing)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-base shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Executing Multi-Modal Parasitology Inference...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Malaria AI Assessment (v2.0.0 Diagnostic Engine)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
