import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  PlusCircle,
  History,
  TrendingUp,
  FileText,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Calendar,
  Layers,
  HeartPulse,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Sidebar } from '../components/common/Sidebar';
import { Navbar } from '../components/common/Navbar';
import { Badge, RiskBadge } from '../components/common/Badge';
import { MedicalDisclaimerBox } from '../components/common/Alert';
import { PersonalAnalytics, PredictionHistoryItem } from '../types';
import api from '../api/client';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<PersonalAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const res = await api.get('/analytics/personal');
        if (res.data?.success) {
          setAnalytics(res.data.data);
        }
      } catch (e) {
        console.error('Failed to load personal analytics:', e);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const total = analytics?.totalAssessments || 0;
  const highRisk = analytics?.highRiskCount || 0;
  const modRisk = analytics?.moderateRiskCount || 0;
  const lowRisk = analytics?.lowRiskCount || 0;
  const mostAssessed = analytics?.mostAssessedCategory || 'General Clinical';
  const recentTimeline = analytics?.recentTimeline || [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-8">
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Patient Health Portal
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Welcome back, {user?.fullName || 'Patient'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Monitor your clinical risk assessments and preventive multi-disease screenings
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/assessment"
                className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-md shadow-cyan-600/20 hover:shadow-cyan-600/30 transition-all flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Start New Assessment</span>
              </Link>
            </div>
          </div>

          {/* KPI STATS CARDS (Requirement 15) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1: Total Assessments */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">Total Assessments</span>
                <div className="w-8 h-8 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{total}</p>
              <p className="text-[11px] text-slate-400">Across 20 disease modules</p>
            </div>

            {/* Card 2: High Risk Results */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">High Risk Alerts</span>
                <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">{highRisk}</p>
              <p className="text-[11px] text-slate-400">Clinical evaluation recommended</p>
            </div>

            {/* Card 3: Moderate Risk */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">Moderate / Low Risk</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {modRisk + lowRisk}
              </p>
              <p className="text-[11px] text-slate-400">{lowRisk} low risk, {modRisk} moderate</p>
            </div>

            {/* Card 4: Most Assessed Category */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">Top Category</span>
                <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <HeartPulse className="w-4 h-4" />
                </div>
              </div>
              <p className="text-base font-extrabold text-slate-900 dark:text-white truncate" title={mostAssessed}>
                {mostAssessed}
              </p>
              <p className="text-[11px] text-slate-400">Primary focus area</p>
            </div>
          </div>

          {/* Quick Actions Bar (Requirement 15) */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-900 via-teal-900 to-slate-900 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-lg font-bold">Ready for a preventive health assessment?</h3>
              <p className="text-xs text-cyan-200 max-w-xl">
                Choose from 20 clinical modules including Cardiovascular, Anemia, Respiratory, and Cancer lesion detection.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/diseases"
                className="px-5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-cyan-50 text-xs font-bold transition-all flex items-center gap-1.5 shadow-md"
              >
                <Layers className="w-4 h-4 text-cyan-600" />
                <span>Explore 20 Modules</span>
              </Link>
              <Link
                to="/reports"
                className="px-5 py-2.5 rounded-xl bg-cyan-700/60 hover:bg-cyan-700 text-white border border-cyan-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4" />
                <span>Download Reports</span>
              </Link>
            </div>
          </div>

          {/* Recent Assessment Timeline & Activity */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Risk Assessments
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your latest screening history and AI stratifications
                </p>
              </div>
              <Link
                to="/history"
                className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
              >
                <span>View all history</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentTimeline.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 mx-auto flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  No assessments recorded yet
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Start your first AI health risk assessment to visualize your trends and download clinical reports.
                </p>
                <Link
                  to="/assessment"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-white font-bold text-xs mt-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  Start First Assessment
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {recentTimeline.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 p-2 rounded-xl transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                        <HeartPulse className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {item.diseaseName}
                          </h4>
                          <span className="text-[11px] text-slate-400">({item.category})</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Model: {item.modelName} • Assessment ID: #MPX-{String(item.id).padStart(6, '0')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <RiskBadge level={item.riskLevel} />
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mt-1">
                          {item.probability ? `${(item.probability * 100).toFixed(1)}%` : `${item.riskScore}%`} Prob
                        </span>
                      </div>
                      <Link
                        to={`/history`}
                        className="p-2 text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-950 rounded-xl transition-colors"
                        title="View Details"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <MedicalDisclaimerBox />
        </main>
      </div>
    </div>
  );
};
