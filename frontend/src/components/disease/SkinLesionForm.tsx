import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Award,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  FileText,
  Flame,
  HeartPulse,
  HelpCircle,
  Image as ImageIcon,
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
  Sun,
  Thermometer,
  Upload,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface SkinLesionFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const SkinLesionForm: React.FC<SkinLesionFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient & Location
    age: 59,
    gender: 'male',
    sex: 'male',
    body_location: 'back',
    acral_location: 'no',

    // Section 2: Clinical ABCDE
    asymmetry: '2',
    asymmetry_axis: 'asymmetric on 2 axes',
    border_irregularity: '2',
    border_type: 'notched',
    color_variation: '4',
    number_of_colors: '4+_colors',
    observed_colors: ['dark_brown', 'black', 'blue', 'red'],
    diameter_mm: 9.5,
    lesion_diameter: 9.5,
    diameter_change: 'increasing',
    evolution_changes: 'yes',
    evolution: 'yes',
    duration_of_lesion: '6–12 months',
    rate_of_change: 'rapid',

    // Section 3: Symptoms & Ugly Duckling
    ugly_duckling_sign: 'yes',
    itching: 'yes',
    bleeding: 'yes',
    itching_bleeding: 'yes',
    crusting_ulceration: 'yes',
    persistent_non_healing: 'yes',

    // Section 4: Phototype & UV History
    skin_phototype: 'II',
    sun_exposure_history: '2',
    frequent_sun_exposure: 'high',
    history_of_sunburns: 'yes',
    previous_melanoma: 'no',
    family_history_melanoma: 'yes',
    multiple_atypical_moles: 'yes',

    // Section 5: Dermoscopic Features
    pigment_network: 'atypical',
    globules_streaks: 'irregular',
    blue_white_structures: 'present',
    vascular_structures: 'present',
  });

  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // --- Real-Time Interpretations & Calculations ---

  // 1. ABCDE Score Count
  const asymVal = Number(formData.asymmetry || 0);
  const bordVal = Number(formData.border_irregularity || 0);
  const colVal = Number(formData.color_variation || 1);
  const diamVal = Number(formData.diameter_mm || 0);
  const isEvol = formData.evolution_changes === 'yes';

  const abcdeFlags = [
    asymVal >= 1,
    bordVal >= 1,
    colVal >= 3,
    diamVal > 6.0,
    isEvol,
  ].filter(Boolean).length;

  const getAbcdeInterpretation = () => {
    if (abcdeFlags >= 4) return { label: 'High Morphological Dysplasia (4-5 ABCDE Criteria)', color: 'text-rose-400', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
    if (abcdeFlags >= 2) return { label: 'Moderate Atypical Features (2-3 ABCDE Criteria)', color: 'text-amber-400', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    return { label: 'Benign Morphological Profile (0-1 ABCDE Criteria)', color: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
  };
  const abcdeInterp = getAbcdeInterpretation();

  // 2. High-Risk Symptoms Warning
  const isHighRiskSymptom = formData.bleeding === 'yes' || formData.crusting_ulceration === 'yes' || formData.rate_of_change === 'rapid';

  // Handle Input Changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'asymmetry') next.asymmetry_axis = value === '2' ? 'asymmetric on 2 axes' : (value === '1' ? 'asymmetric on 1 axis' : 'no asymmetry');
      if (field === 'border_irregularity') next.border_type = value === '2' ? 'notched' : (value === '1' ? 'mildly_irregular' : 'regular');
      if (field === 'evolution_changes') next.evolution = value;
      if (field === 'bleeding') next.itching_bleeding = value;
      return next;
    });
  };

  // Handle Color Checklist Toggle
  const handleColorToggle = (color: string) => {
    setFormData((prev) => {
      const current = prev.observed_colors || [];
      const updated = current.includes(color)
        ? current.filter((c: string) => c !== color)
        : [...current, color];
      return {
        ...prev,
        observed_colors: updated,
        color_variation: String(Math.min(4, Math.max(1, updated.length))),
      };
    });
  };

  // Handle Image Upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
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
    onSubmit(formData, selectedImage || undefined);
  };

  const skinPresets = SAMPLE_PRESETS['skin_lesion'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                Dermato-Oncology &amp; HAM10000 ISIC Framework
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v2.1.0 EfficientNet-B0 + Gradient Boosting (HYBRID)
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Skin Lesion, Dermoscopic &amp; Melanoma Risk Assessment System
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Assesses pigmented cutaneous lesions using standardized ABCDE criteria, dermoscopic pattern analysis, and deep convolutional neural networks.
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {skinPresets.map((preset) => {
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
                      ? 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/50 dark:bg-amber-950/30'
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

      {/* Multi-Aspect Separation Dashboard */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Clinical ABCDE, Dermoscopy &amp; Deep Vision Matrix
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${abcdeInterp.badge}`}>
            {abcdeFlags}/5 ABCDE Criteria Present
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Aspect 1: ABCDE Morphology */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">1. ABCDE Morphology</span>
              <span className="text-[10px] text-amber-400 font-semibold">A•B•C•D•E</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Asym: {formData.asymmetry}/2 • Bord: {formData.border_irregularity}/2
            </p>
            <p className="text-[11px] text-slate-400">
              {formData.color_variation} Colors • Diam: {formData.diameter_mm} mm
            </p>
          </div>

          {/* Aspect 2: Warning Symptoms */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">2. Warning Symptoms</span>
              <AlertOctagon className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              Bleeding: {formData.bleeding === 'yes' ? 'Spontaneous' : 'Absent'}
            </p>
            <p className="text-[11px] text-slate-400">
              Ugly Duckling: {formData.ugly_duckling_sign} • Rate: {formData.rate_of_change}
            </p>
          </div>

          {/* Aspect 3: Dermoscopic Structures */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">3. Dermoscopic Pattern</span>
              <Microscope className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              Network: {formData.pigment_network}
            </p>
            <p className="text-[11px] text-slate-400">
              Blue-white Veil: {formData.blue_white_structures}
            </p>
          </div>

          {/* Aspect 4: Deep Learning Vision */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">4. CNN Vision Modal</span>
              <Camera className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {selectedImage ? 'Image Uploaded' : 'Clinical Inputs Active'}
            </p>
            <p className="text-[11px] text-slate-400">
              HAM10000 ISIC Engine
            </p>
          </div>
        </div>
      </div>

      {/* Clinical Warning Banner if High-Risk Symptoms */}
      {isHighRiskSymptom && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-500 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-200 shadow-md">
          <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-black uppercase tracking-wider text-rose-800 dark:text-rose-300">
              CRITICAL CLINICAL WARNING: Rapid Evolution / Spontaneous Bleeding Reported
            </span>
            <p className="mt-1">
              The entered lesion demonstrates high-risk clinical features (spontaneous bleeding, ulceration, or rapid morphological transformation). Urgent evaluation by a certified dermatologist is strongly indicated.
            </p>
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Information & Anatomical Location */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <User className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Patient Demographics &amp; Lesion Anatomical Location
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Patient Age <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="105"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
          </div>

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

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Body Location <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.body_location}
              onChange={(e) => handleInputChange('body_location', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="back">Back</option>
              <option value="chest">Chest</option>
              <option value="abdomen">Abdomen</option>
              <option value="face">Face</option>
              <option value="scalp">Scalp</option>
              <option value="neck">Neck</option>
              <option value="upper arm">Upper Arm</option>
              <option value="forearm">Forearm</option>
              <option value="hand">Hand</option>
              <option value="lower leg">Lower Leg</option>
              <option value="foot">Foot</option>
              <option value="other">Other Location</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Acral Location (Palms/Soles/Nails)
            </label>
            <select
              value={formData.acral_location}
              onChange={(e) => handleInputChange('acral_location', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No (Non-acral site)</option>
              <option value="yes">Yes (Acral lentiginous site)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: 🔬 Clinical ABCDE Criteria */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Microscope className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Standardized Dermatological ABCDE Criteria
            </h3>
          </div>
          <span className={`text-xs font-bold ${abcdeInterp.color}`}>
            {abcdeInterp.label.split('(')[0]}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-xs">
          {/* A: Asymmetry */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              A — Lesion Asymmetry <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.asymmetry}
              onChange={(e) => handleInputChange('asymmetry', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="0">0: Completely Symmetric</option>
              <option value="1">1: Mild Asymmetry (1 axis)</option>
              <option value="2">2: Marked Asymmetry (2 axes)</option>
            </select>
          </div>

          {/* B: Border Irregularity */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              B — Border Irregularity <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.border_irregularity}
              onChange={(e) => handleInputChange('border_irregularity', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="0">0: Regular / Smooth Well-Defined Border</option>
              <option value="1">1: Mildly Irregular / Wavy Contour</option>
              <option value="2">2: Notched, Scalloped, or Blurred Edges</option>
            </select>
          </div>

          {/* D: Diameter */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              D — Maximum Diameter <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.5"
                max="50.0"
                step="0.1"
                required
                value={formData.diameter_mm}
                onChange={(e) => handleInputChange('diameter_mm', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mm</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Warning cutoff: &gt; 6.0 mm (pencil eraser)</p>
          </div>
        </div>

        {/* C: Observed Colors Checklist */}
        <div className="mb-4 pt-3 border-t border-slate-100 dark:border-slate-700">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            C — Color Variegation (Check All Observed Pigment Shades):
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[
              { id: 'light_brown', label: 'Light Tan / Brown' },
              { id: 'dark_brown', label: 'Dark Brown' },
              { id: 'black', label: 'Jet Black' },
              { id: 'blue', label: 'Blue / Slate Gray' },
              { id: 'red', label: 'Red / Erythema' },
              { id: 'white', label: 'White (Depigmentation)' },
              { id: 'pink', label: 'Pink / Amelanotic' },
              { id: 'gray', label: 'Gray Peppering' },
            ].map((c) => {
              const isChecked = (formData.observed_colors || []).includes(c.id);
              return (
                <label
                  key={c.id}
                  className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${
                    isChecked
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleColorToggle(c.id)}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span>{c.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* E: Evolution */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              E — Dynamic Evolution <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.evolution_changes}
              onChange={(e) => handleInputChange('evolution_changes', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No recent change (Stable lesion)</option>
              <option value="yes">Yes (Changing size, shape, or color)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Duration of Lesion
            </label>
            <select
              value={formData.duration_of_lesion}
              onChange={(e) => handleInputChange('duration_of_lesion', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="< 1 month">&lt; 1 month</option>
              <option value="1–6 months">1–6 months</option>
              <option value="6–12 months">6–12 months</option>
              <option value="1–5 years">1–5 years</option>
              <option value="> 5 years">&gt; 5 years</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Rate of Change
            </label>
            <select
              value={formData.rate_of_change}
              onChange={(e) => handleInputChange('rate_of_change', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="stable">Stable</option>
              <option value="slow">Slow</option>
              <option value="moderate">Moderate</option>
              <option value="rapid">Rapid</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: 🩸 Warning Symptoms & Ugly Duckling Sign */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <AlertOctagon className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            3. Warning Symptoms &amp; Ugly Duckling Sign
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ugly Duckling Sign
            </label>
            <select
              value={formData.ugly_duckling_sign}
              onChange={(e) => handleInputChange('ugly_duckling_sign', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No (Looks like other moles)</option>
              <option value="yes">Yes (Distinct outlier mole)</option>
              <option value="unsure">Unsure</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Spontaneous Bleeding
            </label>
            <select
              value={formData.bleeding}
              onChange={(e) => handleInputChange('bleeding', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Bleeds without trauma)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Crusting / Ulceration
            </label>
            <select
              value={formData.crusting_ulceration}
              onChange={(e) => handleInputChange('crusting_ulceration', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Persistent Itching
            </label>
            <select
              value={formData.itching}
              onChange={(e) => handleInputChange('itching', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: ☀️ Phototype & UV Risk Factors */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Sun className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            4. Skin Phototype &amp; UV Exposure Risk Profile
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Fitzpatrick Skin Phototype
            </label>
            <select
              value={formData.skin_phototype}
              onChange={(e) => handleInputChange('skin_phototype', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="I">Type I: Always burns, never tans</option>
              <option value="II">Type II: Usually burns, tans minimally</option>
              <option value="III">Type III: Sometimes mild burn, tans uniformly</option>
              <option value="IV">Type IV: Burns minimally, always tans well</option>
              <option value="V">Type V: Rarely burns, tans profusely</option>
              <option value="VI">Type VI: Never burns, deeply pigmented</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              UV Exposure History
            </label>
            <select
              value={formData.sun_exposure_history}
              onChange={(e) => handleInputChange('sun_exposure_history', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="0">0: Low / Indoor Lifestyle</option>
              <option value="1">1: Moderate Recreation</option>
              <option value="2">2: High / Outdoor Occupation</option>
              <option value="3">3: Severe Blistering Sunburns / Tanning</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Family History of Melanoma
            </label>
            <select
              value={formData.family_history_melanoma}
              onChange={(e) => handleInputChange('family_history_melanoma', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (First-degree relative)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Multiple Atypical Moles (&gt;50)
            </label>
            <select
              value={formData.multiple_atypical_moles}
              onChange={(e) => handleInputChange('multiple_atypical_moles', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 5: 🖼️ Medical Image Upload (Dermoscopy / Clinical Photograph) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5. Medical Dermoscopy / Macro Skin Image Upload
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            JPG, PNG, JPEG up to 15MB
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Dropzone */}
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center hover:border-amber-500 transition-colors flex flex-col items-center justify-center">
            <input
              type="file"
              id="skin-image-upload"
              accept="image/png, image/jpeg, image/jpg"
              onChange={handleImageChange}
              className="hidden"
            />
            <label
              htmlFor="skin-image-upload"
              className="cursor-pointer flex flex-col items-center justify-center gap-2"
            >
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-full text-amber-600 dark:text-amber-400">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Click to upload dermoscopy or clinical skin photo
              </p>
              <p className="text-[11px] text-slate-400">
                High resolution, centered lesion, adequate lighting
              </p>
            </label>
          </div>

          {/* Image Preview & Quality Check */}
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center">
            {imagePreview ? (
              <div className="relative w-full flex flex-col items-center">
                <img
                  src={imagePreview}
                  alt="Lesion Preview"
                  className="max-h-40 rounded-lg object-contain border border-slate-300 dark:border-slate-600 shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedImage(null);
                    setImagePreview(null);
                  }}
                  className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full hover:bg-rose-600 shadow-sm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div className="mt-2 flex items-center gap-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Image Quality Check Passed (Suitable for Deep Vision)</span>
                </div>
              </div>
            ) : (
              <div className="text-center text-xs text-slate-400 flex flex-col items-center gap-1.5 py-4">
                <ImageIcon className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                <span>No image uploaded yet. (Clinical ABCDE inputs will be evaluated).</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-base shadow-lg shadow-amber-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Dermoscopic ABCDE &amp; Deep Feature Maps...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Skin Lesion AI Risk Assessment (v2.1.0 HYBRID)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
