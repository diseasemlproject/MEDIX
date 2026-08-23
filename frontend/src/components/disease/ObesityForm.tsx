import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  Heart,
  Info,
  ShieldAlert,
  Sparkles,
  Zap,
  Scale,
  User,
  HeartPulse,
  FlaskConical,
  Apple,
  Flame,
  Moon,
  Dna,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface ObesityFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const ObesityForm: React.FC<ObesityFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Personal Demographics
    age: 28,
    gender: 'male',
    sex: 'male',
    height_cm: 175,
    height: 175,
    weight_kg: 78.0,
    weight: 78.0,
    bmi: 25.5,

    // Section 2: Body Measurements & Central Adiposity
    waist_circumference: 86.0,
    hip_circumference: 98.0,
    weight_change_6m: 'stable',
    approx_weight_change_kg: 0,
    previous_max_weight_kg: 80.0,

    // Section 3: Cardiometabolic Measurements
    systolic_bp: 120,
    diastolic_bp: 80,
    diagnosed_hypertension: 'no',
    bp_medication: 'no',

    // Section 4: Glycemic & Lipid Laboratory Profile
    fasting_glucose: 92.0,
    hba1c: 5.4,
    diabetes_status: 'no',
    total_cholesterol: 185.0,
    hdl_cholesterol: 50.0,
    ldl_cholesterol: 110.0,
    triglycerides: 130.0,

    // Section 5: Diet, Nutrition & Eating Habits (UCI Obesity Features)
    favc: 'occasionally',
    high_calorie_food: 'occasionally',
    frequent_high_calorie: 'occasionally',
    sugary_beverages: 'occasionally',
    processed_food: 'occasionally',
    fcvc: '2.0',
    fruit_vegetable_intake: 'moderate',
    caec: 'sometimes',
    snacking_between_meals: 'sometimes',
    ncp: 3,
    ch2o: '1 - 2 liters',
    daily_water_intake: '1 - 2 liters',
    scc: 'no',
    calorie_monitoring: 'no',

    // Section 6: Physical Activity & Sedentary Behavior
    faf: '1-2 days/week',
    physical_activity: '1-2 days/week',
    exercise_duration_mins: 30,
    tue: '2-4 hours/day',
    sedentary_screen_time: '2-4 hours/day',

    // Section 7: Sleep & Metabolic Recovery
    sleep_duration: 7.0,
    sleep_quality: 'good',
    sleep_apnea: 'no',

    // Section 8: Family History & Medical Context
    family_history_overweight: 'yes',
    family_history_obesity: 'yes',
    family_history_diabetes: 'no',
    family_history_cvd: 'no',
    smoke: 'never',
    smoking_status: 'never',
    cigarettes_per_day: 0,
    years_smoked: 0,
    calc: 'occasional',
    alcohol: 'occasional',
    fatty_liver_history: 'no',
    pcos: 'no',
    pregnancy_status: 'not_pregnant',
  });

  const [showAdvanced, setShowAdvanced] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // Auto-calculate BMI
  const heightM = Number(formData.height_cm) > 0 ? Number(formData.height_cm) / 100 : 0;
  const weightKg = Number(formData.weight_kg);
  const calculatedBMI = heightM > 0 && weightKg > 0 ? +(weightKg / (heightM * heightM)).toFixed(1) : null;

  // Waist-to-Height Ratio (WHtR)
  const waistCm = Number(formData.waist_circumference) || 0;
  const heightCm = Number(formData.height_cm) || 1;
  const whtr = waistCm > 0 && heightCm > 0 ? +(waistCm / heightCm).toFixed(2) : null;

  useEffect(() => {
    if (calculatedBMI && calculatedBMI !== formData.bmi) {
      setFormData((prev) => ({ ...prev, bmi: calculatedBMI }));
    }
  }, [calculatedBMI]);

  // BMI Category Stratification
  const getBmiCategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-sky-700 bg-sky-100 dark:bg-sky-900/40 dark:text-sky-300' };
    if (bmi < 25.0) return { label: 'Normal / Healthy Weight', color: 'text-emerald-700 bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300' };
    if (bmi < 30.0) return { label: 'Overweight', color: 'text-amber-700 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300' };
    if (bmi < 35.0) return { label: 'Obesity Class I', color: 'text-orange-700 bg-orange-100 dark:bg-orange-900/40 dark:text-orange-300' };
    if (bmi < 40.0) return { label: 'Obesity Class II', color: 'text-rose-700 bg-rose-100 dark:bg-rose-900/40 dark:text-rose-300' };
    return { label: 'Obesity Class III (Severe)', color: 'text-purple-700 bg-purple-100 dark:bg-purple-900/40 dark:text-purple-300' };
  };

  const bmiCat = calculatedBMI ? getBmiCategory(calculatedBMI) : null;

  // Central Obesity Check
  const isMale = String(formData.gender || formData.sex).toLowerCase().includes('male');
  const waistCutoff = isMale ? 90.0 : 80.0;
  const isCentralObese = waistCm >= waistCutoff;

  // Metabolic Syndrome Risk Indicators Count (IDF Criteria Screening)
  const hasHighWaist = isCentralObese;
  const hasHighBP = Number(formData.systolic_bp) >= 130 || Number(formData.diastolic_bp) >= 85 || formData.diagnosed_hypertension === 'yes';
  const hasHighGlucose = Number(formData.fasting_glucose) >= 100 || formData.diabetes_status !== 'no';
  const hasHighTG = Number(formData.triglycerides) >= 150;
  const hasLowHDL = Number(formData.hdl_cholesterol) < (isMale ? 40 : 50);

  const metabolicCriteriaCount = [hasHighWaist, hasHighBP, hasHighGlucose, hasHighTG, hasLowHDL].filter(Boolean).length;

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'gender') {
        next.sex = value;
      }
      if (field === 'height_cm') {
        next.height = value;
      }
      if (field === 'weight_kg') {
        next.weight = value;
      }
      if (field === 'high_calorie_food') {
        next.favc = value;
        next.frequent_high_calorie = value;
      }
      if (field === 'fruit_vegetable_intake') {
        next.fcvc = value;
      }
      if (field === 'physical_activity') {
        next.faf = value;
      }
      if (field === 'sedentary_screen_time') {
        next.tue = value;
      }
      if (field === 'smoking_status') {
        next.smoke = value;
      }
      if (field === 'alcohol') {
        next.calc = value;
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

  const obesityPresets = SAMPLE_PRESETS['obesity'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                Cardiometabolic & Adiposity AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v2.1.0 Random Forest
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Obesity & Metabolic Health Risk Stratification
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              UCI Machine Learning Repository (Palechor & Manotas) • Dual Weight & Cardiometabolic Evaluation
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {obesityPresets.map((preset) => {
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
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/30'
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

      {/* Dual Weight Status & Central Adiposity Live Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* A. Weight Status Banner */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Screening Metric A: Weight Status (BMI)
              </span>
              {bmiCat && (
                <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${bmiCat.color}`}>
                  {bmiCat.label}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                {calculatedBMI || '—'}
              </span>
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">kg/m²</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Calculated from Height ({formData.height_cm || 0} cm) and Weight ({formData.weight_kg || 0} kg).
            </p>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full mt-4 overflow-hidden flex">
            <div className="bg-sky-400 h-full w-[18.5%]" title="Underweight (<18.5)" />
            <div className="bg-emerald-500 h-full w-[25%]" title="Normal (18.5-24.9)" />
            <div className="bg-amber-400 h-full w-[25%]" title="Overweight (25.0-29.9)" />
            <div className="bg-rose-500 h-full w-[31.5%]" title="Obese (≥30.0)" />
          </div>
        </div>

        {/* B. Central Adiposity & Waist Banner */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Screening Metric B: Central Adiposity
              </span>
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                  isCentralObese
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                }`}
              >
                {isCentralObese ? 'Visceral Adiposity Elevated' : 'Optimal Waist Circumference'}
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                {waistCm || '—'}
              </span>
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">cm (WHtR: {whtr || '—'})</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Consensus Cutoff: &lt; {intCutoff(waistCutoff)} cm ({isMale ? 'Male' : 'Female'}) • WHtR &lt; 0.50 optimal.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span>Metabolic Syndrome Criteria:</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {metabolicCriteriaCount} / 5 Markers Present
            </span>
          </div>
        </div>
      </div>

      {/* Section 1: 👤 Personal Demographics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Personal Demographics & Physical Measurements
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
                min="10"
                max="100"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sex / Gender <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          {/* Standing Height */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Height <span className="text-rose-500">*</span>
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="175"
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
                value={formData.weight_kg}
                onChange={(e) => handleInputChange('weight_kg', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="78.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: ⚖️ Body Measurements & Central Adiposity (High Priority) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Central Adiposity & Weight Trajectory
            </h3>
          </div>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">High-Priority Clinical Addition</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Waist Circumference */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Waist Circumference <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-semibold text-slate-400">&lt; {intCutoff(waistCutoff)} cm</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="200"
                step="0.5"
                required
                value={formData.waist_circumference}
                onChange={(e) => handleInputChange('waist_circumference', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">cm</span>
            </div>
          </div>

          {/* Hip Circumference */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Hip Circumference (Optional)
            </label>
            <div className="relative">
              <input
                type="number"
                min="60"
                max="220"
                step="0.5"
                value={formData.hip_circumference || ''}
                onChange={(e) => handleInputChange('hip_circumference', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="98.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">cm</span>
            </div>
          </div>

          {/* Weight Change in Last 6 Months */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Weight Trajectory (Last 6 Months)
            </label>
            <select
              value={formData.weight_change_6m}
              onChange={(e) => handleInputChange('weight_change_6m', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="stable">Stable (± 2 kg)</option>
              <option value="increased">Increased (&gt; 3 kg gain)</option>
              <option value="decreased">Decreased (&gt; 3 kg loss)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Approximate Weight Change (Conditional) */}
          {formData.weight_change_6m !== 'stable' && formData.weight_change_6m !== 'unknown' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Approximate Change
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="60"
                  step="0.5"
                  value={formData.approx_weight_change_kg || ''}
                  onChange={(e) => handleInputChange('approx_weight_change_kg', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="5.0"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 3: ❤️ Cardiometabolic Measurements */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            3. Blood Pressure & Hemodynamic Markers
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Systolic BP */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Systolic Blood Pressure <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-semibold text-slate-400">&lt; 120 mmHg</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="80"
                max="240"
                step="1"
                required
                value={formData.systolic_bp}
                onChange={(e) => handleInputChange('systolic_bp', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mmHg</span>
            </div>
          </div>

          {/* Diastolic BP */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Diastolic Blood Pressure <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-semibold text-slate-400">&lt; 80 mmHg</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="140"
                step="1"
                required
                value={formData.diastolic_bp}
                onChange={(e) => handleInputChange('diastolic_bp', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mmHg</span>
            </div>
          </div>

          {/* Diagnosed Hypertension */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Diagnosed Hypertension
            </label>
            <select
              value={formData.diagnosed_hypertension}
              onChange={(e) => handleInputChange('diagnosed_hypertension', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* BP Medication */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Taking BP Medication
            </label>
            <select
              value={formData.bp_medication}
              onChange={(e) => handleInputChange('bp_medication', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🧪 Glycemic & Lipid Laboratory Profile */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Glycemic & Lipid Biomarkers
            </h3>
          </div>
          <span className="text-xs text-slate-400">Optional Laboratory Tests</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Fasting Glucose */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Fasting Blood Glucose
              </label>
              <span className="text-[10px] font-semibold text-slate-400">70 - 99 mg/dL</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="400"
                step="1"
                value={formData.fasting_glucose || ''}
                onChange={(e) => handleInputChange('fasting_glucose', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="92"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>

          {/* HbA1c */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Glycated Hemoglobin (HbA1c)
              </label>
              <span className="text-[10px] font-semibold text-slate-400">&lt; 5.7%</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="4.0"
                max="16.0"
                step="0.1"
                value={formData.hba1c || ''}
                onChange={(e) => handleInputChange('hba1c', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="5.4"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
            </div>
          </div>

          {/* Diabetes Status */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Diabetes Status
            </label>
            <select
              value={formData.diabetes_status}
              onChange={(e) => handleInputChange('diabetes_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="no">No Diabetes</option>
              <option value="prediabetes">Prediabetes (Impaired Fasting Glucose)</option>
              <option value="type2">Type 2 Diabetes</option>
              <option value="type1">Type 1 Diabetes</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Triglycerides */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Serum Triglycerides
              </label>
              <span className="text-[10px] font-semibold text-slate-400">&lt; 150 mg/dL</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="40"
                max="800"
                step="1"
                value={formData.triglycerides || ''}
                onChange={(e) => handleInputChange('triglycerides', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="130"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>

          {/* HDL Cholesterol */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                HDL Cholesterol (Good)
              </label>
              <span className="text-[10px] font-semibold text-slate-400">&gt; 40 M / &gt; 50 F</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="15"
                max="120"
                step="1"
                value={formData.hdl_cholesterol || ''}
                onChange={(e) => handleInputChange('hdl_cholesterol', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="50"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>

          {/* LDL Cholesterol */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                LDL Cholesterol (Bad)
              </label>
              <span className="text-[10px] font-semibold text-slate-400">&lt; 100 mg/dL</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="40"
                max="300"
                step="1"
                value={formData.ldl_cholesterol || ''}
                onChange={(e) => handleInputChange('ldl_cholesterol', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="110"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>

          {/* Total Cholesterol */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Total Cholesterol
              </label>
              <span className="text-[10px] font-semibold text-slate-400">&lt; 200 mg/dL</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="80"
                max="450"
                step="1"
                value={formData.total_cholesterol || ''}
                onChange={(e) => handleInputChange('total_cholesterol', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="185"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 5: 🍎 Diet, Nutrition & Eating Habits */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <Apple className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            5. Diet, Nutrition & Caloric Ingestion Habits (UCI Dataset)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* High Calorie Food (FAVC) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              High-Calorie Food Intake (FAVC) <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.high_calorie_food}
              onChange={(e) => handleInputChange('high_calorie_food', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="rarely">Rarely (&lt; 1 time/month)</option>
              <option value="occasionally">Occasionally (1-2 times/week)</option>
              <option value="frequently">Frequently (3-5 times/week)</option>
              <option value="daily">Daily (Habitual intake)</option>
            </select>
          </div>

          {/* Fruit & Vegetable Intake (FCVC) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Vegetable & Fruit Consumption (FCVC)
            </label>
            <select
              value={formData.fruit_vegetable_intake}
              onChange={(e) => handleInputChange('fruit_vegetable_intake', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="low">Low (Rarely in meals)</option>
              <option value="moderate">Moderate (Sometimes with meals)</option>
              <option value="high">High (Always in every meal)</option>
            </select>
          </div>

          {/* Snacking between meals (CAEC) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Snacking Between Meals (CAEC)
            </label>
            <select
              value={formData.snacking_between_meals}
              onChange={(e) => handleInputChange('snacking_between_meals', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="no">No snacking</option>
              <option value="sometimes">Sometimes</option>
              <option value="frequently">Frequently</option>
              <option value="always">Always</option>
            </select>
          </div>

          {/* Daily Water Intake (CH2O) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Daily Water Consumption (CH2O)
            </label>
            <select
              value={formData.daily_water_intake}
              onChange={(e) => handleInputChange('daily_water_intake', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="< 1 liter">&lt; 1 Liter / day</option>
              <option value="1 - 2 liters">1 - 2 Liters / day</option>
              <option value="> 2 liters">&gt; 2 Liters / day</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 6: 🏃 Physical Activity & Sedentary Behavior */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <Flame className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            6. Physical Activity & Sedentary Behavior
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Physical Activity Frequency (FAF) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Physical Activity Frequency (FAF) <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.physical_activity}
              onChange={(e) => handleInputChange('physical_activity', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="less than 1 day/week">Less than 1 day / week (Sedentary)</option>
              <option value="1-2 days/week">1 - 2 days / week</option>
              <option value="3-4 days/week">3 - 4 days / week (Recommended)</option>
              <option value="5-7 days/week">5 - 7 days / week (Active athlete)</option>
            </select>
          </div>

          {/* Average Exercise Duration */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Average Session Duration
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="240"
                step="5"
                value={formData.exercise_duration_mins || ''}
                onChange={(e) => handleInputChange('exercise_duration_mins', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="30"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mins</span>
            </div>
          </div>

          {/* Sedentary Screen Time (TUE) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sedentary Screen Time (TUE)
            </label>
            <select
              value={formData.sedentary_screen_time}
              onChange={(e) => handleInputChange('sedentary_screen_time', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="< 2 hours/day">&lt; 2 hours / day</option>
              <option value="2-4 hours/day">2 - 4 hours / day</option>
              <option value="4-6 hours/day">4 - 6 hours / day</option>
              <option value="> 6 hours/day">&gt; 6 hours / day (High sedentary burden)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Expandable Advanced Sections: Sleep, Family History & Clinical Modifiers */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Moon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                7. Sleep Architecture, Family History & Lifestyle Modifiers
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sleep quality, sleep apnea screening, genetic predisposition, tobacco & alcohol use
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
            {/* Sleep Section */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Sleep & Metabolic Recovery
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Sleep Duration */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sleep Duration
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="3"
                      max="14"
                      step="0.5"
                      value={formData.sleep_duration || ''}
                      onChange={(e) => handleInputChange('sleep_duration', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">hrs/night</span>
                  </div>
                </div>

                {/* Sleep Quality */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sleep Quality
                  </label>
                  <select
                    value={formData.sleep_quality}
                    onChange={(e) => handleInputChange('sleep_quality', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="good">Good / Restorative</option>
                    <option value="fair">Fair</option>
                    <option value="poor">Poor / Fragmented</option>
                    <option value="excellent">Excellent</option>
                  </select>
                </div>

                {/* Sleep Apnea */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sleep Apnea (OSA)
                  </label>
                  <select
                    value={formData.sleep_apnea}
                    onChange={(e) => handleInputChange('sleep_apnea', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="suspected">Suspected (Snoring / Daytime Sleepiness)</option>
                    <option value="yes">Yes (Diagnosed OSA)</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Family & Genetic Predisposition */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Family Predisposition & Substance Habits
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {/* Family History Obesity */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Family History of Obesity <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.family_history_overweight}
                    onChange={(e) => handleInputChange('family_history_overweight', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="yes">Yes (First-degree relative)</option>
                    <option value="no">No</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Family History Diabetes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Family History of Diabetes
                  </label>
                  <select
                    value={formData.family_history_diabetes}
                    onChange={(e) => handleInputChange('family_history_diabetes', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                {/* Smoking Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Smoking Status
                  </label>
                  <select
                    value={formData.smoking_status}
                    onChange={(e) => handleInputChange('smoking_status', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="never">Never Smoker</option>
                    <option value="former">Former Smoker</option>
                    <option value="current">Current Smoker</option>
                  </select>
                </div>

                {/* Alcohol Consumption (CALC) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Alcohol Consumption (CALC)
                  </label>
                  <select
                    value={formData.alcohol}
                    onChange={(e) => handleInputChange('alcohol', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="none">None</option>
                    <option value="occasional">Occasional</option>
                    <option value="moderate">Moderate</option>
                    <option value="high">High</option>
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
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-base shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Cardiometabolic Health & Adiposity Vectors...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute AI Risk Stratification (v2.1.0 Random Forest)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

function intCutoff(val: number): number {
  return Math.round(val);
}
