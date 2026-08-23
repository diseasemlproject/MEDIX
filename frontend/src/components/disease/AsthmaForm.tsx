import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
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
  Wind,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface AsthmaFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

const COMMON_TRIGGERS = [
  { id: 'dust', label: 'Dust / House Dust Mites' },
  { id: 'pollen', label: 'Pollen / Seasonal Allergens' },
  { id: 'pet_dander', label: 'Pet Dander (Cats/Dogs)' },
  { id: 'mold', label: 'Mold / Fungal Spores' },
  { id: 'smoke', label: 'Tobacco / Wood Smoke' },
  { id: 'cold_air', label: 'Cold Air / Weather Changes' },
  { id: 'exercise', label: 'Exercise / Physical Exertion' },
  { id: 'perfumes', label: 'Strong Perfumes / Odors' },
  { id: 'pollution', label: 'Air Pollution / Smog' },
  { id: 'stress', label: 'Emotional Stress' },
  { id: 'infections', label: 'Viral Respiratory Infections' },
];

export const AsthmaForm: React.FC<AsthmaFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Demographics & Anthropometrics
    age: 26,
    gender: 'male',
    sex: 'male',
    height_cm: 174,
    height: 174,
    body_weight: 74.0,
    weight_kg: 74.0,
    weight: 74.0,
    bmi: 24.4,

    // Section 2: Cardinal Respiratory Symptoms
    wheezing: 'frequently',
    wheezing_frequency: 'frequently',
    shortness_of_breath: 'daily',
    episodes_of_breathlessness: 'daily',
    chest_tightness: 'frequent',
    chronic_cough: 'yes',
    persistent_cough: 'yes',
    cough_frequency: 'daily',
    cough_predominantly_night: 'yes',
    cough_during_exercise: 'yes',
    symptom_days_per_week: '5-7 days/week',
    symptoms_affect_activities: 'severely',
    exercise_limitation: 'moderate',

    // Section 3: Nighttime Symptoms & Sleep Disruption
    nighttime_symptoms: '3+ nights/week',
    nocturnal_awakenings: '3+ nights/week',
    nighttime_breathlessness: 'yes',
    nighttime_wheezing: 'yes',

    // Section 4: Pulmonary Function Tests / Spirometry (Highest Priority)
    spirometry_available: 'no',
    fev1: '',
    fvc: '',
    fev1_fvc_ratio: '',
    fev1_percent_predicted: '',
    fvc_percent_predicted: '',
    bronchodilator_test: 'no',
    pre_bd_fev1: '',
    post_bd_fev1: '',
    bronchodilator_response: 'positive',
    pef: '',
    personal_best_pef: '',

    // Section 5: Allergic, Atopic & Hereditary Profile
    allergic_rhinitis: 'yes',
    eczema_dermatitis: 'yes',
    food_allergy: 'no',
    drug_allergy: 'no',
    family_history: 'yes — asthma',
    family_history_asthma: 'yes',
    family_history_copd: 'no',

    // Section 6: Environmental Triggers & Occupational Exposure
    known_triggers: 'yes',
    environmental_pollution: 'yes',
    selected_triggers: ['dust', 'pollen', 'pet_dander', 'cold_air', 'exercise'],
    occupational_exposure: 'no',
    workplace_symptoms: 'no',

    // Section 7: Asthma Medication & Exacerbations
    previous_asthma_diagnosis: 'yes',
    age_at_diagnosis: 8,
    current_asthma_control: 'poorly_controlled',
    current_asthma_medication: 'ics_laba',
    inhaler_frequency: 'daily',
    inhaler_technique: 'correct',
    asthma_attack_12m: 'yes',
    exacerbations_last_12m: 'yes',
    exacerbation_count: 2,
    er_visit: 'yes',
    hospitalization: 'no',
    oral_steroid_treatment: 'yes',

    // Section 8: Vital Signs, Smoking & Comorbidities
    spo2: 95.0,
    respiratory_rate: 20,
    smoking_status: 'never',
    smoking: 'no',
    cigarettes_per_day: 0,
    years_smoked: 0,
    secondhand_smoke: 'occasional',
    gerd_reflux: 'no',
    sleep_apnea: 'no',
    recent_respiratory_infection: 'no',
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

  // Auto-calculate FEV1/FVC ratio if both entered
  const fev1Num = Number(formData.fev1);
  const fvcNum = Number(formData.fvc);
  const calculatedFEV1FVC = fev1Num > 0 && fvcNum > 0 ? +((fev1Num / fvcNum) * 100).toFixed(1) : null;

  useEffect(() => {
    if (calculatedFEV1FVC && (!formData.fev1_fvc_ratio || formData.fev1_fvc_ratio === '')) {
      setFormData((prev) => ({ ...prev, fev1_fvc_ratio: calculatedFEV1FVC }));
    }
  }, [calculatedFEV1FVC]);

  // Check for Spirometry consistency mismatch (> 5% deviation)
  const enteredFEV1FVC = formData.fev1_fvc_ratio !== '' ? Number(formData.fev1_fvc_ratio) : null;
  const hasSpirometryMismatch =
    calculatedFEV1FVC !== null &&
    enteredFEV1FVC !== null &&
    Math.abs(calculatedFEV1FVC - enteredFEV1FVC) > 5.0;

  // --- GINA 4-Item Symptom Control Evaluator ---
  // Criteria:
  // 1. Daytime symptoms > 2 days/week
  // 2. Any night waking due to asthma
  // 3. Reliever needed > 2 days/week
  // 4. Any activity limitation
  const isDaytimeFrequent =
    formData.symptom_days_per_week === '3-4 days/week' ||
    formData.symptom_days_per_week === '5-7 days/week' ||
    formData.shortness_of_breath === 'daily';

  const isNightWaking =
    formData.nighttime_symptoms === '1-2 nights/week' ||
    formData.nighttime_symptoms === '3+ nights/week' ||
    formData.nighttime_symptoms === 'almost every night' ||
    formData.nocturnal_awakenings === '1-2 nights/week' ||
    formData.nocturnal_awakenings === '3+ nights/week';

  const isRelieverFrequent =
    formData.inhaler_frequency === '3+ days/week' ||
    formData.inhaler_frequency === 'daily' ||
    formData.inhaler_frequency === 'multiple_times_day';

  const isActivityLimited =
    formData.symptoms_affect_activities === 'moderately' ||
    formData.symptoms_affect_activities === 'severely' ||
    formData.exercise_limitation === 'moderate' ||
    formData.exercise_limitation === 'severe';

  const ginaCriteriaCount = [isDaytimeFrequent, isNightWaking, isRelieverFrequent, isActivityLimited].filter(Boolean).length;

  const getGinaControl = () => {
    if (ginaCriteriaCount === 0) {
      return { label: 'Well Controlled', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
    }
    if (ginaCriteriaCount <= 2) {
      return { label: 'Partly Controlled', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    }
    return { label: 'Poorly / Uncontrolled', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
  };

  const ginaControl = getGinaControl();

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'height_cm') next.height = value;
      if (field === 'body_weight') {
        next.weight = value;
        next.weight_kg = value;
      }
      if (field === 'wheezing_frequency') {
        next.wheezing = value === 'never' ? 'no' : 'yes';
      }
      if (field === 'episodes_of_breathlessness') {
        next.shortness_of_breath = value === 'none' ? 'no' : 'yes';
      }
      if (field === 'nocturnal_awakenings') {
        next.nighttime_symptoms = value === 'never' || value === '<1 night/week' ? 'no' : 'yes';
      }
      if (field === 'persistent_cough') {
        next.chronic_cough = value;
      }
      if (field === 'family_history_asthma') {
        next.family_history = value;
      }
      if (field === 'smoking_status') {
        next.smoking = value === 'never' ? 'no' : 'yes';
      }
      return next;
    });
  };

  const toggleTrigger = (triggerId: string) => {
    setFormData((prev) => {
      const current: string[] = prev.selected_triggers || [];
      const updated = current.includes(triggerId)
        ? current.filter((t) => t !== triggerId)
        : [...current, triggerId];
      return {
        ...prev,
        selected_triggers: updated,
        known_triggers: updated.length > 0 ? 'yes' : 'no',
        environmental_pollution: updated.length > 0 ? 'yes' : 'no',
      };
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

  const asthmaPresets = SAMPLE_PRESETS['asthma'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300">
                Pulmonary & Airway AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.2.0 Gradient Boosting Machine
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Bronchial Asthma, Airway Hyperresponsiveness & Spirometry Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Global Initiative for Asthma (GINA) Guidelines • Multi-Parameter Respiratory Survey Cohort
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {asthmaPresets.map((preset) => {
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
                      ? 'border-cyan-500 ring-2 ring-cyan-500/20 bg-cyan-50/50 dark:bg-cyan-950/30'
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

      {/* Dual-Aspect Interactive Stratification Dashboard (Likelihood + GINA Control) */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
              Dual-Aspect Asthma Risk & GINA Symptom Burden Stratification
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${ginaControl.color}`}>
            GINA Control: {ginaControl.label} ({ginaCriteriaCount}/4 Criteria)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Domain A: Symptom Pattern */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">A. Symptom Constellation</span>
              <span className="text-[10px] text-cyan-400 font-semibold">GINA Profile</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Wheezing: {formData.wheezing_frequency || formData.wheezing}
            </p>
            <p className="text-[11px] text-slate-400">
              Dyspnea: {formData.episodes_of_breathlessness || formData.shortness_of_breath} • Night Awakenings: {formData.nocturnal_awakenings || formData.nighttime_symptoms}
            </p>
          </div>

          {/* Domain B: Objective Spirometry Mechanics */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">B. Objective Spirometry</span>
              <span className="text-[10px] text-amber-400 font-semibold">PFT Report</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {formData.spirometry_available === 'yes' && formData.fev1_fvc_ratio
                ? `FEV1/FVC: ${formData.fev1_fvc_ratio}% (${Number(formData.fev1_fvc_ratio) < 70 ? 'Obstructive Defect' : 'Normal Ratio'})`
                : 'Spirometry Optional'}
            </p>
            <p className="text-[11px] text-slate-400">
              {formData.spirometry_available === 'yes' && formData.fev1_percent_predicted
                ? `FEV1 % Predicted: ${formData.fev1_percent_predicted}% • Pre/Post BD Test`
                : 'Clinical GINA screening mode'}
            </p>
          </div>

          {/* Domain C: Exacerbation & Atopic Diathesis */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">C. Exacerbations & Atopy</span>
              <span className="text-[10px] text-emerald-400 font-semibold">Risk Modifiers</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              {formData.asthma_attack_12m === 'yes'
                ? `${formData.exacerbation_count || 1} Exacerbation(s) in Last 12m`
                : 'Zero Recent Exacerbations'}
            </p>
            <p className="text-[11px] text-slate-400">
              Rhinitis: {formData.allergic_rhinitis} • Eczema: {formData.eczema_dermatitis} • Heredity: {formData.family_history}
            </p>
          </div>
        </div>
      </div>

      {/* Spirometry Consistency Mismatch Alert */}
      {hasSpirometryMismatch && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-300">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Spirometry Ratio Validation Notice: </span>
            The entered FEV1/FVC ratio ({enteredFEV1FVC}%) deviates from the calculated ratio ({calculatedFEV1FVC}%) based on FEV1 ({fev1Num} L) and FVC ({fvcNum} L). Please verify the laboratory printout.
          </div>
        </div>
      )}

      {/* Acute Severe Hypoxemia Warning */}
      {Number(formData.spo2) < 92 && Number(formData.spo2) > 0 && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-300">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Urgent Clinical Warning: </span>
            Resting oxygen saturation &lt; 92% (SpO₂: {formData.spo2}%) indicates significant hypoxemia and requires immediate emergency medical evaluation.
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Demographics & Anthropometrics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              1. Patient Demographics & Physical Anthropometrics
            </h3>
          </div>
          {calculatedBMI && (
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
              BMI: {calculatedBMI} kg/m²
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
                min="5"
                max="95"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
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
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                placeholder="174"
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                placeholder="74.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 🫁 Cardinal Respiratory Symptoms */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Cardinal Respiratory Symptoms & Airway Resistance
            </h3>
          </div>
          <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">GINA Hallmark Symptoms</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          {/* Wheezing */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Wheezing / Whistling Breath <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.wheezing_frequency}
              onChange={(e) => handleInputChange('wheezing_frequency', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
              <option value="never">Never</option>
              <option value="occasionally">Occasionally (Few times/month)</option>
              <option value="frequently">Frequently (&gt; 2 days/week)</option>
              <option value="during_exercise">During / After Exercise</option>
              <option value="during_nighttime">Predominantly at Night</option>
              <option value="during_infections">During colds / respiratory infections</option>
            </select>
          </div>

          {/* Breathlessness */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Episodes of Breathlessness <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.episodes_of_breathlessness}
              onChange={(e) => handleInputChange('episodes_of_breathlessness', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
              <option value="none">None</option>
              <option value="occasional">Occasional exertional breathlessness</option>
              <option value="frequent">Frequent (&gt; 2 days/week)</option>
              <option value="daily">Daily episodes of dyspnea</option>
              <option value="at_rest">Breathlessness at Rest (Severe)</option>
            </select>
          </div>

          {/* Chest Tightness */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Chest Tightness <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.chest_tightness}
              onChange={(e) => handleInputChange('chest_tightness', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="occasional">Occasional</option>
              <option value="frequent">Frequent</option>
              <option value="severe">Severe</option>
            </select>
          </div>
        </div>

        {/* Cough & Frequency Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-100 dark:border-slate-700 pt-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Persistent / Recurrent Cough
            </label>
            <select
              value={formData.persistent_cough}
              onChange={(e) => handleInputChange('persistent_cough', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Cough Predominantly at Night
            </label>
            <select
              value={formData.cough_predominantly_night}
              onChange={(e) => handleInputChange('cough_predominantly_night', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Symptom Days Per Week
            </label>
            <select
              value={formData.symptom_days_per_week}
              onChange={(e) => handleInputChange('symptom_days_per_week', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="0 days/week">0 days/week</option>
              <option value="1-2 days/week">1 – 2 days/week</option>
              <option value="3-4 days/week">3 – 4 days/week</option>
              <option value="5-7 days/week">5 – 7 days/week (Daily)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Exercise Limitation
            </label>
            <select
              value={formData.exercise_limitation}
              onChange={(e) => handleInputChange('exercise_limitation', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: 🌙 Nighttime Symptoms & Sleep Disruption (GINA Factor) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. Nighttime Symptoms & Nocturnal Awakenings (Circadian Airway Control)
            </h3>
          </div>
          <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">GINA Control Criterion</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Nocturnal Awakenings */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nocturnal Awakenings Due to Cough/Chest <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.nocturnal_awakenings}
              onChange={(e) => handleInputChange('nocturnal_awakenings', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
              <option value="never">Never</option>
              <option value="<1 night/week">&lt; 1 night/week</option>
              <option value="1-2 nights/week">1 – 2 nights/week</option>
              <option value="3+ nights/week">3+ nights/week</option>
              <option value="almost every night">Almost every night</option>
            </select>
          </div>

          {/* Nighttime Breathlessness */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nighttime Breathlessness
            </label>
            <select
              value={formData.nighttime_breathlessness}
              onChange={(e) => handleInputChange('nighttime_breathlessness', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          {/* Nighttime Wheezing */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nighttime Wheezing
            </label>
            <select
              value={formData.nighttime_wheezing}
              onChange={(e) => handleInputChange('nighttime_wheezing', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🧪 Pulmonary Function Tests & Spirometry (Highest Priority Optional) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Pulmonary Function Tests & Spirometry (Objective Lung Mechanics)
            </h3>
          </div>
          <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">Gold-Standard Objective Assessment</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Spirometry Available */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Spirometry Available
            </label>
            <select
              value={formData.spirometry_available}
              onChange={(e) => handleInputChange('spirometry_available', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
              <option value="no">No (Clinical / GINA Assessment)</option>
              <option value="yes">Yes (Enter Spirometry Data)</option>
            </select>
          </div>

          {/* FEV1 */}
          {formData.spirometry_available === 'yes' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    FEV1 (Forced Expiratory Vol)
                  </label>
                  <span className="text-[10px] text-slate-400">Litres</span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  max="7.0"
                  value={formData.fev1}
                  onChange={(e) => handleInputChange('fev1', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                  placeholder="2.10"
                />
              </div>

              {/* FVC */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    FVC (Forced Vital Capacity)
                  </label>
                  <span className="text-[10px] text-slate-400">Litres</span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  max="8.0"
                  value={formData.fvc}
                  onChange={(e) => handleInputChange('fvc', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                  placeholder="3.40"
                />
              </div>

              {/* FEV1/FVC Ratio */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    FEV1/FVC Ratio
                  </label>
                  <span className="text-[10px] text-slate-400">Obstructive: &lt; 70%</span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="30"
                    max="100"
                    value={formData.fev1_fvc_ratio}
                    onChange={(e) => handleInputChange('fev1_fvc_ratio', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                    placeholder="61.8"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Optional Bronchodilator & Peak Flow */}
        {formData.spirometry_available === 'yes' && (
          <div className="border-t border-slate-100 dark:border-slate-700 pt-3">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Bronchodilator Reversibility & Peak Expiratory Flow
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  FEV1 % Predicted
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    value={formData.fev1_percent_predicted}
                    onChange={(e) => handleInputChange('fev1_percent_predicted', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                    placeholder="62"
                  />
                  <span className="absolute right-2 top-1.5 text-[10px] text-slate-400">%</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Bronchodilator Test
                </label>
                <select
                  value={formData.bronchodilator_test}
                  onChange={(e) => handleInputChange('bronchodilator_test', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                >
                  <option value="no">Not performed</option>
                  <option value="yes">Performed</option>
                </select>
              </div>

              {formData.bronchodilator_test === 'yes' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Reversibility Response
                  </label>
                  <select
                    value={formData.bronchodilator_response}
                    onChange={(e) => handleInputChange('bronchodilator_response', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="positive">Positive (&gt;12% &amp; &gt;200 mL increase)</option>
                    <option value="negative">Negative</option>
                    <option value="indeterminate">Indeterminate</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Peak Expiratory Flow (PEF)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="10"
                    value={formData.pef}
                    onChange={(e) => handleInputChange('pef', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                    placeholder="320"
                  />
                  <span className="absolute right-2 top-1.5 text-[10px] text-slate-400">L/min</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Expandable Advanced Sections: Atopy, Triggers, Medications, Exacerbations & Comorbidities */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                5. Environmental Triggers, Allergies, Exacerbations & Inhaler History
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Atopic history, Trigger matrix, Previous asthma attacks, SABA/ICS medications, and Comorbidities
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
            {/* Common Triggers Multi-Select Matrix */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                A. Common Environmental & Non-Specific Airway Triggers
              </h4>
              <div className="flex flex-wrap gap-2">
                {COMMON_TRIGGERS.map((trigger) => {
                  const isSelected = formData.selected_triggers?.includes(trigger.id);
                  return (
                    <button
                      key={trigger.id}
                      type="button"
                      onClick={() => toggleTrigger(trigger.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-500/30 ring-1 ring-cyan-500'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                      }`}
                    >
                      {trigger.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Atopic History & Family Genetics */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                B. Allergic Diathesis & Family Heredity
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Allergic Rhinitis / Hay Fever
                  </label>
                  <select
                    value={formData.allergic_rhinitis}
                    onChange={(e) => handleInputChange('allergic_rhinitis', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Atopic Dermatitis / Eczema
                  </label>
                  <select
                    value={formData.eczema_dermatitis}
                    onChange={(e) => handleInputChange('eczema_dermatitis', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Family History of Asthma / Atopy
                  </label>
                  <select
                    value={formData.family_history_asthma}
                    onChange={(e) => handleInputChange('family_history_asthma', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes — asthma">Yes — Asthma in 1st degree relative</option>
                    <option value="yes — allergic disease">Yes — Allergic disease</option>
                    <option value="multiple">Multiple family members</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Exacerbations & Emergency Burden */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                C. Exacerbations in Last 12 Months & Medications
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Asthma Attack in Last 12m
                  </label>
                  <select
                    value={formData.asthma_attack_12m}
                    onChange={(e) => handleInputChange('asthma_attack_12m', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No attacks</option>
                    <option value="yes">Yes (Exacerbation episode)</option>
                  </select>
                </div>

                {formData.asthma_attack_12m === 'yes' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Number of Exacerbations
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="15"
                      step="1"
                      value={formData.exacerbation_count}
                      onChange={(e) => handleInputChange('exacerbation_count', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Current Asthma Controller
                  </label>
                  <select
                    value={formData.current_asthma_medication}
                    onChange={(e) => handleInputChange('current_asthma_medication', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="none">None</option>
                    <option value="saba">SABA reliever only (Albuterol)</option>
                    <option value="ics">Inhaled Corticosteroid (ICS)</option>
                    <option value="ics_laba">ICS + LABA combination</option>
                    <option value="leukotriene">Leukotriene modifier (Montelukast)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Reliever Inhaler Frequency
                  </label>
                  <select
                    value={formData.inhaler_frequency}
                    onChange={(e) => handleInputChange('inhaler_frequency', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="never">Never / Rare</option>
                    <option value="<1 day/week">&lt; 1 day/week</option>
                    <option value="1-2 days/week">1 – 2 days/week</option>
                    <option value="3+ days/week">3+ days/week (Poor Control)</option>
                    <option value="daily">Daily</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Vitals, Smoking & Comorbidities */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                D. Vital Signs, Oxygenation & Respiratory Comorbidities
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Resting Oxygen Saturation (SpO₂)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="70"
                      max="100"
                      step="0.5"
                      value={formData.spo2}
                      onChange={(e) => handleInputChange('spo2', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="98.0"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">%</span>
                  </div>
                </div>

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

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    GERD / Acid Reflux
                  </label>
                  <select
                    value={formData.gerd_reflux}
                    onChange={(e) => handleInputChange('gerd_reflux', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes (Aggravates airway reflex)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Recent Respiratory Infection
                  </label>
                  <select
                    value={formData.recent_respiratory_infection}
                    onChange={(e) => handleInputChange('recent_respiratory_infection', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes (Within last 4 weeks)</option>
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
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white font-bold text-base shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing GINA Guidelines & Airway Vectors...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute AI Risk Stratification (v1.2.0 Gradient Boosting)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
