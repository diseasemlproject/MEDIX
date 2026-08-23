import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Droplets,
  Eye,
  FileText,
  Flame,
  FlaskConical,
  HeartPulse,
  HelpCircle,
  Info,
  Layers,
  Microscope,
  Pill,
  Radio,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Thermometer,
  User,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface HepatitisFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const HepatitisForm: React.FC<HepatitisFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Information
    age: 41,
    gender: 'male',
    sex: 'male',
    pregnancy_status: 'not_pregnant',
    body_weight: 74.0,
    height_cm: 175.0,

    // Section 2: Liver Function Tests
    alt_sgpt: 480,
    alt: 480,
    ast_sgot: 390,
    ast: 390,
    total_bilirubin: 4.8,
    bilirubin: 4.8,
    direct_bilirubin: 3.2,
    alkaline_phosphatase: 380,
    alp: 380,
    ggt_gamma_gt: 195,
    alt_uln: 40.0,
    alp_uln: 120.0,

    // Section 3: Synthetic Function
    total_proteins: 6.2,
    total_protein: 6.2,
    albumin: 2.8,
    serum_albumin: 2.8,
    prothrombin_time: 19.5,
    inr: 1.65,

    // Section 4: Viral Hepatitis Serology
    anti_hav_igm: 'positive',
    hav_rna: 'not_performed',
    hbsag: 'negative',
    anti_hbc_igm: 'negative',
    total_anti_hbc: 'negative',
    anti_hbs: 'negative',
    hbeag: 'negative',
    anti_hbe: 'negative',
    hbv_dna: '',
    anti_hcv: 'negative',
    hcv_rna: 'not_performed',
    anti_hdv: 'negative',
    anti_hev_igm: 'negative',

    // Section 5: Symptoms
    jaundice: 'yes',
    jaundice_onset: '< 1 week',
    jaundice_severity: 'moderate',
    dark_urine: 'yes',
    pale_clay_stool: 'no',
    fatigue: 'severe',
    loss_of_appetite: 'yes',
    nausea: 'yes',
    vomiting: 'yes',
    ruq_pain: 'yes',
    generalized_abdominal_pain: 'no',
    fever: 'yes',
    joint_pain: 'yes',
    pruritus: 'no',

    // Section 6: Alcohol & Medications
    alcohol_use: 'none',
    hepatotoxic_drug_exposure: 'no',
    drug_supplement_name: '',
    herbal_medicine_use: 'no',

    // Section 7: Severe Hepatic Dysfunction Indicators
    altered_mental_status: 'no',
    confusion: 'no',
    excessive_sleepiness: 'no',
    severe_hypoglycemia: 'no',

    // Section 8: CBC & Renal Function
    wbc_count: 5.8,
    platelet_count: 185,
    hemoglobin: 13.8,
    serum_creatinine: 1.1,
    blood_glucose: 94,
    clinical_course: 'newly detected acute',
  });

  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [showAdvancedLabs, setShowAdvancedLabs] = useState(false);

  // --- Auto-Calculations ---

  // 1. Bilirubin Fractionation
  const totalBili = Number(formData.total_bilirubin || 0);
  const directBili = Number(formData.direct_bilirubin || 0);
  const indirectBili = Math.max(0, totalBili - directBili);
  const directBiliPct = totalBili > 0 ? (directBili / totalBili) * 100 : 0;

  // 2. R-Ratio & Liver Injury Pattern
  const altVal = Number(formData.alt_sgpt || formData.alt || 0);
  const alpVal = Number(formData.alkaline_phosphatase || formData.alp || 0);
  const altUln = Number(formData.alt_uln || 40.0);
  const alpUln = Number(formData.alp_uln || 120.0);

  const rRatio = alpVal > 0 && alpUln > 0 ? (altVal / altUln) / (alpVal / alpUln) : 1.0;
  const getInjuryPattern = () => {
    if (rRatio >= 5.0) return { pattern: 'Hepatocellular Pattern', desc: 'Predominant transaminase leakage / acute cytolysis', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
    if (rRatio <= 2.0) return { pattern: 'Cholestatic Pattern', desc: 'Predominant ALP/biliary canalicular elevation', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    return { pattern: 'Mixed Pattern', desc: 'Combined hepatocellular and canalicular injury', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' };
  };
  const injuryPattern = getInjuryPattern();

  // 3. De Ritis Ratio (AST / ALT)
  const astVal = Number(formData.ast_sgot || formData.ast || 0);
  const deRitisRatio = altVal > 0 ? astVal / altVal : 1.0;

  // 4. Protein Fractionation (Globulin & A/G Ratio)
  const totalProt = Number(formData.total_proteins || formData.total_protein || 6.8);
  const albVal = Number(formData.albumin || formData.serum_albumin || 4.0);
  const globulin = Math.max(0.1, totalProt - albVal);
  const agRatio = albVal / globulin;

  // 5. Severe Hepatic Dysfunction Alert Count
  const inrVal = Number(formData.inr || 1.0);
  const isCoagulopathy = inrVal >= 1.5;
  const isEncephalopathy = formData.altered_mental_status === 'yes' || formData.confusion === 'yes' || formData.excessive_sleepiness === 'yes';
  const hasSevereDysfunction = isCoagulopathy || isEncephalopathy || formData.severe_hypoglycemia === 'yes';

  // 6. Viral Etiology Summary
  const getDetectedViruses = () => {
    const list: string[] = [];
    if (formData.anti_hav_igm === 'positive') list.push('Hepatitis A (Acute)');
    if (formData.hbsag === 'positive') list.push(formData.anti_hbc_igm === 'positive' ? 'Hepatitis B (Acute)' : 'Hepatitis B (Chronic/Carrier)');
    if (formData.anti_hcv === 'positive') list.push(formData.hcv_rna === 'detected' ? 'Hepatitis C (Active RNA)' : 'Hepatitis C (Antibody+)');
    if (formData.anti_hdv === 'positive') list.push('Hepatitis D (Superinfection)');
    if (formData.anti_hev_igm === 'positive') list.push('Hepatitis E (Acute)');
    return list;
  };
  const detectedViruses = getDetectedViruses();

  // Handle Input Changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'alt_sgpt') next.alt = value;
      if (field === 'ast_sgot') next.ast = value;
      if (field === 'total_bilirubin') next.bilirubin = value;
      if (field === 'alkaline_phosphatase') next.alp = value;
      if (field === 'total_proteins') next.total_protein = value;
      if (field === 'albumin') next.serum_albumin = value;
      return next;
    });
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
    onSubmit(formData);
  };

  const hepatitisPresets = SAMPLE_PRESETS['hepatitis'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
                Hepatology &amp; Viral Diagnostics AI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.2.0 Gradient Boosting Model
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Hepatitis Viral, Hepatic Injury &amp; Severity Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Screens for hepatocellular necrosis and acute/chronic viral hepatitis using serum transaminases and bilirubin kinetics.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {hepatitisPresets.map((preset) => {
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
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {preset.name}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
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
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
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
            <Layers className="w-5 h-5 text-teal-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-teal-300">
              Hepatic Injury Characterization &amp; Multi-Aspect Synthesis
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${injuryPattern.color}`}>
            Pattern: {injuryPattern.pattern} (R={rRatio.toFixed(1)})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Aspect 1: R-Ratio & Injury */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">1. Biochemical R-Ratio</span>
              <span className="text-[10px] text-teal-400 font-semibold">Classification</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              R = {rRatio.toFixed(2)}
            </p>
            <p className="text-[11px] text-slate-400">
              De Ritis (AST/ALT): {deRitisRatio.toFixed(2)}
            </p>
          </div>

          {/* Aspect 2: Viral Etiology */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">2. Viral Serology Panel</span>
              <span className="text-[10px] text-sky-400 font-semibold">Etiology</span>
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              {detectedViruses.length > 0 ? detectedViruses[0] : 'No Viral Marker'}
            </p>
            <p className="text-[11px] text-slate-400">
              {detectedViruses.length > 1 ? `+${detectedViruses.length - 1} other markers` : 'WHO 5-Virus Screen'}
            </p>
          </div>

          {/* Aspect 3: Bilirubin Fractionation */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">3. Bilirubin Kinetics</span>
              <span className="text-[10px] text-amber-400 font-semibold">Jaundice</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Total: {totalBili.toFixed(1)} mg/dL
            </p>
            <p className="text-[11px] text-slate-400">
              Direct: {directBili.toFixed(1)} ({directBiliPct.toFixed(0)}%) • Indirect: {indirectBili.toFixed(1)}
            </p>
          </div>

          {/* Aspect 4: Synthetic Function */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">4. Synthetic Function</span>
              <span className="text-[10px] text-emerald-400 font-semibold">Coagulation</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              INR: {inrVal.toFixed(2)} • Alb: {albVal.toFixed(1)} g/dL
            </p>
            <p className="text-[11px] text-slate-400">
              {isCoagulopathy ? (
                <span className="text-rose-400 font-bold">Coagulopathy (INR &ge; 1.5)</span>
              ) : (
                'Synthetic Reserve Preserved'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Severe Hepatic Dysfunction Alert Banner */}
      {hasSevereDysfunction && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-500 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-900 dark:text-rose-200 shadow-md">
          <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0 mt-0.5 animate-pulse" />
          <div>
            <span className="font-black uppercase tracking-wider text-rose-700 dark:text-rose-300">
              CRITICAL SAFETY ALERT: Severe Hepatic Dysfunction / Acute Liver Failure Risk
            </span>
            <p className="mt-1">
              Coagulopathy (INR {inrVal.toFixed(2)} &ge; 1.5) or clinical signs of hepatic encephalopathy (altered sensorium, confusion) are reported. Immediate specialist hepatology evaluation and urgent intensive monitoring are critically indicated.
            </p>
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Information & Clinical Context */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Patient Demographics &amp; Biometrics
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {/* Age */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Patient Age <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="100"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
          </div>

          {/* Biological Sex */}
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

          {/* Body Weight */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Body Weight (kg)
            </label>
            <input
              type="number"
              min="10"
              max="650"
              step="0.5"
              value={formData.body_weight}
              onChange={(e) => handleInputChange('body_weight', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Height */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Height (cm)
            </label>
            <input
              type="number"
              min="50"
              max="272"
              step="0.5"
              value={formData.height_cm}
              onChange={(e) => handleInputChange('height_cm', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Section 2: 🧪 Comprehensive Liver Function Tests (LFTs) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Serum Liver Enzymes &amp; Bilirubin Fractionation
            </h3>
          </div>
          <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
            Biochemical Pattern: {injuryPattern.pattern}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* ALT */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              ALT / SGPT <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="5000"
                step="1"
                required
                value={formData.alt_sgpt}
                onChange={(e) => handleInputChange('alt_sgpt', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">U/L</span>
            </div>
          </div>

          {/* AST */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              AST / SGOT <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="5000"
                step="1"
                required
                value={formData.ast_sgot}
                onChange={(e) => handleInputChange('ast_sgot', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">U/L</span>
            </div>
          </div>

          {/* Total Bilirubin */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Total Bilirubin <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                max="40.0"
                step="0.1"
                required
                value={formData.total_bilirubin}
                onChange={(e) => handleInputChange('total_bilirubin', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>

          {/* Direct Bilirubin */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Direct (Conjugated) Bilirubin
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.0"
                max="30.0"
                step="0.1"
                value={formData.direct_bilirubin}
                onChange={(e) => handleInputChange('direct_bilirubin', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">mg/dL</span>
            </div>
          </div>
        </div>

        {/* Row 2: ALP, GGT, Reference Limits */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-slate-100 dark:border-slate-700">
          {/* ALP */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Alkaline Phosphatase (ALP) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="3000"
                step="1"
                required
                value={formData.alkaline_phosphatase}
                onChange={(e) => handleInputChange('alkaline_phosphatase', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">U/L</span>
            </div>
          </div>

          {/* GGT */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              GGT (Gamma-Glutamyl Transferase)
            </label>
            <div className="relative">
              <input
                type="number"
                min="5"
                max="2000"
                step="1"
                value={formData.ggt_gamma_gt}
                onChange={(e) => handleInputChange('ggt_gamma_gt', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">U/L</span>
            </div>
          </div>

          {/* ALT ULN */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              ALT Lab Upper Normal (ULN)
            </label>
            <input
              type="number"
              step="1"
              value={formData.alt_uln}
              onChange={(e) => handleInputChange('alt_uln', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* ALP ULN */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              ALP Lab Upper Normal (ULN)
            </label>
            <input
              type="number"
              step="1"
              value={formData.alp_uln}
              onChange={(e) => handleInputChange('alp_uln', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Section 3: 🧬 Hepatic Synthetic Function & Coagulation */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. Synthetic Liver Function &amp; Coagulation Reserve
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            A/G Ratio: {agRatio.toFixed(2)} • Globulin: {globulin.toFixed(1)} g/dL
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Serum Albumin */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Serum Albumin <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1.0"
                max="6.0"
                step="0.1"
                required
                value={formData.albumin}
                onChange={(e) => handleInputChange('albumin', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">g/dL</span>
            </div>
          </div>

          {/* Total Protein */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Total Serum Protein
            </label>
            <div className="relative">
              <input
                type="number"
                min="3.0"
                max="12.0"
                step="0.1"
                value={formData.total_proteins}
                onChange={(e) => handleInputChange('total_proteins', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">g/dL</span>
            </div>
          </div>

          {/* INR */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              INR (Coagulation Screen) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0.5"
              max="10.0"
              step="0.05"
              required
              value={formData.inr}
              onChange={(e) => handleInputChange('inr', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          {/* Prothrombin Time */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Prothrombin Time (PT)
            </label>
            <div className="relative">
              <input
                type="number"
                min="8.0"
                max="60.0"
                step="0.5"
                value={formData.prothrombin_time}
                onChange={(e) => handleInputChange('prothrombin_time', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">sec</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: 🦠 Viral Hepatitis Serology Panel (WHO Guidelines) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Microscope className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Viral Hepatitis Serological &amp; Molecular Panel (WHO 2024 Framework)
            </h3>
          </div>
          <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
            A, B, C, D, E Etiological Confirmation
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Anti-HAV IgM */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Anti-HAV IgM (Acute Hepatitis A)
            </label>
            <select
              value={formData.anti_hav_igm}
              onChange={(e) => handleInputChange('anti_hav_igm', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="negative">Negative</option>
              <option value="positive">POSITIVE (Acute HAV)</option>
              <option value="pending">Pending</option>
              <option value="not_performed">Not performed</option>
            </select>
          </div>

          {/* HBsAg */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              HBsAg (Hepatitis B Surface Antigen)
            </label>
            <select
              value={formData.hbsag}
              onChange={(e) => handleInputChange('hbsag', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="negative">Negative</option>
              <option value="positive">POSITIVE (HBV Detected)</option>
              <option value="pending">Pending</option>
              <option value="not_performed">Not performed</option>
            </select>
          </div>

          {/* Anti-HCV */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Anti-HCV (Hepatitis C Antibody)
            </label>
            <select
              value={formData.anti_hcv}
              onChange={(e) => handleInputChange('anti_hcv', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="negative">Negative</option>
              <option value="positive">POSITIVE (HCV Screen+)</option>
              <option value="pending">Pending</option>
              <option value="not_performed">Not performed</option>
            </select>
          </div>

          {/* Anti-HEV IgM */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Anti-HEV IgM (Acute Hepatitis E)
            </label>
            <select
              value={formData.anti_hev_igm}
              onChange={(e) => handleInputChange('anti_hev_igm', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="negative">Negative</option>
              <option value="positive">POSITIVE (Acute HEV)</option>
              <option value="pending">Pending</option>
              <option value="not_performed">Not performed</option>
            </select>
          </div>
        </div>

        {/* Conditional Expanded HBV Panel */}
        {formData.hbsag === 'positive' && (
          <div className="bg-sky-50/50 dark:bg-sky-950/20 p-4 rounded-xl border border-sky-200 dark:border-sky-800/40 mt-3">
            <h4 className="text-xs font-bold text-sky-900 dark:text-sky-300 uppercase tracking-wider mb-2">
              Advanced Hepatitis B Diagnostic Differentiation
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Anti-HBc IgM (Acute vs Chronic HBV)
                </label>
                <select
                  value={formData.anti_hbc_igm}
                  onChange={(e) => handleInputChange('anti_hbc_igm', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                >
                  <option value="positive">Positive (Acute HBV Flare)</option>
                  <option value="negative">Negative (Chronic HBV)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  HBeAg (Viral Replication)
                </label>
                <select
                  value={formData.hbeag}
                  onChange={(e) => handleInputChange('hbeag', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                >
                  <option value="positive">Positive (High Infectivity)</option>
                  <option value="negative">Negative</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  HBV DNA Viral Load
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1,200,000 IU/mL"
                  value={formData.hbv_dna}
                  onChange={(e) => handleInputChange('hbv_dna', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 5: 🌡️ Clinical Symptoms & Jaundice Evaluation */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            5. Clinical Symptoms, Jaundice &amp; Cholestatic Manifestations
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          {/* Jaundice */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Clinical Jaundice / Scleral Icterus
            </label>
            <select
              value={formData.jaundice}
              onChange={(e) => handleInputChange('jaundice', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Yellow eyes/skin)</option>
            </select>
          </div>

          {/* Dark Urine */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Dark Urine (Bilirubinuria)
            </label>
            <select
              value={formData.dark_urine}
              onChange={(e) => handleInputChange('dark_urine', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Tea-colored urine)</option>
            </select>
          </div>

          {/* Pale Clay Stool */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Pale / Clay-Colored Stool (Acholic)
            </label>
            <select
              value={formData.pale_clay_stool}
              onChange={(e) => handleInputChange('pale_clay_stool', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Cholestatic acholic stool)</option>
            </select>
          </div>

          {/* RUQ Pain */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Right Upper Quadrant (RUQ) Pain
            </label>
            <select
              value={formData.ruq_pain}
              onChange={(e) => handleInputChange('ruq_pain', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Hepatic capsule stretch)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 6: ⚠️ Severe Hepatic Dysfunction & Encephalopathy Screen */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6. Severe Hepatic Dysfunction &amp; Encephalopathy Safety Screen
            </h3>
          </div>
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
            Emergency Evaluation Layer
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Altered Sensorium / Asterixis
            </label>
            <select
              value={formData.altered_mental_status}
              onChange={(e) => handleInputChange('altered_mental_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No (Alert &amp; Oriented)</option>
              <option value="yes">Yes (Confusion / Flapping Tremor)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Excessive Daytime Somnolence
            </label>
            <select
              value={formData.excessive_sleepiness}
              onChange={(e) => handleInputChange('excessive_sleepiness', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Inverted Sleep-Wake Cycle)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Severe Hypoglycemia Episodes
            </label>
            <select
              value={formData.severe_hypoglycemia}
              onChange={(e) => handleInputChange('severe_hypoglycemia', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Impaired Gluconeogenesis)</option>
            </select>
          </div>
        </div>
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
              <span>Synthesizing Hepatic Function &amp; Viral Diagnostics...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Hepatitis AI Assessment (v1.2.0 Gradient Boosting)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
