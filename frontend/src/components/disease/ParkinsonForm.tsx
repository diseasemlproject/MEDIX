import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Award,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  FileText,
  Flame,
  Footprints,
  HeartPulse,
  HelpCircle,
  Home,
  Info,
  Layers,
  MapPin,
  Mic,
  MicOff,
  Microscope,
  Moon,
  Pill,
  Radio,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Thermometer,
  User,
  Users,
  Volume2,
  Zap,
} from 'lucide-react';
import { DiseaseDetail } from '../../types';
import { SAMPLE_PRESETS } from './SampleDataPresets';

interface ParkinsonFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const ParkinsonForm: React.FC<ParkinsonFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  // --- Form State ---
  const [formData, setFormData] = useState<Record<string, any>>({
    // Section 1: Patient Information
    age: 71,
    gender: 'male',
    sex: 'male',
    diagnosis_status: 'previously diagnosed parkinsons disease',

    // Section 2: Acoustic Voice Features (Oxford Cohort)
    mdvp_fo_hz: 122.0,
    fo: 122.0,
    mdvp_fhi_hz: 150.0,
    mdvp_flo_hz: 95.0,
    jitter_percent: 0.014,
    mdvp_jitter: 0.014,
    shimmer: 0.065,
    mdvp_shimmer: 0.065,
    hnr: 14.5,
    nhr: 0.045,
    rpde: 0.62,
    dfa: 0.76,
    dysphonia_severity: 'moderate',

    // Section 3: Cardinal Motor Symptoms
    tremor_severity: '3',
    resting_tremor_severity: 'moderate',
    tremor_distribution: 'both hands',
    tremor_at_rest: 'yes',
    tremor_action: 'no',
    bradykinesia_score: '3',
    bradykinesia: 'moderate',
    finger_tapping_difficulty: 'moderate',
    rapid_alternating_movements: 'moderate',
    movement_initiation_difficulty: 'moderate',
    muscle_rigidity: 'moderate',
    rigidity_distribution: 'bilateral',
    neck_rigidity: 'yes',

    // Section 4: Gait & Mobility
    walking_difficulty: 'moderate',
    shuffling_gait: 'yes',
    reduced_arm_swing: 'yes',
    freezing_of_gait: 'no',
    turning_difficulty: 'yes',
    postural_instability: 'yes',
    falls_last_6m: 1,
    near_falls: 'occasional',

    // Section 5: Pharmacotherapy & Fluctuations
    taking_medication: 'yes',
    medication_category: 'levodopa',
    medication_state: 'on',
    levodopa_response: 'moderate improvement',
    wearing_off: 'yes',
    dyskinesia: 'no',

    // Section 6: Non-Motor Symptoms & Sleep
    loss_of_smell: 'yes',
    constipation: 'yes',
    orthostatic_dizziness: 'yes',
    rem_sleep_behavior: 'yes',
    excessive_daytime_sleepiness: 'yes',

    // Section 7: Functional Autonomy (ADLs)
    dressing: 'needs assistance',
    bathing: 'needs assistance',
    eating: 'independent',
    toileting: 'independent',
    medication_management: 'needs assistance',
    financial_management: 'needs assistance',

    // Section 8: Progression
    disease_duration_years: 4,
    progression_rate: 'moderate progression',
  });

  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  // --- Real-time Acoustic & Motor Calculations ---

  // 1. Phonation Dysphonia Index
  const jitterVal = Number(formData.jitter_percent || formData.mdvp_jitter || 0);
  const shimmerVal = Number(formData.shimmer || formData.mdvp_shimmer || 0);
  const hnrVal = Number(formData.hnr || 0);

  const getAcousticInterpretation = () => {
    if (jitterVal >= 0.010 || shimmerVal >= 0.050 || hnrVal <= 15.0) {
      return { label: 'Marked Dysphonia / Vocal Instability', color: 'text-rose-400', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
    }
    if (jitterVal >= 0.005 || shimmerVal >= 0.025 || hnrVal <= 20.0) {
      return { label: 'Mild-to-Moderate Phonation Perturbation', color: 'text-amber-400', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    }
    return { label: 'Normal Phonation Acoustic Profile', color: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
  };
  const acousticInterp = getAcousticInterpretation();

  // 2. Motor Signs Severity
  const tremorVal = Number(formData.tremor_severity || 0);
  const bradyVal = Number(formData.bradykinesia_score || 0);
  const getMotorInterpretation = () => {
    if (tremorVal >= 3 || bradyVal >= 3) return { label: 'Prominent Extrapyramidal Signs', color: 'text-rose-400' };
    if (tremorVal >= 1 || bradyVal >= 1) return { label: 'Mild / Emergent Motor Signs', color: 'text-amber-400' };
    return { label: 'Intact Motor Speed & No Resting Tremor', color: 'text-emerald-400' };
  };
  const motorInterp = getMotorInterpretation();

  // Handle Input Changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'mdvp_fo_hz') next.fo = value;
      if (field === 'jitter_percent') next.mdvp_jitter = value;
      if (field === 'shimmer') next.mdvp_shimmer = value;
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

  const parkinsonPresets = SAMPLE_PRESETS['parkinson'] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Header & 1-Click Viva Presets */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
                Movement Disorders &amp; Oxford Acoustic Cohort
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                v1.3.0 Support Vector Classifier (RBF)
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Parkinson's Motor, Voice &amp; Functional Assessment System
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Analyzes vocal acoustic dysphonia perturbations (Jitter, Shimmer, HNR), cardinal extrapyramidal motor signs, gait mobility, and non-motor features.
            </p>
          </div>
        </div>

        {/* 1-Click Viva Presets */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1-Click Demo Profiles (Viva / Evaluation Presets)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {parkinsonPresets.map((preset) => {
              const isSelected = activePreset === preset.name;
              const isHigh = preset.expectedRisk === 'HIGH';
              const isMod = preset.expectedRisk === 'MODERATE';
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset.name, preset.values)}
                  className={`relative p-3 rounded-xl text-left transition-all border ${
                    isSelected
                      ? 'border-sky-500 ring-2 ring-sky-500/20 bg-sky-50/50 dark:bg-sky-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {preset.name}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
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
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">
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
            <Layers className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              Biomarker, Motor &amp; Non-Motor Clinical Matrix
            </h3>
          </div>
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${acousticInterp.badge}`}>
            {acousticInterp.label}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Aspect 1: Acoustic Phonation */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">1. Vocal Biomarkers</span>
              <Volume2 className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Fo: {formData.mdvp_fo_hz} Hz • HNR: {formData.hnr} dB
            </p>
            <p className="text-[11px] text-slate-400">
              Jitter: {(jitterVal * 100).toFixed(2)}% • Shimmer: {Number(shimmerVal).toFixed(3)}
            </p>
          </div>

          {/* Aspect 2: Cardinal Motor Signs */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">2. Motor Manifestations</span>
              <Activity className="w-4 h-4 text-indigo-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Tremor: {formData.tremor_severity}/4 • Bradykinesia: {formData.bradykinesia_score}/4
            </p>
            <p className={`text-[11px] ${motorInterp.color}`}>
              {formData.muscle_rigidity ? `Rigidity: ${formData.muscle_rigidity}` : 'No rigidity recorded'}
            </p>
          </div>

          {/* Aspect 3: Gait & Balance */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">3. Gait &amp; Mobility</span>
              <Footprints className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1 truncate">
              {formData.shuffling_gait === 'yes' ? 'Shuffling Gait' : 'Normal Cadence'}
              {formData.freezing_of_gait === 'yes' ? ' • Freezing' : ''}
            </p>
            <p className="text-[11px] text-slate-400">
              Falls (6m): {formData.falls_last_6m} • Instability: {formData.postural_instability}
            </p>
          </div>

          {/* Aspect 4: Non-Motor Markers */}
          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-slate-300">4. Non-Motor &amp; Sleep</span>
              <Moon className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs font-bold text-white mb-1">
              Hyposmia: {formData.loss_of_smell === 'yes' ? 'Present' : 'Normal'}
            </p>
            <p className="text-[11px] text-slate-400">
              RBD Sleep: {formData.rem_sleep_behavior === 'yes' ? 'Active' : 'Negative'}
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: 👤 Patient Information */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <User className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            1. Patient Demographics &amp; Diagnosis Status
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Patient Age <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="30"
                max="100"
                step="1"
                required
                value={formData.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
            </div>
          </div>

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

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Disease Diagnosis Status
            </label>
            <select
              value={formData.diagnosis_status}
              onChange={(e) => handleInputChange('diagnosis_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="no previous parkinsons diagnosis">No previous Parkinson's diagnosis</option>
              <option value="previously diagnosed parkinsons disease">Previously diagnosed Parkinson's disease</option>
              <option value="suspected parkinsonism">Suspected Parkinsonism</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: 🗣️ Acoustic Voice Analysis (Oxford Cohort) */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              2. Biomedical Voice Phonation Features (Oxford Cohort)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsRecording(!isRecording)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              isRecording
                ? 'bg-rose-500 text-white animate-pulse'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isRecording ? 'Listening sustained vowel /a:/...' : 'Simulate Voice Sample'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4">
          {/* Fo */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Fundamental Frequency (Fo) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="60"
                max="300"
                step="0.1"
                required
                value={formData.mdvp_fo_hz}
                onChange={(e) => handleInputChange('mdvp_fo_hz', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">Hz</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Normal: 120–220 Hz</p>
          </div>

          {/* Jitter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              MDVP Jitter % <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0.0001"
              max="0.05"
              step="0.0001"
              required
              value={formData.jitter_percent}
              onChange={(e) => handleInputChange('jitter_percent', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">Normal: &lt; 0.004 (0.4%)</p>
          </div>

          {/* Shimmer */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              MDVP Shimmer (Ratio) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0.001"
              max="0.25"
              step="0.001"
              required
              value={formData.shimmer}
              onChange={(e) => handleInputChange('shimmer', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">Normal: &lt; 0.025</p>
          </div>

          {/* HNR */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Harmonics-to-Noise (HNR) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="45"
                step="0.1"
                required
                value={formData.hnr}
                onChange={(e) => handleInputChange('hnr', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">dB</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Normal: &gt; 20 dB</p>
          </div>
        </div>
      </div>

      {/* Section 3: 🦿 Cardinal Extrapyramidal Motor Signs */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <Activity className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            3. Cardinal Motor Examination (Tremor, Bradykinesia &amp; Rigidity)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-xs">
          {/* Resting Tremor */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Resting Tremor Severity <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.tremor_severity}
              onChange={(e) => handleInputChange('tremor_severity', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="0">Score 0: None (Absent)</option>
              <option value="1">Score 1: Mild (Slight or intermittent)</option>
              <option value="2">Score 2: Moderate (Moderate amplitude, persistent)</option>
              <option value="3">Score 3: Severe (High amplitude, interferes with tasks)</option>
              <option value="4">Score 4: Very Severe (Continuous violent tremor)</option>
            </select>
          </div>

          {/* Bradykinesia */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Bradykinesia / Motor Slowness <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.bradykinesia_score}
              onChange={(e) => handleInputChange('bradykinesia_score', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="0">Score 0: None (Normal speed &amp; amplitude)</option>
              <option value="1">Score 1: Mild (Slight slowness, minimal decrement)</option>
              <option value="2">Score 2: Moderate (Clear slowness, early fatigue)</option>
              <option value="3">Score 3: Severe (Severe hesitation, frequent arrest)</option>
              <option value="4">Score 4: Very Severe (Barely able to initiate task)</option>
            </select>
          </div>

          {/* Rigidity */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Muscle Rigidity (Lead-pipe / Cogwheel)
            </label>
            <select
              value={formData.muscle_rigidity}
              onChange={(e) => handleInputChange('muscle_rigidity', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="none">None (Normal tone)</option>
              <option value="mild">Mild (Felt only with activation)</option>
              <option value="moderate">Moderate (Easily detected tone)</option>
              <option value="severe">Severe (Full range achieved with difficulty)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Tremor Distribution
            </label>
            <select
              value={formData.tremor_distribution}
              onChange={(e) => handleInputChange('tremor_distribution', e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5"
            >
              <option value="right hand">Right Hand</option>
              <option value="left hand">Left Hand</option>
              <option value="both hands">Both Hands</option>
              <option value="leg">Leg / Foot</option>
              <option value="other">Other / Jaw</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Finger Tapping Speed
            </label>
            <select
              value={formData.finger_tapping_difficulty}
              onChange={(e) => handleInputChange('finger_tapping_difficulty', e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5"
            >
              <option value="none">Normal</option>
              <option value="mild">Mild Slowing</option>
              <option value="moderate">Moderate Decrement</option>
              <option value="severe">Severe Arrest</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Neck Rigidity
            </label>
            <select
              value={formData.neck_rigidity}
              onChange={(e) => handleInputChange('neck_rigidity', e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Movement Initiation Delay
            </label>
            <select
              value={formData.movement_initiation_difficulty}
              onChange={(e) => handleInputChange('movement_initiation_difficulty', e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5"
            >
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: 🚶 Gait, Mobility & Postural Instability */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Footprints className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Gait, Postural Stability &amp; Axial Motor Examination
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Fall Risk &amp; Freezing Screen
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Shuffling Gait
            </label>
            <select
              value={formData.shuffling_gait}
              onChange={(e) => handleInputChange('shuffling_gait', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No (Normal clearance)</option>
              <option value="yes">Yes (Shuffling footsteps)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Freezing of Gait (FOG)
            </label>
            <select
              value={formData.freezing_of_gait}
              onChange={(e) => handleInputChange('freezing_of_gait', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Feet glued to floor)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Postural Instability
            </label>
            <select
              value={formData.postural_instability}
              onChange={(e) => handleInputChange('postural_instability', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No (Stable pull test)</option>
              <option value="yes">Yes (Retropulsion &gt;2 steps)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Falls in Last 6 Months
            </label>
            <input
              type="number"
              min="0"
              max="50"
              step="1"
              value={formData.falls_last_6m}
              onChange={(e) => handleInputChange('falls_last_6m', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            />
          </div>
        </div>
      </div>

      {/* Section 5: 💊 Medication & Non-Motor Symptoms */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5. Pharmacotherapy, Fluctuation &amp; Non-Motor Manifestations
            </h3>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Levodopa Response &amp; Autonomic Panel
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Parkinson's Medication
            </label>
            <select
              value={formData.taking_medication}
              onChange={(e) => handleInputChange('taking_medication', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Levodopa / Agonist)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Wearing-Off Episodes
            </label>
            <select
              value={formData.wearing_off}
              onChange={(e) => handleInputChange('wearing_off', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (End-of-dose decline)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Loss of Smell (Hyposmia)
            </label>
            <select
              value={formData.loss_of_smell}
              onChange={(e) => handleInputChange('loss_of_smell', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No (Intact olfaction)</option>
              <option value="yes">Yes (Reduced / Lost smell)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              REM Sleep Behavior (RBD)
            </label>
            <select
              value={formData.rem_sleep_behavior}
              onChange={(e) => handleInputChange('rem_sleep_behavior', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes (Acting out dreams)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-base shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Acoustic Dysphonia &amp; Motor Signs...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Execute Parkinson's AI Assessment (v1.3.0 Acoustic SVM)</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
