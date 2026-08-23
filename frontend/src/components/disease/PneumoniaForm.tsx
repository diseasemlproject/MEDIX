import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
  Upload,
  User,
  Wind,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface PneumoniaFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const PneumoniaForm: React.FC<PneumoniaFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Information & Anthropometrics
    age: 68,
    gender: 'male',
    sex: 'male',
    height_cm: 172,
    height: 172,
    body_weight: 70.0,
    weight_kg: 70.0,
    weight: 70.0,
    bmi: 23.7,

    // Section 2: Core Vital Signs
    fever_temp: 39.2,
    temperature: 39.2,
    body_temperature: 39.2,
    spo2: 89.0,
    spo2_percent: 89.0,
    pulse_oximetry: 89.0,
    respiratory_rate: 28,
    resp_rate: 28,
    heart_rate: 108,
    blood_pressure_sys: 105,
    blood_pressure_dia: 65,

    // Section 3: Respiratory Symptoms & Sputum
    cough_severity: 'severe',
    productive_cough: 'severe',
    cough_duration: '3-7 days',
    shortness_of_breath: 'severe',
    chest_pain: 'yes',
    pleuritic_pain: 'yes',
    chills: 'yes',
    fatigue_weakness: 'severe',
    sputum_production: 'large_amount',
    sputum_appearance: 'green',

    // Section 4: Laboratory Biomarkers
    crp: 85.0,
    crp_level: 85.0,
    c_reactive_protein: 85.0,
    wbc: 17.5,
    wbc_count: 17.5,
    white_blood_cell_count: 17.5,
    neutrophils: 82.0,
    lymphocytes: 12.0,
    platelets: 280000,
    procalcitonin: 2.4,
    serum_lactate: 2.1,
    bun: 24.0,
    blood_urea_nitrogen: 24.0,
    serum_creatinine: 1.3,
    abg_available: 'no',
    pao2: '',
    paco2: '',
    ph: '',

    // Section 5: Chest X-Ray Information (Hybrid Branch)
    chest_xray_available: 'yes',
    xray_available: 'yes',
    image_quality: 'good',
    xray_view: 'pa',
    xray_findings: 'lobar_consolidation',
    radiographic_findings: 'lobar_consolidation',

    // Section 6: Medical History & Comorbidities
    previous_pneumonia: 'no',
    recent_respiratory_infection: 'yes',
    recent_hospitalization: 'no',
    recent_antibiotic_use: 'no',
    diabetes: 'no',
    chronic_lung_disease: 'copd',
    chronic_heart_disease: 'no',
    chronic_kidney_disease: 'no',
    immunosuppression: 'no',
    cancer_history: 'no',
    previous_tuberculosis: 'no',
    confusion: 'no',
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [showAdvancedLabs, setShowAdvancedLabs] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // Auto-calculate BMI
  const heightM = Number(formData.height_cm) > 0 ? Number(formData.height_cm) / 100 : 0;
  const weightKg = Number(formData.body_weight || formData.weight_kg);
  const calculatedBMI = heightM > 0 && weightKg > 0 ? +(weightKg / (heightM * heightM)).toFixed(1) : null;

  useEffect(() => {
    if (calculatedBMI && calculatedBMI !== formData.bmi) {
      setFormData((prev) => ({ ...prev, bmi: calculatedBMI }));
    }
  }, [calculatedBMI]);

  // --- Clinical Acuity / CURB-65 Indicator ---
  // Criteria:
  // C: Confusion (1 pt)
  // U: Urea / BUN > 19 mg/dL (1 pt)
  // R: Respiratory Rate >= 30 bpm (1 pt)
  // B: Blood Pressure Sys < 90 or Dia <= 60 (1 pt)
  // 65: Age >= 65 yrs (1 pt)
  const isConfusion = formData.confusion === 'yes';
  const isBUNHigh = Number(formData.bun || formData.blood_urea_nitrogen) > 19.0;
  const isTachypnea = Number(formData.respiratory_rate || formData.resp_rate) >= 30;
  const isHypotension =
    (Number(formData.blood_pressure_sys) > 0 && Number(formData.blood_pressure_sys) < 90) ||
    (Number(formData.blood_pressure_dia) > 0 && Number(formData.blood_pressure_dia) <= 60);
  const isAge65 = Number(formData.age) >= 65;

  const curbScore = [isConfusion, isBUNHigh, isTachypnea, isHypotension, isAge65].filter(Boolean).length;

  const getAcuityStatus = () => {
    if (curbScore === 0) {
      return { label: 'Stable Acuity', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
    }
    if (curbScore <= 2) {
      return { label: 'Concerning Acuity', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    }
    return { label: 'High-Risk Acuity (CURB-65)', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
  };

  const acuityStatus = getAcuityStatus();

  // Handle Image Upload & Validation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 15 MB)
    if (file.size > 15 * 1024 * 1024) {
      setImageError('File size exceeds 15 MB limit. Please upload a smaller chest X-ray.');
      setSelectedFile(null);
      setImagePreview(null);
      return;
    }

    // Validate type (DICOM, PNG, JPEG/JPG)
    const validExtensions = ['.dcm', '.dicom', '.png', '.jpg', '.jpeg'];
    const lowerName = file.name.toLowerCase();
    const hasValidExt = validExtensions.some((ext) => lowerName.endsWith(ext));
    const isImageOrDicom = file.type.startsWith('image/') || file.type.includes('dicom') || hasValidExt;

    if (!isImageOrDicom) {
      setImageError('Unsupported file format. Please upload a chest X-ray in DICOM, PNG, or JPEG format.');
      setSelectedFile(null);
      setImagePreview(null);
      return;
    }

    setImageError(null);
    setSelectedFile(file);
    setFormData((prev) => ({
      ...prev,
      chest_xray_available: 'yes',
      xray_available: 'yes',
      image_filename: file.name,
      image_quality: 'good',
    }));

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null); // DICOM preview
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'fever_temp') {
        next.temperature = value;
        next.body_temperature = value;
      }
      if (field === 'spo2') {
        next.spo2_percent = value;
        next.pulse_oximetry = value;
      }
      if (field === 'respiratory_rate') {
        next.resp_rate = value;
      }
      if (field === 'crp') {
        next.crp_level = value;
        next.c_reactive_protein = value;
      }
      if (field === 'wbc') {
        next.wbc_count = value;
        next.white_blood_cell_count = value;
      }
      if (field === 'height_cm') next.height = value;
      if (field === 'body_weight') {
        next.weight = value;
        next.weight_kg = value;
      }
      return next;
    });
  };

  const applyPreset = (presetName: string, presetValues: Record<string, any>) => {
    setActivePreset(presetName);
    setFormData((prev) => ({
      ...prev,
      ...presetValues,
    }));
    setImageError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData, selectedFile || undefined);
  };

  const pneumoniaPresets = SAMPLE_PRESETS['pneumonia'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
                Hybrid Radiomics + Clinical AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v2.3.0 Hybrid Multimodal Ensemble
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Pneumonia Hybrid Radiomics &amp; Clinical Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Dual-Pipeline Multimodal Fusion • Kermany Chest X-Ray Cohort &amp; MIMIC-IV Clinical Biomarkers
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
            {pneumoniaPresets.map((preset) => {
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

      {/* Dual-Pipeline Multimodal Stratification Dashboard */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              Multimodal Dual-Pipeline &amp; Clinical Acuity Dashboard
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${acuityStatus.color}`}>
            {acuityStatus.label} ({curbScore}/5 Factors)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Branch 1: Clinical Model */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">A. Clinical &amp; Laboratory Branch</span>
              <span className="text-[10px] text-sky-400 font-semibold">Vitals + Labs</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Temp: {formData.fever_temp}°C • SpO₂: {formData.spo2}%
            </p>
            <p className="text-[11px] text-slate-400">
              RR: {formData.respiratory_rate}/min • CRP: {formData.crp} mg/L • WBC: {formData.wbc} k/µL
            </p>
          </div>

          {/* Branch 2: Chest X-Ray Imaging */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">B. Chest Radiograph (CXR) Branch</span>
              <span className="text-[10px] text-amber-400 font-semibold">Radiomics / CNN</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {formData.chest_xray_available === 'yes'
                ? `CXR: ${formData.xray_findings || 'Uploaded'} (Quality: ${formData.image_quality || 'Good'})`
                : 'CXR Not Uploaded (Clinical Mode)'}
            </p>
            <p className="text-[11px] text-slate-400">
              {formData.chest_xray_available === 'yes'
                ? `View: ${String(formData.xray_view || 'PA').toUpperCase()} • Frontal radiograph analysis`
                : 'Assessment performed on clinical parameters'}
            </p>
          </div>

          {/* Branch 3: Hybrid Fusion */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">C. Hybrid Fusion Ensemble</span>
              <span className="text-[10px] text-emerald-400 font-semibold">v2.3.0 Fusion</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Multimodal Weighted Fusion
            </p>
            <p className="text-[11px] text-slate-400">
              Combines alveolar consolidation computer vision with systemic inflammatory biomarkers
            </p>
          </div>
        </div>
      </div>

      {/* Acute Severe Hypoxemia Warning */}
      {Number(formData.spo2) < 92 && Number(formData.spo2) > 0 && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-300">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Urgent Oxygenation Warning: </span>
            Resting oxygen saturation is concerningly low (SpO₂: {formData.spo2}%) and indicates impaired gas exchange requiring prompt medical evaluation.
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

          {/* Gender */}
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
              Standing Height
            </label>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="272"
                step="0.5"
                value={formData.height_cm}
                onChange={(e) => handleInputChange('height_cm', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                placeholder="70.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 🌡️ Core Vital Signs & Oxygenation */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Core Vital Signs &amp; Cardiorespiratory Hemodynamics
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Primary Clinical Determinants</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          {/* Temperature */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Body Temperature <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="34.0"
                max="43.0"
                step="0.1"
                required
                value={formData.fever_temp}
                onChange={(e) => handleInputChange('fever_temp', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">°C</span>
            </div>
          </div>

          {/* SpO2 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Pulse Oximetry (SpO₂) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="70.0"
                max="100.0"
                step="0.5"
                required
                value={formData.spo2}
                onChange={(e) => handleInputChange('spo2', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
            </div>
          </div>

          {/* Respiratory Rate */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Respiratory Rate <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="8"
                max="60"
                step="1"
                required
                value={formData.respiratory_rate}
                onChange={(e) => handleInputChange('respiratory_rate', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">/min</span>
            </div>
          </div>

          {/* Heart Rate */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Heart Rate (Pulse)
            </label>
            <div className="relative">
              <input
                type="number"
                min="40"
                max="200"
                step="1"
                value={formData.heart_rate}
                onChange={(e) => handleInputChange('heart_rate', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">bpm</span>
            </div>
          </div>

          {/* Blood Pressure */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Blood Pressure (Sys / Dia)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="105"
                value={formData.blood_pressure_sys}
                onChange={(e) => handleInputChange('blood_pressure_sys', Number(e.target.value))}
                className="w-1/2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="text-slate-400 self-center">/</span>
              <input
                type="number"
                placeholder="65"
                value={formData.blood_pressure_dia}
                onChange={(e) => handleInputChange('blood_pressure_dia', Number(e.target.value))}
                className="w-1/2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: 🫁 Respiratory Symptoms & Sputum Characteristics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. Respiratory Symptoms, Pleuritic Pain &amp; Sputum Characteristics
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Clinical Symptom Profile</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Cough Severity */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Productive Cough Severity <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.cough_severity}
              onChange={(e) => handleInputChange('cough_severity', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="none">None</option>
              <option value="mild">Mild (Occasional dry cough)</option>
              <option value="moderate">Moderate (Frequent productive cough)</option>
              <option value="severe">Severe (Incessant purulent cough)</option>
            </select>
          </div>

          {/* Cough Duration */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Cough Duration
            </label>
            <select
              value={formData.cough_duration}
              onChange={(e) => handleInputChange('cough_duration', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="<3 days">&lt; 3 days (Acute onset)</option>
              <option value="3-7 days">3 – 7 days</option>
              <option value="1-2 weeks">1 – 2 weeks</option>
              <option value=">2 weeks">&gt; 2 weeks (Subacute / Chronic)</option>
            </select>
          </div>

          {/* Dyspnea */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Shortness of Breath
            </label>
            <select
              value={formData.shortness_of_breath}
              onChange={(e) => handleInputChange('shortness_of_breath', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="mild">Mild exertional</option>
              <option value="moderate">Moderate (Dyspnea on mild exertion)</option>
              <option value="severe">Severe (Dyspnea at rest)</option>
            </select>
          </div>

          {/* Pleuritic Chest Pain */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Pleuritic Chest Pain (Pain on Breathing)
            </label>
            <select
              value={formData.pleuritic_pain}
              onChange={(e) => handleInputChange('pleuritic_pain', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Sharp pain aggravated by deep breath)</option>
            </select>
          </div>
        </div>

        {/* Sputum & Chills Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-700 pt-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sputum Production Amount
            </label>
            <select
              value={formData.sputum_production}
              onChange={(e) => handleInputChange('sputum_production', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="none">None</option>
              <option value="small_amount">Small amount</option>
              <option value="moderate_amount">Moderate amount</option>
              <option value="large_amount">Large amount</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sputum Appearance
            </label>
            <select
              value={formData.sputum_appearance}
              onChange={(e) => handleInputChange('sputum_appearance', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="clear">Clear / Mucoid</option>
              <option value="white">White</option>
              <option value="yellow">Yellow (Mucopurulent)</option>
              <option value="green">Green (Purulent)</option>
              <option value="blood_stained">Blood-stained / Rust-colored</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Chills &amp; Rigors
            </label>
            <select
              value={formData.chills}
              onChange={(e) => handleInputChange('chills', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Shaking chills / rigors)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🧪 Laboratory Findings & Inflammatory Biomarkers */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Laboratory Findings &amp; Systemic Inflammatory Biomarkers
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Core Inflammatory Markers</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* CRP */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                C-Reactive Protein (CRP) <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] text-slate-400">&lt; 5.0 mg/L</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                max="400.0"
                step="0.5"
                required
                value={formData.crp}
                onChange={(e) => handleInputChange('crp', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/L</span>
            </div>
          </div>

          {/* WBC */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                White Blood Cell (WBC) <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] text-slate-400">4.5 – 11.0</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="1.0"
                max="50.0"
                step="0.1"
                required
                value={formData.wbc}
                onChange={(e) => handleInputChange('wbc', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">×10³/µL</span>
            </div>
          </div>

          {/* Procalcitonin */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Procalcitonin (PCT)
              </label>
              <span className="text-[10px] text-slate-400">&lt; 0.25 ng/mL</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0.0"
                max="50.0"
                step="0.05"
                value={formData.procalcitonin}
                onChange={(e) => handleInputChange('procalcitonin', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                placeholder="2.4"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">ng/mL</span>
            </div>
          </div>

          {/* Blood Urea Nitrogen (BUN) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Blood Urea Nitrogen (BUN)
              </label>
              <span className="text-[10px] text-slate-400">CURB: &gt; 19 mg/dL</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="1.0"
                max="100.0"
                step="0.5"
                value={formData.bun}
                onChange={(e) => handleInputChange('bun', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                placeholder="24.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>
        </div>

        {/* Expandable Advanced Lab Biomarkers */}
        <div className="border-t border-slate-100 dark:border-slate-700 pt-3">
          <button
            type="button"
            onClick={() => setShowAdvancedLabs(!showAdvancedLabs)}
            className="flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 transition-colors"
          >
            <span>{showAdvancedLabs ? 'Hide' : 'Show'} Advanced Laboratory Biomarkers (Neutrophils, Lactate, Creatinine)</span>
            {showAdvancedLabs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAdvancedLabs && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Neutrophils %
                </label>
                <input
                  type="number"
                  min="20"
                  max="98"
                  value={formData.neutrophils}
                  onChange={(e) => handleInputChange('neutrophils', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  placeholder="82.0"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Serum Lactate (mmol/L)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.2"
                  max="15.0"
                  value={formData.serum_lactate}
                  onChange={(e) => handleInputChange('serum_lactate', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  placeholder="2.1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Serum Creatinine (mg/dL)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.2"
                  max="12.0"
                  value={formData.serum_creatinine}
                  onChange={(e) => handleInputChange('serum_creatinine', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  placeholder="1.3"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Platelets (per µL)
                </label>
                <input
                  type="number"
                  step="10000"
                  value={formData.platelets}
                  onChange={(e) => handleInputChange('platelets', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  placeholder="280000"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 5: 🩻 Chest X-Ray Densitometry & Image Upload (Hybrid Branch) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5. Chest X-Ray (CXR) Radiograph Analysis &amp; Upload
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Radiomics Computer Vision Branch</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          {/* X-Ray Available */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Chest X-Ray Available
            </label>
            <select
              value={formData.chest_xray_available}
              onChange={(e) => handleInputChange('chest_xray_available', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="yes">Yes (Frontal Radiograph Available)</option>
              <option value="no">No (Clinical-Only Assessment)</option>
            </select>
          </div>

          {/* X-Ray View */}
          {formData.chest_xray_available === 'yes' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Radiograph View
                </label>
                <select
                  value={formData.xray_view}
                  onChange={(e) => handleInputChange('xray_view', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                >
                  <option value="pa">Posteroanterior (PA View - Standard)</option>
                  <option value="ap">Anteroposterior (AP View - Bedside)</option>
                  <option value="lateral">Lateral View</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>

              {/* Radiographic Findings */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Radiographic Pattern Findings
                </label>
                <select
                  value={formData.xray_findings}
                  onChange={(e) => handleInputChange('xray_findings', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                >
                  <option value="lobar_consolidation">Dense Lobar Consolidation</option>
                  <option value="patchy_infiltrate">Patchy Bronchopneumonic Infiltrates</option>
                  <option value="interstitial_opacity">Diffuse Interstitial Opacities</option>
                  <option value="clear">Clear Lung Fields (No Infiltrate)</option>
                </select>
              </div>
            </>
          )}
        </div>

        {/* Dedicated Chest X-Ray Upload Box */}
        {formData.chest_xray_available === 'yes' && (
          <div className="mt-4 border-t border-slate-100 dark:border-slate-700 pt-4">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Chest X-Ray Upload <span className="text-slate-400 font-normal">(DICOM, PNG, JPEG/JPG — Max 15 MB)</span>
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Upload a frontal chest X-ray in DICOM, PNG, or JPEG format for computer vision deep learning feature extraction.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-sky-500 bg-slate-50/50 dark:bg-slate-900/50 transition-colors">
              <input
                type="file"
                id="chest-xray-file-input"
                accept=".dcm,.dicom,image/png,image/jpeg,image/jpg"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="chest-xray-file-input"
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Upload className="w-4 h-4" />
                <span>Select Chest X-Ray File</span>
              </label>

              <div className="flex-1 text-xs text-slate-500 dark:text-slate-400">
                {selectedFile ? (
                  <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300 font-semibold">
                    <FileText className="w-4 h-4 text-sky-500" />
                    <span>{selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
                  </div>
                ) : (
                  <span>No image selected. Defaulting to clinical radiomics simulation or preset values.</span>
                )}
              </div>

              {imagePreview && (
                <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 shrink-0">
                  <img src={imagePreview} alt="CXR Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {imageError && (
              <p className="text-xs text-rose-500 font-medium mt-2 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {imageError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Section 6: 🏥 Clinical History, Antibiotics & Comorbidities */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6. Clinical History, Antibiotic Exposure &amp; Comorbidities
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Prognostic Modifiers</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Recent Respiratory Infection
            </label>
            <select
              value={formData.recent_respiratory_infection}
              onChange={(e) => handleInputChange('recent_respiratory_infection', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Viral prodrome / flu within 4 weeks)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Chronic Lung Disease
            </label>
            <select
              value={formData.chronic_lung_disease}
              onChange={(e) => handleInputChange('chronic_lung_disease', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">None</option>
              <option value="copd">COPD</option>
              <option value="asthma">Bronchial Asthma</option>
              <option value="bronchiectasis">Bronchiectasis</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Immunosuppression
            </label>
            <select
              value={formData.immunosuppression}
              onChange={(e) => handleInputChange('immunosuppression', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Chemotherapy / Steroids / HIV)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              New-Onset Mental Confusion (CURB-65)
            </label>
            <select
              value={formData.confusion}
              onChange={(e) => handleInputChange('confusion', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No (Alert &amp; Oriented)</option>
              <option value="yes">Yes (Disoriented to time/place/person)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Educational Card: How Hybrid AI Works */}
      <div className="bg-sky-50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-800/40 rounded-2xl p-5 flex items-start gap-4 text-xs text-slate-700 dark:text-slate-300">
        <Info className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-sky-900 dark:text-sky-300 block mb-1">
            How Multimodal Hybrid Pneumonia AI Works (Viva Presentation Reference):
          </span>
          <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
            <strong>Clinical Branch:</strong> Evaluates core vitals (Temp, SpO₂, RR, HR) and systemic inflammatory biomarkers (CRP, WBC, Procalcitonin) using an ensemble Random Forest model.<br />
            <strong>Imaging Branch:</strong> Processes frontal chest radiographs through convolutional feature extractors to detect alveolar consolidations and air bronchograms.<br />
            <strong>Hybrid Fusion:</strong> Combines multimodal probabilistic vectors into a unified final risk score, ensuring discordance handling when laboratory and imaging findings diverge.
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
              <span>Analyzing Multimodal Clinical &amp; Radiograph Vectors...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Hybrid AI Risk Stratification (v2.3.0 Ensemble)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
