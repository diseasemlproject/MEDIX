import React, { useState, useEffect } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { TrendingUp, Activity, AlertTriangle, ShieldCheck, Layers, Loader2 } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { MedicalDisclaimerBox } from '../components/common/Alert';
import { PersonalAnalytics } from '../types';
import api from '../api/client';

export const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<PersonalAnalytics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics/personal');
        if (res.data?.success) {
          setAnalytics(res.data.data);
        }
      } catch (e) {
        console.error('Failed to load analytics:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  // Format Risk Distribution for Pie Chart
  const riskData = [
    { name: 'Low Risk', value: analytics?.lowRiskCount || 0, color: '#10b981' },
    { name: 'Moderate Risk', value: analytics?.moderateRiskCount || 0, color: '#f59e0b' },
    { name: 'High Risk', value: analytics?.highRiskCount || 0, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  // Format Category Distribution for Bar & Radar Chart
  const categoryData = (analytics?.categoryDistribution || []).map((c) => ({
    category: c.category.split(' ')[0],
    fullCategory: c.category,
    count: c.count,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-8">
          {/* Header */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              Health Intelligence
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Personal Health Risk Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Longitudinal tracking and multi-system risk distribution across your assessments
            </p>
          </div>

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
              <span className="text-xs font-semibold">Generating interactive clinical visualizers...</span>
            </div>
          ) : (
            <>
              {/* Top Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950 text-cyan-600 flex items-center justify-center font-bold">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Assessments Recorded</span>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {analytics?.totalAssessments || 0}
                    </p>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-bold">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase">High Risk Alerts</span>
                    <p className="text-2xl font-extrabold text-rose-600">
                      {analytics?.highRiskCount || 0}
                    </p>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Normal / Low Risk</span>
                    <p className="text-2xl font-extrabold text-emerald-600">
                      {analytics?.lowRiskCount || 0}
                    </p>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Chart 1: Risk Level Distribution (Donut Chart) */}
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Risk Stratification Distribution
                    </h3>
                    <p className="text-xs text-slate-400">Proportion of Low, Moderate, and High risk classifications</p>
                  </div>

                  <div className="h-64 flex items-center justify-center">
                    {riskData.length === 0 ? (
                      <span className="text-xs text-slate-400">No data available for charting yet.</span>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={riskData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={85}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {riskData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                {/* Chart 2: Category Breakdown (Bar Chart) */}
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Assessments by Clinical Category
                    </h3>
                    <p className="text-xs text-slate-400">Screening volume across physiological organ systems</p>
                  </div>

                  <div className="h-64 flex items-center justify-center">
                    {categoryData.length === 0 ? (
                      <span className="text-xs text-slate-400">No category data recorded.</span>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryData}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                          <XAxis dataKey="category" fontSize={11} />
                          <YAxis allowDecimals={false} fontSize={11} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#0891b2" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>

              <MedicalDisclaimerBox />
            </>
          )}
        </main>
      </div>
    </div>
  );
};
