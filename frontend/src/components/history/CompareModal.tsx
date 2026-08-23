import React from 'react';
import { X, ArrowRight, GitCompare, Calendar, CheckCircle2 } from 'lucide-react';
import { PredictionHistoryItem } from '../../types';
import { RiskBadge } from '../common/Badge';

interface CompareModalProps {
  items: PredictionHistoryItem[];
  onClose: () => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({ items, onClose }) => {
  if (!items || items.length < 2) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Side-by-Side Clinical Assessment Comparison
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 min-w-[600px]">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div>
                  <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider block">
                    {item.category}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {item.diseaseName}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Risk Level:</span>
                    <RiskBadge level={item.riskLevel} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Risk Score:</span>
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {item.riskScore}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Probability:</span>
                    <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      {item.probability ? `${(item.probability * 100).toFixed(1)}%` : `${item.riskScore}%`}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  <p><strong>Result:</strong> {item.predictionResult.replace('_', ' ')}</p>
                  <p className="mt-1"><strong>Model:</strong> {item.modelName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold hover:bg-cyan-600 transition-colors"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
