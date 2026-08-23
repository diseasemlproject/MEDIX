import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  FlaskConical,
  HeartPulse,
  HelpCircle,
  ImageIcon,
  Info,
  Layers,
  Microscope,
  Pill,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Thermometer,
  Upload,
  User,
  Users,
  Wind,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface TuberculosisFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const TuberculosisForm: React.FC<TuberculosisFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Information & Anthropometrics
    age: 42,
    gender: 'male',
    sex: 'male',
    height_cm: 170,
    height: 170,
    body_weight: 52.0,
    weight_kg: 52.0,
    weight: 52.0,
    previous_weight_kg: 60.0,
    percentage_weight_loss: 13.3,
    bmi: 18.0,

    // Section 2: Primary TB Symptoms & Cough
    cough_duration_weeks: 5.0,
    cough_duration: '5.0',
    cough_type: 'productive',
    sputum_production: 'yes',
    sputum_amount: 'large',
    sputum_appearance: 'blood_stained',
    hemoptysis: 'blood present in sputum',

    // Section 3: Systemic B-Symptoms & Constitutional
    fever: 'evening-predominant fever',
    low_grade_fever: 'yes',
    max_temperature: 38.6,
    fever_duration_days: 21,
    night_sweats: 'drenching / requires changing clothes',
    night_sweats_duration: '3 weeks',
    weight_loss: '>10%',
    unintentional_weight_loss: '>10%',
    fatigue: 'severe',
    loss_of_appetite: 'yes',
    general_weakness: 'yes',
    chest_pain: 'yes',
    shortness_of_breath: 'moderate',

    // Section 4: TB Exposure History
    contact_history: 'household contact',
    close_contact: 'household contact',
    contact_type: 'household',
    last_known_exposure: '1-3 months',
    crowded_environment: 'yes',
    exposure_setting: 'higher_burden',

    // Section 5: Microbiological & Molecular Testing
    sputum_sample_available: 'yes',
    xpert_result: 'mtb_detected',
    molecular_test: 'positive',
    test_type: 'xpert_ultra',
    rifampicin_resistance: 'not_detected',
    afb_smear: 'positive',
    mycobacterial_culture: 'pending',
    dst_result: 'pending',
    tb_infection_test: 'not_performed',

    // Section 6: Chest X-Ray
    chest_xray_available: 'yes',
    xray_available: 'yes',
    image_quality: 'good',
    xray_view: 'pa',
    xray_findings: 'apical_cavitation',
    radiographic_findings: 'apical_cavitation',

    // Section 7: Medical Risk Factors & HIV
    hiv_status: 'negative',
    immunosuppression: 'no',
    immunosuppression_cause: 'none',
    diabetes: 'no',
    hba1c: '',
    fasting_glucose: '',
    nutritional_status: 'underweight',
    smoking_status: 'former',
    cigarettes_per_day: '',
    years_smoked: '',
    alcohol_use: 'occasional',
    occupational_exposure: 'none',

    // Section 8: Previous TB & Treatment History
    previous_tb_diagnosis: 'never',
    site_of_previous_tb: 'none',
    previous_treatment_completed: 'unknown',
    currently_on_tb_treatment: 'no',
    current_treatment_duration: '',
    treatment_adherence: 'unknown',
    extrapulmonary_symptoms: 'none',
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [showAdvancedMicrobiology, setShowAdvancedMicrobiology] = useState(true);
  const [showAdvancedExposure, setShowAdvancedExposure] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // Auto-calculate BMI
  const heightM = Number(formData.height_cm) > 0 ? Number(formData.height_cm) / 100 : 0;
  const weightKg = Number(formData.body_weight || formData.weight_kg);
  const calculatedBMI = heightM > 0 && weightKg > 0 ? +(weightKg / (heightM * heightM)).toFixed(1) : null;

  // Auto-calculate % Weight Loss
  const prevWt = Number(formData.previous_weight_kg);
  const calculatedWtLoss =
    prevWt > 0 && weightKg > 0 && prevWt > weightKg
      ? +(((prevWt - weightKg) / prevWt) * 100).toFixed(1)
      : 0.0;

  useEffect(() => {
    if (calculatedBMI && calculatedBMI !== formData.bmi) {
      setFormData((prev) => ({ ...prev, bmi: calculatedBMI }));
    }
  }, [calculatedBMI]);

  useEffect(() => {
    if (calculatedWtLoss !== formData.percentage_weight_loss) {
      setFormData((prev) => ({ ...prev, percentage_weight_loss: calculatedWtLoss }));
    }
  }, [calculatedWtLoss]);

  // Handle Image Upload & Validation (Chest X-Ray only)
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

    // Validate format (DICOM, PNG, JPEG/JPG)
    const validExtensions = ['.dcm', '.dicom', '.png', '.jpg', '.jpeg'];
    const lowerName = file.name.toLowerCase();
    const hasValidExt = validExtensions.some((ext) => lowerName.endsWith(ext));
    const isImageOrDicom = file.type.startsWith('image/') || file.type.includes('dicom') || hasValidExt;

    if (!isImageOrDicom) {
      setImageError('Unsupported file format. Please upload a frontal chest X-ray in DICOM, PNG, or JPEG format.');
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
      setImagePreview(null);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'cough_duration_weeks') {
        next.cough_duration = String(value);
      }
      if (field === 'contact_history') {
        next.close_contact = value;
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

  const tbPresets = SAMPLE_PRESETS['tb'] || [];

  // Check for Significant Hemoptysis / Safety Warning
  const isSevereHemoptysis =
    formData.hemoptysis === 'significant bleeding' || formData.hemoptysis === 'blood present in sputum';

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
                Multi-Modal Hybrid Screening AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.4.0 DenseNet-121 Radiomic + Clinical Matrix
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Tuberculosis (TB) Multi-Modal Assessment &amp; Screening
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              WHO TB Symptom Complex Matrix • NIH/NLM Chest X-Ray Cohort • Molecular Xpert MTB/RIF Integration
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
            {tbPresets.map((preset) => {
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

      {/* Multi-Modal Dual-Pipeline & Microbiological Dashboard */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              Multi-Modal TB Screening &amp; Molecular Verification Dashboard
            </h3>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
            WHO Recommended Diagnostic Algorithm
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Branch A: Clinical Symptom & Exposure Branch */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">A. Symptom &amp; Exposure Matrix</span>
              <span className="text-[10px] text-sky-400 font-semibold">WHO 4-Symptom Screen</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Cough: {formData.cough_duration_weeks} wks • Night Sweats: {String(formData.night_sweats).split('/')[0]}
            </p>
            <p className="text-[11px] text-slate-400">
              Weight Loss: {formData.percentage_weight_loss}% • Contact: {formData.contact_history}
            </p>
          </div>

          {/* Branch B: Chest Radiograph (CXR) Branch */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">B. Chest Radiograph (CXR) Branch</span>
              <span className="text-[10px] text-amber-400 font-semibold">DenseNet-121 Radiomics</span>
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

          {/* Branch C: Molecular Microbiology (Kept Separately Distinct) */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">C. Molecular NAAT / Microbiology</span>
              <span className="text-[10px] text-emerald-400 font-semibold">Xpert MTB/RIF Ultra</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Status: {formData.xpert_result === 'mtb_detected' ? 'MTB DETECTED' : formData.xpert_result === 'mtb_not_detected' ? 'MTB Not Detected' : formData.xpert_result || 'Pending / Not Performed'}
            </p>
            <p className="text-[11px] text-slate-400">
              Rifampicin: {formData.rifampicin_resistance || 'Not Tested'} • AFB: {formData.afb_smear || 'Pending'}
            </p>
          </div>
        </div>
      </div>

      {/* Safety & Airborne Infection-Control Banner */}
      <div className="bg-sky-50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-800/40 rounded-2xl p-4 flex items-start gap-3 text-xs text-sky-900 dark:text-sky-300">
        <ShieldAlert className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Airborne Infection Control Advisory: </span>
          Because tuberculosis spreads through infectious aerosol droplets, individuals with prolonged productive cough and suspected pulmonary TB require prompt evaluation by a qualified clinician, sputum molecular testing, and airborne infection-control precautions.
        </div>
      </div>

      {/* Hemoptysis Warning Alert if blood is present */}
      {isSevereHemoptysis && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-300">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Urgent Hemoptysis Alert: </span>
            Blood-streaked sputum or hemoptysis requires immediate medical attention to identify the source of airway bleeding and evaluate for cavitary parenchymal disease.
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Information & Physical Anthropometrics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              1. Patient Demographics, Weight Trend &amp; Physical Anthropometrics
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {calculatedBMI && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                BMI: {calculatedBMI} kg/m²
              </span>
            )}
            {calculatedWtLoss > 0 && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
                Weight Loss: {calculatedWtLoss}%
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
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
                placeholder="170"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">cm</span>
            </div>
          </div>

          {/* Current Weight */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Current Weight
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
                placeholder="52.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>

          {/* Previous Usual Weight */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Previous Usual Weight
            </label>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="650"
                step="0.5"
                value={formData.previous_weight_kg}
                onChange={(e) => handleInputChange('previous_weight_kg', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
                placeholder="60.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 🫁 Primary TB Symptoms & Cough Chronicity */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Primary TB Respiratory Symptoms &amp; Cough Characteristics
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">WHO TB Symptom Complex</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Duration of Persistent Cough */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Persistent Cough Duration <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.0"
                max="52.0"
                step="0.5"
                required
                value={formData.cough_duration_weeks}
                onChange={(e) => handleInputChange('cough_duration_weeks', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">weeks</span>
            </div>
          </div>

          {/* Cough Type */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Cough Type
            </label>
            <select
              value={formData.cough_type}
              onChange={(e) => handleInputChange('cough_type', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="productive">Productive (Phlegm / Sputum)</option>
              <option value="dry">Dry / Non-productive</option>
              <option value="mixed">Mixed</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Hemoptysis / Blood in Sputum */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Hemoptysis (Coughing Blood) <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.hemoptysis}
              onChange={(e) => handleInputChange('hemoptysis', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="no">No blood present</option>
              <option value="blood streaks">Blood streaks in sputum</option>
              <option value="blood present in sputum">Blood present in sputum</option>
              <option value="significant bleeding">Significant hemoptysis / bleeding</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Sputum Appearance */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sputum Appearance
            </label>
            <select
              value={formData.sputum_appearance}
              onChange={(e) => handleInputChange('sputum_appearance', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="clear">Clear / Mucoid</option>
              <option value="white">White</option>
              <option value="yellow">Yellow</option>
              <option value="green">Green (Purulent)</option>
              <option value="blood_stained">Blood-stained / Rust-colored</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: 🌙 Systemic B-Symptoms & Constitutional Manifestations */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. Systemic B-Symptoms, Night Sweats &amp; Constitutional Manifestations
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Metabolic &amp; Cytokine Drive</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Low-Grade / Persistent Fever */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Fever Pattern <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.fever}
              onChange={(e) => handleInputChange('fever', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="no">No fever</option>
              <option value="occasional fever">Occasional low-grade fever</option>
              <option value="persistent fever">Persistent fever</option>
              <option value="evening-predominant fever">Evening-predominant fever</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Maximum Recorded Temperature */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Max Recorded Temp (°C)
            </label>
            <input
              type="number"
              min="35.0"
              max="42.0"
              step="0.1"
              value={formData.max_temperature}
              onChange={(e) => handleInputChange('max_temperature', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              placeholder="38.6"
            />
          </div>

          {/* Night Sweats */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Night Sweats <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.night_sweats}
              onChange={(e) => handleInputChange('night_sweats', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="frequent">Frequent</option>
              <option value="drenching / requires changing clothes">Drenching (Requires changing clothes/sheets)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Unintentional Weight Loss */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Unintentional Weight Loss <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.weight_loss}
              onChange={(e) => handleInputChange('weight_loss', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="none">None</option>
              <option value="<5%">&lt; 5% body weight</option>
              <option value="5-10%">5% – 10% body weight</option>
              <option value=">10%">&gt; 10% body weight (Marked)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>

        {/* Secondary Systemic Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 border-t border-slate-100 dark:border-slate-700 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Chronic Fatigue
            </label>
            <select
              value={formData.fatigue}
              onChange={(e) => handleInputChange('fatigue', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe (Debilitating)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Loss of Appetite (Anorexia)
            </label>
            <select
              value={formData.loss_of_appetite}
              onChange={(e) => handleInputChange('loss_of_appetite', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Chest Pain
            </label>
            <select
              value={formData.chest_pain}
              onChange={(e) => handleInputChange('chest_pain', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Pleuritic / Dull ache)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Shortness of Breath
            </label>
            <select
              value={formData.shortness_of_breath}
              onChange={(e) => handleInputChange('shortness_of_breath', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🦠 TB Exposure History & Transmission Epidemiology */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Epidemiological Exposure &amp; Close Contact History
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Transmission Vectors</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Close Contact with Confirmed TB */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Close Contact with Confirmed TB Case <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.contact_history}
              onChange={(e) => handleInputChange('contact_history', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="no known contact">No known contact</option>
              <option value="household contact">Household contact (High risk)</option>
              <option value="workplace contact">Workplace contact</option>
              <option value="healthcare exposure">Healthcare facility exposure</option>
              <option value="multiple contacts">Multiple community contacts</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Last Known Exposure */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Last Known Exposure Window
            </label>
            <select
              value={formData.last_known_exposure}
              onChange={(e) => handleInputChange('last_known_exposure', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="<1 month">&lt; 1 month</option>
              <option value="1-3 months">1 – 3 months</option>
              <option value="3-6 months">3 – 6 months</option>
              <option value=">6 months">&gt; 6 months</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Exposure Risk Setting */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Epidemiological Setting
            </label>
            <select
              value={formData.exposure_setting}
              onChange={(e) => handleInputChange('exposure_setting', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="low_exposure">Low exposure setting</option>
              <option value="higher_burden">Higher TB-burden community</option>
              <option value="known_outbreak">Known outbreak cluster</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 5: 🧪 Laboratory & Molecular Microbiological Testing */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Microscope className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5. Microbiological &amp; Molecular Rapid Diagnostic Testing (Xpert MTB/RIF)
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">WHO Recommended NAATs</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Xpert MTB/RIF Ultra */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Xpert MTB/RIF Ultra Result <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.xpert_result}
              onChange={(e) => handleInputChange('xpert_result', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="not_performed">Not performed</option>
              <option value="mtb_detected">MTB DETECTED (Molecular Positive)</option>
              <option value="mtb_not_detected">MTB Not Detected</option>
              <option value="pending">Pending</option>
              <option value="invalid">Invalid / Error</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Rifampicin Resistance */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Rifampicin Resistance (RIF)
            </label>
            <select
              value={formData.rifampicin_resistance}
              onChange={(e) => handleInputChange('rifampicin_resistance', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_tested">Not tested</option>
              <option value="not_detected">Resistance NOT Detected</option>
              <option value="detected">Resistance DETECTED (RR-TB)</option>
              <option value="indeterminate">Indeterminate</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* AFB Smear Microscopy */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              AFB Sputum Smear Microscopy
            </label>
            <select
              value={formData.afb_smear}
              onChange={(e) => handleInputChange('afb_smear', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_performed">Not performed</option>
              <option value="negative">Negative</option>
              <option value="positive">Positive (Acid-Fast Bacilli Seen)</option>
              <option value="pending">Pending</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Mycobacterial Culture */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mycobacterial Culture
            </label>
            <select
              value={formData.mycobacterial_culture}
              onChange={(e) => handleInputChange('mycobacterial_culture', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="not_performed">Not performed</option>
              <option value="negative">Negative (No growth)</option>
              <option value="positive">Positive (M. tuberculosis confirmed)</option>
              <option value="pending">Pending (Liquid/Solid culture)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>

        {/* TB Infection Test Distinction */}
        <div className="bg-slate-50 dark:bg-slate-900/40 rounded-xl p-3.5 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200 mb-1">
            <Info className="w-4 h-4 text-sky-500" />
            <span>TB Infection (Latent) vs. Active TB Disease Distinction:</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Immunological tests (TST / IGRA) evaluate immunological sensitization to <em>M. tuberculosis</em> antigens and do <strong>not</strong> differentiate active TB disease from latent infection. Active pulmonary TB assessment requires clinical, radiological, and microbiological confirmation.
          </p>
        </div>
      </div>

      {/* Section 6: 🩻 Chest X-Ray (CXR) Radiograph Analysis & Upload */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6. Chest Radiograph (CXR) Radiomics &amp; Image Upload
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">DenseNet-121 Radiomic Model</span>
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

          {/* Radiograph View */}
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
                  <option value="apical_cavitation">Apical Cavitation &amp; Upper-Zone Consolidation</option>
                  <option value="patchy_infiltrate">Patchy Upper-Lobe Infiltrates</option>
                  <option value="hilar_adenopathy">Hilar / Mediastinal Lymphadenopathy</option>
                  <option value="pleural_effusion">Pleural Effusion / Fibronodular Opacities</option>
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
              Upload a frontal chest X-ray in DICOM, PNG, or JPEG format for deep convolutional radiomic feature extraction.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-sky-500 bg-slate-50/50 dark:bg-slate-900/50 transition-colors">
              <input
                type="file"
                id="tb-chest-xray-file-input"
                accept=".dcm,.dicom,image/png,image/jpeg,image/jpg"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="tb-chest-xray-file-input"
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

      {/* Section 7: 🧬 Medical Risk Factors, HIV & Comorbidities */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              7. Medical Risk Factors, Immunosuppression &amp; Occupational Vulnerability
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Host Vulnerability</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* HIV Status */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              HIV Status <span className="text-slate-400 font-normal">(Confidential)</span>
            </label>
            <select
              value={formData.hiv_status}
              onChange={(e) => handleInputChange('hiv_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="negative">Negative</option>
              <option value="positive">Positive (Priority Population)</option>
              <option value="unknown">Unknown / Not tested</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          {/* Diabetes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Diabetes Mellitus
            </label>
            <select
              value={formData.diabetes}
              onChange={(e) => handleInputChange('diabetes', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Nutritional Status */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nutritional Status
            </label>
            <select
              value={formData.nutritional_status}
              onChange={(e) => handleInputChange('nutritional_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="normal">Normal weight</option>
              <option value="underweight">Underweight (BMI &lt; 18.5)</option>
              <option value="undernutrition_risk">At risk of undernutrition</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Occupational Exposure */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Occupational Risk Setting
            </label>
            <select
              value={formData.occupational_exposure}
              onChange={(e) => handleInputChange('occupational_exposure', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="none">None known</option>
              <option value="mining_silica">Mining / Silica dust exposure</option>
              <option value="construction">Construction dust</option>
              <option value="healthcare">Healthcare worker</option>
              <option value="prison">Correctional facility / Prison</option>
              <option value="other">Other crowded occupational setting</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 8: 💊 Previous TB & Treatment History */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              8. Previous TB Episode &amp; Anti-TB Treatment History
            </h3>
          </div>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">Treatment Chronology</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Previous TB Diagnosis
            </label>
            <select
              value={formData.previous_tb_diagnosis}
              onChange={(e) => handleInputChange('previous_tb_diagnosis', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="never">Never diagnosed with TB</option>
              <option value="previously_treated">Previously treated and cured</option>
              <option value="treatment_incomplete">Previously diagnosed (Incomplete treatment)</option>
              <option value="currently_on_treatment">Currently on TB treatment</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Currently Receiving Anti-TB Therapy
            </label>
            <select
              value={formData.currently_on_tb_treatment}
              onChange={(e) => handleInputChange('currently_on_tb_treatment', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Under active treatment regimen)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Immunosuppressive Therapy
            </label>
            <select
              value={formData.immunosuppression}
              onChange={(e) => handleInputChange('immunosuppression', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Systemic corticosteroids / Biologics)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Educational Note Card: How Multi-Modal TB AI Works */}
      <div className="bg-sky-50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-800/40 rounded-2xl p-5 flex items-start gap-4 text-xs text-slate-700 dark:text-slate-300">
        <Info className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-sky-900 dark:text-sky-300 block mb-1">
            How Multi-Modal Tuberculosis Screening AI Works (Viva Presentation Reference):
          </span>
          <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
            <strong>Clinical &amp; Exposure Branch:</strong> Evaluates WHO TB symptoms (chronic cough duration, hemoptysis, night sweats, weight loss, fever) alongside index case contact history via an ensemble screening model.<br />
            <strong>Radiomics Branch:</strong> Processes frontal chest radiographs through convolutional feature extractors to detect apical cavitations, fibronodular infiltrates, and hilar adenopathy.<br />
            <strong>Microbiological Distinction:</strong> Molecular NAAT results (Xpert MTB/RIF Ultra) remain clearly and separately displayed to ensure laboratory confirmation is distinguished from statistical screening risk.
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
              <span>Analyzing Multi-Modal TB Clinical &amp; Radiograph Vectors...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Multi-Modal AI Risk Stratification (v1.4.0 Engine)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
