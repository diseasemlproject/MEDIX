import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  User,
  HeartPulse,
  Activity,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Play,
  ShieldAlert,
  Brain,
  Flame,
  Info,
  ChevronRight,
  Stethoscope,
  Heart,
  Droplet,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS, SamplePreset } from './SampleDataPresets';

interface StrokeFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const StrokeForm: React.FC<StrokeFormProps> = ({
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
      age: 58,
      sex: 'male',
      height_cm: 172,
      weight_kg: 78.0,
      systolic_bp: 130,
      diastolic_bp: 84,
      bp_measurement_type: 'clinic',
      hypertension: 'no',
      bp_medication: 'no',
      bp_controlled: 'unknown',
      avg_glucose_level: 105.0,
      diabetes_status: 'no',
      hba1c: 5.5,
      cholesterol: 195,
      ldl_cholesterol: 115,
      hdl_cholesterol: 48,
      triglycerides: 145,
      heart_disease: 'no',
      atrial_fibrillation: 'no',
      afib_treatment: 'unknown',
      previous_stroke: 'no',
      previous_tia: 'no',
      family_history_stroke: 'no',
      family_relationship: 'none',
      smoking_status: 'never',
      cigarettes_per_day: 0,
      smoking_years: 0,
      tobacco_vaping: 'no',
      weekly_exercise: 'moderate',
      exercise_minutes_per_week: 120,
      sedentary_time: '2-4 hours/day',
      alcohol_consumption: 'occasional',
      drinks_per_week: 2,
      diet_quality: 'healthy',
      high_salt_diet: 'no',
      fruit_veg_intake: 'moderate',
      sleep_duration: 7.0,
      sleep_apnea: 'no',
      kidney_disease: 'no',
      serum_creatinine: 0.95,
      egfr: 95,
      pregnancy_hypertension: 'no',
      preeclampsia: 'no',
      early_menopause: 'no',
      oral_contraceptives_hrt: 'no',
      work_type: 'Private',
      ever_married: 'yes',
    },
  });

  const presets: SamplePreset[] = SAMPLE_PRESETS['stroke'] || [];

  // Watched form values
  const watchSex = watch('sex');
  const watchHeight = watch('height_cm');
  const watchWeight = watch('weight_kg');
  const watchSBP = watch('systolic_bp');
  const watchDBP = watch('diastolic_bp');
  const watchSmoking = watch('smoking_status');
  const watchAFib = watch('atrial_fibrillation');
  const watchBPMeds = watch('bp_medication');
  const watchPrevStroke = watch('previous_stroke');
  const watchPrevTIA = watch('previous_tia');
  const watchFamStroke = watch('family_history_stroke');
  const watchKidney = watch('kidney_disease');

  // Auto-calculated BMI
  const calculatedBMI =
    watchHeight && watchWeight && watchHeight > 0
      ? Number((watchWeight / Math.pow(watchHeight / 100, 2)).toFixed(1))
      : 26.0;

  // Auto-calculated Pulse Pressure
  const calculatedPulsePressure =
    watchSBP && watchDBP ? Math.max(0, watchSBP - watchDBP) : 46;

  // Hypertensive Emergency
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

      {/* Emergency FAST Acute Stroke Warning Notice */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-amber-900 dark:text-amber-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed space-y-1">
          <strong className="font-bold block uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Emergency FAST Acute Stroke Protocol
          </strong>
          <p>
            If you or someone with you is experiencing <strong>Face drooping, Arm weakness, Speech difficulty, or sudden Confusion/Vision loss (FAST)</strong>, call emergency medical services (911 / 112 / 999) immediately. This assessment estimates longitudinal statistical risk and is <em>not</em> an emergency diagnostic tool for acute active stroke.
          </p>
        </div>
      </div>

      {/* Hypertensive Crisis Warning Banner */}
      {isHypertensiveCrisis && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-start gap-3 animate-pulse">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <strong className="font-bold block">Severe Hemodynamic Warning: Hypertensive Crisis</strong>
            Recorded blood pressure exceeds 180 mmHg systolic or 120 mmHg diastolic. This acute pressure level dramatically increases intracranial hemorrhagic and ischemic stroke risk. Immediate medical evaluation is strongly advised.
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
        {/* ========================================================================= */}
        {/* SECTION 1: PERSONAL INFORMATION */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold text-xs">
              1
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Personal Information & Anthropometrics
              </h3>
              <p className="text-[11px] text-slate-400">Core patient demographics and calculated body composition</p>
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
        {/* SECTION 2: BLOOD PRESSURE & CARDIOVASCULAR HEALTH */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs">
              2
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Blood Pressure & Hemodynamics
              </h3>
              <p className="text-[11px] text-slate-400">Primary independent modifiable risk factor for stroke</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* SBP */}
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
              <span className="text-[10px] text-slate-400">Normal: &lt; 120 mmHg</span>
            </div>

            {/* DBP */}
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
              <span className="text-[10px] text-slate-400">Normal: &lt; 80 mmHg</span>
            </div>

            {/* BP Measurement Setting */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                BP Measurement Setting
              </label>
              <select
                {...register('bp_measurement_type')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              >
                <option value="clinic">Clinic measurement</option>
                <option value="home">Home measurement</option>
                <option value="average">Average of multiple readings</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Diagnosed Hypertension */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Diagnosed Hypertension *
              </label>
              <select
                {...register('hypertension', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* BP Medication */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Blood Pressure Medication
              </label>
              <select
                {...register('bp_medication')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Conditional BP Control */}
            {watchBPMeds === 'yes' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Blood Pressure Controlled?
                </label>
                <select
                  {...register('bp_controlled')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
                >
                  <option value="controlled">Controlled (&lt; 130/80 mmHg)</option>
                  <option value="uncontrolled">Uncontrolled (&ge; 130/80 mmHg)</option>
                  <option value="unknown">Unknown / Not sure</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 3: DIABETES & METABOLIC HEALTH */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs">
                3
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Diabetes & Metabolic Biomarkers
                </h3>
                <p className="text-[11px] text-slate-400">AHA/ASA 2024 guideline glycemic & lipid screening</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              Core + Optional Labs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Average Blood Glucose */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Average Blood Glucose *</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="40"
                max="400"
                placeholder="100.0"
                {...register('avg_glucose_level', { required: 'Glucose is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 70 - 99 mg/dL</span>
            </div>

            {/* Diabetes Status */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Diabetes Status *
              </label>
              <select
                {...register('diabetes_status', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              >
                <option value="no">No diabetes</option>
                <option value="prediabetes">Prediabetes</option>
                <option value="type2">Type 2 diabetes</option>
                <option value="type1">Type 1 diabetes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* HbA1c */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>HbA1c (Optional)</span>
                <span className="text-[10px] text-slate-400 font-normal">%</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="3"
                max="18"
                placeholder="5.4"
                {...register('hba1c', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: &lt; 5.7%</span>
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
                placeholder="195"
                {...register('cholesterol', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: &lt; 200 mg/dL</span>
            </div>

            {/* LDL Cholesterol */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>LDL Cholesterol</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="115"
                {...register('ldl_cholesterol', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Optimal: &lt; 100 mg/dL</span>
            </div>

            {/* HDL Cholesterol */}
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

            {/* Triglycerides */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Triglycerides</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="140"
                {...register('triglycerides', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: &lt; 150 mg/dL</span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 4: HEART & VASCULAR HISTORY */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-xs">
              4
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Heart & Vascular History (High-Priority Cardioembolic Factors)
              </h3>
              <p className="text-[11px] text-slate-400">Atrial fibrillation and pre-existing cardiovascular conditions</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Pre-existing Heart Disease */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Pre-existing Heart Disease *
              </label>
              <select
                {...register('heart_disease', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-red-500"
              >
                <option value="no">No known heart disease</option>
                <option value="coronary_artery_disease">Coronary artery disease (CAD)</option>
                <option value="heart_attack">Heart attack history (MI)</option>
                <option value="heart_failure">Heart failure</option>
                <option value="other">Other heart disease</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Atrial Fibrillation */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Atrial Fibrillation (AFib) *</span>
                <span className="text-[10px] text-red-500 font-bold">High-Priority</span>
              </label>
              <select
                {...register('atrial_fibrillation', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-red-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Diagnosed AFib)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Conditional AFib Treatment */}
            {watchAFib === 'yes' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  AFib Treatment Status
                </label>
                <select
                  {...register('afib_treatment')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-red-500"
                >
                  <option value="on_treatment">On treatment (e.g. Rate/Rhythm control, DOAC/Warfarin)</option>
                  <option value="not_on_treatment">Not on treatment</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 5: NEUROLOGICAL & CEREBROVASCULAR HISTORY */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
              5
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Neurological History (Previous Stroke / TIA)
              </h3>
              <p className="text-[11px] text-slate-400">Primary prevention vs secondary recurrence risk context</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Previous Stroke */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Previous Stroke *
              </label>
              <select
                {...register('previous_stroke', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Prior Ischemic or Hemorrhagic Stroke)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Previous TIA */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Previous TIA / Mini-Stroke *
              </label>
              <select
                {...register('previous_tia', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Transient Ischemic Attack)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>

          {/* Conditional Note for Previous Event */}
          {(watchPrevStroke === 'yes' || watchPrevTIA === 'yes') && (
            <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 text-indigo-900 dark:text-indigo-200 text-xs flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <strong>Secondary Prevention Context:</strong> Individuals with a confirmed previous stroke or TIA have significantly altered baseline cerebrovascular risks and should follow dedicated secondary prevention regimens under direct neurologist/physician supervision.
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* SECTION 6: FAMILY HISTORY */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
              6
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Family History of Stroke
              </h3>
              <p className="text-[11px] text-slate-400">Genetic predisposition to cerebrovascular pathology</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Family History */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Family History of Stroke *
              </label>
              <select
                {...register('family_history_stroke', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="no">No family history of stroke</option>
                <option value="yes">Yes</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Conditional Relationship */}
            {watchFamStroke === 'yes' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Affected Relationship
                </label>
                <select
                  {...register('family_relationship')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
                >
                  <option value="parent">Parent</option>
                  <option value="sibling">Sibling</option>
                  <option value="multiple">Multiple first-degree relatives</option>
                  <option value="other">Other relative (Grandparent/Aunt/Uncle)</option>
                </select>
              </div>
            )}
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
                Smoking & Lifestyle Behaviors (AHA 2024 Stroke Guidance)
              </h3>
              <p className="text-[11px] text-slate-400">Modifiable physical activity, sedentary time, diet, and tobacco habits</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Smoking Status */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Smoking History *
              </label>
              <select
                {...register('smoking_status', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="never">Never smoked</option>
                <option value="former">Former smoker</option>
                <option value="current">Current smoker</option>
              </select>
            </div>

            {/* Conditional Smoking Details */}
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

            {/* Tobacco Vaping */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Vaping / Other Tobacco Use
              </label>
              <select
                {...register('tobacco_vaping')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="no">No tobacco use / vaping</option>
                <option value="yes">Yes (E-cigarettes or oral tobacco)</option>
              </select>
            </div>

            {/* Weekly Physical Activity */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Weekly Physical Activity *
              </label>
              <select
                {...register('weekly_exercise', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="very_low">Very low (0 days / week)</option>
                <option value="low">Low (1–2 days / week)</option>
                <option value="moderate">Moderate (3–4 days / week)</option>
                <option value="high">High (5+ days / week)</option>
              </select>
            </div>

            {/* Sedentary Time */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Daily Sedentary / Sitting Time
              </label>
              <select
                {...register('sedentary_time')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="<2 hours/day">&lt; 2 hours/day</option>
                <option value="2-4 hours/day">2–4 hours/day</option>
                <option value="4-6 hours/day">4–6 hours/day</option>
                <option value=">6 hours/day">&gt; 6 hours/day (High Risk)</option>
              </select>
            </div>

            {/* Alcohol Consumption */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Alcohol Consumption
              </label>
              <select
                {...register('alcohol_consumption')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="none">None</option>
                <option value="occasional">Occasional</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Diet Quality */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Dietary Pattern Quality
              </label>
              <select
                {...register('diet_quality')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="healthy">Healthy (Mediterranean / DASH-style)</option>
                <option value="average">Average</option>
                <option value="poor">Poor (High ultra-processed foods)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* High Salt Diet */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                High-Salt / High-Sodium Diet
              </label>
              <select
                {...register('high_salt_diet')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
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

            {/* Work & Occupational Type (Optional Social/Lifestyle) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Work & Occupational Setting
              </label>
              <select
                {...register('work_type')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="Private">Private employment</option>
                <option value="Self-employed">Self-employed</option>
                <option value="Govt_job">Government employment</option>
                <option value="Manual_labor">Manual labor</option>
                <option value="Retired">Retired</option>
                <option value="Never_worked">Stay at home / Never worked</option>
                <option value="Student">Student</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 8: KIDNEY HEALTH (OPTIONAL) */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                8
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Kidney Health (Optional)
                </h3>
                <p className="text-[11px] text-slate-400">Cardiorenal-cerebrovascular syndrome markers</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Optional / If Available
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Chronic Kidney Disease */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Chronic Kidney Disease
              </label>
              <select
                {...register('kidney_disease')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Diagnosed CKD)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Serum Creatinine */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Serum Creatinine</span>
                <span className="text-[10px] text-slate-400">mg/dL</span>
              </label>
              <input
                type="number"
                step="0.05"
                placeholder="0.95"
                {...register('serum_creatinine', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* eGFR */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>eGFR</span>
                <span className="text-[10px] text-slate-400">mL/min</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="95"
                {...register('egfr', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 9: WOMEN-SPECIFIC RISK FACTORS (CONDITIONAL: FEMALE ONLY) */}
        {/* ========================================================================= */}
        {watchSex === 'female' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-xs">
                  9
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Women-Specific Stroke Risk Considerations (AHA 2024 Guidance)
                  </h3>
                  <p className="text-[11px] text-slate-400">Pregnancy, preeclampsia, premature ovarian senescence, and hormonal exposure</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-pink-50 dark:bg-pink-950 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800">
                Optional
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Pregnancy-related HTN */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Gestational Hypertension
                </label>
                <select
                  {...register('pregnancy_hypertension')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-pink-500"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                  <option value="unknown">Unknown / Not applicable</option>
                </select>
              </div>

              {/* Preeclampsia */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Preeclampsia History
                </label>
                <select
                  {...register('preeclampsia')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-pink-500"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                  <option value="unknown">Unknown / Not applicable</option>
                </select>
              </div>

              {/* Early Menopause */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Early Menopause (&lt;45 yrs)
                </label>
                <select
                  {...register('early_menopause')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-pink-500"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                  <option value="unknown">Unknown / Not applicable</option>
                </select>
              </div>

              {/* Oral Contraceptives / HRT */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Oral Contraceptive / HRT
                </label>
                <select
                  {...register('oral_contraceptives_hrt')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-pink-500"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            </div>
          </div>
        )}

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
