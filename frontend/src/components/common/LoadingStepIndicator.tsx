import React from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';

export type LoadingStage = 'VALIDATING' | 'PREPROCESSING' | 'INFERENCE' | 'GENERATING' | 'COMPLETE';

interface LoadingStepIndicatorProps {
  currentStage: LoadingStage;
  diseaseName?: string;
}

export const LoadingStepIndicator: React.FC<LoadingStepIndicatorProps> = ({
  currentStage,
  diseaseName = 'Assessment',
}) => {
  const steps: { key: LoadingStage; label: string; desc: string }[] = [
    { key: 'VALIDATING', label: 'Validating Clinical Inputs', desc: 'Checking biological bounds and range constraints' },
    { key: 'PREPROCESSING', label: 'Standardizing & Preprocessing', desc: 'Applying StandardScaler transformation and encodings' },
    { key: 'INFERENCE', label: 'Executing AI Inference Model', desc: 'Computing ensemble decision trees & calibrated probabilities' },
    { key: 'GENERATING', label: 'Synthesizing Explainable Insights', desc: 'Extracting key contributing risk factors and report data' },
  ];

  const getStepStatus = (stepKey: LoadingStage) => {
    const order: LoadingStage[] = ['VALIDATING', 'PREPROCESSING', 'INFERENCE', 'GENERATING', 'COMPLETE'];
    const currentIndex = order.indexOf(currentStage);
    const stepIndex = order.indexOf(stepKey);

    if (currentIndex > stepIndex) return 'done';
    if (currentIndex === stepIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 max-w-lg mx-auto shadow-xl text-center">
      <div className="w-16 h-16 bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-inner">
        <Sparkles className="w-8 h-8 animate-pulse" />
      </div>

      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
        Analyzing Clinical Data
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Running specialized predictive machine learning engine for <span className="font-semibold text-cyan-600 dark:text-cyan-400">{diseaseName}</span>
      </p>

      <div className="space-y-4 text-left">
        {steps.map((step) => {
          const status = getStepStatus(step.key);
          return (
            <div
              key={step.key}
              className={`flex items-start gap-3.5 p-3 rounded-xl transition-all ${
                status === 'active'
                  ? 'bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800'
                  : status === 'done'
                  ? 'bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800'
                  : 'opacity-50'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {status === 'done' ? (
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                ) : status === 'active' ? (
                  <div className="w-6 h-6 rounded-full bg-cyan-600 text-white flex items-center justify-center">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 flex items-center justify-center text-xs font-semibold">
                    •
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${status === 'active' ? 'text-cyan-900 dark:text-cyan-200' : 'text-slate-700 dark:text-slate-300'}`}>
                  {step.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
