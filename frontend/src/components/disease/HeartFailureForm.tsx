import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Heart,
  Activity,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Play,
  ShieldAlert,
  Droplet,
  Stethoscope,
  Info,
  Pill,
  Flame,
  Scale,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS, SamplePreset } from './SampleDataPresets';

interface HeartFailureFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const HeartFailureForm: React.FC<HeartFailureFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      age: 62,
      sex: 'male',
      height_cm: 172,
      weight_kg: 78.0,
      ejection_fraction: 42,
      resting_heart_rate: 76,
      cardiac_rhythm: 'normal_sinus',
      systolic_bp: 130,
      diastolic_bp: 82,
      high_blood_pressure: 'yes',
      serum_creatinine: 1.2,
      serum_sodium: 137,
      creatinine_phosphokinase: 280,
      platelets: 250000,
      serum_potassium: 4.4,
      bun: 20,
      hemoglobin: 13.5,
      bnp_level: 350,
      egfr: 65,
      anaemia: 'no',
      diabetes: 'no',
      diabetes_status: 'no',
      previous_heart_attack: 'no',
      coronary_artery_disease: 'no',
      previous_hf_hospitalization: 'no',
      num_hospitalizations: 0,
      chronic_kidney_disease: 'no',
      nyha_class: 'Class II',
      shortness_of_breath: 'mild',
      fatigue: 'mild',
      leg_ankle_swelling: 'no',
      orthopnea: 'no',
      reduced_exercise_tolerance: 'mild',
      rapid_weight_gain: 'no',
      hf_medication_status: 'taking_medication',
      smoking: 'never',
      smoking_status: 'never',
      cigarettes_per_day: 0,
      smoking_years: 0,
      physical_activity: 'moderate',
      exercise_days: 3,
      alcohol_consumption: 'occasional',
      sleep_duration: 7.0,
      time_days: 130,
    },
  });

  const presets: SamplePreset[] = SAMPLE_PRESETS['heart_failure'] || [];

  // Watched values for dynamic reactions
  const watchHeight = watch('height_cm');
  const watchWeight = watch('weight_kg');
  const watchEF = watch('ejection_fraction');
  const watchSmoking = watch('smoking');
  const watchHospitalization = watch('previous_hf_hospitalization');
  const watchCKD = watch('chronic_kidney_disease');
  const watchCreatinine = watch('serum_creatinine');
  const watchSodium = watch('serum_sodium');
  const watchCPK = watch('creatinine_phosphokinase');
  const watchOrthopnea = watch('orthopnea');
  const watchSOB = watch('shortness_of_breath');

  // Auto-calculated BMI
  const calculatedBMI =
    watchHeight && watchWeight && watchHeight > 0
      ? Number((watchWeight / Math.pow(watchHeight / 100, 2)).toFixed(1))
      : 26.4;

  // LVEF Classification Visual Helper
  const getLVEFCategory = (ef: number) => {
    if (!ef || ef < 40) {
      return {
        label: 'Reduced EF (HFrEF <40%)',
        description: 'Significant systolic pump failure requiring guideline-directed medical therapy.',
        color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200 dark:border-rose-800',
        badge: 'HFrEF',
      };
    }
    if (ef < 50) {
      return {
        label: 'Mildly Reduced EF (HFmrEF 40–49%)',
        description: 'Intermediate systolic contractility requiring cardiorenal monitoring.',
        color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        badge: 'HFmrEF',
      };
    }
    return {
      label: 'Preserved EF (HFpEF ≥50%)',
      description: 'Preserved systolic pump capacity with potential diastolic stiffening.',
      color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      badge: 'HFpEF',
    };
  };

  const lvefCat = getLVEFCategory(Number(watchEF) || 45);

  // Severe Decompensation Alert Trigger
  const isSevereDecompensation =
    (watchEF && watchEF < 28) ||
    (watchCreatinine && watchCreatinine >= 2.5) ||
    (watchSodium && watchSodium < 130) ||
    (watchOrthopnea === 'yes' && watchSOB === 'severe');

  const handleApplyPreset = (preset: SamplePreset) => {
    setActivePreset(preset.name);
    Object.entries(preset.values).forEach(([key, val]) => {
      setValue(key as any, val);
    });
  };

  const handleFormSubmit = (data: any) => {
    const payload = {
      ...data,
      bmi: calculatedBMI,
      // Map aliases for model compatibility
      high_blood_pressure: data.high_blood_pressure || (data.systolic_bp >= 140 ? 'yes' : 'no'),
      diabetes: data.diabetes || (data.diabetes_status !== 'no' ? 'yes' : 'no'),
      smoking: data.smoking || (data.smoking_status === 'current' ? 'yes' : 'no'),
    };
    onSubmit(payload);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-8">
      {/* 1-Click Demo Presets Bar */}
      {presets.length > 0 && (
        <div className="p-4 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800/80 space-y-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-900 dark:text-cyan-200">
              Demo Presets (For Live Demonstration & Viva Evaluation)
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {presets.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                  activePreset === p.name
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-400'
                }`}
              >
                <span>{p.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                    p.expectedRisk === 'HIGH'
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      : p.expectedRisk === 'MODERATE'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}
                >
                  {p.expectedRisk} RISK
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Emergency Acute Cardiac Decompensation Warning Notice */}
      {isSevereDecompensation && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-start gap-3 animate-pulse">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed space-y-1">
            <strong className="font-bold block uppercase tracking-wider text-rose-800 dark:text-rose-300">
              Urgent Clinical Alert: Severe Cardiorenal Decompensation Signs
            </strong>
            <p>
              Reported values indicate severe systolic depression (LVEF &lt; 28%), advanced cardiorenal impairment (Creatinine &ge; 2.5 mg/dL), or acute hyponatremia (&lt; 130 mEq/L). If experiencing crushing chest pressure, severe orthopnea, or syncope, seek emergency hospital cardiology care immediately.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
        {/* ========================================================================= */}
        {/* SECTION 1: PATIENT INFORMATION & ANTHROPOMETRICS */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold text-xs">
              1
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Patient Demographics & Body Composition
              </h3>
              <p className="text-[11px] text-slate-400">Baseline age, biological sex, and derived BMI</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Age */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Patient Age *</span>
                <span className="text-[10px] text-slate-400 font-normal">years</span>
              </label>
              <input
                type="number"
                min="18"
                max="105"
                {...register('age', { required: 'Age is required', min: 18, max: 105, valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              />
              {errors.age && <p className="text-[10px] text-rose-500">{errors.age.message as string}</p>}
            </div>

            {/* Sex */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Biological Sex *
              </label>
              <select
                {...register('sex', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Prefer not to say</option>
              </select>
            </div>

            {/* Height */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Height</span>
                <span className="text-[10px] text-slate-400 font-normal">cm</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="50"
                max="272"
                placeholder="172"
                {...register('height_cm', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* Weight */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Weight</span>
                <span className="text-[10px] text-slate-400 font-normal">kg</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="10"
                max="650"
                placeholder="78.0"
                {...register('weight_kg', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          {/* Auto-Calculated BMI Banner */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-cyan-600" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">Auto-Calculated BMI:</span>
              <span className="font-bold text-slate-900 dark:text-white font-mono">{calculatedBMI} kg/m²</span>
            </div>
            <span className="text-[10px] text-slate-400">BMI = Weight / (Height/100)²</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 2: CARDIAC FUNCTION & HEMODYNAMICS */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs">
              2
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Cardiac Function & Hemodynamics
              </h3>
              <p className="text-[11px] text-slate-400">Left ventricular systolic contractility and rhythm monitoring</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* LVEF */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Left Ventricular Ejection Fraction (LVEF) *</span>
                <span className="text-[10px] text-rose-600 font-bold">%</span>
              </label>
              <input
                type="number"
                min="10"
                max="80"
                {...register('ejection_fraction', { required: 'LVEF is required', min: 10, max: 80, valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal Range: 50% – 70%</span>
            </div>

            {/* Resting Heart Rate */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Resting Heart Rate</span>
                <span className="text-[10px] text-slate-400 font-normal">bpm</span>
              </label>
              <input
                type="number"
                min="40"
                max="180"
                placeholder="75"
                {...register('resting_heart_rate', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 60 – 100 bpm</span>
            </div>

            {/* Cardiac Rhythm */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Cardiac Rhythm (ECG)
              </label>
              <select
                {...register('cardiac_rhythm')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              >
                <option value="normal_sinus">Normal sinus rhythm</option>
                <option value="atrial_fibrillation">Atrial fibrillation (AFib)</option>
                <option value="other_arrhythmia">Other arrhythmia</option>
                <option value="unknown">Unknown / Not available</option>
              </select>
            </div>

            {/* High Blood Pressure */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                High Blood Pressure (Hypertension) *
              </label>
              <select
                {...register('high_blood_pressure', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Systolic BP */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Systolic BP (Optional)</span>
                <span className="text-[10px] text-slate-400 font-normal">mmHg</span>
              </label>
              <input
                type="number"
                min="70"
                max="240"
                placeholder="125"
                {...register('systolic_bp', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Diastolic BP */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Diastolic BP (Optional)</span>
                <span className="text-[10px] text-slate-400 font-normal">mmHg</span>
              </label>
              <input
                type="number"
                min="40"
                max="150"
                placeholder="80"
                {...register('diastolic_bp', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Dynamic LVEF Phenotype Interpretation Card */}
          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${lvefCat.color}`}>
            <Heart className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed space-y-0.5">
              <div className="flex items-center gap-2">
                <strong className="font-bold">{lvefCat.label}</strong>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-white/60 dark:bg-black/30 font-extrabold">
                  {lvefCat.badge}
                </span>
              </div>
              <p className="opacity-90">{lvefCat.description}</p>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 3: ESSENTIAL LABORATORY BIOMARKERS */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs">
                3
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Essential Serum & Enzymatic Biomarkers
                </h3>
                <p className="text-[11px] text-slate-400">Cardiorenal filtration, sodium balance, and myocardial cellular enzymes</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              UCI Benchmark Labs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Serum Creatinine */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Serum Creatinine *</span>
                <span className="text-[10px] text-purple-600 font-bold">mg/dL</span>
              </label>
              <input
                type="number"
                step="0.05"
                min="0.4"
                max="12.0"
                {...register('serum_creatinine', { required: 'Serum creatinine is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 0.7 – 1.2 mg/dL</span>
            </div>

            {/* Serum Sodium */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Serum Sodium *</span>
                <span className="text-[10px] text-purple-600 font-bold">mEq/L</span>
              </label>
              <input
                type="number"
                step="1"
                min="105"
                max="160"
                {...register('serum_sodium', { required: 'Serum sodium is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 135 – 145 mEq/L</span>
            </div>

            {/* CPK Enzyme */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>CPK Enzyme Level *</span>
                <span className="text-[10px] text-purple-600 font-bold">mcg/L</span>
              </label>
              <input
                type="number"
                step="1"
                min="20"
                max="8000"
                {...register('creatinine_phosphokinase', { required: 'CPK level is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 10 – 120 mcg/L</span>
            </div>

            {/* Platelet Count */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Platelet Count *</span>
                <span className="text-[10px] text-purple-600 font-bold">kilo-plt/mL</span>
              </label>
              <input
                type="number"
                step="1000"
                min="25000"
                max="900000"
                {...register('platelets', { required: 'Platelets is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 150k – 450k</span>
            </div>

            {/* Serum Potassium (Optional) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Serum Potassium</span>
                <span className="text-[10px] text-slate-400 font-normal">mEq/L</span>
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="4.2"
                {...register('serum_potassium', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* BUN (Optional) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Blood Urea Nitrogen (BUN)</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="18"
                {...register('bun', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Hemoglobin (Optional) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Hemoglobin (Hb)</span>
                <span className="text-[10px] text-slate-400 font-normal">g/dL</span>
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="13.5"
                {...register('hemoglobin', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* BNP / NT-proBNP (Optional) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>BNP / NT-proBNP</span>
                <span className="text-[10px] text-slate-400 font-normal">pg/mL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="350"
                {...register('bnp_level', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 4: MEDICAL HISTORY & COMORBIDITIES */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
              4
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Medical & Comorbidity History
              </h3>
              <p className="text-[11px] text-slate-400">Anaemia, diabetes, previous coronary events, and hospitalizations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Anaemia */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Anaemia Diagnosis *
              </label>
              <select
                {...register('anaemia', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Diagnosed Anaemia)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Diabetes Diagnosis */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Diabetes Status *
              </label>
              <select
                {...register('diabetes_status', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No diabetes</option>
                <option value="prediabetes">Prediabetes</option>
                <option value="type2">Type 2 diabetes</option>
                <option value="type1">Type 1 diabetes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Previous Heart Attack */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Previous Heart Attack (MI)
              </label>
              <select
                {...register('previous_heart_attack')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Prior Myocardial Infarction)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Coronary Artery Disease */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Coronary Artery Disease (CAD)
              </label>
              <select
                {...register('coronary_artery_disease')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Previous HF Hospitalization */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Previous HF Hospitalization
              </label>
              <select
                {...register('previous_hf_hospitalization')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Conditional Number of Hospitalizations */}
            {watchHospitalization === 'yes' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Number of Past Hospitalizations
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  placeholder="1"
                  {...register('num_hospitalizations', { valueAsNumber: true })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {/* Chronic Kidney Disease */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Chronic Kidney Disease (CKD)
              </label>
              <select
                {...register('chronic_kidney_disease')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 5: SYMPTOMS & NYHA FUNCTIONAL STATUS */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
              5
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Symptoms & NYHA Functional Limitation
              </h3>
              <p className="text-[11px] text-slate-400">Patient-reported clinical symptoms and New York Heart Association class</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* NYHA Class */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                NYHA Functional Class
              </label>
              <select
                {...register('nyha_class')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="Class I">Class I (No limitation in physical activity)</option>
                <option value="Class II">Class II (Slight limitation; comfortable at rest)</option>
                <option value="Class III">Class III (Marked limitation; ordinary activity causes SOB)</option>
                <option value="Class IV">Class IV (Severe limitation; symptoms at rest)</option>
                <option value="unknown">Unknown / Not evaluated</option>
              </select>
            </div>

            {/* Shortness of Breath */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Shortness of Breath (Dyspnea)
              </label>
              <select
                {...register('shortness_of_breath')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No</option>
                <option value="mild">Mild (Only during heavy exertion)</option>
                <option value="moderate">Moderate (Walking flat ground)</option>
                <option value="severe">Severe (At rest or minimal effort)</option>
              </select>
            </div>

            {/* Fatigue */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Fatigue / Exercise Exhaustion
              </label>
              <select
                {...register('fatigue')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No</option>
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe / Debilitating</option>
              </select>
            </div>

            {/* Leg / Ankle Swelling */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Peripheral Edema (Leg/Ankle Swelling)
              </label>
              <select
                {...register('leg_ankle_swelling')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No swelling</option>
                <option value="mild">Mild (Evening dependent swelling)</option>
                <option value="moderate">Moderate (Pitting ankle edema)</option>
                <option value="severe">Severe (Extending up to thighs/ascites)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Orthopnea */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Orthopnea (Breathing Difficulty Lying Flat)
              </label>
              <select
                {...register('orthopnea')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No (Sleeps flat comfortably)</option>
                <option value="yes">Yes (Requires multiple pillows / sits up)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Rapid Weight Gain */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Rapid Weight Gain (&gt;2kg in 2-3 days)
              </label>
              <select
                {...register('rapid_weight_gain')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No (Stable weight)</option>
                <option value="yes">Yes (Fluid retention suspected)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 6: CURRENT TREATMENT & MEDICATIONS (INFORMATIONAL) */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                6
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Current Heart Failure Medication Status
                </h3>
                <p className="text-[11px] text-slate-400">Contextual clinical information (For risk assessment only)</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Informational
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                HF Medication Regimen
              </label>
              <select
                {...register('hf_medication_status')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
              >
                <option value="none">None / Not taking cardiac medications</option>
                <option value="taking_medication">Currently taking GDMT medications (e.g. Beta-blocker, ACEi/ARNI, MRA, SGLT2i)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs flex items-start gap-2.5">
              <Pill className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <strong>Medical Notice:</strong> MEDIPRED-X provides predictive survival and decompensation risk stratification. It does <em>not</em> prescribe, modify, or discontinue any pharmaceutical treatments.
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 7: SMOKING & LIFESTYLE */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-xs">
              7
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Smoking & Lifestyle Behaviors
              </h3>
              <p className="text-[11px] text-slate-400">Tobacco history, physical exercise frequency, and sleep</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Smoking Status */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Smoking History *
              </label>
              <select
                {...register('smoking', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="never">Never smoked</option>
                <option value="former">Former smoker</option>
                <option value="current">Current smoker</option>
              </select>
            </div>

            {/* Conditional Cigarettes */}
            {(watchSmoking === 'current' || watchSmoking === 'former') && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span>Cigarettes/day</span>
                    <span className="text-[10px] text-slate-400">cigs</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="80"
                    placeholder="15"
                    {...register('cigarettes_per_day', { valueAsNumber: true })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span>Years Smoked</span>
                    <span className="text-[10px] text-slate-400">years</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="65"
                    placeholder="10"
                    {...register('smoking_years', { valueAsNumber: true })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </>
            )}

            {/* Physical Activity */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Physical Activity Level
              </label>
              <select
                {...register('physical_activity')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="very_low">Very low (Sedentary)</option>
                <option value="low">Low (1–2 days/week)</option>
                <option value="moderate">Moderate (3–4 days/week)</option>
                <option value="high">High (5+ days/week)</option>
              </select>
            </div>

            {/* Alcohol Consumption */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Alcohol Intake
              </label>
              <select
                {...register('alcohol_consumption')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="none">None</option>
                <option value="occasional">Occasional</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
            </div>

            {/* Sleep Duration */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Sleep Duration</span>
                <span className="text-[10px] text-slate-400">hours/night</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="3"
                max="14"
                placeholder="7.0"
                {...register('sleep_duration', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
        </div>

        {/* Submit & Reset Controls */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              reset();
              setActivePreset(null);
            }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Parameters
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-700 hover:to-red-600 text-white text-xs font-bold shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Execute AI Risk Stratification</span>
          </button>
        </div>
      </form>
    </div>
  );
};
