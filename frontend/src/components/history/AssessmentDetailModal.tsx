import React, { useEffect, useState } from 'react';
import { X, Download, Calendar, Cpu, Layers, Loader2 } from 'lucide-react';
import { PredictionDetail } from '../../types';
import { RiskBadge } from '../common/Badge';
import { ExplainabilityFactors } from '../prediction/ExplainabilityFactors';
import { exportPredictionToPdf } from '../../utils/exportPdf';
import api from '../../api/client';

interface AssessmentDetailModalProps {
  predictionId: number | null;
  onClose: () => void;
}

export const AssessmentDetailModal: React.FC<AssessmentDetailModalProps> = ({
  predictionId,
  onClose,
}) => {
  const [detail, setDetail] = useState<PredictionDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!predictionId) return;
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/predictions/${predictionId}`);
        if (res.data?.success) {
          setDetail(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load assessment detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [predictionId]);

  if (!predictionId) return null;

  const handleDownloadPdf = async () => {
    if (!detail) return;
    try {
      const response = await api.get(`/reports/${detail.id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `MEDIPRED-X_Assessment_${detail.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      exportPredictionToPdf(detail, detail.patientName);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
          <div>
            <span className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
              Assessment Record #MPX-{String(predictionId).padStart(6, '0')}
            </span>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {detail ? detail.diseaseName : 'Loading Assessment...'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
              <span className="text-xs font-semibold">Retrieving clinical record...</span>
            </div>
          ) : detail ? (
            <>
              {/* Summary Pill Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Stratification Result</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {detail.predictionResult.replace('_', ' ')}
                    </span>
                    <RiskBadge level={detail.riskLevel} />
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Calculated Probability</p>
                  <p className="text-base font-extrabold text-cyan-600 dark:text-cyan-400 mt-0.5">
                    {detail.probability !== undefined ? `${(detail.probability * 100).toFixed(1)}%` : `${detail.riskScore}%`}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Model Engine</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                    {detail.modelName} ({detail.modelVersion})
                  </p>
                </div>
              </div>

              {/* Contributing Factors */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  AI Explainability Factors
                </h4>
                <ExplainabilityFactors factors={detail.topFactors} />
              </div>

              {/* Recorded Clinical Inputs */}
              {detail.inputs && detail.inputs.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Recorded Clinical Parameters
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {detail.inputs.map((inp, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
                      >
                        <span className="text-[10px] font-bold text-slate-400 block truncate">
                          {inp.fieldLabel || inp.fieldName}
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                          {inp.fieldValue} {inp.unit ? `(${inp.unit})` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                <strong>Clinical Safety Notice: </strong> {detail.disclaimer}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-slate-400 text-sm">
              Failed to load assessment details.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={!detail}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-md shadow-cyan-600/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF Report
          </button>
        </div>
      </div>
    </div>
  );
};
