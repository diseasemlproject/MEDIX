import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Sparkles,
  Loader2,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { DynamicDiseaseForm } from '../components/disease/DynamicDiseaseForm';
import { HypertensionForm } from '../components/disease/HypertensionForm';
import { StrokeForm } from '../components/disease/StrokeForm';
import { HeartFailureForm } from '../components/disease/HeartFailureForm';
import { AnemiaForm } from '../components/disease/AnemiaForm';
import { ThyroidForm } from '../components/disease/ThyroidForm';
import { ObesityForm } from '../components/disease/ObesityForm';
import { PcosForm } from '../components/disease/PcosForm';
import { OsteoporosisForm } from '../components/disease/OsteoporosisForm';
import { AsthmaForm } from '../components/disease/AsthmaForm';
import { PneumoniaForm } from '../components/disease/PneumoniaForm';
import { TuberculosisForm } from '../components/disease/TuberculosisForm';
import { CopdForm } from '../components/disease/CopdForm';
import { MalariaForm } from '../components/disease/MalariaForm';
import { DengueForm } from '../components/disease/DengueForm';
import { HepatitisForm } from '../components/disease/HepatitisForm';
import { AlzheimerForm } from '../components/disease/AlzheimerForm';
import { ParkinsonForm } from '../components/disease/ParkinsonForm';
import { SkinLesionForm } from '../components/disease/SkinLesionForm';
import { BreastCancerForm } from '../components/disease/BreastCancerForm';
import { ProstateCancerForm } from '../components/disease/ProstateCancerForm';
import { PredictionResultCard } from '../components/prediction/PredictionResultCard';
import { LoadingStepIndicator, LoadingStage } from '../components/common/LoadingStepIndicator';
import { MedicalDisclaimerBox } from '../components/common/Alert';
import { DiseaseDetail, DiseaseSummary, PredictionResponse } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import api from '../api/client';

