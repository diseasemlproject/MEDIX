import React from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Share2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Calendar,
  Cpu,
  Layers,
  History,
} from 'lucide-react';
import { PredictionResponse } from '../../types';
import { RiskSpeedometer } from './RiskSpeedometer';
import { ExplainabilityFactors } from './ExplainabilityFactors';
import { RiskBadge } from '../common/Badge';
import { MedicalDisclaimerBox } from '../common/Alert';
import { exportPredictionToPdf } from '../../utils/exportPdf';
import api from '../../api/client';

interface PredictionResultCardProps {
  result: PredictionResponse;
  onReset: () => void;
  patientName?: string;
}

export const PredictionResultCard: React.FC<PredictionResultCardProps> = ({
  result,
  onReset,
  patientName = 'User',
}) => {
  const handleDownloadPdf = async () => {
    if (result.predictionId) {
      try {
        const response = await api.get(`/reports/${result.predictionId}/pdf`, {
          responseType: 'blob',
        });
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `MEDIPRED-X_Assessment_${result.predictionId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        return;
      } catch (err) {
        console.warn('Backend PDF endpoint failed, using client-side generator:', err);
      }
    }
    // Fallback to client jsPDF
    exportPredictionToPdf(result, patientName);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Status */}
      <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
              Assessment Completed & Saved to History
            </h4>
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              Assessment ID: #MPX-{String(result.predictionId || 1).padStart(6, '0')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadPdf}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF Report
          </button>
        </div>
      </div>

      {/* Main Result Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-8">
          {/* Left Summary (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {result.category || 'Clinical Screening'}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <RiskBadge level={result.riskLevel} />
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {result.diseaseName}
            </h2>

            <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Assessment Stratification</p>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {result.predictionResult.replace('_', ' ')}
                </p>
              </div>
            </div>

            {/* Model Metadata pill list */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Inference Engine</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate block">
                  {result.modelName.split(' ')[0]} {result.modelName.split(' ')[1] || ''}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Model Version</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {result.modelVersion}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Assessment Date</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

          {/* Right Speedometer Gauge (5 cols) */}
          <div className="lg:col-span-5 flex justify-center">
            <RiskSpeedometer
              score={result.riskScore}
              riskLevel={result.riskLevel}
              probability={result.probability}
            />
          </div>
        </div>

        {/* Explainability Section */}
        <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              AI Insights & Primary Contributing Factors
            </h3>
          </div>

          <ExplainabilityFactors factors={result.topFactors} />
        </div>

        {/* Clinical Notes */}
        {result.clinicalNotes && (
          <div className="mt-6 p-4 rounded-2xl bg-cyan-50/50 dark:bg-cyan-950/20 border border-cyan-100 dark:border-cyan-900/40 text-xs text-cyan-900 dark:text-cyan-200">
            <strong className="font-semibold">Clinical Feature Analysis: </strong>
            {result.clinicalNotes}
          </div>
        )}

        {/* Action Controls */}
        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onReset}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Start Another Assessment
          </button>

          <div className="flex items-center gap-2">
            <Link
              to="/history"
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5" />
              View History
            </Link>

            <button
              onClick={handleDownloadPdf}
              className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-md shadow-cyan-600/20 transition-all flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Download Official Report (PDF)
            </button>
          </div>
        </div>
      </div>

      {/* Mandatory Disclaimer */}
      <MedicalDisclaimerBox />
    </div>
  );
};
