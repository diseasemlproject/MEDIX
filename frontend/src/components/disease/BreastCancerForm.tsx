import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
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
  User,
  Users,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface BreastCancerFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const BreastCancerForm: React.FC<BreastCancerFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: FNA Nuclear Morphometry (WDBC inputs)
    radius_mean: 18.2,
    texture_mean: 24.8,
    perimeter_mean: 124.0,
    area_mean: 1150.0,
    smoothness_mean: 0.118,
    compactness_mean: 0.185,
    concavity_mean: 0.225,
    symmetry_mean: 0.240,
    fractal_dimension_mean: 0.078,

    // Section 2: Patient & Hereditary Context
    age: 58,
    gender: 'female',
    sex: 'female',
    family_history_breast_cancer: 'yes',
    previous_breast_cancer: 'no',
    previous_breast_biopsy: 'yes',
    previous_atypical_lesion: 'no',

    // Section 3: Clinical Findings
    palpable_lump: 'yes',
    lump_duration: '1–6 months',
    lump_change: 'increasing',
    breast_pain: 'no',
    nipple_discharge: 'yes',
    bloody_nipple_discharge: 'yes',
    nipple_retraction: 'yes',
    skin_retraction: 'yes',
    skin_thickening: 'no',
    axillary_lump: 'yes',
    breast_side: 'left',
    lesion_location: 'upper outer quadrant',

    // Section 4: Imaging & BI-RADS
    imaging_available: 'yes',
    imaging_type: 'mammogram',
    imaging_result: 'highly suspicious',
    birads_category: '5',

    // Section 5: Biopsy & Pathology
    sample_available: 'yes',
    sample_type: 'fine needle aspirate',
    pathology_available: 'no',
    pathology_result: 'unknown',
  });

  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [showAdvancedMorphometry, setShowAdvancedMorphometry] = useState<boolean>(false);

  // --- Real-Time Interpretations & Calculations ---

  // 1. Morphometric Area & Concavity Severity
  const radius = Number(formData.radius_mean || 0);
  const area = Number(formData.area_mean || 0);
  const concavity = Number(formData.concavity_mean || 0);

  const getMorphologyInterpretation = () => {
    if (area >= 800 || concavity >= 0.12 || radius >= 16.0) {
      return {
        label: 'Marked Nuclear Pleomorphism & Hypertrophy',
        status: 'HIGH_CONCERN',
        badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      };
    }
    if (area >= 550 || concavity >= 0.06 || radius >= 13.5) {
      return {
        label: 'Borderline / Intermediate Morphometry',
        status: 'MODERATE_CONCERN',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      };
    }
    return {
      label: 'Uniform Benign-Range Nuclear Morphology',
      status: 'LOW_CONCERN',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    };
  };
  const morphInterp = getMorphologyInterpretation();

  // 2. High-Risk Clinical Signs (Bloody nipple discharge, skin dimpling, BI-RADS 5)
  const isHighRiskClinical =
    formData.bloody_nipple_discharge === 'yes' ||
    formData.skin_retraction === 'yes' ||
    formData.birads_category === '5' ||
    formData.axillary_lump === 'yes';

  // Handle Input Changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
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

  const breastPresets = SAMPLE_PRESETS['breast_cancer'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300">
                Surgical Pathology &amp; Cytopathology Framework
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v2.0.0 L2-Regularized Logistic Regression (WDBC)
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Breast FNA Morphology &amp; Clinical Assessment System
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Classifies benign vs malignant patterns based on digitized Fine Needle Aspirate (FNA) nuclear morphometry and clinical radiology context.
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {breastPresets.map((preset) => {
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
                      ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/50 dark:bg-rose-950/30'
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
            <Layers className="w-5 h-5 text-rose-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-rose-300">
              FNA Nuclear Morphometry &amp; Multi-Modal Clinical Matrix
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${morphInterp.badge}`}>
            {morphInterp.label}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Aspect 1: Nuclear Size & Area */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">1. Nuclear Size &amp; Area</span>
              <Microscope className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Radius: {formData.radius_mean} • Area: {formData.area_mean}
            </p>
            <p className="text-[11px] text-slate-400">
              Perimeter: {formData.perimeter_mean} (Dataset Units)
            </p>
          </div>

          {/* Aspect 2: Concavity & Texture */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">2. Contour &amp; Chromatin</span>
              <Target className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Concavity: {formData.concavity_mean}
            </p>
            <p className="text-[11px] text-slate-400">
              Texture Variegation: {formData.texture_mean}
            </p>
          </div>

          {/* Aspect 3: Imaging & BI-RADS */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">3. Imaging Staging</span>
              <FileText className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              BI-RADS: {formData.birads_category ? `Category ${formData.birads_category}` : 'Not Provided'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {formData.imaging_type} ({formData.imaging_result})
            </p>
          </div>

          {/* Aspect 4: Pathology Context */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">4. Pathology Status</span>
              <Award className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              {formData.pathology_result === 'unknown' ? 'Pending / Unknown' : formData.pathology_result.toUpperCase()}
            </p>
            <p className="text-[11px] text-slate-400">
              Sample: {formData.sample_type}
            </p>
          </div>
        </div>
      </div>

      {/* Clinical Alert if High-Risk Imaging or Physical Signs */}
      {isHighRiskClinical && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-500 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-200 shadow-md">
          <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-black uppercase tracking-wider text-rose-800 dark:text-rose-300">
              HIGH-CONCERN CLINICAL OR RADIOLOGICAL FINDINGS DETECTED
            </span>
            <p className="mt-1">
              Entered profile notes suspicious radiological criteria (BI-RADS 4/5), spontaneous bloody nipple discharge, or skin retraction. AI morphometric inference serves as diagnostic decision support and must be evaluated alongside triple assessment (clinical, imaging, histology).
            </p>
          </div>
        </div>
      )}

      {/* Section 1: 🔬 FNA Nuclear Morphometry (WDBC inputs) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Microscope className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              1. FNA Nuclear Morphometry (Wisconsin Diagnostic Cohort - WDBC)
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            FNA Digitized Image Features (Dataset Units)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-xs">
          {/* Radius Mean */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mean Nuclear Radius <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="5.0"
              max="35.0"
              step="0.1"
              required
              value={formData.radius_mean}
              onChange={(e) => handleInputChange('radius_mean', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">Mean of distances from center to perimeter points (Normal: &lt; 13.5)</p>
          </div>

          {/* Area Mean */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mean Nuclear Area <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="100.0"
              max="2800.0"
              step="1.0"
              required
              value={formData.area_mean}
              onChange={(e) => handleInputChange('area_mean', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">Nuclear area pixel count (Benign: 300–550; Malignant: &gt; 700)</p>
          </div>

          {/* Perimeter Mean */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mean Nuclear Perimeter <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="40.0"
              max="200.0"
              step="0.1"
              required
              value={formData.perimeter_mean}
              onChange={(e) => handleInputChange('perimeter_mean', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">Nuclear perimeter boundary length (Normal: &lt; 88.0)</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-xs">
          {/* Concavity Mean */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mean Nuclear Concavity <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0.0"
              max="0.50"
              step="0.001"
              required
              value={formData.concavity_mean}
              onChange={(e) => handleInputChange('concavity_mean', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">Severity of contour concavities (Benign: &lt; 0.050; Malignant: &gt; 0.100)</p>
          </div>

          {/* Texture Mean */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mean Nuclear Texture <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="8.0"
              max="45.0"
              step="0.1"
              required
              value={formData.texture_mean}
              onChange={(e) => handleInputChange('texture_mean', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">Standard deviation of gray-scale values (Normal: 12.0–18.5)</p>
          </div>

          {/* Smoothness Mean */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mean Local Smoothness <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0.05"
              max="0.20"
              step="0.001"
              required
              value={formData.smoothness_mean}
              onChange={(e) => handleInputChange('smoothness_mean', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">Local variation in radius lengths (Normal: &lt; 0.095)</p>
          </div>
        </div>

        {/* Collapsible Advanced Morphometric Features */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowAdvancedMorphometry(!showAdvancedMorphometry)}
            className="flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700"
          >
            {showAdvancedMorphometry ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>{showAdvancedMorphometry ? 'Hide' : 'Show'} Advanced Nuclear Indices (Compactness, Symmetry, Fractal Dimension)</span>
          </button>

          {showAdvancedMorphometry && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mean Compactness (Perimeter² / Area - 1.0)
                </label>
                <input
                  type="number"
                  min="0.01"
                  max="0.40"
                  step="0.001"
                  value={formData.compactness_mean}
                  onChange={(e) => handleInputChange('compactness_mean', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mean Symmetry
                </label>
                <input
                  type="number"
                  min="0.10"
                  max="0.35"
                  step="0.001"
                  value={formData.symmetry_mean}
                  onChange={(e) => handleInputChange('symmetry_mean', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mean Fractal Dimension (Coastline Approximation)
                </label>
                <input
                  type="number"
                  min="0.04"
                  max="0.10"
                  step="0.001"
                  value={formData.fractal_dimension_mean}
                  onChange={(e) => handleInputChange('fractal_dimension_mean', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: 👤 Patient Demographics & Hereditary Context */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <User className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            2. Patient Demographics &amp; Familial / Hereditary Predisposition
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Patient Age <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="18"
                max="105"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Biological Sex <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Family History (BRCA1/2)
            </label>
            <select
              value={formData.family_history_breast_cancer}
              onChange={(e) => handleInputChange('family_history_breast_cancer', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="no">No</option>
              <option value="yes">Yes (1st-degree relative)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Prior Atypical Biopsy
            </label>
            <select
              value={formData.previous_atypical_lesion}
              onChange={(e) => handleInputChange('previous_atypical_lesion', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="no">No</option>
              <option value="yes">Yes (ADH / ALH / LCIS)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: 🩺 Clinical Breast Findings */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Stethoscope className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            3. Clinical Breast Examination &amp; Physical Findings
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Palpable Breast Lump
            </label>
            <select
              value={formData.palpable_lump}
              onChange={(e) => handleInputChange('palpable_lump', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Bloody Nipple Discharge
            </label>
            <select
              value={formData.bloody_nipple_discharge}
              onChange={(e) => handleInputChange('bloody_nipple_discharge', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Spontaneous/Bloody)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Skin Dimpling / Retraction
            </label>
            <select
              value={formData.skin_retraction}
              onChange={(e) => handleInputChange('skin_retraction', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Axillary Lymphadenopathy
            </label>
            <select
              value={formData.axillary_lump}
              onChange={(e) => handleInputChange('axillary_lump', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Palpable Axillary Nodes)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🩻 Imaging & BI-RADS Context */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <FileText className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            4. Breast Imaging Modality &amp; BI-RADS Staging
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Imaging Modality
            </label>
            <select
              value={formData.imaging_type}
              onChange={(e) => handleInputChange('imaging_type', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="mammogram">Mammography (2D/3D Tomosynthesis)</option>
              <option value="breast ultrasound">Targeted Breast Ultrasound</option>
              <option value="breast mri">Dynamic Contrast-Enhanced MRI</option>
              <option value="none">No Imaging Performed</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              BI-RADS Category
            </label>
            <select
              value={formData.birads_category}
              onChange={(e) => handleInputChange('birads_category', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 font-bold"
            >
              <option value="1">BI-RADS 1: Negative</option>
              <option value="2">BI-RADS 2: Benign finding</option>
              <option value="3">BI-RADS 3: Probably benign (&lt; 2% risk)</option>
              <option value="4">BI-RADS 4: Suspicious (Biopsy recommended)</option>
              <option value="5">BI-RADS 5: Highly suggestive of malignancy (&gt; 95%)</option>
              <option value="6">BI-RADS 6: Known biopsy-proven malignancy</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Breast Quadrant Location
            </label>
            <select
              value={formData.lesion_location}
              onChange={(e) => handleInputChange('lesion_location', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="upper outer quadrant">Upper Outer Quadrant (UOQ)</option>
              <option value="upper inner quadrant">Upper Inner Quadrant (UIQ)</option>
              <option value="lower outer quadrant">Lower Outer Quadrant (LOQ)</option>
              <option value="lower inner quadrant">Lower Inner Quadrant (LIQ)</option>
              <option value="retroareolar">Central / Retroareolar</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Confirmed Pathology Override
            </label>
            <select
              value={formData.pathology_result}
              onChange={(e) => handleInputChange('pathology_result', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="unknown">Pending / Unknown</option>
              <option value="benign">Confirmed Benign (Fibroadenoma / Cyst)</option>
              <option value="atypical / indeterminate">Confirmed Atypical (ADH / FEA)</option>
              <option value="malignant">Confirmed Malignant (IDC / ILC / DCIS)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-bold text-base shadow-lg shadow-rose-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing FNA Nuclear Morphometry &amp; Cellular Contours...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Breast Neoplasm AI Risk Assessment (v2.0.0 WDBC)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
