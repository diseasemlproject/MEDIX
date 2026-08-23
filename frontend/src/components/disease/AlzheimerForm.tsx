import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Eye,
  FileText,
  Flame,
  HeartPulse,
  HelpCircle,
  Home,
  Info,
  Layers,
  MapPin,
  Microscope,
  Pill,
  Radio,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Thermometer,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface AlzheimerFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const AlzheimerForm: React.FC<AlzheimerFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Information
    age: 81,
    gender: 'female',
    sex: 'female',
    education_level: 'secondary',
    education_years: 12,
    assessment_language: 'english',

    // Section 2: Cognitive Batteries
    mmse_score: 17,
    mmse: 17,
    moca_score: 14,
    moca: 14,

    // Section 3: Functional Staging
    functional_assessment_fast: '5',
    fast_stage: 5,
    adl_score: 4,
    basic_adl_score: 4,

    // Section 4: Memory Complaints & Progression
    memory_complaints: 'both patient and informant report concerns',
    subjective_memory_complaints: 'yes',
    repeating_questions: 'yes',
    misplacing_objects: 'yes',
    forgetting_conversations: 'yes',
    forgetting_appointments: 'yes',
    forgetting_names: 'yes',
    getting_lost: 'yes',
    difficulty_learning_new: 'yes',
    onset_duration: '2–5 years',
    progression_pattern: 'gradual progression',
    rate_of_decline: 'moderate',
    recent_sudden_change: 'no',

    // Section 5: Real-World Autonomy & IADLs
    managing_finances: 'dependent',
    managing_medications: 'dependent',
    cooking: 'dependent',
    shopping: 'dependent',
    transportation: 'dependent',
    using_phone: 'needs assistance',
    driving_status: 'stopped',
    wandering_risk: 'yes',
    falls_history: 'occasional',

    // Section 6: Informant & Behavioral Symptoms
    informant_available: 'yes',
    informant_relationship: 'child',
    informant_reliability: 'reliable',
    behavioral_symptoms: 'yes',
    neuropsychiatric_symptoms: 'yes',
    depression_symptoms: 'mild',
    anxiety: 'yes',
    apathy: 'yes',
    agitation: 'no',
    hallucinations: 'no',
    delusions: 'no',
    sleep_disturbance: 'yes',

    // Section 7: Delirium & Acute Confusion Check
    sudden_onset_confusion: 'no',
    fluctuating_attention: 'no',

    // Section 8: Risk Factors & Biomarkers
    family_history_dementia: 'yes',
    family_history_alzheimers: 'yes',
    hypertension: 'yes',
    diabetes: 'no',
    vitamin_b12_deficiency: 'no',
    thyroid_disease: 'no',
    brain_imaging_available: 'yes',
    imaging_type: 'mri',
    hippocampal_atrophy: 'moderate',
    generalized_atrophy: 'moderate',
    white_matter_disease: 'mild',
    amyloid_biomarker_status: 'positive',
    ptau_biomarker_status: 'abnormal',
  });

  const [activePreset, setActivePreset] = useState<string | null>(null);

  // --- Auto-Calculations & Interpretations ---

  // 1. MMSE Interpretation
  const mmseVal = Number(formData.mmse_score || formData.mmse || 0);
  const getMmseInterpretation = () => {
    if (mmseVal >= 27) return { label: 'Normal Cognitive Range (27–30)', color: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
    if (mmseVal >= 24) return { label: 'Mild / Borderline Cognitive Decline (24–26)', color: 'text-sky-400', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
    if (mmseVal >= 18) return { label: 'Mild-to-Moderate Cognitive Impairment (18–23)', color: 'text-amber-400', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    return { label: 'Moderate-to-Severe Cognitive Impairment (<18)', color: 'text-rose-400', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
  };
  const mmseInterp = getMmseInterpretation();

  // 2. FAST Staging
  const fastStageNum = Number(formData.functional_assessment_fast || formData.fast_stage || 1);
  const getFastInterpretation = () => {
    const fastMap: Record<number, { label: string; stage: string; color: string }> = {
      1: { label: 'Normal Adult / No Functional Impairment', stage: 'Stage 1', color: 'text-emerald-400' },
      2: { label: 'Normal Older Adult / Subjective Memory Concerns', stage: 'Stage 2', color: 'text-teal-400' },
      3: { label: 'Mild Cognitive Impairment (MCI) / Complex Task Difficulty', stage: 'Stage 3', color: 'text-sky-400' },
      4: { label: 'Mild Dementia / Loss of Instrumental Autonomy (IADLs)', stage: 'Stage 4', color: 'text-amber-400' },
      5: { label: 'Moderate Dementia / Needs Assistance Choosing Clothes', stage: 'Stage 5', color: 'text-rose-400' },
      6: { label: 'Moderately Severe Dementia / Assistance with Basic ADLs', stage: 'Stage 6', color: 'text-rose-400' },
      7: { label: 'Severe Dementia / Total Physical Dependency', stage: 'Stage 7', color: 'text-rose-400' },
    };
    return fastMap[fastStageNum] || { label: `Stage ${fastStageNum}`, stage: `Stage ${fastStageNum}`, color: 'text-slate-300' };
  };
  const fastInterp = getFastInterpretation();

  // 3. IADL Dependency Count
  const iadlFields = ['managing_finances', 'managing_medications', 'cooking', 'shopping', 'transportation', 'using_phone'];
  const dependentIadls = iadlFields.filter((f) => formData[f] === 'dependent').length;

  // 4. Delirium / Acute Confusion Warning
  const isAcuteConfusion = formData.sudden_onset_confusion === 'yes' || formData.fluctuating_attention === 'yes';

  // Handle Input Changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'mmse_score') next.mmse = value;
      if (field === 'moca_score') next.moca = value;
      if (field === 'functional_assessment_fast') next.fast_stage = value;
      if (field === 'adl_score') next.basic_adl_score = value;
      if (field === 'memory_complaints') next.subjective_memory_complaints = value === 'none' ? 'no' : 'yes';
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

  const alzheimerPresets = SAMPLE_PRESETS['alzheimer'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300">
                Cognitive Neurology &amp; ADNI Staging
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.5.0 Random Forest Classifier
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Cognitive, Functional &amp; Alzheimer's Disease Risk Assessment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Evaluates neurocognitive decline, memory deficits, and functional staging using standardized MMSE and clinical dementia batteries.
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {alzheimerPresets.map((preset) => {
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
                      ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-950/30'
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
            <Layers className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-300">
              Cognitive Domain &amp; Functional Staging Synthesis
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${mmseInterp.badge}`}>
            {fastInterp.stage}: {fastInterp.label.split('/')[0]}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Aspect 1: MMSE & MoCA */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">1. Psychometric Screening</span>
              <span className="text-[10px] text-indigo-400 font-semibold">MMSE &amp; MoCA</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              MMSE: {mmseVal}/30 {formData.moca_score ? `• MoCA: ${formData.moca_score}/30` : ''}
            </p>
            <p className={`text-[11px] ${mmseInterp.color}`}>
              {mmseInterp.label.split('(')[0]}
            </p>
          </div>

          {/* Aspect 2: Functional Autonomy */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">2. Functional Autonomy</span>
              <span className="text-[10px] text-sky-400 font-semibold">ADL &amp; IADL</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              ADL Score: {formData.adl_score}/10
            </p>
            <p className="text-[11px] text-slate-400">
              {dependentIadls > 0 ? `${dependentIadls} IADLs Dependent` : 'Independent Autonomy'}
            </p>
          </div>

          {/* Aspect 3: Memory Anamnesis */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">3. Memory Deficits</span>
              <span className="text-[10px] text-amber-400 font-semibold">Anamnesis</span>
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              {formData.memory_complaints === 'none' ? 'No Complaints' : 'Memory Concerns Present'}
            </p>
            <p className="text-[11px] text-slate-400">
              Duration: {formData.onset_duration}
            </p>
          </div>

          {/* Aspect 4: Biomarker & Imaging */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">4. Biomarker &amp; Imaging</span>
              <span className="text-[10px] text-emerald-400 font-semibold">Pathology</span>
            </div>
            <p className="text-xs font-bold text-white mb-1">
              MRI: {formData.hippocampal_atrophy ? `${formData.hippocampal_atrophy} Atrophy` : 'Not assessed'}
            </p>
            <p className="text-[11px] text-slate-400">
              Amyloid: {formData.amyloid_biomarker_status}
            </p>
          </div>
        </div>
      </div>

      {/* Acute Confusion / Delirium Safety Banner */}
      {isAcuteConfusion && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-500 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200 shadow-md">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
              SAFETY ALERT: Potential Acute Confusional State / Delirium Reported
            </span>
            <p className="mt-1">
              Sudden onset (&lt;48 hours) or fluctuating attention patterns suggest an acute, potentially reversible delirium or systemic medical etiology (infection, metabolic disturbance, polypharmacy) rather than gradual Alzheimer's disease progression. Urgent medical evaluation is recommended.
            </p>
          </div>
        </div>
      )}

      {/* Section 1: 👤 Patient Information & Education Context */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Patient Demographics &amp; Educational Stratification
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
                min="40"
                max="105"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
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
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Prefer not to say</option>
            </select>
          </div>

          {/* Education Level */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Education Level <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.education_level}
              onChange={(e) => handleInputChange('education_level', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no_formal">No Formal Education (&lt;5 yrs)</option>
              <option value="primary">Primary (5–8 yrs)</option>
              <option value="secondary">Secondary (9–12 yrs)</option>
              <option value="higher_secondary">Higher Secondary (13–14 yrs)</option>
              <option value="graduate">Graduate Degree (15–16 yrs)</option>
              <option value="postgraduate">Postgraduate Degree (&gt;16 yrs)</option>
            </select>
          </div>

          {/* Assessment Language */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Assessment Language
            </label>
            <select
              value={formData.assessment_language}
              onChange={(e) => handleInputChange('assessment_language', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="english">English</option>
              <option value="kannada">Kannada</option>
              <option value="hindi">Hindi</option>
              <option value="telugu">Telugu</option>
              <option value="other">Other Language</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: 🧠 Standardized Cognitive Screening (MMSE & MoCA) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Standardized Cognitive Psychometric Screening
            </h3>
          </div>
          <span className={`text-xs font-bold ${mmseInterp.color}`}>
            {mmseInterp.label}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          {/* MMSE */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mini-Mental State Exam (MMSE) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="30"
                step="1"
                required
                value={formData.mmse_score}
                onChange={(e) => handleInputChange('mmse_score', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">/ 30</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Normal: 27–30; MCI: 24–26; Impairment: &lt;24</p>
          </div>

          {/* MoCA */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Montreal Cognitive Assessment (MoCA)
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="30"
                step="1"
                value={formData.moca_score || ''}
                onChange={(e) => handleInputChange('moca_score', e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="Optional (0–30)"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">/ 30</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Sensitive executive &amp; visuospatial screen</p>
          </div>

          {/* FAST Staging */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Functional Assessment Staging (FAST) <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.functional_assessment_fast}
              onChange={(e) => handleInputChange('functional_assessment_fast', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="1">Stage 1: Normal adult (No decline)</option>
              <option value="2">Stage 2: Normal older adult (Subjective concerns)</option>
              <option value="3">Stage 3: Mild Cognitive Impairment (Complex task deficits)</option>
              <option value="4">Stage 4: Mild Dementia (IADL loss - finances, cooking)</option>
              <option value="5">Stage 5: Moderate Dementia (Needs assistance with dressing)</option>
              <option value="6">Stage 6: Moderately Severe (Assistance bathing/toileting)</option>
              <option value="7">Stage 7: Severe Dementia (Total physical dependency)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 3: 📝 Memory Anamnesis & Symptom Progression */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            3. Memory Deficits, Informant Anamnesis &amp; Progression History
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Memory Complaint Reporting
            </label>
            <select
              value={formData.memory_complaints}
              onChange={(e) => handleInputChange('memory_complaints', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="none">None (No concerns)</option>
              <option value="patient reports memory concerns">Patient reports concerns</option>
              <option value="informant reports memory concerns">Informant reports concerns</option>
              <option value="both patient and informant report concerns">Both patient &amp; informant report concerns</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Symptom Duration / Onset
            </label>
            <select
              value={formData.onset_duration}
              onChange={(e) => handleInputChange('onset_duration', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="< 6 months">&lt; 6 months</option>
              <option value="6–12 months">6–12 months</option>
              <option value="1–2 years">1–2 years</option>
              <option value="2–5 years">2–5 years</option>
              <option value="> 5 years">&gt; 5 years</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Progression Pattern
            </label>
            <select
              value={formData.progression_pattern}
              onChange={(e) => handleInputChange('progression_pattern', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="stable">Stable</option>
              <option value="gradual progression">Gradual progression (Insidious)</option>
              <option value="rapid progression">Rapid progression</option>
              <option value="stepwise progression">Stepwise progression (Vascular)</option>
              <option value="fluctuating">Fluctuating</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Repeating Questions
            </label>
            <select
              value={formData.repeating_questions}
              onChange={(e) => handleInputChange('repeating_questions', e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Misplacing Objects
            </label>
            <select
              value={formData.misplacing_objects}
              onChange={(e) => handleInputChange('misplacing_objects', e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Getting Lost in Familiar Places
            </label>
            <select
              value={formData.getting_lost}
              onChange={(e) => handleInputChange('getting_lost', e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Learning New Information
            </label>
            <select
              value={formData.difficulty_learning_new}
              onChange={(e) => handleInputChange('difficulty_learning_new', e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5"
            >
              <option value="no">Normal</option>
              <option value="yes">Difficulty</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🏠 Functional Autonomy (ADLs & IADLs) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Home className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Activities of Daily Living (ADL &amp; IADL Functional Autonomy)
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            ADL Score: {formData.adl_score}/10
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Basic ADL Autonomy Score (0–10) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              max="10"
              step="1"
              required
              value={formData.adl_score}
              onChange={(e) => handleInputChange('adl_score', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Financial Management (Banking/Bills)
            </label>
            <select
              value={formData.managing_finances}
              onChange={(e) => handleInputChange('managing_finances', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="independent">Independent</option>
              <option value="needs assistance">Needs assistance</option>
              <option value="dependent">Dependent</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Medication Management
            </label>
            <select
              value={formData.managing_medications}
              onChange={(e) => handleInputChange('managing_medications', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="independent">Independent</option>
              <option value="needs assistance">Needs assistance</option>
              <option value="dependent">Dependent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 5: 🎭 Neuropsychiatric & Delirium Safety Layer */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5. Behavioral Symptoms &amp; Acute Delirium Screening
            </h3>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Neuropsychiatric Inventory
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Apathy / Loss of Initiative
            </label>
            <select
              value={formData.apathy}
              onChange={(e) => handleInputChange('apathy', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Sleep-Wake Disruption
            </label>
            <select
              value={formData.sleep_disturbance}
              onChange={(e) => handleInputChange('sleep_disturbance', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Sudden Onset Confusion (&lt;48h)
            </label>
            <select
              value={formData.sudden_onset_confusion}
              onChange={(e) => handleInputChange('sudden_onset_confusion', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No (Chronic progression)</option>
              <option value="yes">Yes (Acute delirium alert)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-base shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Cognitive Staging &amp; Dementia Risk...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Alzheimer's AI Assessment (v1.5.0 Random Forest)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
