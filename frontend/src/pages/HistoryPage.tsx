import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Search,
  Download,
  Eye,
  Trash2,
  GitCompare,
  Calendar,
  Filter,
  PlusCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { RiskBadge } from '../components/common/Badge';
import { AssessmentDetailModal } from '../components/history/AssessmentDetailModal';
import { CompareModal } from '../components/history/CompareModal';
import { PredictionHistoryItem } from '../types';
import api from '../api/client';

export const HistoryPage: React.FC = () => {
  const [historyItems, setHistoryItems] = useState<PredictionHistoryItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<string>('ALL');

  // Modals
  const [selectedPredictionId, setSelectedPredictionId] = useState<number | null>(null);
  const [compareItems, setCompareItems] = useState<PredictionHistoryItem[]>([]);
  const [showCompareModal, setShowCompareModal] = useState<boolean>(false);
  const [selectedForCompare, setSelectedForCompare] = useState<number[]>([]);

  const fetchHistory = async (page: number = 0) => {
    setLoading(true);
    try {
      const res = await api.get('/predictions', {
        params: { page, size: 10 },
      });
      if (res.data?.success && res.data.data) {
        setHistoryItems(res.data.data.content || []);
        setTotalCount(res.data.data.totalElements || 0);
        setTotalPages(res.data.data.totalPages || 1);
        setCurrentPage(page);
      }
    } catch (e) {
      console.error('Failed to load prediction history:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(0);
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to remove this assessment from your history?')) return;
    try {
      await api.delete(`/predictions/${id}`);
      fetchHistory(currentPage);
    } catch (err) {
      alert('Failed to delete assessment record.');
    }
  };

  const handleDownloadPdf = async (id: number) => {
    try {
      const response = await api.get(`/reports/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `MEDIPRED-X_Assessment_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      alert('Could not download PDF report.');
    }
  };

  const toggleCompareSelect = (item: PredictionHistoryItem) => {
    if (selectedForCompare.includes(item.id)) {
      setSelectedForCompare(selectedForCompare.filter((id) => id !== item.id));
      setCompareItems(compareItems.filter((i) => i.id !== item.id));
    } else {
      if (selectedForCompare.length >= 3) {
        alert('You can compare up to 3 assessments simultaneously.');
        return;
      }
      setSelectedForCompare([...selectedForCompare, item.id]);
      setCompareItems([...compareItems, item]);
    }
  };

  // Filter items in memory based on search & risk filter
  const filteredItems = historyItems.filter((item) => {
    const matchSearch =
      item.diseaseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRisk =
      selectedRiskFilter === 'ALL' || item.riskLevel === selectedRiskFilter;
    return matchSearch && matchRisk;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Assessment Records
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                My Assessment History
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Total {totalCount} clinical assessments recorded
              </p>
            </div>

            <div className="flex items-center gap-3">
              {selectedForCompare.length >= 2 && (
                <button
                  onClick={() => setShowCompareModal(true)}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>Compare ({selectedForCompare.length})</span>
                </button>
              )}

              <Link
                to="/assessment"
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-md shadow-cyan-600/20 transition-all flex items-center gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New Assessment</span>
              </Link>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                placeholder="Search history by disease or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-cyan-500 shadow-inner"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-start sm:justify-end">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1 mr-1">
                <Filter className="w-3 h-3" /> Risk:
              </span>
              {['ALL', 'HIGH', 'MODERATE', 'LOW'].map((risk) => (
                <button
                  key={risk}
                  onClick={() => setSelectedRiskFilter(risk)}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    selectedRiskFilter === risk
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {risk}
                </button>
              ))}
            </div>
          </div>

          {/* History Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
                <span className="text-xs font-semibold">Retrieving assessment records...</span>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
                  <History className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  No assessments found
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {searchQuery || selectedRiskFilter !== 'ALL'
                    ? 'Try clearing your search terms or filter.'
                    : 'Start your first health assessment to view your results here.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-3.5 px-4 w-10 text-center">Compare</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4">Disease Module</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Risk Level</th>
                      <th className="py-3.5 px-4">Probability / Score</th>
                      <th className="py-3.5 px-4">Model Engine</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredItems.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 text-center">
                          <input
                            type="checkbox"
                            checked={selectedForCompare.includes(item.id)}
                            onChange={() => toggleCompareSelect(item)}
                            className="w-4 h-4 text-purple-600 rounded border-slate-300 focus:ring-purple-500"
                            title="Select for comparison"
                          />
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {new Date(item.createdAt).toLocaleDateString('en-US', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                          {item.diseaseName}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                          {item.category}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <RiskBadge level={item.riskLevel} />
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                          {item.probability !== undefined
                            ? `${(item.probability * 100).toFixed(1)}%`
                            : `${item.riskScore}%`}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                          {item.modelName}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedPredictionId(item.id)}
                              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-cyan-600 transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDownloadPdf(item.id)}
                              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-cyan-600 transition-colors"
                              title="Download PDF"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 transition-colors"
                              title="Delete Assessment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Page {currentPage + 1} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchHistory(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => fetchHistory(Math.min(totalPages - 1, currentPage + 1))}
                    disabled={currentPage >= totalPages - 1}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Assessment Detail Modal */}
      <AssessmentDetailModal
        predictionId={selectedPredictionId}
        onClose={() => setSelectedPredictionId(null)}
      />

      {/* Compare Modal */}
      {showCompareModal && (
        <CompareModal
          items={compareItems}
          onClose={() => setShowCompareModal(false)}
        />
      )}
    </div>
  );
};
