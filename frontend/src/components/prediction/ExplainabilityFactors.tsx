import React from 'react';
import { TrendingUp, ShieldAlert, CheckCircle2, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { FactorExplanation } from '../../types';
import { Badge } from '../common/Badge';

interface ExplainabilityFactorsProps {
  factors: FactorExplanation[];
}

export const ExplainabilityFactors: React.FC<ExplainabilityFactorsProps> = ({ factors }) => {
  if (!factors || factors.length === 0) {
    return (
      <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
        No specific isolated outlier factors detected. Prediction is based on global ensemble feature interactions.
      </div>
    );
  }

  const riskFactors = factors.filter((f) => f.impact.includes('Positive') || f.impact.includes('High') || f.impact.includes('Moderate'));
  const protectiveFactors = factors.filter((f) => f.impact.includes('Protective') || f.impact.includes('Normal') || f.impact.includes('Negative'));

  const getImpactBadge = (impact: string) => {
    if (impact.includes('High Positive')) {
      return (
        <Badge variant="danger" size="sm" className="gap-1">
          <ShieldAlert className="w-3 h-3" />
          {impact}
        </Badge>
      );
    }
    if (impact.includes('Moderate')) {
      return (
        <Badge variant="warning" size="sm" className="gap-1">
          <AlertCircle className="w-3 h-3" />
          {impact}
        </Badge>
      );
    }
    return (
      <Badge variant="success" size="sm" className="gap-1">
        <CheckCircle2 className="w-3 h-3" />
        {impact}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* High-Level Risk Factors vs Positive Factors Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Risk Factors Card */}
        <div className="p-5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 space-y-3">
          <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold text-xs">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>Key Contributing Risk Factors ({riskFactors.length})</span>
          </div>
          {riskFactors.length === 0 ? (
            <p className="text-xs text-rose-600/80">No prominent elevated risk factors detected in this assessment.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {riskFactors.map((rf, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-800 dark:text-slate-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                  <div>
                    <strong className="text-rose-900 dark:text-rose-300 font-semibold">{rf.featureName}: </strong>
                    <span className="text-slate-600 dark:text-slate-400">{rf.description}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Positive / Protective Factors Card */}
        <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Protective & Favorable Factors ({protectiveFactors.length})</span>
          </div>
          {protectiveFactors.length === 0 ? (
            <p className="text-xs text-emerald-600/80">No specific protective biomarkers recorded in the optional inputs.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {protectiveFactors.map((pf, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-800 dark:text-slate-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div>
                    <strong className="text-emerald-900 dark:text-emerald-300 font-semibold">{pf.featureName}: </strong>
                    <span className="text-slate-600 dark:text-slate-400">{pf.description}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Comprehensive Factor Table */}
      <div className="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <th className="py-3 px-4">Clinical Indicator</th>
              <th className="py-3 px-4">Observed Value</th>
              <th className="py-3 px-4">Standard Reference</th>
              <th className="py-3 px-4">Model Weight / Impact</th>
              <th className="py-3 px-4">AI Clinical Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {factors.map((f, i) => (
              <tr key={i} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                  {f.featureName}
                </td>
                <td className="py-3 px-4 font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {String(f.patientValue)}
                </td>
                <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                  {f.referenceRange}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  {getImpactBadge(f.impact)}
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
                  {f.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