export const AssessmentPage: React.FC = () => {
  const { code } = useParams<{ code?: string }>();
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const navigate = useNavigate();

  const [availableDiseases, setAvailableDiseases] = useState<DiseaseSummary[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>(code || 'hypertension');
  const [diseaseDetail, setDiseaseDetail] = useState<DiseaseDetail | null>(null);
  const [loadingDisease, setLoadingDisease] = useState<boolean>(true);

  // Prediction loading & stages
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [loadingStage, setLoadingStage] = useState<LoadingStage>('VALIDATING');
  const [predictionResult, setPredictionResult] = useState<PredictionResponse | null>(null);

  // Fetch all diseases for dropdown
  useEffect(() => {
    const fetchDiseases = async () => {
      try {
        const res = await api.get('/diseases');
        if (res.data?.success) {
          setAvailableDiseases(res.data.data);
        }
      } catch (e) {
        console.error('Failed to load diseases list:', e);
      }
    };
    fetchDiseases();
  }, []);

  // Fetch selected disease detail
  useEffect(() => {
    if (code) {
      setSelectedCode(code);
    }
  }, [code]);

  useEffect(() => {
    const fetchDiseaseDetail = async () => {
      setLoadingDisease(true);
      setPredictionResult(null);
      try {
        const res = await api.get(`/diseases/${selectedCode}`);
        if (res.data?.success) {
          setDiseaseDetail(res.data.data);
        }
      } catch (e) {
        console.error('Failed to load disease details:', e);
      } finally {
        setLoadingDisease(false);
      }
    };

    fetchDiseaseDetail();
  }, [selectedCode]);

  const handleDiseaseChange = (newCode: string) => {
    setSelectedCode(newCode);
    navigate(`/assessment/${newCode}`);
  };

  const handleFormSubmit = async (formData: Record<string, any>, imageFile?: File) => {
    if (!diseaseDetail) return;

    setIsAnalyzing(true);
    setLoadingStage('VALIDATING');

    try {
      // Stage 1: Validating
      await new Promise((r) => setTimeout(r, 600));
      setLoadingStage('PREPROCESSING');

      // Stage 2: Preprocessing
      await new Promise((r) => setTimeout(r, 700));
      setLoadingStage('INFERENCE');

      let response;
      if (imageFile) {
        const formPayload = new FormData();
        formPayload.append('file', imageFile);
        response = await api.post(`/predictions/${diseaseDetail.code}/upload-image`, formPayload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        response = await api.post(`/predictions/${diseaseDetail.code}`, {
          features: formData,
        });
      }

      setLoadingStage('GENERATING');
      await new Promise((r) => setTimeout(r, 500));

      if (response.data?.success && response.data.data) {
        setPredictionResult(response.data.data);
        addNotification(
          'Assessment Complete',
          `AI risk analysis for ${diseaseDetail.name} completed: ${response.data.data.predictionResult.replace('_', ' ')}`,
          response.data.data.riskLevel === 'HIGH' ? 'warning' : 'success'
        );
      }
    } catch (err: any) {
      console.error('Prediction failed:', err);
      alert(err.response?.data?.message || 'Assessment execution failed. Please check inputs.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setPredictionResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-8 max-w-5xl mx-auto w-full space-y-6">
          {/* Top Breadcrumb & Disease Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
                <Link to="/diseases" className="hover:text-cyan-600 dark:hover:text-cyan-400">
                  Disease Modules
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-slate-700 dark:text-slate-200">
                  {diseaseDetail?.name || 'Assessment'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                AI Health Risk Assessment
              </h1>
            </div>

            {/* Disease Selector Dropdown */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-500 hidden sm:inline">Module:</label>
              <select
                value={selectedCode}
                onChange={(e) => handleDiseaseChange(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-cyan-500 shadow-sm"
              >
                {availableDiseases.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.name} ({d.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Body Content */}
          {isAnalyzing ? (
            <div className="py-12">
              <LoadingStepIndicator
                currentStage={loadingStage}
                diseaseName={diseaseDetail?.name}
              />
            </div>
          ) : predictionResult ? (
            <PredictionResultCard
              result={predictionResult}
              onReset={handleReset}
              patientName={user?.fullName}
            />
          ) : loadingDisease ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
              <span className="text-xs font-semibold">Configuring AI clinical form engine...</span>
            </div>
          ) : diseaseDetail ? (
            <div className="space-y-6">
              {/* Disease Info Header Card */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                      {diseaseDetail.category}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="text-xs text-slate-400 font-medium">
                      Assessment Type: {diseaseDetail.assessmentType}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                    Model: {diseaseDetail.modelName} ({diseaseDetail.modelVersion})
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {diseaseDetail.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {diseaseDetail.description}
                </p>
              </div>

              {/* Assessment Form: Specialized form for hypertension, stroke, heart_failure, anemia, thyroid, obesity, pcos, osteoporosis, asthma, pneumonia, tb, copd, malaria, dengue, hepatitis, alzheimer, parkinson, skin_lesion, breast_cancer; DynamicDiseaseForm for remaining 1 module (prostate_cancer) */}
              {diseaseDetail.code === 'hypertension' ? (
                <HypertensionForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'stroke' ? (
                <StrokeForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'heart_failure' ? (
                <HeartFailureForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'anemia' ? (
                <AnemiaForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'thyroid' ? (
                <ThyroidForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'obesity' ? (
                <ObesityForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'pcos' ? (
                <PcosForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'osteoporosis' ? (
                <OsteoporosisForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'asthma' ? (
                <AsthmaForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'pneumonia' ? (
                <PneumoniaForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'tb' ? (
                <TuberculosisForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'copd' ? (
                <CopdForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'malaria' ? (
                <MalariaForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'dengue' ? (
                <DengueForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'hepatitis' ? (
                <HepatitisForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'alzheimer' ? (
                <AlzheimerForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'parkinson' ? (
                <ParkinsonForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'skin_lesion' ? (
                <SkinLesionForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'breast_cancer' ? (
                <BreastCancerForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : diseaseDetail.code === 'prostate_cancer' ? (
                <ProstateCancerForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              ) : (
                <DynamicDiseaseForm
                  disease={diseaseDetail}
                  onSubmit={handleFormSubmit}
                  isLoading={isAnalyzing}
                />
              )}

              <MedicalDisclaimerBox />
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 text-sm">
              Disease module configuration not found.
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
