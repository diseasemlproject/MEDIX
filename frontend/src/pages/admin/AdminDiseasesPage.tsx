import React, { useState, useEffect } from 'react';
import { Cpu, Shield, Database, CheckCircle2, Award, Loader2 } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Sidebar } from '../../components/common/Sidebar';
import { Badge } from '../../components/common/Badge';
import { ModelMetric } from '../../types';
import api from '../../api/client';

export const AdminDiseasesPage: React.FC = () => {
  const [models, setModels] = useState<ModelMetric[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await api.get('/admin/models');
        if (res.data?.success) {
          setModels(res.data.data);
        }
      } catch (e) {
        console.error('Failed to load models:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              <Cpu className="w-4 h-4" />
              <span>Model Performance & Evaluation</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              20 AI Disease Models Registry
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Actual cross-validation metrics, algorithms, training datasets, and ROC-AUC benchmarks
            </p>
          </div>

          {/* Model Metrics Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                <span className="text-xs font-semibold">Loading model registry & benchmarks...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-3.5 px-4">Disease Module</th>
                      <th className="py-3.5 px-4">Algorithm</th>
                      <th className="py-3.5 px-4">Training Dataset</th>
                      <th className="py-3.5 px-4">Accuracy</th>
                      <th className="py-3.5 px-4">Precision</th>
                      <th className="py-3.5 px-4">Recall</th>
                      <th className="py-3.5 px-4">F1 Score</th>
                      <th className="py-3.5 px-4">ROC-AUC</th>
                      <th className="py-3.5 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                    {models.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-sans font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {m.diseaseName}
                          <span className="block text-[10px] text-slate-400 font-normal font-mono">{m.version}</span>
                        </td>
                        <td className="py-3.5 px-4 font-sans text-slate-700 dark:text-slate-300">
                          {m.algorithm}
                        </td>
                        <td className="py-3.5 px-4 font-sans text-slate-500 dark:text-slate-400 truncate max-w-xs" title={`${m.trainingDataset} (${m.datasetSource})`}>
                          {m.trainingDataset}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                          {(m.accuracy * 100).toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                          {(m.precisionVal * 100).toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                          {(m.recallVal * 100).toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-4 font-bold text-purple-600 dark:text-purple-400">
                          {(m.f1Score * 100).toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-4 font-bold text-cyan-600 dark:text-cyan-400">
                          {m.rocAuc ? (m.rocAuc * 100).toFixed(1) + '%' : 'N/A'}
                        </td>
                        <td className="py-3.5 px-4 text-center font-sans">
                          <Badge variant="success" size="sm">{m.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
