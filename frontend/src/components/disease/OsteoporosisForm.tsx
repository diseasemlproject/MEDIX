import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  Bone,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Dna,
  Flame,
  FlaskConical,
  HeartPulse,
  HelpCircle,
  Info,
  Pill,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  User,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface OsteoporosisFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const OsteoporosisForm: React.FC<OsteoporosisFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Demographics & Anthropometrics
    age: 68,
    gender: 'female',
    sex: 'female',
    height_cm: 156,
    height: 156,
    body_weight: 48.0,
    weight_kg: 48.0,
    weight: 48.0,
    bmi: 19.7,

    // Section 2: DXA Bone Mineral Densitometry (Highest Priority)
    dxa_available: 'no',
    femoral_neck_t_score: '',
    total_hip_t_score: '',
    lumbar_spine_t_score: '',
    femoral_neck_bmd: '',
    total_hip_bmd: '',
    lumbar_spine_bmd: '',
    z_score: '',

    // Section 3: Fragility Fracture History & Parental Fracture
    fragility_fracture: 'no',
    prior_fractures: 'no',
    age_at_first_fracture: '',
    recent_fracture: 'no',
    parent_hip_fracture: 'no',
    parent_fracture_detail: 'unknown',
    family_history: 'no',
    vertebral_fracture_imaging: 'not_performed',

    // Section 4: Hormonal & Menopausal Status
    menopause_status: 'postmenopausal',
    hormonal_changes: 'yes',
    age_at_menopause: 49,
    hrt_use: 'no',

    // Section 5: Glucocorticoids & Medication Exposure
    glucocorticoid_use: 'no',
    steroid_duration: '<3 months',
    current_steroid_use: 'no',
    steroid_type: 'prednisone',
    current_osteoporosis_meds: 'no',
    medication_category: 'none',

    // Section 6: Calcium, Vitamin D & Nutritional Biomarkers
    calcium_intake: 450,
    vitamin_d_intake: 200,
    serum_vitamin_d: 14.0,

    // Section 7: Secondary Causes & Medical History
    rheumatoid_arthritis: 'no',
    thyroid_disease: 'none',
    thyroid_treatment: 'treated',
    secondary_osteoporosis: [] as string[],

    // Section 8: Fall Risk, Height Loss & Lifestyle
    history_of_falls: 'no',
    falls_last_12m: 0,
    balance_problems: 'no',
    difficulty_walking: 'no',
    assistive_device: 'none',
    height_loss: 'no_height_loss',
    smoking_status: 'never',
    smoking: 'no',
    cigarettes_per_day: 0,
    years_smoked: 0,
    alcohol_consumption: 'none',
    alcohol: 'no',
    drinks_per_day: 0,
    weight_bearing_exercise: '1-2 days/week',
    physical_activity: 2.0,
    resistance_exercise: 'none',
  });

  const [showAdvanced, setShowAdvanced] = useState(true);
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

  // BMI Category & Low Body Weight Alert
  const getBmiCategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight (High Fracture Risk)', color: 'text-rose-700 bg-rose-100 dark:bg-rose-900/40 dark:text-rose-300' };
    if (bmi < 20.0) return { label: 'Low Normal Weight', color: 'text-amber-700 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300' };
    if (bmi < 25.0) return { label: 'Normal Healthy Weight', color: 'text-emerald-700 bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300' };
    if (bmi < 30.0) return { label: 'Overweight', color: 'text-sky-700 bg-sky-100 dark:bg-sky-900/40 dark:text-sky-300' };
    return { label: 'Obese', color: 'text-slate-700 bg-slate-100 dark:bg-slate-700 dark:text-slate-300' };
  };

  const bmiCat = calculatedBMI ? getBmiCategory(calculatedBMI) : null;

  // --- DXA T-Score Evaluation ---
  const fnT = formData.femoral_neck_t_score !== '' ? Number(formData.femoral_neck_t_score) : null;
  const hipT = formData.total_hip_t_score !== '' ? Number(formData.total_hip_t_score) : null;
  const spineT = formData.lumbar_spine_t_score !== '' ? Number(formData.lumbar_spine_t_score) : null;

  const validTScores = [fnT, hipT, spineT].filter((t): t is number => t !== null && !isNaN(t));
  const worstTScore = validTScores.length > 0 ? Math.min(...validTScores) : null;

  const getDxaStatus = () => {
    if (formData.dxa_available !== 'yes' || worstTScore === null) {
      return {
        label: 'Insufficient DXA Data',
        detail: 'Clinical & FRAX Risk Stratification',
        color: 'bg-slate-700 text-slate-300 border-slate-600',
      };
    }
    const hasPriorFracture = formData.fragility_fracture !== 'no' || formData.prior_fractures === 'yes';
    if (worstTScore <= -2.5) {
      if (hasPriorFracture) {
        return {
          label: 'Severe / Established Osteoporosis',
          detail: `Worst T-score: ${worstTScore.toFixed(1)} + Prior Fragility Fracture`,
          color: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        };
      }
      return {
        label: 'Osteoporosis (WHO Criteria)',
        detail: `Worst T-score: ${worstTScore.toFixed(1)} (T ≤ -2.5)`,
        color: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      };
    }
    if (worstTScore < -1.0) {
      return {
        label: 'Low Bone Mass (Osteopenia)',
        detail: `Worst T-score: ${worstTScore.toFixed(1)} (-2.5 < T < -1.0)`,
        color: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      };
    }
    return {
      label: 'Normal Bone Mineral Density',
      detail: `Worst T-score: ${worstTScore.toFixed(1)} (T ≥ -1.0)`,
      color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    };
  };

  const dxaStatus = getDxaStatus();

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'height_cm') next.height = value;
      if (field === 'body_weight') {
        next.weight = value;
        next.weight_kg = value;
      }
      if (field === 'gender') {
        next.sex = value;
        if (value === 'male') {
          next.hormonal_changes = 'no';
          next.menopause_status = 'premenopausal';
        }
      }
      if (field === 'fragility_fracture') {
        next.prior_fractures = value === 'no' ? 'no' : 'yes';
      }
      if (field === 'parent_hip_fracture') {
        next.family_history = value === 'yes' ? 'yes' : 'no';
      }
      if (field === 'smoking_status') {
        next.smoking = value === 'never' ? 'no' : 'yes';
      }
      if (field === 'alcohol_consumption') {
        next.alcohol = value === 'none' || value === 'occasional' ? 'no' : 'yes';
      }
      if (field === 'weight_bearing_exercise') {
        if (value === '5+ days/week') next.physical_activity = 5.0;
        else if (value === '3-4 days/week') next.physical_activity = 3.5;
        else if (value === '1-2 days/week') next.physical_activity = 2.0;
        else if (value === '<1 day/week') next.physical_activity = 0.5;
        else next.physical_activity = 0.0;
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
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const osteoPresets = SAMPLE_PRESETS['osteoporosis'] || [];
  const isFemale = formData.gender === 'female';

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                Skeletal & Bone Mineral AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.1.0 Logistic Model
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Osteoporosis, Bone Density & Fracture Risk Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              DXA Densitometry (WHO Criteria) • FRAX-Aligned Clinical Factors • NOF Cohort Dataset
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {osteoPresets.map((preset) => {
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
                      ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/50 dark:bg-blue-950/30'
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

      {/* Triple-Output Interactive Stratification Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Bone className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-300">
              Tripartite Bone Health & Fracture Risk Stratification
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${dxaStatus.color}`}>
            {dxaStatus.label}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Domain A: Bone Density Status */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">A. Bone Density Status</span>
              <span className="text-[10px] text-blue-400 font-semibold">DXA Report</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">{dxaStatus.label}</p>
            <p className="text-[11px] text-slate-400">{dxaStatus.detail}</p>
          </div>

          {/* Domain B: AI Estimated Fracture Risk */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">B. AI Fracture Risk</span>
              <span className="text-[10px] text-amber-400 font-semibold">v1.1.0 Model</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {formData.prior_fractures === 'yes' || (worstTScore !== null && worstTScore <= -2.5)
                ? 'HIGH Fracture Risk'
                : worstTScore !== null && worstTScore < -1.0
                ? 'MODERATE Fracture Risk'
                : 'LOW Fracture Risk'}
            </p>
            <p className="text-[11px] text-slate-400">
              {formData.prior_fractures === 'yes'
                ? 'Prior low-trauma fracture doubles subsequent risk'
                : 'Quantified from NOF clinical cohort determinants'}
            </p>
          </div>

          {/* Domain C: Bone Health & Lifestyle Risk */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">C. Clinical Modifiers</span>
              <span className="text-[10px] text-emerald-400 font-semibold">FRAX Modifiers</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {formData.glucocorticoid_use === 'yes' || formData.smoking_status === 'current'
                ? 'High Risk Modifiers Present'
                : 'Favorable / Controlled Modifiers'}
            </p>
            <p className="text-[11px] text-slate-400">
              Calcium: {formData.calcium_intake} mg/d • Vit D: {formData.vitamin_d_intake} IU/d
            </p>
          </div>
        </div>
      </div>

      {/* T-Score vs Z-Score Educational Guidance Box */}
      <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-blue-900 dark:text-blue-300">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Clinical Densitometry Interpretation Standard: </span>
          <strong>T-score</strong> compares bone mineral density to peak bone mass of a healthy young adult (used for postmenopausal women and men aged ≥ 50).
          <strong> Z-score</strong> compares bone density to an age- and sex-matched cohort (recommended for premenopausal women, younger men, and children).
        </div>
      </div>

      {/* Recent Fracture Imminent Risk Alert */}
      {formData.recent_fracture === 'yes_within_12m' && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-300">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">High Imminent Fracture Alert: </span>
            A fragility fracture experienced within the last 12 months confers an elevated imminent risk of subsequent fracture, warranting prompt clinical evaluation and bone protection therapy.
          </div>
        </div>
      )}

      {/* Glucocorticoid Exposure Notice */}
      {formData.glucocorticoid_use === 'yes' && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-300">
          <Pill className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Glucocorticoid Therapy Advisory: </span>
            Long-term oral corticosteroids (e.g. Prednisone ≥ 5 mg/day for &gt; 3 months) suppress osteoblast formation and impair intestinal calcium uptake, increasing fracture risk independently of BMD.
          </div>
        </div>
      )}

      {/* Section 1: 👤 Personal Demographics & Anthropometrics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              1. Patient Demographics & Physical Anthropometrics
            </h3>
          </div>
          {bmiCat && (
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${bmiCat.color}`}>
              BMI: {calculatedBMI} kg/m² ({bmiCat.label})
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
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
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          {/* Standing Height */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Standing Height <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="272"
                step="0.5"
                required
                value={formData.height_cm}
                onChange={(e) => handleInputChange('height_cm', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="156"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">cm</span>
            </div>
          </div>

          {/* Body Weight */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Body Weight <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="650"
                step="0.5"
                required
                value={formData.body_weight}
                onChange={(e) => handleInputChange('body_weight', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="48.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 🦴 DXA Bone Mineral Densitometry (Highest Priority) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Bone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. DXA Bone Mineral Densitometry (Dual-Energy X-ray Absorptiometry)
            </h3>
          </div>
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Highest Diagnostic Priority</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* DXA Available */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              DXA Scan Report Available
            </label>
            <select
              value={formData.dxa_available}
              onChange={(e) => handleInputChange('dxa_available', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="no">No (Clinical Risk Stratification)</option>
              <option value="yes">Yes (Enter T-score / BMD values)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Femoral Neck T-Score */}
          {formData.dxa_available === 'yes' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Femoral Neck T-score
                  </label>
                  <span className="text-[10px] text-slate-400">e.g. -2.8</span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="-6.0"
                  max="4.0"
                  value={formData.femoral_neck_t_score}
                  onChange={(e) => handleInputChange('femoral_neck_t_score', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="-2.8"
                />
              </div>

              {/* Total Hip T-Score */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Total Hip T-score
                  </label>
                  <span className="text-[10px] text-slate-400">e.g. -2.6</span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="-6.0"
                  max="4.0"
                  value={formData.total_hip_t_score}
                  onChange={(e) => handleInputChange('total_hip_t_score', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="-2.6"
                />
              </div>

              {/* Lumbar Spine T-Score */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Lumbar Spine (L1-L4) T-score
                  </label>
                  <span className="text-[10px] text-slate-400">e.g. -3.1</span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="-6.0"
                  max="4.0"
                  value={formData.lumbar_spine_t_score}
                  onChange={(e) => handleInputChange('lumbar_spine_t_score', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="-3.1"
                />
              </div>
            </>
          )}
        </div>

        {/* Optional BMD Values */}
        {formData.dxa_available === 'yes' && (
          <div className="border-t border-slate-100 dark:border-slate-700 pt-3">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Optional Areal BMD ($g/cm^2$) & Z-score
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Femoral Neck BMD
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    value={formData.femoral_neck_bmd}
                    onChange={(e) => handleInputChange('femoral_neck_bmd', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                    placeholder="0.62"
                  />
                  <span className="absolute right-2 top-1.5 text-[10px] text-slate-400">g/cm²</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Total Hip BMD
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    value={formData.total_hip_bmd}
                    onChange={(e) => handleInputChange('total_hip_bmd', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                    placeholder="0.68"
                  />
                  <span className="absolute right-2 top-1.5 text-[10px] text-slate-400">g/cm²</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Lumbar Spine BMD
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    value={formData.lumbar_spine_bmd}
                    onChange={(e) => handleInputChange('lumbar_spine_bmd', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                    placeholder="0.71"
                  />
                  <span className="absolute right-2 top-1.5 text-[10px] text-slate-400">g/cm²</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Z-score (Young Cohort)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.z_score}
                  onChange={(e) => handleInputChange('z_score', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  placeholder="-1.2"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 3: 🩸 Fragility Fracture History & Parental Hip Fracture */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. Fragility Fracture History & Parental Fracture (FRAX Risk Factors)
            </h3>
          </div>
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400">Major Fracture Determinants</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Fragility Fracture History */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Prior Fragility Fracture <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.fragility_fracture}
              onChange={(e) => handleInputChange('fragility_fracture', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="no">No prior low-trauma fracture</option>
              <option value="yes — hip">Yes — Hip fracture</option>
              <option value="yes — spine">Yes — Vertebral / Spine</option>
              <option value="yes — wrist/forearm">Yes — Wrist / Forearm</option>
              <option value="yes — shoulder/humerus">Yes — Shoulder / Humerus</option>
              <option value="yes — pelvis">Yes — Pelvis</option>
              <option value="multiple fragility fractures">Multiple fragility fractures</option>
            </select>
          </div>

          {/* Recent Fracture */}
          {formData.fragility_fracture !== 'no' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Recent Fracture Timing
              </label>
              <select
                value={formData.recent_fracture}
                onChange={(e) => handleInputChange('recent_fracture', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="yes_within_12m">Within last 12 months (Imminent Risk)</option>
                <option value="yes_more_than_12m">More than 12 months ago</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          )}

          {/* Parental Hip Fracture */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Parent with Hip Fracture
            </label>
            <select
              value={formData.parent_hip_fracture}
              onChange={(e) => handleInputChange('parent_hip_fracture', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Mother or Father)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Vertebral Fracture Assessment */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Vertebral Fracture Imaging
            </label>
            <select
              value={formData.vertebral_fracture_imaging}
              onChange={(e) => handleInputChange('vertebral_fracture_imaging', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="not_performed">Not performed / No spine X-ray</option>
              <option value="normal">Normal spine morphology</option>
              <option value="vertebral_fracture_detected">Vertebral fracture detected</option>
              <option value="indeterminate">Indeterminate</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🧬 Hormonal, Menopausal & Estrogen Status (Female Conditional) */}
      {isFemale && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Dna className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                4. Hormonal, Menopausal & Estrogen Status
              </h3>
            </div>
            <span className="text-xs text-slate-400">Estrogen Deprivation Screening</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Menopausal Status */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Menopause / Estrogen Changes <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.menopause_status}
                onChange={(e) => handleInputChange('menopause_status', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="postmenopausal">Postmenopausal</option>
                <option value="perimenopausal">Perimenopausal (Irregular)</option>
                <option value="premenopausal">Premenopausal (Regular cycles)</option>
                <option value="premature_menopause">Premature menopause (&lt; 40 yrs)</option>
                <option value="surgical_menopause">Surgical menopause (Oophorectomy)</option>
                <option value="estrogen_deficiency">Estrogen deficiency / Amenorrhea</option>
              </select>
            </div>

            {/* Age at Menopause */}
            {formData.menopause_status !== 'premenopausal' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Age at Menopause
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="25"
                    max="65"
                    step="1"
                    value={formData.age_at_menopause || ''}
                    onChange={(e) => handleInputChange('age_at_menopause', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="49"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
                </div>
              </div>
            )}

            {/* HRT Use */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Hormone Replacement Therapy (HRT)
              </label>
              <select
                value={formData.hrt_use}
                onChange={(e) => handleInputChange('hrt_use', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Currently taking HRT)</option>
                <option value="past">Past HRT use</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Expandable Advanced Sections: Glucocorticoids, Nutrition, Secondary Causes, Fall Risk & Lifestyle */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                5. Glucocorticoids, Calcium/Vit D, Secondary Causes & Fall Risk
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Oral steroid exposure, Dietary mineral balance, Serum 25-OH Vitamin D, Fall history & Lifestyle
              </p>
            </div>
          </div>
          {showAdvanced ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {showAdvanced && (
          <div className="p-6 pt-2 border-t border-slate-100 dark:border-slate-700 space-y-6">
            {/* Glucocorticoids & Medication */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                A. Glucocorticoids & Current Bone Therapy
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Glucocorticoid Use */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Oral Glucocorticoid Therapy
                  </label>
                  <select
                    value={formData.glucocorticoid_use}
                    onChange={(e) => handleInputChange('glucocorticoid_use', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No oral steroid exposure</option>
                    <option value="yes">Yes (Prednisone / Corticosteroids)</option>
                  </select>
                </div>

                {/* Duration */}
                {formData.glucocorticoid_use === 'yes' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Steroid Exposure Duration
                    </label>
                    <select
                      value={formData.steroid_duration}
                      onChange={(e) => handleInputChange('steroid_duration', e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value="<3 months">&lt; 3 months</option>
                      <option value="3-6 months">3 – 6 months</option>
                      <option value="> 6 months">&gt; 6 months (High Risk)</option>
                    </select>
                  </div>
                )}

                {/* Osteoporosis Medication */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Current Osteoporosis Medication
                  </label>
                  <select
                    value={formData.current_osteoporosis_meds}
                    onChange={(e) => handleInputChange('current_osteoporosis_meds', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="bisphosphonate">Bisphosphonate (Alendronate/Zoledronic)</option>
                    <option value="denosumab">Denosumab (Prolia)</option>
                    <option value="anabolic">Anabolic (Teriparatide/Romosozumab)</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Calcium & Vitamin D Nutrition */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                B. Calcium, Vitamin D & Laboratory Biomarkers
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Daily Calcium */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Daily Dietary Calcium
                    </label>
                    <span className="text-[10px] text-slate-400">Rec: 1000 - 1200 mg/d</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="100"
                      max="2500"
                      step="50"
                      value={formData.calcium_intake || ''}
                      onChange={(e) => handleInputChange('calcium_intake', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="450"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">mg/d</span>
                  </div>
                </div>

                {/* Daily Vitamin D */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Daily Vitamin D Intake
                    </label>
                    <span className="text-[10px] text-slate-400">Rec: 600 - 800 IU/d</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="4000"
                      step="50"
                      value={formData.vitamin_d_intake || ''}
                      onChange={(e) => handleInputChange('vitamin_d_intake', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="200"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">IU/d</span>
                  </div>
                </div>

                {/* Serum 25-OH Vitamin D */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Serum 25-OH Vitamin D
                    </label>
                    <span className="text-[10px] text-slate-400">Optimal: &gt; 30 ng/mL</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="5"
                      max="120"
                      step="0.5"
                      value={formData.serum_vitamin_d || ''}
                      onChange={(e) => handleInputChange('serum_vitamin_d', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="14.0"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">ng/mL</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fall Risk, Height Loss & Lifestyle */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                C. Fall Risk, Height Loss & Lifestyle Habits
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {/* Fall History */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    History of Falls (Last 12 Months)
                  </label>
                  <select
                    value={formData.history_of_falls}
                    onChange={(e) => handleInputChange('history_of_falls', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No falls</option>
                    <option value="yes">Yes (1 or more falls)</option>
                  </select>
                </div>

                {/* Height Loss */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Historical Height Loss
                  </label>
                  <select
                    value={formData.height_loss}
                    onChange={(e) => handleInputChange('height_loss', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no_height_loss">No known height loss</option>
                    <option value="< 2 cm">&lt; 2 cm</option>
                    <option value="2-4 cm">2 – 4 cm</option>
                    <option value="> 4 cm">&gt; 4 cm (Vertebral Fracture Clue)</option>
                  </select>
                </div>

                {/* Weight-Bearing Exercise */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Weight-Bearing Exercise
                  </label>
                  <select
                    value={formData.weight_bearing_exercise}
                    onChange={(e) => handleInputChange('weight_bearing_exercise', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="none">None / Sedentary</option>
                    <option value="<1 day/week">&lt; 1 day/week</option>
                    <option value="1-2 days/week">1 – 2 days/week</option>
                    <option value="3-4 days/week">3 – 4 days/week</option>
                    <option value="5+ days/week">5+ days/week</option>
                  </select>
                </div>

                {/* Smoking */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Smoking Status
                  </label>
                  <select
                    value={formData.smoking_status}
                    onChange={(e) => handleInputChange('smoking_status', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="never">Never smoker</option>
                    <option value="former">Former smoker</option>
                    <option value="current">Current smoker</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white font-bold text-base shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing DXA Densitometry & Fracture Vectors...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute AI Risk Stratification (v1.1.0 Logistic Model)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
