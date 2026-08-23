import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  Heart,
  Info,
  ShieldAlert,
  Sparkles,
  Zap,
  Droplet,
  User,
  FlaskConical,
  Dna,
  Stethoscope,
  Pill,
  Brain,
  Users,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface ThyroidFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const ThyroidForm: React.FC<ThyroidFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Demographics & Anthropometrics
    age: 45,
    sex: 'female',
    gender: 'female',
    height_cm: 165,
    weight_kg: 68.0,
    bmi: 25.0,

    // Section 2: Core Thyroid Laboratory Tests
    tsh: 2.1,
    t3: 1.8,
    tt4: 100.0,
    t4: 100.0,
    free_t4: 1.2,
    t4u: 0.98,
    fti: 102.0,

    // Section 3: Thyroid Autoimmunity
    anti_tpo: 'negative',
    anti_tpo_value: 15,
    anti_tg: 'negative',

    // Section 4: Thyroid History & Physical Exam
    goitre: 'no',
    enlarged_goitre: 'no',
    thyroid_nodule: 'no',
    ultrasound_findings: 'normal',
    previous_thyroid_disease: 'no',
    previous_thyroid_condition: 'none',
    previous_thyroid_surgery: 'no',
    radioactive_iodine_treatment: 'no',
    query_hypothyroid: 'no',

    // Section 5: Medication
    on_thyroxine: 'no',
    currently_on_thyroxine: 'no',
    treatment_duration: 'none',
    treatment_adherence: 'none',

    // Section 6: Hypothyroidism Symptoms
    fatigue: 'none',
    unexplained_weight_gain: 'no',
    cold_intolerance: 'no',
    constipation: 'no',
    dry_skin: 'no',
    hair_thinning: 'no',
    muscle_weakness_cramps: 'no',
    low_energy_sleepiness: 'none',
    difficulty_concentrating: 'no',

    // Section 7: Family History & Women's Health
    family_history_thyroid: 'no',
    family_thyroid_condition: 'none',
    family_history_autoimmune: 'no',
    pregnancy_status: 'not_pregnant',
    menstrual_changes: 'no',

    // Section 8: Advanced Metabolic & Modifiers
    relevant_medications: 'none',
    iodine_nutritional_risk: 'no_concern',
    systolic_bp: 120,
    diastolic_bp: 80,
    heart_rate: 72,
    total_cholesterol: 190,
  });

  // Expandable sections state
  const [showAdvanced, setShowAdvanced] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // Auto-calculate BMI
  const heightM = Number(formData.height_cm) > 0 ? Number(formData.height_cm) / 100 : 0;
  const weightKg = Number(formData.weight_kg);
  const calculatedBMI = heightM > 0 && weightKg > 0 ? +(weightKg / (heightM * heightM)).toFixed(1) : null;

  // Auto-calculate FTI (Free Thyroxine Index = TT4 / T4U)
  const tt4Val = Number(formData.tt4);
  const t4uVal = Number(formData.t4u);
  const calculatedFTI = tt4Val > 0 && t4uVal > 0 ? +(tt4Val / t4uVal).toFixed(1) : null;

  useEffect(() => {
    if (calculatedBMI && calculatedBMI !== formData.bmi) {
      setFormData((prev) => ({ ...prev, bmi: calculatedBMI }));
    }
  }, [calculatedBMI]);

  useEffect(() => {
    if (calculatedFTI && !formData.ftiManual) {
      setFormData((prev) => ({ ...prev, fti: calculatedFTI }));
    }
  }, [calculatedFTI]);

  // Live Thyroid Pattern Interpretation
  const tshVal = Number(formData.tsh) || 0;
  const t4Val = Number(formData.tt4) || 0;
  const antiTpo = String(formData.anti_tpo || 'unknown').toLowerCase();

  let thyroidPattern: {
    title: string;
    description: string;
    color: string;
    bgColor: string;
    borderColor: string;
  };

  if (tshVal >= 10.0 || (tshVal > 4.5 && t4Val < 60)) {
    thyroidPattern = {
      title: 'Primary Overt Hypothyroid Pattern',
      description:
        'Laboratory pattern is compatible with overt primary hypothyroidism (markedly elevated TSH with reduced circulating thyroxine). Prompt clinical correlation advised.',
      color: 'text-rose-700 dark:text-rose-400',
      bgColor: 'bg-rose-50 dark:bg-rose-950/30',
      borderColor: 'border-rose-300 dark:border-rose-800',
    };
  } else if (tshVal > 4.5 && t4Val >= 60) {
    thyroidPattern = {
      title: 'Subclinical Hypothyroid Pattern',
      description:
        'Laboratory pattern shows mild TSH elevation with compensated normal thyroxine levels. Often warrants monitoring and antibody evaluation.',
      color: 'text-amber-700 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-950/30',
      borderColor: 'border-amber-300 dark:border-amber-800',
    };
  } else if (tshVal < 0.45) {
    thyroidPattern = {
      title: 'Suppressed TSH / Hyperthyroid Pattern',
      description:
        'Laboratory pattern shows suppressed TSH secretion, compatible with autonomous thyroid hyperfunction or excessive thyroxine intake.',
      color: 'text-indigo-700 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-950/30',
      borderColor: 'border-indigo-300 dark:border-indigo-800',
    };
  } else {
    thyroidPattern = {
      title: 'Euthyroid Reference Pattern',
      description:
        'Laboratory values conform to baseline physiological reference ranges (TSH 0.45 - 4.50 mIU/L, TT4 60 - 150 nmol/L).',
      color: 'text-emerald-700 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
      borderColor: 'border-emerald-300 dark:border-emerald-800',
    };
  }

  // Critical Alert: TSH >= 20 or severe clinical hypothyroid
  const isSevereHypoEmergency = tshVal >= 20.0 || (tshVal > 10.0 && t4Val < 40);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'sex') {
        next.gender = value;
      }
      if (field === 'tt4') {
        next.t4 = value;
      }
      if (field === 'goitre') {
        next.enlarged_goitre = value;
      }
      if (field === 'on_thyroxine') {
        next.currently_on_thyroxine = value;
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

  const thyroidPresets = SAMPLE_PRESETS['thyroid'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
                Endocrine & Metabolic AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.4.0 Random Forest
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Primary Hypothyroidism Risk Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Garvan Institute Thyroid Disease Dataset (UCI ML Repository) • 10 Model Features & 30+ Clinical Parameters
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {thyroidPresets.map((preset) => {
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
                      ? 'border-teal-500 ring-2 ring-teal-500/20 bg-teal-50/50 dark:bg-teal-950/30'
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

      {/* Critical Emergency Banner (Severe Overt Hypothyroidism) */}
      {isSevereHypoEmergency && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-500/80 rounded-2xl p-5 shadow-sm animate-pulse">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                Marked TSH Elevation Detected (TSH ≥ 20 mIU/L or Severe Hypothyroid Pattern)
              </h4>
              <p className="text-xs text-rose-700 dark:text-rose-300 mt-1 leading-relaxed">
                Critical primary thyroid deficiency detected (Current TSH: {tshVal.toFixed(2)} mIU/L). Prompt clinical evaluation by an endocrinologist is strongly indicated for thyroid hormone replacement and myxedema prevention.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Live Pattern Interpretation Banner */}
      <div className={`p-4 rounded-xl border ${thyroidPattern.borderColor} ${thyroidPattern.bgColor}`}>
        <div className="flex items-start gap-3">
          <Activity className={`w-5 h-5 ${thyroidPattern.color} flex-shrink-0 mt-0.5`} />
          <div className="flex-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className={`text-xs font-bold uppercase tracking-wider ${thyroidPattern.color}`}>
                Live Pattern Stratification: {thyroidPattern.title}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                TSH: {tshVal.toFixed(2)} mIU/L | TT4: {t4Val} nmol/L | FTI: {formData.fti || '—'}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
              {thyroidPattern.description}
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: 👤 Patient Information & Anthropometrics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Patient Demographics & Anthropometrics
          </h3>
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
                min="15"
                max="105"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
          </div>

          {/* Sex / Gender */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sex / Gender <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.sex}
              onChange={(e) => handleInputChange('sex', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="female">Female (Higher autoimmune prevalence)</option>
              <option value="male">Male</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          {/* Standing Height */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Standing Height (Optional)
            </label>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="272"
                step="0.5"
                value={formData.height_cm || ''}
                onChange={(e) => handleInputChange('height_cm', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="165"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">cm</span>
            </div>
          </div>

          {/* Body Weight */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Body Weight (Optional)
            </label>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="650"
                step="0.5"
                value={formData.weight_kg || ''}
                onChange={(e) => handleInputChange('weight_kg', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="68.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>
        </div>

        {/* Live Auto-Calculated BMI Banner */}
        {calculatedBMI && (
          <div className="mt-4 p-3 rounded-xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span className="text-xs font-bold text-teal-900 dark:text-teal-200">
                Auto-Calculated Body Mass Index (BMI):
              </span>
              <span className="text-xs font-extrabold text-teal-700 dark:text-teal-300">
                {calculatedBMI} kg/m²
              </span>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                calculatedBMI >= 30
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                  : calculatedBMI >= 25
                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
              }`}
            >
              {calculatedBMI >= 30 ? 'Obesity Range' : calculatedBMI >= 25 ? 'Overweight Range' : 'Normal Weight'}
            </span>
          </div>
        )}
      </div>

      {/* Section 2: 🧪 Core Thyroid Laboratory Tests */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Core Thyroid Hormone Laboratory Panel
            </h3>
          </div>
          <span className="text-xs text-slate-400">Exact Clinical Reference Ranges</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {/* TSH */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Thyroid Stimulating Hormone (TSH) <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-semibold text-slate-400">Normal: 0.45 - 4.50</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0.01"
                max="100.0"
                step="0.01"
                required
                value={formData.tsh}
                onChange={(e) => handleInputChange('tsh', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mIU/L</span>
            </div>
          </div>

          {/* Total Thyroxine (TT4) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Total Thyroxine (TT4 / Total T4) <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-semibold text-slate-400">Normal: 60 - 150</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="300"
                step="1"
                required
                value={formData.tt4}
                onChange={(e) => handleInputChange('tt4', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">nmol/L</span>
            </div>
          </div>

          {/* Triiodothyronine (T3) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Triiodothyronine (Total T3) <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-semibold text-slate-400">Normal: 1.2 - 3.1</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                max="10.0"
                step="0.05"
                required
                value={formData.t3}
                onChange={(e) => handleInputChange('t3', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">nmol/L</span>
            </div>
          </div>

          {/* Free Thyroxine (Free T4 / FT4) - High Priority */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Free Thyroxine (FT4) <span className="text-teal-600 dark:text-teal-400 text-[10px]">(High Priority)</span>
              </label>
              <span className="text-[10px] font-semibold text-slate-400">Normal: 0.8 - 1.8</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                max="8.0"
                step="0.05"
                value={formData.free_t4 || ''}
                onChange={(e) => handleInputChange('free_t4', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="1.2"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">ng/dL</span>
            </div>
          </div>

          {/* T4 Uptake Ratio */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                T4 Uptake (T4U)
              </label>
              <span className="text-[10px] font-semibold text-slate-400">Normal: 0.80 - 1.20</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0.4"
                max="2.5"
                step="0.01"
                value={formData.t4u || ''}
                onChange={(e) => handleInputChange('t4u', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="0.98"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">ratio</span>
            </div>
          </div>

          {/* Free Thyroxine Index (FTI) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Free Thyroxine Index (FTI)
              </label>
              <span className="text-[10px] font-semibold text-slate-400">Normal: 70 - 140</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="300"
                step="0.5"
                value={formData.fti || ''}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, fti: Number(e.target.value), ftiManual: true }));
                }}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="102"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">index</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: 🧬 Thyroid Autoimmunity */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <Dna className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            3. Thyroid Autoimmunity & Antibody Panel
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Anti-TPO Antibody */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Anti-Thyroid Peroxidase (Anti-TPO)
            </label>
            <select
              value={formData.anti_tpo}
              onChange={(e) => handleInputChange('anti_tpo', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="negative">Negative (&lt; 35 IU/mL)</option>
              <option value="positive">Positive (Autoimmune / Hashimoto trait)</option>
              <option value="unknown">Unknown / Not Tested</option>
            </select>
          </div>

          {/* Quantitative Anti-TPO (Conditional) */}
          {formData.anti_tpo === 'positive' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Quantitative Anti-TPO Titer
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="2000"
                  step="1"
                  value={formData.anti_tpo_value || ''}
                  onChange={(e) => handleInputChange('anti_tpo_value', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  placeholder="380"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400">IU/mL</span>
              </div>
            </div>
          )}

          {/* Anti-Thyroglobulin (Anti-Tg) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Anti-Thyroglobulin Antibody (Anti-Tg)
            </label>
            <select
              value={formData.anti_tg}
              onChange={(e) => handleInputChange('anti_tg', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="negative">Negative (&lt; 115 IU/mL)</option>
              <option value="positive">Positive (Autoimmune Marker)</option>
              <option value="unknown">Unknown / Not Tested</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🩺 Thyroid History & Physical Examination */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <Stethoscope className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            4. Thyroid Physical Examination & History
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {/* Goitre Examination */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Enlarged Goitre Palpable <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.goitre}
              onChange={(e) => handleInputChange('goitre', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="no">No goitre (Normal gland)</option>
              <option value="mild">Mild palpable enlargement</option>
              <option value="moderate">Moderate visible enlargement</option>
              <option value="severe">Severe obstructive goitre</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Thyroid Nodule */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Thyroid Nodule Palpated
            </label>
            <select
              value={formData.thyroid_nodule}
              onChange={(e) => handleInputChange('thyroid_nodule', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="no">No nodule</option>
              <option value="yes">Yes, nodule detected</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Ultrasound Findings (Conditional) */}
          {formData.thyroid_nodule === 'yes' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Thyroid Ultrasound Finding
              </label>
              <select
                value={formData.ultrasound_findings}
                onChange={(e) => handleInputChange('ultrasound_findings', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="normal">Normal echotexture</option>
                <option value="solitary_nodule">Solitary nodule</option>
                <option value="multinodular">Multinodular goitre</option>
                <option value="heterogeneous">Heterogeneous thyroiditis (Hashimoto)</option>
                <option value="other">Other / Indeterminate</option>
              </select>
            </div>
          )}

          {/* Previous Thyroid Disease */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Previous Thyroid Disease Diagnosis
            </label>
            <select
              value={formData.previous_thyroid_disease}
              onChange={(e) => handleInputChange('previous_thyroid_disease', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="no">No previous diagnosis</option>
              <option value="hypothyroidism">Hypothyroidism</option>
              <option value="hyperthyroidism">Hyperthyroidism</option>
              <option value="thyroiditis">Thyroiditis (Subacute / Hashimoto)</option>
              <option value="nodule">Thyroid nodule</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Previous Surgery */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Previous Thyroid Surgery
            </label>
            <select
              value={formData.previous_thyroid_surgery}
              onChange={(e) => handleInputChange('previous_thyroid_surgery', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="no">No thyroid surgery</option>
              <option value="yes">Yes (Thyroidectomy / Lobectomy)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Radioactive Iodine */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Radioactive Iodine (RAI) Treatment
            </label>
            <select
              value={formData.radioactive_iodine_treatment}
              onChange={(e) => handleInputChange('radioactive_iodine_treatment', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="no">No RAI treatment</option>
              <option value="yes">Yes, received radioactive iodine</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 5: 💊 Thyroxine Medication */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <Pill className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            5. Thyroxine Medication Status
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Currently on thyroxine */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Currently Taking Thyroxine Medication <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.on_thyroxine}
              onChange={(e) => handleInputChange('on_thyroxine', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="no">No (Not taking levothyroxine)</option>
              <option value="yes">Yes (Currently taking levothyroxine)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Treatment Duration (Conditional) */}
          {formData.on_thyroxine === 'yes' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Treatment Duration
                </label>
                <select
                  value={formData.treatment_duration}
                  onChange={(e) => handleInputChange('treatment_duration', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="less_3_months">&lt; 3 months (Initiation phase)</option>
                  <option value="3_12_months">3 - 12 months</option>
                  <option value="1_5_years">1 - 5 years</option>
                  <option value="over_5_years">&gt; 5 years (Long-term replacement)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Treatment Adherence
                </label>
                <select
                  value={formData.treatment_adherence}
                  onChange={(e) => handleInputChange('treatment_adherence', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="regular">Regular daily compliance</option>
                  <option value="irregular">Irregular / missed doses</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            </>
          )}
        </div>

        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-3 italic">
          * Medical notice: MEDIPRED-X evaluates laboratory profiles and does not modify dosages or prescribe levothyroxine.
        </p>
      </div>

      {/* Expandable Advanced Clinical & Symptoms Sections */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                6. Hypothyroidism Symptoms, Family History & Modifiers
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Patient-reported signs, family history, cardiovascular markers & relevant medications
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
            {/* Hypothyroidism Symptoms Matrix */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Patient-Reported Clinical Symptoms
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* Fatigue */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Fatigue / Exhaustion
                  </label>
                  <select
                    value={formData.fatigue}
                    onChange={(e) => handleInputChange('fatigue', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="none">None</option>
                    <option value="mild">Mild</option>
                    <option value="moderate">Moderate</option>
                    <option value="severe">Severe</option>
                  </select>
                </div>

                {/* Cold Intolerance */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Cold Intolerance
                  </label>
                  <select
                    value={formData.cold_intolerance}
                    onChange={(e) => handleInputChange('cold_intolerance', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Unexplained Weight Gain */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Weight Gain (Unexplained)
                  </label>
                  <select
                    value={formData.unexplained_weight_gain}
                    onChange={(e) => handleInputChange('unexplained_weight_gain', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Dry Skin */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Dry / Coarse Skin
                  </label>
                  <select
                    value={formData.dry_skin}
                    onChange={(e) => handleInputChange('dry_skin', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Constipation */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Constipation
                  </label>
                  <select
                    value={formData.constipation}
                    onChange={(e) => handleInputChange('constipation', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Hair Thinning */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Hair Thinning / Loss
                  </label>
                  <select
                    value={formData.hair_thinning}
                    onChange={(e) => handleInputChange('hair_thinning', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Muscle Weakness / Cramps */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Muscle Weakness / Cramps
                  </label>
                  <select
                    value={formData.muscle_weakness_cramps}
                    onChange={(e) => handleInputChange('muscle_weakness_cramps', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Difficulty Concentrating */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Brain Fog / Low Focus
                  </label>
                  <select
                    value={formData.difficulty_concentrating}
                    onChange={(e) => handleInputChange('difficulty_concentrating', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Family History & Women's Health */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Family History & Women's Health
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Family History Thyroid */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Family History of Thyroid Disease
                  </label>
                  <select
                    value={formData.family_history_thyroid}
                    onChange={(e) => handleInputChange('family_history_thyroid', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes (Hypothyroid / Hashimoto / Graves)</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Autoimmune History */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Family History of Autoimmune Disease
                  </label>
                  <select
                    value={formData.family_history_autoimmune}
                    onChange={(e) => handleInputChange('family_history_autoimmune', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes (T1D, Celiac, Lupus, RA)</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Pregnancy Status (Female Only) */}
                {formData.sex === 'female' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Pregnancy / Postpartum Status
                    </label>
                    <select
                      value={formData.pregnancy_status}
                      onChange={(e) => handleInputChange('pregnancy_status', e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value="not_pregnant">Not pregnant</option>
                      <option value="pregnant">Currently pregnant</option>
                      <option value="postpartum">Postpartum (&lt; 12 months)</option>
                      <option value="unknown">Unknown</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Advanced Metabolic & Modifiers */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Cardiovascular Markers & Medication Modifiers
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* Relevant Medications */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Thyroid-Affecting Drugs
                  </label>
                  <select
                    value={formData.relevant_medications}
                    onChange={(e) => handleInputChange('relevant_medications', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="none">None</option>
                    <option value="amiodarone">Amiodarone</option>
                    <option value="lithium">Lithium</option>
                    <option value="other">Other agent</option>
                  </select>
                </div>

                {/* Resting Heart Rate */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Resting Heart Rate
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="40"
                      max="150"
                      step="1"
                      value={formData.heart_rate || ''}
                      onChange={(e) => handleInputChange('heart_rate', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="72"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">bpm</span>
                  </div>
                </div>

                {/* Systolic BP */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Systolic Blood Pressure
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="70"
                      max="220"
                      step="1"
                      value={formData.systolic_bp || ''}
                      onChange={(e) => handleInputChange('systolic_bp', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="120"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">mmHg</span>
                  </div>
                </div>

                {/* Total Serum Cholesterol */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Total Cholesterol
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="90"
                      max="450"
                      step="1"
                      value={formData.total_cholesterol || ''}
                      onChange={(e) => handleInputChange('total_cholesterol', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="190"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">mg/dL</span>
                  </div>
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
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold text-base shadow-lg shadow-teal-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Thyroid Functional Axis & Autoimmunity...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute AI Risk Stratification (v1.4.0 Random Forest)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
