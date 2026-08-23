import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Dna,
  FileText,
  Flame,
  HeartPulse,
  HelpCircle,
  Info,
  Layers,
  MapPin,
  Maximize2,
  Microscope,
  Pill,
  Radio,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Target,
  Thermometer,
  TrendingUp,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface ProstateCancerFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const ProstateCancerForm: React.FC<ProstateCancerFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Demographics
    age: 71,
    gender: 'male',
    sex: 'male',
    ethnicity: 'not specified',

    // Section 2: PSA & Biomarkers
    psa_level: 9.2,
    free_psa_ng_ml: 0.87,
    free_psa_pct: 9.5,
    prostate_volume_cc: 52,

    // Section 3: DRE
    dre_result: 'abnormal',
    dre_finding: 'palpable nodule',
    dre_laterality: 'right',
    dre_consistency: 'hard',

    // Section 4: Family History
    family_history: 'yes',
    family_history_prostate_cancer: 'brother',
    relative_diagnosis_age: '50–59',
    aggressive_family_cancer: 'no',
    brca_germline_mutation: 'no',

    // Section 5: Biopsy & Pathology
    prior_biopsy: 'no',
    previous_prostate_biopsy: 'no',
    previous_biopsy_result: 'unknown',
    pathology_available: 'no',
    pathology_result: 'unknown',

    // Section 6: PSA History
    psa_trend: 'increasing',
    psa_velocity: '1.4',

    // Section 7: MRI & PI-RADS
    mri_available: 'yes',
    mri_type: 'multiparametric mri',
    pirads_category: '4',
    lesion_location: 'peripheral zone',

    // Section 8: LUTS & Context
    difficulty_urination: 'yes',
    weak_stream: 'yes',
    nocturia: 'yes',
    bph_history: 'no',
    prostatitis_history: 'no',
    medication: 'none',
  });

  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [showAdvancedHistory, setShowAdvancedHistory] = useState<boolean>(false);
  const [showMriSection, setShowMriSection] = useState<boolean>(false);
  const [showLutsSection, setShowLutsSection] = useState<boolean>(false);

  // --- Real-Time Interpretations & Calculations ---

  const totalPsa = Number(formData.psa_level || 0);
  const freePsa = Number(formData.free_psa_ng_ml || 0);
  const volume = Number(formData.prostate_volume_cc || 0);

  // Auto-calculate Free PSA % if Free PSA and Total PSA are entered
  useEffect(() => {
    if (totalPsa > 0 && freePsa > 0 && freePsa <= totalPsa) {
      const calculatedPct = Number(((freePsa / totalPsa) * 100).toFixed(1));
      if (Math.abs(calculatedPct - Number(formData.free_psa_pct || 0)) > 0.1) {
        setFormData((prev) => ({
          ...prev,
          free_psa_pct: calculatedPct,
        }));
      }
    }
  }, [totalPsa, freePsa]);

  // Derived PSA Density
  const psaDensity = volume > 0 ? Number((totalPsa / volume).toFixed(3)) : 0;

  // PSA Density Status
  const getDensityStatus = () => {
    if (psaDensity >= 0.15) {
      return {
        label: 'Elevated Density (≥ 0.15 ng/mL/cc)',
        color: 'text-rose-400',
        badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      };
    }
    return {
      label: 'Normal Ratio (< 0.15 ng/mL/cc)',
      color: 'text-emerald-400',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    };
  };
  const densityStatus = getDensityStatus();

  // DRE Concern
  const isAbnormalDre =
    formData.dre_result === 'abnormal' ||
    formData.dre_finding === 'palpable nodule' ||
    formData.dre_finding === 'induration';

  // High-Risk Context Warning
  const isHighRiskClinical =
    totalPsa >= 10.0 ||
    isAbnormalDre ||
    psaDensity >= 0.15 ||
    formData.pirads_category === '5';

  // Handle Input Changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      // If user changes % Free PSA manually, sync Free PSA
      if (field === 'free_psa_pct' && updated.psa_level > 0) {
        updated.free_psa_ng_ml = Number(((updated.psa_level * Number(value)) / 100).toFixed(2));
      }
      return updated;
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

  const prostatePresets = SAMPLE_PRESETS['prostate_cancer'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
                Urological Oncology &amp; Biomarker Framework
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.2.0 Ensemble Random Forest (SEER / Prostatex)
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Prostate Cancer Risk Assessment System
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Multi-modal risk stratification integrating Total PSA kinetics, Free-to-Total ratio (%fPSA), PSA density, digital rectal examination (DRE), and clinical urological context.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {prostatePresets.map((preset) => {
              const isSelected = activePreset === preset.name;
              const isHigh = preset.expectedRisk === 'HIGH';
              const isMod = preset.expectedRisk === 'MODERATE';
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset.name, preset.values)}
                  className={`relative p-3 rounded-xl text-left transition-all border ${
                    isSelected
                      ? 'border-sky-500 ring-2 ring-sky-500/20 bg-sky-50/50 dark:bg-sky-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {preset.name}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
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
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Multi-Aspect Synthesis Dashboard */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              Prostate Biomarkers &amp; Multi-Parametric Clinical Matrix
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${densityStatus.badge}`}>
            {densityStatus.label}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Aspect 1: PSA Biomarkers */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">1. Serum PSA Kinetics</span>
              <Activity className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Total PSA: {formData.psa_level} ng/mL
            </p>
            <p className="text-[11px] text-slate-400">
              Free PSA: {formData.free_psa_ng_ml} ng/mL ({formData.free_psa_pct}%)
            </p>
          </div>

          {/* Aspect 2: PSA Density & Gland Size */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">2. PSA Density (PSAD)</span>
              <Scale className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1">
              PSAD: {psaDensity} ng/mL/cc
            </p>
            <p className="text-[11px] text-slate-400">
              Prostate Volume: {formData.prostate_volume_cc} cc
            </p>
          </div>

          {/* Aspect 3: DRE Palpation */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">3. Digital Rectal Exam</span>
              <Stethoscope className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              {formData.dre_result === 'abnormal' ? `Abnormal (${formData.dre_finding})` : 'Normal / Symmetrical'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {formData.dre_result === 'abnormal' ? `${formData.dre_laterality} (${formData.dre_consistency})` : 'No Palpable Nodules'}
            </p>
          </div>

          {/* Aspect 4: MRI & Histology Context */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">4. MRI &amp; Pathology Context</span>
              <FileText className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              PI-RADS: {formData.mri_available === 'yes' ? `Category ${formData.pirads_category}` : 'No MRI Performed'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              Pathology: {formData.pathology_result === 'unknown' ? 'Pending / Not biopsied' : formData.pathology_result.toUpperCase()}
            </p>
          </div>
        </div>
      </div>

      {/* High Risk Alert Box */}
      {isHighRiskClinical && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-500 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-200 shadow-md">
          <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-black uppercase tracking-wider text-rose-800 dark:text-rose-300">
              HIGH-CONCERN UROLOGICAL FINDINGS IDENTIFIED
            </span>
            <p className="mt-1">
              Entered biomarkers reflect suspicious parameters (Total PSA &gt; 10 ng/mL, PSAD ≥ 0.15 ng/mL/cc, or palpable DRE nodularity). This AI system provides clinical risk estimation to support decision-making and does not substitute for a formal urological consult or targeted MRI-guided biopsy.
            </p>
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Information & Demographics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <User className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Patient Demographics &amp; Population Profile
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Patient Age <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="30"
                max="100"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Validated age range for prostate screening</p>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Biological Sex <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="male">Male</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ethnicity / Population Background
            </label>
            <select
              value={formData.ethnicity}
              onChange={(e) => handleInputChange('ethnicity', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="not specified">Not specified / General population</option>
              <option value="african descent">African Ancestry (Elevated baseline risk)</option>
              <option value="european">European / Caucasian</option>
              <option value="asian">Asian / Pacific Islander</option>
              <option value="hispanic">Hispanic / Latino</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: 🧪 Serum PSA & Biomarker Kinetics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Serum PSA Kinetics &amp; Glandular Volume
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Auto-calculates %fPSA and PSA Density
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4 text-xs">
          {/* Total PSA */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Total Serum PSA <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                max="100.0"
                step="0.1"
                required
                value={formData.psa_level}
                onChange={(e) => handleInputChange('psa_level', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">ng/mL</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Reference: &lt; 4.0 ng/mL</p>
          </div>

          {/* Free PSA */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Free Serum PSA (fPSA)
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.01"
                max="25.0"
                step="0.01"
                value={formData.free_psa_ng_ml}
                onChange={(e) => handleInputChange('free_psa_ng_ml', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">ng/mL</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Unbound free fraction in serum</p>
          </div>

          {/* Free PSA % */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Free PSA Percentage (%fPSA) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1.0"
                max="60.0"
                step="0.1"
                required
                value={formData.free_psa_pct}
                onChange={(e) => handleInputChange('free_psa_pct', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white font-bold"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Malignant concern: &lt; 15.0%; Benign: &gt; 25.0%</p>
          </div>

          {/* Prostate Volume */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Prostate Volume (TRUS / MRI) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="10.0"
                max="200.0"
                step="1.0"
                required
                value={formData.prostate_volume_cc}
                onChange={(e) => handleInputChange('prostate_volume_cc', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">cc</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Normal gland: 20–35 cc</p>
          </div>
        </div>

        {/* Live PSA Density Indicator */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Calculated PSA Density (PSAD = Total PSA / Prostate Volume):
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              {psaDensity} ng/mL/cc
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${densityStatus.badge}`}>
              {psaDensity >= 0.15 ? 'High Risk Density (≥ 0.15)' : 'Normal Density (< 0.15)'}
            </span>
          </div>
        </div>
      </div>

      {/* Section 3: 🩺 Digital Rectal Examination (DRE) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Stethoscope className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            3. Digital Rectal Examination (DRE) Findings
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Overall DRE Finding <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.dre_result}
              onChange={(e) => handleInputChange('dre_result', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-bold"
            >
              <option value="normal">Normal (Smooth &amp; Symmetrical)</option>
              <option value="abnormal">Abnormal (Nodule / Induration / Asymmetry)</option>
              <option value="not performed">Not Performed</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              DRE Feature
            </label>
            <select
              value={formData.dre_finding}
              onChange={(e) => handleInputChange('dre_finding', e.target.value)}
              disabled={formData.dre_result !== 'abnormal'}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm disabled:opacity-50"
            >
              <option value="palpable nodule">Palpable Discrete Nodule</option>
              <option value="induration">Diffuse Induration / Firmness</option>
              <option value="asymmetry">Lobar Asymmetry</option>
              <option value="normal">None (Smooth)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              DRE Laterality
            </label>
            <select
              value={formData.dre_laterality}
              onChange={(e) => handleInputChange('dre_laterality', e.target.value)}
              disabled={formData.dre_result !== 'abnormal'}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm disabled:opacity-50"
            >
              <option value="right">Right Lobe</option>
              <option value="left">Left Lobe</option>
              <option value="bilateral">Bilateral</option>
              <option value="unknown">Unknown / Midline</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Gland Consistency
            </label>
            <select
              value={formData.dre_consistency}
              onChange={(e) => handleInputChange('dre_consistency', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="soft">Elastic / Soft (Normal)</option>
              <option value="firm">Firm / Rubbery (BPH / Chronic)</option>
              <option value="hard">Hard / Stony (Suspicious)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🧬 Familial & Hereditary Risk Context */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Dna className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            4. Familial Oncological Burden &amp; Genetic Context
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Family History of Prostate Cancer <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.family_history_prostate_cancer}
              onChange={(e) => {
                const val = e.target.value;
                handleInputChange('family_history_prostate_cancer', val);
                handleInputChange('family_history', val === 'none known' ? 'no' : 'yes');
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="none known">None Known (Negative)</option>
              <option value="father">Father Diagnosed</option>
              <option value="brother">Brother Diagnosed</option>
              <option value="multiple first-degree relatives">Multiple 1st-Degree Relatives</option>
              <option value="other relative">Second-degree Relative</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Age at Relative's Diagnosis
            </label>
            <select
              value={formData.relative_diagnosis_age}
              onChange={(e) => handleInputChange('relative_diagnosis_age', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="unknown">Not applicable / Unknown</option>
              <option value="<50">&lt; 50 years (Early Onset)</option>
              <option value="50–59">50–59 years</option>
              <option value="60–69">60–69 years</option>
              <option value="≥70">≥ 70 years</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Known BRCA1 / BRCA2 Mutation
            </label>
            <select
              value={formData.brca_germline_mutation}
              onChange={(e) => handleInputChange('brca_germline_mutation', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="no">No / Not Tested</option>
              <option value="yes">Yes (Pathogenic BRCA1/2 or ATM)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 5: 🧫 Previous Biopsy & Confirmed Pathology */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Award className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            5. Previous Biopsy &amp; Confirmed Histopathology Context
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Prior Prostate Biopsy Performed
            </label>
            <select
              value={formData.prior_biopsy}
              onChange={(e) => {
                const val = e.target.value;
                handleInputChange('prior_biopsy', val);
                handleInputChange('previous_prostate_biopsy', val);
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="no">No (Biopsy-Naïve)</option>
              <option value="yes">Yes (Previous Biopsy Performed)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Previous Biopsy Histology
            </label>
            <select
              value={formData.previous_biopsy_result}
              onChange={(e) => handleInputChange('previous_biopsy_result', e.target.value)}
              disabled={formData.prior_biopsy !== 'yes'}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm disabled:opacity-50"
            >
              <option value="unknown">Not applicable / Unknown</option>
              <option value="benign">Benign (BPH / Atrophy)</option>
              <option value="atypical / indeterminate">Atypical (ASAP / High-Grade PIN)</option>
              <option value="prostate cancer detected">Prostate Cancer Detected</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Confirmed Pathology Ground-Truth Status
            </label>
            <select
              value={formData.pathology_result}
              onChange={(e) => handleInputChange('pathology_result', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-bold"
            >
              <option value="unknown">Pending / Unknown (Model Guidance)</option>
              <option value="benign">Confirmed Benign (Prostatic Tissue)</option>
              <option value="atypical">Confirmed Atypical (ASAP / PIN)</option>
              <option value="malignant">Confirmed Malignant (Adenocarcinoma)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Collapsible Section 6: 🩻 Multiparametric MRI & PI-RADS */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <button
          type="button"
          onClick={() => setShowMriSection(!showMriSection)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6. Multiparametric MRI &amp; PI-RADS Staging (Optional Radiology Context)
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-sky-600 dark:text-sky-400">
            <span>{showMriSection ? 'Collapse' : 'Expand'}</span>
            {showMriSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showMriSection && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Multiparametric MRI Performed
              </label>
              <select
                value={formData.mri_available}
                onChange={(e) => handleInputChange('mri_available', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="no">No MRI Performed</option>
                <option value="yes">Yes (mpMRI 3T / 1.5T with contrast)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                PI-RADS Staging Category
              </label>
              <select
                value={formData.pirads_category}
                onChange={(e) => handleInputChange('pirads_category', e.target.value)}
                disabled={formData.mri_available !== 'yes'}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-bold disabled:opacity-50"
              >
                <option value="1">PI-RADS 1: Very Low (Clinically significant cancer highly unlikely)</option>
                <option value="2">PI-RADS 2: Low (Unlikely)</option>
                <option value="3">PI-RADS 3: Intermediate (Equivocal)</option>
                <option value="4">PI-RADS 4: High (Likely)</option>
                <option value="5">PI-RADS 5: Very High (Highly likely)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Suspicious Lesion Anatomical Zone
              </label>
              <select
                value={formData.lesion_location}
                onChange={(e) => handleInputChange('lesion_location', e.target.value)}
                disabled={formData.mri_available !== 'yes'}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm disabled:opacity-50"
              >
                <option value="peripheral zone">Peripheral Zone (PZ - 70% of cancers)</option>
                <option value="transition zone">Transition Zone (TZ - 25% of cancers)</option>
                <option value="central zone">Central Zone / Anterior Stroma</option>
                <option value="none">No Focal Lesion Identified</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Section 7: 💊 LUTS Symptoms & Confounders */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <button
          type="button"
          onClick={() => setShowLutsSection(!showLutsSection)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              7. Lower Urinary Tract Symptoms (LUTS) &amp; Confounding Factors
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-sky-600 dark:text-sky-400">
            <span>{showLutsSection ? 'Collapse' : 'Expand'}</span>
            {showLutsSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showLutsSection && (
          <div className="space-y-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Difficulty Starting Stream
                </label>
                <select
                  value={formData.difficulty_urination}
                  onChange={(e) => handleInputChange('difficulty_urination', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Weak Urinary Stream
                </label>
                <select
                  value={formData.weak_stream}
                  onChange={(e) => handleInputChange('weak_stream', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nocturia (&gt; 2 times/night)
                </label>
                <select
                  value={formData.nocturia}
                  onChange={(e) => handleInputChange('nocturia', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Known BPH History
                </label>
                <select
                  value={formData.bph_history}
                  onChange={(e) => handleInputChange('bph_history', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes (Benign Enlargement)</option>
                </select>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
              Note: LUTS symptoms (nocturia, hesitancy) are non-specific and commonly result from benign prostatic hyperplasia (BPH) or detrusor instability.
            </p>
          </div>
        )}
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
              <span>Analyzing PSA Kinetics, Glandular Density &amp; DRE Contour...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Prostate Neoplasm AI Risk Stratification (v1.2.0 Engine)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
