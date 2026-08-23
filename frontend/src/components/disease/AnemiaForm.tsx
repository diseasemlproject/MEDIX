import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Droplet,
  Activity,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Play,
  ShieldAlert,
  Dna,
  TestTube,
  Info,
  Scale,
  HeartPulse,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS, SamplePreset } from './SampleDataPresets';

interface AnemiaFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const AnemiaForm: React.FC<AnemiaFormProps> = ({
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
      age: 32,
      gender: 'female',
      sex: 'female',
      height_cm: 165,
      weight_kg: 60.0,
      hemoglobin: 12.8,
      hematocrit: 39.5,
      rbc: 4.5,
      mcv: 88.0,
      mch: 29.5,
      mchc: 33.5,
      rdw: 13.2,
      reticulocyte_count: 1.2,
      wbc: 6.8,
      platelets: 250000,
      serum_iron: 75.0,
      ferritin: 55.0,
      tibc: 340.0,
      transferrin: 280,
      transferrin_saturation: 22.0,
      vitamin_b12: 450,
      folate: 10.5,
      kidney_disease: 'no',
      serum_creatinine: 0.9,
      egfr: 95,
      chronic_disease: 'none',
      recent_blood_loss: 'no',
      blood_loss_source: 'none',
      frequent_blood_donation: 'no',
      recent_surgery: 'no',
      menstrual_blood_loss: 'normal',
      heavy_menstrual_bleeding: 'no',
      pregnancy_status: 'not_pregnant',
      dietary_pattern: 'mixed',
      iron_rich_food_intake: 'moderate',
      previous_anemia: 'no',
      previous_anemia_type: 'none',
      family_history_blood_disorder: 'no',
      fatigue: 'none',
      dizziness: 'no',
      shortness_of_breath: 'no',
      palpitations: 'no',
      pale_skin: 'no',
      weakness: 'no',
      headache: 'no',
    },
  });

  const presets: SamplePreset[] = SAMPLE_PRESETS['anemia'] || [];

  // Watched form values
  const watchGender = watch('gender') || watch('sex');
  const watchHeight = watch('height_cm');
  const watchWeight = watch('weight_kg');
  const watchHb = watch('hemoglobin');
  const watchHct = watch('hematocrit');
  const watchMCV = watch('mcv');
  const watchIron = watch('serum_iron');
  const watchTIBC = watch('tibc');
  const watchBloodLoss = watch('recent_blood_loss');
  const watchPrevAnemia = watch('previous_anemia');
  const watchCKD = watch('kidney_disease');
  const watchFamDisorder = watch('family_history_blood_disorder');

  // Auto-calculated BMI
  const calculatedBMI =
    watchHeight && watchWeight && watchHeight > 0
      ? Number((watchWeight / Math.pow(watchHeight / 100, 2)).toFixed(1))
      : 22.0;

  // Auto-calculated Transferrin Saturation (%) = (Serum Iron / TIBC) * 100
  const calculatedTSAT =
    watchIron && watchTIBC && watchTIBC > 0
      ? Number(((watchIron / watchTIBC) * 100).toFixed(1))
      : null;

  // Dynamic Morphological Pattern Interpretation via MCV
  const getMorphologyCategory = (mcv: number) => {
    if (!mcv || mcv < 80.0) {
      return {
        label: 'Microcytic Pattern (MCV < 80 fL)',
        badge: 'Microcytic',
        description:
          'Microcytic pattern detected. Additional iron studies (ferritin, TIBC) and clinical evaluation may help determine the underlying cause (e.g. Iron Deficiency, Thalassemia trait).',
        color: 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800',
      };
    }
    if (mcv > 100.0) {
      return {
        label: 'Macrocytic Pattern (MCV > 100 fL)',
        badge: 'Macrocytic',
        description:
          'Macrocytic pattern detected. Additional Vitamin B12/folate assays and clinical evaluation may be appropriate (e.g. Megaloblastic Anemia).',
        color: 'bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 border-purple-200 dark:border-purple-800',
      };
    }
    return {
      label: 'Normocytic Pattern (MCV 80 – 100 fL)',
      badge: 'Normocytic',
      description:
        'Normocytic erythrocyte volume within standard clinical reference bounds. If anemia is present, evaluate for acute blood loss, hemolysis, or chronic disease.',
      color: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800',
    };
  };

  const morphologyCat = getMorphologyCategory(Number(watchMCV) || 88.0);

  // Critical Severe Anemia Alert Trigger
  const isCriticalSevereAnemia =
    (watchHb && watchHb < 7.0) || (watchHct && watchHct < 21.0);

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
      transferrin_saturation: calculatedTSAT || data.transferrin_saturation,
      // Pass both gender and sex for robust compatibility
      gender: data.gender || data.sex || 'female',
      sex: data.gender || data.sex || 'female',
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

      {/* Critical Severe Anemia Emergency Alert */}
      {isCriticalSevereAnemia && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-start gap-3 animate-pulse">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed space-y-1">
            <strong className="font-bold block uppercase tracking-wider text-rose-800 dark:text-rose-300">
              Critical Warning: Severe Anemia Threshold Detected (Hb &lt; 7.0 g/dL)
            </strong>
            <p>
              Reported hemoglobin / hematocrit indices indicate profound anemia requiring immediate clinical hematological assessment, blood loss source identification, and urgent healthcare provider evaluation.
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
              <p className="text-[11px] text-slate-400">Biological sex establishes WHO diagnostic reference ranges</p>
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
                min="1"
                max="105"
                {...register('age', { required: 'Age is required', min: 1, max: 105, valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              />
              {errors.age && <p className="text-[10px] text-rose-500">{errors.age.message as string}</p>}
            </div>

            {/* Gender / Sex */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Sex / Gender *
              </label>
              <select
                {...register('gender', { required: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500"
              >
                <option value="female">Female (WHO Hb Cutoff: &lt; 12.0 g/dL)</option>
                <option value="male">Male (WHO Hb Cutoff: &lt; 13.0 g/dL)</option>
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
                placeholder="165"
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
                placeholder="60.0"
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
        {/* SECTION 2: COMPLETE BLOOD COUNT (CBC) & ERYTHROCYTE INDICES */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs">
                2
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Complete Blood Count (CBC) & Erythrocyte Indices
                </h3>
                <p className="text-[11px] text-slate-400">Primary hematological indices trained on CBC dataset</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
              Core ML Inputs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Hemoglobin */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Hemoglobin (Hb) *</span>
                <span className="text-[10px] text-rose-600 font-bold">g/dL</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="3.0"
                max="22.0"
                {...register('hemoglobin', { required: 'Hemoglobin is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">
                WHO Threshold: &gt; {watchGender === 'male' ? '13.0' : '12.0'} g/dL
              </span>
            </div>

            {/* Hematocrit */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Hematocrit (HCT) *</span>
                <span className="text-[10px] text-rose-600 font-bold">%</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="10.0"
                max="65.0"
                {...register('hematocrit', { required: 'Hematocrit is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 36% – 50%</span>
            </div>

            {/* RBC */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Red Blood Cell Count (RBC) *</span>
                <span className="text-[10px] text-rose-600 font-bold">million/µL</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="1.0"
                max="8.0"
                {...register('rbc', { required: 'RBC count is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 4.0 – 5.8 M/µL</span>
            </div>

            {/* MCV */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Mean Corpuscular Volume (MCV) *</span>
                <span className="text-[10px] text-rose-600 font-bold">fL</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="40.0"
                max="135.0"
                {...register('mcv', { required: 'MCV is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal Range: 80 – 100 fL</span>
            </div>

            {/* MCH */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Mean Corpuscular Hemoglobin (MCH) *</span>
                <span className="text-[10px] text-rose-600 font-bold">pg</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="12.0"
                max="45.0"
                {...register('mch', { required: 'MCH is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 27 – 33 pg</span>
            </div>

            {/* MCHC */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>MCHC *</span>
                <span className="text-[10px] text-rose-600 font-bold">g/dL</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="20.0"
                max="42.0"
                {...register('mchc', { required: 'MCHC is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 32 – 36 g/dL</span>
            </div>

            {/* RDW (Optional) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Red Cell Distribution Width (RDW)</span>
                <span className="text-[10px] text-slate-400 font-normal">%</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="9.0"
                max="30.0"
                placeholder="13.2"
                {...register('rdw', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 11.5% – 14.5%</span>
            </div>

            {/* Reticulocyte Count (Optional) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Reticulocyte Count</span>
                <span className="text-[10px] text-slate-400 font-normal">%</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="15.0"
                placeholder="1.2"
                {...register('reticulocyte_count', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 0.5% – 2.5%</span>
            </div>

            {/* WBC (Optional) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>WBC Count</span>
                <span className="text-[10px] text-slate-400 font-normal">×10³/µL</span>
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="6.8"
                {...register('wbc', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Live Morphological Pattern Dynamic Interpretation Banner */}
          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${morphologyCat.color}`}>
            <Droplet className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed space-y-0.5">
              <div className="flex items-center gap-2">
                <strong className="font-bold">{morphologyCat.label}</strong>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-white/60 dark:bg-black/30 font-extrabold">
                  {morphologyCat.badge}
                </span>
              </div>
              <p className="opacity-90">{morphologyCat.description}</p>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 3: IRON STUDIES & STORAGE BIOMARKERS */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
                3
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Iron Studies & Storage Biomarkers
                </h3>
                <p className="text-[11px] text-slate-400">Circulating iron, ferritin stores, and transferrin saturation</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              Iron Panel
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Serum Iron */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Serum Iron *</span>
                <span className="text-[10px] text-amber-600 font-bold">µg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                min="10"
                max="250"
                {...register('serum_iron', { required: 'Serum Iron is required', valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 60 – 170 µg/dL</span>
            </div>

            {/* Ferritin */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Ferritin (Iron Stores)</span>
                <span className="text-[10px] text-amber-600 font-bold">ng/mL</span>
              </label>
              <input
                type="number"
                step="1"
                min="2"
                max="1000"
                placeholder="55"
                {...register('ferritin', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-[10px] text-slate-400">Depleted: &lt; 15 ng/mL</span>
            </div>

            {/* TIBC */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>TIBC</span>
                <span className="text-[10px] text-slate-400 font-normal">µg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                min="150"
                max="650"
                placeholder="340"
                {...register('tibc', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 240 – 450 µg/dL</span>
            </div>

            {/* Transferrin */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Transferrin</span>
                <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
              </label>
              <input
                type="number"
                step="1"
                min="100"
                max="500"
                placeholder="280"
                {...register('transferrin', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Auto-Calculated Transferrin Saturation Banner */}
          {calculatedTSAT !== null && (
            <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <TestTube className="w-4 h-4 text-amber-600" />
                <span className="text-amber-900 dark:text-amber-200 font-medium">
                  Auto-Calculated Transferrin Saturation (TSAT):
                </span>
                <span className="font-bold text-amber-950 dark:text-white font-mono">{calculatedTSAT}%</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    calculatedTSAT < 16.0
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      : calculatedTSAT < 20.0
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}
                >
                  {calculatedTSAT < 20.0 ? 'Iron Deficient (<20%)' : 'Optimal Saturation'}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">TSAT = (Serum Iron / TIBC) × 100</span>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* SECTION 4: VITAMIN & NUTRITIONAL MARKERS */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs">
              4
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Vitamin Assays & Dietary Nutrition
              </h3>
              <p className="text-[11px] text-slate-400">B12/Folate status to distinguish macrocytic megaloblastic anemia</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Vitamin B12 */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Vitamin B12</span>
                <span className="text-[10px] text-slate-400 font-normal">pg/mL</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="450"
                {...register('vitamin_b12', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 200 – 900 pg/mL</span>
            </div>

            {/* Folate */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Serum Folate</span>
                <span className="text-[10px] text-slate-400 font-normal">ng/mL</span>
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="10.5"
                {...register('folate', { valueAsNumber: true })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[10px] text-slate-400">Normal: 3.0 – 20.0 ng/mL</span>
            </div>

            {/* Dietary Pattern */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Dietary Pattern
              </label>
              <select
                {...register('dietary_pattern')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              >
                <option value="mixed">Mixed diet (Omnivorous)</option>
                <option value="vegetarian">Vegetarian (Plant-based + dairy)</option>
                <option value="vegan">Vegan (Strict plant-based)</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Iron-Rich Food Intake */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Iron-Rich Food Intake
              </label>
              <select
                {...register('iron_rich_food_intake')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-purple-500"
              >
                <option value="low">Low (Infrequent leafy greens/beans/meat)</option>
                <option value="moderate">Moderate</option>
                <option value="high">High (Frequent heme/non-heme iron)</option>
              </select>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 5: BLOOD LOSS & BLEEDING HISTORY */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-xs">
              5
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Blood Loss & Bleeding Assessment
              </h3>
              <p className="text-[11px] text-slate-400">Identification of active or subacute hemorrhagic triggers</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Recent Blood Loss */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Recent Blood Loss
              </label>
              <select
                {...register('recent_blood_loss')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-red-500"
              >
                <option value="no">No known recent blood loss</option>
                <option value="yes">Yes (Ongoing or recent loss)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Conditional Loss Source */}
            {watchBloodLoss === 'yes' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Suspected Blood Loss Source
                </label>
                <select
                  {...register('blood_loss_source')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-red-500"
                >
                  <option value="menstrual">Heavy Menstrual Loss</option>
                  <option value="gastrointestinal">Gastrointestinal (e.g. Ulcer, Polyp, Piles)</option>
                  <option value="surgery">Recent Surgical Procedure</option>
                  <option value="injury">Trauma / Injury</option>
                  <option value="donation">Frequent Blood Donation</option>
                  <option value="other">Other / Unknown</option>
                </select>
              </div>
            )}

            {/* Frequent Blood Donation */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Frequent Blood Donation
              </label>
              <select
                {...register('frequent_blood_donation')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-red-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (&gt; 3 times / year)</option>
              </select>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 6: WOMEN-SPECIFIC HEALTH & GYNECOLOGY (CONDITIONAL: FEMALE ONLY) */}
        {/* ========================================================================= */}
        {watchGender === 'female' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-xs">
                6
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Women's Gynecological & Reproductive Factors
                </h3>
                <p className="text-[11px] text-slate-400">Menorrhagia and gestational physiology</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Menstrual Blood Loss */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Menstrual Flow Volume
                </label>
                <select
                  {...register('menstrual_blood_loss')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-pink-500"
                >
                  <option value="normal">Normal</option>
                  <option value="heavy">Heavy (Frequent pad changes / clots)</option>
                  <option value="very_heavy">Very Heavy (&gt; 7 days / flooding)</option>
                  <option value="not_applicable">Not applicable / Post-menopausal</option>
                </select>
              </div>

              {/* Heavy Menstrual Bleeding History */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Chronic Heavy Bleeding History
                </label>
                <select
                  {...register('heavy_menstrual_bleeding')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-pink-500"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes (Diagnosed Menorrhagia)</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>

              {/* Pregnancy Status */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Pregnancy Status
                </label>
                <select
                  {...register('pregnancy_status')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-pink-500"
                >
                  <option value="not_pregnant">Not pregnant</option>
                  <option value="pregnant">Currently pregnant (WHO Cutoff: &lt; 11.0 g/dL)</option>
                  <option value="postpartum">Postpartum (&lt; 6 months)</option>
                  <option value="unknown">Prefer not to say</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 7: MEDICAL HISTORY & CHRONIC DISEASE */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
              7
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Medical, Family History & Chronic Disease
              </h3>
              <p className="text-[11px] text-slate-400">Renal clearance, hemoglobinopathy trait, and prior episodes</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Kidney Disease */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Chronic Kidney Disease (CKD)
              </label>
              <select
                {...register('kidney_disease')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Erythropoietin deficiency risk)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Chronic Disease */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Systemic Chronic Condition
              </label>
              <select
                {...register('chronic_disease')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="none">None known</option>
                <option value="inflammatory">Chronic Inflammatory / Autoimmune</option>
                <option value="liver">Chronic Liver Disease</option>
                <option value="malignancy">Cancer / Malignancy</option>
                <option value="other">Other chronic disease</option>
              </select>
            </div>

            {/* Previous Anemia Diagnosis */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Previous Anemia Diagnosis
              </label>
              <select
                {...register('previous_anemia')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No prior diagnosis</option>
                <option value="yes">Yes (Previously diagnosed)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Conditional Anemia Type */}
            {watchPrevAnemia === 'yes' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Prior Anemia Classification
                </label>
                <select
                  {...register('previous_anemia_type')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="iron_deficiency">Iron Deficiency Anemia (IDA)</option>
                  <option value="vitamin_b12">Vitamin B12 Deficiency</option>
                  <option value="folate">Folate Deficiency</option>
                  <option value="thalassemia">Thalassemia Minor / Trait</option>
                  <option value="chronic_disease">Anemia of Chronic Disease</option>
                  <option value="other">Other / Unspecified</option>
                </select>
              </div>
            )}

            {/* Family History of Blood Disorder */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Family Blood Disorder History
              </label>
              <select
                {...register('family_history_blood_disorder')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="no">No known family disorder</option>
                <option value="yes">Yes (Thalassemia, Sickle Cell, etc.)</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 8: PATIENT-REPORTED SYMPTOMS */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-xs">
              8
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Patient-Reported Clinical Symptoms
              </h3>
              <p className="text-[11px] text-slate-400">Contextual symptoms reflecting tissue hypoxia and hemodynamic compensation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Fatigue */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Fatigue Severity
              </label>
              <select
                {...register('fatigue')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="none">None (Energetic)</option>
                <option value="mild">Mild (Tired after heavy work)</option>
                <option value="moderate">Moderate (Daily activity fatigue)</option>
                <option value="severe">Severe (Debilitating exhaustion)</option>
              </select>
            </div>

            {/* Dizziness */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Dizziness / Lightheadedness
              </label>
              <select
                {...register('dizziness')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Particularly on standing)</option>
              </select>
            </div>

            {/* Shortness of Breath */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Shortness of Breath
              </label>
              <select
                {...register('shortness_of_breath')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Exertional dyspnea)</option>
              </select>
            </div>

            {/* Pale Skin / Pallor */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Pale Skin (Pallor)
              </label>
              <select
                {...register('pale_skin')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="no">No</option>
                <option value="yes">Yes (Pale conjunctiva / skin)</option>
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
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-700 hover:to-red-600 text-white text-xs font-bold shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Execute AI Hematology Stratification</span>
          </button>
        </div>
      </form>
    </div>
  );
};
