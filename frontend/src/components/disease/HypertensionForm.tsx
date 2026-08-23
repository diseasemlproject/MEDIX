import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  User,
  HeartPulse,
  FlaskConical,
  Activity,
  Flame,
  HelpCircle,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Play,
  CheckCircle2,
  Info,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS, SamplePreset } from './SampleDataPresets';

interface HypertensionFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const HypertensionForm: React.FC<HypertensionFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('all');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      age: 48,
      sex: 'male',
      height_cm: 172,
      weight_kg: 76.5,
      systolic_bp: 128,
      diastolic_bp: 82,
      bp_measurement_type: 'clinic',
      previous_diagnosis: 'no',
      bp_medication: 'no',
      fasting_glucose: 98,
      cholesterol: 195,
      hba1c: 5.4,
      hdl_cholesterol: 48,
      ldl_cholesterol: 115,
      triglycerides: 140,
      serum_creatinine: 0.95,
      egfr: 95,
      diabetes_status: 'no',
      kidney_disease: 'no',
      previous_cvd: 'no',
      previous_stroke: 'no',
      family_history: 'yes',
      smoking_status: 'never',
      cigarettes_per_day: 0,
      smoking_years: 0,
      alcohol_consumption: 'occasional',
      weekly_exercise: '3-4',
      sleep_duration: 7.0,
      sleep_apnea: 'no',
      stress_level: 'moderate',
      high_salt_diet: 'no',
    },
  });

  const presets: SamplePreset[] = SAMPLE_PRESETS['hypertension'] || [];

  // Watched values for auto-calculations & conditional UI
  const watchHeight = watch('height_cm');
  const watchWeight = watch('weight_kg');
  const watchSBP = watch('systolic_bp');
  const watchDBP = watch('diastolic_bp');
  const watchSmoking = watch('smoking_status');

  // Derived BMI
  const calculatedBMI =
    watchHeight && watchWeight && watchHeight > 0
      ? Number((watchWeight / Math.pow(watchHeight / 100, 2)).toFixed(1))
      : 24.5;

  // Derived Pulse Pressure
  const calculatedPulsePressure =
    watchSBP && watchDBP ? Math.max(0, watchSBP - watchDBP) : 40;

  // Is Hypertensive Emergency / Crisis?
  const isHypertensiveCrisis = (watchSBP && watchSBP >= 180) || (watchDBP && watchDBP >= 120);

  // BMI Category Helper
  const getBmiCategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' };
    if (bmi < 25.0) return { label: 'Normal Weight', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' };
    if (bmi < 30.0) return { label: 'Overweight', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' };
    return { label: 'Obesity Class', color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' };
  };

  const bmiCat = getBmiCategory(calculatedBMI);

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
      pulse_pressure: calculatedPulsePressure,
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

      {/* Hypertensive Crisis Warning Banner */}
      {isHypertensiveCrisis && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-start gap-3 animate-pulse">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <strong className="font-bold block">Clinical Warning: Severe Blood Pressure Elevation</strong>
            Recorded reading exceeds 180 mmHg systolic or 120 mmHg diastolic (Stage 3 / Hypertensive Crisis range). Immediate medical attention or emergency evaluation is advised.
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
        {/* ========================================================================= */}
        {/* SECTION A: PERSONAL INFORMATION */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold text-xs">
              A
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Personal & Anthropometric Information
              </h3>
              <p className="text-[11px] text-slate-400">Core patient demographics and body metrics</p>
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
                <span>Height *</span>
                <span className="text-[10px] text-slate-400 font-normal">cm</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="50"
                max="272"
                {...register('height_cm', { required: 'Height is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* Weight */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Weight *</span>
                <span className="text-[10px] text-slate-400 font-normal">kg</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="10"
                max="650"
                {...register('weight_kg', { required: 'Weight is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          {/* Auto-Calculated BMI Banner */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-600" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Calculated BMI (Weight / Height²):
              </span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white font-mono">
                {calculatedBMI} kg/m²
              </span>
            </div>
            <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${bmiCat.color}`}>
              {bmiCat.label}
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION B: BLOOD PRESSURE & HEMODYNAMICS */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs">
              B
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Blood Pressure & Hemodynamics
              </h3>
              <p className="text-[11px] text-slate-400">Systolic/Diastolic readings and diagnosis history</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Systolic BP */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Systolic Blood Pressure (SBP) *</span>
                <span className="text-[10px] text-slate-400 font-normal">mmHg</span>
              </label>
              <input
                type="number"
                min="70"
                max="240"
                {...register('systolic_bp', { required: 'Systolic BP is required', min: 70, max: 240, valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal reference: &lt; 120 mmHg</span>
            </div>

            {/* Diastolic BP */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Diastolic Blood Pressure (DBP) *</span>
                <span className="text-[10px] text-slate-400 font-normal">mmHg</span>
              </label>
              <input
                type="number"
                min="40"
                max="150"
                {...register('diastolic_bp', { required: 'Diastolic BP is required', min: 40, max: 150, valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal reference: &lt; 80 mmHg</span>
            </div>

            {/* BP Measurement Type */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Measurement Setting
              </label>
              <select
                {...register('bp_measurement_type')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              >
                <option value="clinic">Clinic / Office Reading</option>
                <option value="home">Home Monitor Reading</option>
                <option value="average">Multiple Readings Average</option>
              </select>
            </div>

            {/* Previous Diagnosis */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Prior Hypertension Diagnosis
              </label>
              <select
                {...register('previous_diagnosis')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Diagnosed)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* BP Medication */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                On Antihypertensive Medication
              </label>
              <select
                {...register('bp_medication')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Active Prescriptions)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Pulse Pressure Metric */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Pulse Pressure (SBP - DBP)</span>
                <span className="text-sm font-extrabold text-slate-900 dark:text-white font-mono">
                  {calculatedPulsePressure} mmHg
                </span>
              </div>
              <span className="text-[10px] text-slate-500">
                {calculatedPulsePressure > 60 ? '⚠️ Wide Pulse Pressure' : 'Normal'}
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION C: BLOOD / LABORATORY INFORMATION (OPTIONAL) */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs">
                C
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Blood Chemistry & Laboratory Panels
                </h3>
                <p className="text-[11px] text-slate-400">Metabolic panel and lipid profile biomarkers</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              Optional / If Available
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Fasting Glucose */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Fasting Glucose</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="95"
                {...register('fasting_glucose', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: &lt; 100 mg/dL</span>
            </div>

            {/* Total Cholesterol */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Total Cholesterol</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="190"
                {...register('cholesterol', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: &lt; 200 mg/dL</span>
            </div>

            {/* HbA1c */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>HbA1c</span>
                <span className="text-[10px] text-slate-400 font-normal">%</span>
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="5.4"
                {...register('hba1c', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: &lt; 5.7%</span>
            </div>

            {/* HDL */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>HDL Cholesterol</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="50"
                {...register('hdl_cholesterol', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Optimal: &gt; 45 mg/dL</span>
            </div>

            {/* LDL */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>LDL Cholesterol</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="110"
                {...register('ldl_cholesterol', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Optimal: &lt; 100 mg/dL</span>
            </div>

            {/* Triglycerides */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Triglycerides</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="130"
                {...register('triglycerides', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: &lt; 150 mg/dL</span>
            </div>

            {/* Serum Creatinine */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Serum Creatinine</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="0.05"
                placeholder="0.95"
                {...register('serum_creatinine', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 0.7 - 1.2 mg/dL</span>
            </div>

            {/* eGFR */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>eGFR</span>
                <span className="text-[10px] text-slate-400 font-normal">mL/min</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="95"
                {...register('egfr', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: &gt; 90 mL/min</span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION D: DIABETES & MEDICAL HISTORY */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
              D
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Diabetes & Clinical History
              </h3>
              <p className="text-[11px] text-slate-400">Cardiovascular comorbidities and genetic risk</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Diabetes Status */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Diabetes Status *
              </label>
              <select
                {...register('diabetes_status', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No Diabetes</option>
                <option value="prediabetes">Prediabetes (Impaired Glucose)</option>
                <option value="type2">Type 2 Diabetes</option>
                <option value="type1">Type 1 Diabetes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Kidney Disease */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Chronic Kidney Disease
              </label>
              <select
                {...register('kidney_disease')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Diagnosed CKD)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Previous CVD */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Pre-existing Heart Disease (CVD)
              </label>
              <select
                {...register('previous_cvd')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No Known CVD</option>
                <option value="yes">Yes (Coronary / MI / Angina)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Previous Stroke */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Previous Stroke or TIA
              </label>
              <select
                {...register('previous_stroke')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Family History */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Family History of Hypertension / CVD *
              </label>
              <select
                {...register('family_history', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No Family History</option>
                <option value="yes">Yes (Parent / Sibling with Hypertension)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION E: SMOKING & LIFESTYLE */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-xs">
              E
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Smoking & Lifestyle Behaviors
              </h3>
              <p className="text-[11px] text-slate-400">Modifiable behavioral risk factors</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Smoking Status */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Tobacco Smoking Status *
              </label>
              <select
                {...register('smoking_status', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="never">Never Smoker</option>
                <option value="former">Former Smoker</option>
                <option value="current">Current Smoker</option>
              </select>
            </div>

            {/* Conditional Smoking Fields */}
            {(watchSmoking === 'current' || watchSmoking === 'former') && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span>Cigarettes per Day</span>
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
                    <span>Years of Smoking</span>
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

            {/* Weekly Exercise */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Weekly Physical Activity *
              </label>
              <select
                {...register('weekly_exercise', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="0">0 days (Sedentary)</option>
                <option value="1-2">1–2 days / week</option>
                <option value="3-4">3–4 days / week (Recommended)</option>
                <option value="5+">5+ days / week (Highly Active)</option>
              </select>
            </div>

            {/* Alcohol */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Alcohol Consumption
              </label>
              <select
                {...register('alcohol_consumption')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="none">None / Non-Drinker</option>
                <option value="occasional">Occasional (1-2 drinks/month)</option>
                <option value="moderate">Moderate (1-2 drinks/week)</option>
                <option value="high">High (&gt; 14 drinks/week)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Sleep Duration */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Average Sleep Duration</span>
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

            {/* Sleep Apnea */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Sleep Apnea / Heavy Snoring
              </label>
              <select
                {...register('sleep_apnea')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="no">No</option>
                <option value="suspected">Suspected / Frequent Snoring</option>
                <option value="yes">Yes (Diagnosed OSA)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Stress Level */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Perceived Daily Stress Level
              </label>
              <select
                {...register('stress_level')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="low">Low Stress</option>
                <option value="moderate">Moderate Stress</option>
                <option value="high">High / Chronic Stress</option>
              </select>
            </div>

            {/* High Salt Diet */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                High-Sodium / High-Salt Diet
              </label>
              <select
                {...register('high_salt_diet')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="no">No (Low / Normal Sodium)</option>
                <option value="yes">Yes (Frequent processed / added salt)</option>
                <option value="unknown">Unknown</option>
              </select>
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
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-700 hover:to-teal-600 text-white text-xs font-bold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Execute AI Risk Stratification</span>
          </button>
        </div>
      </form>
    </div>
  );
};
