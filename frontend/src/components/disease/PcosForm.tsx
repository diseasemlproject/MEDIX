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
  Flame,
  Moon,
  Dna,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Eye,
  Stethoscope,
  Smile,
  Pill,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface PcosFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>) => void;
  isLoading: boolean;
}

export const PcosForm: React.FC<PcosFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Demographics & Anthropometrics
    age: 25,
    height_cm: 160,
    height: 160,
    weight_kg: 62.0,
    weight: 62.0,
    bmi: 24.2,
    blood_group: 3,
    pulse_rate: 74,

    // Section 2: Menstrual & Ovulatory Function (Domain 1)
    cycle_regularity: 'regular',
    cycle_length_days: 28,
    cycle_length: 5,
    cycle_variation: 'very_regular',
    cycles_per_year: 12,
    ovulation_status: 'known_ovulation',

    // Section 3: Hyperandrogenism — Clinical & Biochemical (Domain 2)
    hirsutism: 'none',
    hair_growth: 'no',
    ferriman_gallwey_score: 0,
    acne: 'none',
    pimples: 'no',
    current_acne_treatment: 'none',
    hair_loss: 'no',
    alopecia: 'no',
    skin_darkening: 'none',
    acanthosis_nigricans: 'none',
    skin_tags: 'no',
    rapid_weight_gain: 'no',
    weight_gain: 'no',

    // Biochemical Androgen Markers
    total_testosterone: 35.0,
    free_testosterone: 1.8,
    shbg: 55.0,
    free_androgen_index: 2.2,
    fai: 2.2,
    dhea_s: 180.0,
    androstenedione: 1.8,

    // Section 4: Ovarian Imaging & AMH (Domain 3)
    ultrasound_available: 'no',
    ovarian_morphology: 'unknown',
    ovarian_volume_r: 6.0,
    ovarian_volume_l: 5.5,
    follicle_count_r: 8,
    follicle_count_l: 8,
    amh: 2.5,

    // Section 5: Exclusion & Differential Assessment
    tsh: 1.8,
    prolactin: 12.0,
    ohp_17: 1.2,
    known_thyroid_disease: 'no',
    known_hyperprolactinemia: 'no',
    known_adrenal_disorder: 'no',

    // Section 6: Reproductive Context & Medication History
    pregnancy_status: 'not_pregnant',
    hormonal_contraception: 'no',
    contraception_type: 'none',
    other_hormonal_treatment: 'no',
    trying_to_conceive: 'no',
    difficulty_conceiving: 'no',

    // Section 7: Cardiometabolic Health
    systolic_bp: 118,
    diastolic_bp: 76,
    fasting_glucose: 88.0,
    hba1c: 5.2,
    total_cholesterol: 180.0,
    hdl_cholesterol: 55.0,
    ldl_cholesterol: 105.0,
    triglycerides: 110.0,

    // Section 8: Lifestyle, Family History & Psychological Wellbeing
    physical_activity: 'moderate',
    exercise_days: 3,
    sedentary_time: '2-4 hours/day',
    diet_quality: 'average',
    fast_food: 'no',
    sleep_duration: 7.5,
    sleep_quality: 'good',
    family_history_pcos: 'no',
    family_history_diabetes: 'no',
    emotional_wellbeing: 'no_concerns',
    symptoms_affect_daily_life: 'not_at_all',
  });

  const [showAdvanced, setShowAdvanced] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // Auto-calculate BMI
  const heightM = Number(formData.height_cm) > 0 ? Number(formData.height_cm) / 100 : 0;
  const weightKg = Number(formData.weight_kg);
  const calculatedBMI = heightM > 0 && weightKg > 0 ? +(weightKg / (heightM * heightM)).toFixed(1) : null;

  useEffect(() => {
    if (calculatedBMI && calculatedBMI !== formData.bmi) {
      setFormData((prev) => ({ ...prev, bmi: calculatedBMI }));
    }
  }, [calculatedBMI]);

  // Auto-calculate FAI (Free Androgen Index) if Total Testosterone (nmol/L or ng/dL converted) & SHBG present
  useEffect(() => {
    const ttNgDl = Number(formData.total_testosterone);
    const shbgNmol = Number(formData.shbg);
    if (ttNgDl > 0 && shbgNmol > 0) {
      // 1 ng/dL = 0.0347 nmol/L
      const ttNmol = ttNgDl * 0.0347;
      const calculatedFAI = +((ttNmol / shbgNmol) * 100).toFixed(1);
      if (calculatedFAI !== formData.free_androgen_index) {
        setFormData((prev) => ({ ...prev, free_androgen_index: calculatedFAI, fai: calculatedFAI }));
      }
    }
  }, [formData.total_testosterone, formData.shbg]);

  // BMI Category
  const getBmiCategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-sky-700 bg-sky-100 dark:bg-sky-900/40 dark:text-sky-300' };
    if (bmi < 25.0) return { label: 'Normal Weight', color: 'text-emerald-700 bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300' };
    if (bmi < 30.0) return { label: 'Overweight', color: 'text-amber-700 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300' };
    if (bmi < 35.0) return { label: 'Obesity Class I', color: 'text-orange-700 bg-orange-100 dark:bg-orange-900/40 dark:text-orange-300' };
    return { label: 'Obesity Class II+', color: 'text-rose-700 bg-rose-100 dark:bg-rose-900/40 dark:text-rose-300' };
  };

  const bmiCat = calculatedBMI ? getBmiCategory(calculatedBMI) : null;

  // --- Rotterdam 3-Domain Consensus Evaluation Engine ---
  const isAdolescent = Number(formData.age) < 20;

  // Domain 1: Ovulatory Dysfunction
  const isOvulatoryDysfunction =
    formData.cycle_regularity === 'irregular' ||
    formData.cycle_regularity === 'oligomenorrhea' ||
    formData.cycle_regularity === 'amenorrhea' ||
    Number(formData.cycles_per_year) <= 8 ||
    formData.ovulation_status === 'anovulation_confirmed';

  // Domain 2: Hyperandrogenism
  const hasClinicalHyperandrogenism =
    formData.hirsutism === 'moderate' ||
    formData.hirsutism === 'severe' ||
    formData.hirsutism === 'mild' ||
    Number(formData.ferriman_gallwey_score) >= 4 ||
    formData.acne === 'moderate' ||
    formData.acne === 'severe' ||
    formData.hair_loss === 'moderate' ||
    formData.hair_loss === 'severe';

  const hasBiochemicalHyperandrogenism =
    Number(formData.total_testosterone) > 70.0 ||
    Number(formData.free_testosterone) > 5.0 ||
    Number(formData.free_androgen_index) > 5.0 ||
    Number(formData.dhea_s) > 380.0;

  const isHyperandrogenism = hasClinicalHyperandrogenism || hasBiochemicalHyperandrogenism;

  // Domain 3: Polycystic Ovarian Morphology (PCOM) / AMH
  const hasUltrasoundPCOM =
    formData.ultrasound_available === 'yes' &&
    (formData.ovarian_morphology === 'present' ||
      Number(formData.follicle_count_r) >= 20 ||
      Number(formData.follicle_count_l) >= 20 ||
      Number(formData.ovarian_volume_r) >= 10.0 ||
      Number(formData.ovarian_volume_l) >= 10.0);

  const hasElevatedAMH = !isAdolescent && Number(formData.amh) >= 4.5;
  const isOvarianMorphologyDomain = hasUltrasoundPCOM || hasElevatedAMH;

  // Total Domains Met
  const domainCount = [isOvulatoryDysfunction, isHyperandrogenism, isOvarianMorphologyDomain].filter(Boolean).length;

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'height_cm') next.height = value;
      if (field === 'weight_kg') next.weight = value;
      if (field === 'hirsutism') next.hair_growth = value === 'none' ? 'no' : 'yes';
      if (field === 'acne') next.pimples = value === 'none' || value === 'mild' ? 'no' : 'yes';
      if (field === 'hair_loss') next.alopecia = value;
      if (field === 'skin_darkening') next.acanthosis_nigricans = value;
      if (field === 'rapid_weight_gain') next.weight_gain = value;
      if (field === 'diet_quality') next.fast_food = value === 'frequent_fast_food' || value === 'high_processed' ? 'yes' : 'no';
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

  const pcosPresets = SAMPLE_PRESETS['pcos'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
                Endocrine & Reproductive AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.2.0 Ensemble Classifier
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Polycystic Ovary Syndrome (PCOS) Clinical Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              International PCOS Guideline (Rotterdam Criteria) • Kottayam Hospital Clinical Cohort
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
            {pcosPresets.map((preset) => {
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

      {/* Rotterdam 3-Domain Consensus Interactive Dashboard */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-teal-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-teal-300">
              Rotterdam Diagnostic Criteria Stratification (3 Core Domains)
            </h3>
          </div>
          <span
            className={`text-xs font-extrabold px-3 py-1 rounded-full ${
              domainCount >= 2
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : domainCount === 1
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            {domainCount >= 2
              ? `Features Met in ${domainCount}/3 Domains (Rotterdam Compatible)`
              : domainCount === 1
              ? 'Features Met in 1/3 Domain (Partial Profile)'
              : '0/3 Domains Met (Low Phenotypic Risk)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Domain 1 */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300">Domain 1: Ovulation</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isOvulatoryDysfunction ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {isOvulatoryDysfunction ? 'Dysfunction Detected' : 'Normal / Regular'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {formData.cycle_regularity === 'regular'
                ? 'Eumenorrheic cycle rhythm'
                : `${formData.cycle_regularity?.toUpperCase()} (${formData.cycles_per_year || 0} cycles/yr)`}
            </p>
          </div>

          {/* Domain 2 */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300">Domain 2: Androgens</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isHyperandrogenism ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {hasClinicalHyperandrogenism && hasBiochemicalHyperandrogenism
                  ? 'Clinical + Biochemical'
                  : hasClinicalHyperandrogenism
                  ? 'Clinical Signs'
                  : hasBiochemicalHyperandrogenism
                  ? 'Biochemical Elevation'
                  : 'Normal Androgens'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {isHyperandrogenism
                ? `Hirsutism: ${formData.hirsutism}, Testo: ${formData.total_testosterone || 0} ng/dL`
                : 'No hirsutism or androgen excess'}
            </p>
          </div>

          {/* Domain 3 */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300">Domain 3: Morphology / AMH</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isOvarianMorphologyDomain
                    ? 'bg-rose-500/20 text-rose-300'
                    : formData.ultrasound_available === 'yes'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-600/40 text-slate-300'
                }`}
              >
                {isOvarianMorphologyDomain
                  ? 'PCOM / AMH High'
                  : formData.ultrasound_available === 'yes'
                  ? 'Normal Ovaries'
                  : 'Not Assessed (Optional)'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {isOvarianMorphologyDomain
                ? hasUltrasoundPCOM
                  ? 'Follicles ≥ 20 or Volume ≥ 10 mL'
                  : `AMH ${formData.amh} ng/mL (Adult criteria)`
                : formData.ultrasound_available === 'yes'
                ? 'Normal follicular distribution'
                : 'Ultrasound or AMH not provided'}
            </p>
          </div>
        </div>
      </div>

      {/* Dynamic Contextual Guidance Banners */}
      {isAdolescent && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-300">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Adolescent Assessment Notice (Age &lt; 20 years): </span>
            According to the 2023 International PCOS Guideline, menstrual irregularities are common post-menarche. AMH and pelvic ultrasound should NOT be used as standalone diagnostic criteria in adolescents.
          </div>
        </div>
      )}

      {formData.hormonal_contraception === 'yes' && (
        <div className="bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-sky-900 dark:text-sky-300">
          <Pill className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Hormonal Contraceptive Notice: </span>
            Combined oral contraceptives and progestins regulate bleeding patterns, suppress gonadotropins, and lower circulating androgens. Assessment reflects current on-treatment state.
          </div>
        </div>
      )}

      {formData.pregnancy_status === 'pregnant' && (
        <div className="bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/50 rounded-xl p-4 flex items-start gap-3 text-xs text-purple-900 dark:text-purple-300">
          <Info className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Gestational State Advisory: </span>
            Pregnancy introduces physiological amenorrhea and hormonal shifts. Menstrual irregularity criteria are not applicable during pregnancy.
          </div>
        </div>
      )}

      {/* Section 1: 👤 Personal Demographics & Anthropometrics */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              1. Patient Demographics & Anthropometrics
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
                min="12"
                max="60"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="160"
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="62.0"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">kg</span>
            </div>
          </div>

          {/* Resting Pulse */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Resting Pulse
            </label>
            <div className="relative">
              <input
                type="number"
                min="45"
                max="130"
                step="1"
                value={formData.pulse_rate || ''}
                onChange={(e) => handleInputChange('pulse_rate', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="74"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">bpm</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 🩸 Menstrual & Ovulatory Function (Domain 1) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Menstrual Rhythm & Ovulatory Function (Domain 1)
            </h3>
          </div>
          <span className="text-xs font-bold text-teal-600 dark:text-teal-400">Rotterdam Core Criterion</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Menstrual Regularity */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Menstrual Cycle Regularity <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.cycle_regularity}
              onChange={(e) => handleInputChange('cycle_regularity', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="regular">Regular (21 - 35 days)</option>
              <option value="oligomenorrhea">Oligomenorrhea (&gt; 35 days)</option>
              <option value="amenorrhea">Amenorrhea (&gt; 90 days / absent)</option>
              <option value="irregular">Irregular / Unpredictable</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Average Cycle Length (Days) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Average Cycle Length
            </label>
            <div className="relative">
              <input
                type="number"
                min="15"
                max="180"
                step="1"
                value={formData.cycle_length_days || ''}
                onChange={(e) => handleInputChange('cycle_length_days', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="28"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">days</span>
            </div>
          </div>

          {/* Cycles Per Year */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Menstrual Cycles Per Year
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="16"
                step="1"
                value={formData.cycles_per_year || ''}
                onChange={(e) => handleInputChange('cycles_per_year', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="12"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">/yr</span>
            </div>
          </div>

          {/* Ovulation Status */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Ovulation Status
            </label>
            <select
              value={formData.ovulation_status}
              onChange={(e) => handleInputChange('ovulation_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="known_ovulation">Confirmed Ovulation (Progesterone/OPK)</option>
              <option value="suspected_irregular">Suspected Irregular Ovulation</option>
              <option value="anovulation_confirmed">Confirmed Anovulation</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: 🧬 Hyperandrogenism — Clinical & Biochemical (Domain 2) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Dna className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. Hyperandrogenism — Clinical & Biochemical Markers (Domain 2)
            </h3>
          </div>
          <span className="text-xs font-bold text-teal-600 dark:text-teal-400">High-Priority Clinical Addition</span>
        </div>

        {/* Clinical Manifestations */}
        <div className="mb-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            A. Clinical Cutaneous Manifestations
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Hirsutism */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Excess Hair / Hirsutism <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.hirsutism}
                onChange={(e) => handleInputChange('hirsutism', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="none">No noticeable hirsutism</option>
                <option value="mild">Mild (Upper lip / chin)</option>
                <option value="moderate">Moderate (Face, chest, abdomen)</option>
                <option value="severe">Severe generalized hirsutism</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {/* Acne */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Acne Severity <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.acne}
                onChange={(e) => handleInputChange('acne', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="none">None</option>
                <option value="mild">Mild</option>
                <option value="moderate">Moderate inflammatory acne</option>
                <option value="severe">Severe cystic acne</option>
              </select>
            </div>

            {/* Scalp Hair Thinning / Alopecia */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Scalp Hair Thinning / Alopecia
              </label>
              <select
                value={formData.hair_loss}
                onChange={(e) => handleInputChange('hair_loss', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="no">No hair loss</option>
                <option value="mild_thinning">Mild crown thinning</option>
                <option value="moderate">Moderate Ludwig pattern</option>
                <option value="severe">Severe androgenic alopecia</option>
              </select>
            </div>

            {/* Acanthosis Nigricans */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Acanthosis Nigricans (Skin Darkening)
              </label>
              <select
                value={formData.skin_darkening}
                onChange={(e) => handleInputChange('skin_darkening', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="none">None</option>
                <option value="neck">Neck folds</option>
                <option value="axilla">Axillary folds</option>
                <option value="multiple_areas">Multiple skin fold areas</option>
              </select>
            </div>
          </div>
        </div>

        {/* Biochemical Androgen Panel */}
        <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              B. Biochemical Androgen Laboratory Measurements
            </h4>
            <span className="text-[11px] text-slate-400">Optional Biochemical Lab Tests</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Total Testosterone */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Total Testosterone
                </label>
                <span className="text-[10px] font-semibold text-slate-400">15 - 70 ng/dL</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="5"
                  max="350"
                  step="0.5"
                  value={formData.total_testosterone || ''}
                  onChange={(e) => handleInputChange('total_testosterone', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  placeholder="35"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400">ng/dL</span>
              </div>
            </div>

            {/* Free Testosterone */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Free Testosterone
                </label>
                <span className="text-[10px] font-semibold text-slate-400">0.5 - 5.0 pg/mL</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="0.1"
                  max="30"
                  step="0.1"
                  value={formData.free_testosterone || ''}
                  onChange={(e) => handleInputChange('free_testosterone', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  placeholder="1.8"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400">pg/mL</span>
              </div>
            </div>

            {/* SHBG */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  SHBG
                </label>
                <span className="text-[10px] font-semibold text-slate-400">20 - 100 nmol/L</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="5"
                  max="200"
                  step="1"
                  value={formData.shbg || ''}
                  onChange={(e) => handleInputChange('shbg', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  placeholder="55"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400">nmol/L</span>
              </div>
            </div>

            {/* DHEA-S */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  DHEA-S
                </label>
                <span className="text-[10px] font-semibold text-slate-400">65 - 380 µg/dL</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="20"
                  max="900"
                  step="1"
                  value={formData.dhea_s || ''}
                  onChange={(e) => handleInputChange('dhea_s', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  placeholder="180"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400">µg/dL</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: 🩻 Ovarian Imaging & AMH Marker (Domain 3) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Ovarian Imaging & AMH Marker (Domain 3)
            </h3>
          </div>
          <span className="text-xs text-slate-400">Ultrasound & Anti-Müllerian Hormone</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Ultrasound Available */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Pelvic Ultrasound Performed
            </label>
            <select
              value={formData.ultrasound_available}
              onChange={(e) => handleInputChange('ultrasound_available', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="no">No / Not Available</option>
              <option value="yes">Yes (Ultrasound Available)</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          {/* Ovarian Morphology (Conditional) */}
          {formData.ultrasound_available === 'yes' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Polycystic Ovarian Morphology (PCOM)
              </label>
              <select
                value={formData.ovarian_morphology}
                onChange={(e) => handleInputChange('ovarian_morphology', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="not_present">Not Present (&lt; 20 follicles)</option>
                <option value="present">Present (≥ 20 follicles / vol ≥ 10 mL)</option>
                <option value="indeterminate">Indeterminate</option>
              </select>
            </div>
          )}

          {/* AMH (Anti-Müllerian Hormone) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                AMH (Adult Alternative)
              </label>
              <span className="text-[10px] font-semibold text-slate-400">1.0 - 4.0 ng/mL</span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={formData.amh || ''}
                onChange={(e) => handleInputChange('amh', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                placeholder="2.5"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">ng/mL</span>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Advanced Sections: Mimics Exclusion, Reproductive, Metabolic, Lifestyle */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                5. Differential Exclusion, Metabolic & Reproductive Context
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                TSH, Prolactin, 17-OHP (Mimic screening), Glycemic panel, Blood pressure, Fertility & Lifestyle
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
            {/* Exclusion / Differential Tests */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Differential Diagnosis & Mimic Exclusion Tests
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* TSH */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      TSH (Thyroid Function)
                    </label>
                    <span className="text-[10px] text-slate-400">0.45 - 4.50 mIU/L</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="0.1"
                      max="50"
                      step="0.1"
                      value={formData.tsh || ''}
                      onChange={(e) => handleInputChange('tsh', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">mIU/L</span>
                  </div>
                </div>

                {/* Prolactin */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Serum Prolactin
                    </label>
                    <span className="text-[10px] text-slate-400">4.8 - 23.3 ng/mL</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="200"
                      step="0.5"
                      value={formData.prolactin || ''}
                      onChange={(e) => handleInputChange('prolactin', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">ng/mL</span>
                  </div>
                </div>

                {/* 17-OHP */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      17-OHP (NCAH Screen)
                    </label>
                    <span className="text-[10px] text-slate-400">&lt; 2.0 ng/mL</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="0.1"
                      max="30"
                      step="0.1"
                      value={formData.ohp_17 || ''}
                      onChange={(e) => handleInputChange('ohp_17', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">ng/mL</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cardiometabolic & Glycemic Profile */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Cardiometabolic & Glycemic Markers
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {/* Fasting Glucose */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Fasting Glucose
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="50"
                      max="300"
                      step="1"
                      value={formData.fasting_glucose || ''}
                      onChange={(e) => handleInputChange('fasting_glucose', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="88"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">mg/dL</span>
                  </div>
                </div>

                {/* HbA1c */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    HbA1c
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="4.0"
                      max="14.0"
                      step="0.1"
                      value={formData.hba1c || ''}
                      onChange={(e) => handleInputChange('hba1c', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                      placeholder="5.2"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">%</span>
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
                      min="80"
                      max="220"
                      step="1"
                      value={formData.systolic_bp || ''}
                      onChange={(e) => handleInputChange('systolic_bp', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">mmHg</span>
                  </div>
                </div>

                {/* Triglycerides */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Triglycerides
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="40"
                      max="600"
                      step="1"
                      value={formData.triglycerides || ''}
                      onChange={(e) => handleInputChange('triglycerides', Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    <span className="absolute right-3 top-2 text-[10px] text-slate-400">mg/dL</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Reproductive & Medication Context */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Reproductive Context & Contraception
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Pregnancy Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Pregnancy Status
                  </label>
                  <select
                    value={formData.pregnancy_status}
                    onChange={(e) => handleInputChange('pregnancy_status', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="not_pregnant">Not pregnant</option>
                    <option value="pregnant">Pregnant</option>
                    <option value="postpartum">Postpartum</option>
                  </select>
                </div>

                {/* Hormonal Contraception */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Hormonal Contraceptive Use
                  </label>
                  <select
                    value={formData.hormonal_contraception}
                    onChange={(e) => handleInputChange('hormonal_contraception', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes (Currently taking)</option>
                  </select>
                </div>

                {/* Family History */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Family History of PCOS
                  </label>
                  <select
                    value={formData.family_history_pcos}
                    onChange={(e) => handleInputChange('family_history_pcos', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes (Mother / Sister)</option>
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
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-base shadow-lg shadow-teal-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Rotterdam Consensus & Endocrine Vectors...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute AI Risk Stratification (v1.2.0 Ensemble)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
