import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ShieldCheck,
  Cpu,
  Sparkles,
  ArrowRight,
  CheckCircle,
  TrendingUp,
  FileCheck,
  Lock,
  HeartPulse,
  Brain,
  Microscope,
  Stethoscope,
  Users,
  ChevronRight,
  LogIn,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const categories = [
    { title: 'Cardiovascular', count: '3 Modules', desc: 'Hypertension, Cerebrovascular Stroke, Heart Failure Survival' },
    { title: 'Blood & Endocrine', count: '5 Modules', desc: 'Anemia, Thyroid Pathology, Metabolic Obesity, PCOS, Osteoporosis' },
    { title: 'Respiratory Health', count: '4 Modules', desc: 'Bronchial Asthma, Pneumonia, Tuberculosis, GOLD-stage COPD' },
    { title: 'Infectious & Inflammatory', count: '3 Modules', desc: 'Malaria Infection, Dengue Serology, Viral Hepatitis' },
    { title: 'Neurological Function', count: '2 Modules', desc: "Alzheimer's Cognitive MMSE, Parkinson Voice & Motor Acoustic" },
    { title: 'Cancer & Lesion Screening', count: '3 Modules', desc: 'Cutaneous Skin Lesion (ABCDE), Breast Neoplasm, Prostate PSA' },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Secure Authentication',
      desc: 'Sign in with your account or use 1-click Quick Demo credentials to access the clinical assessment suite.',
      icon: LogIn,
    },
    {
      step: '02',
      title: 'Select Disease Module',
      desc: 'Explore 20 validated AI models spanning cardiovascular, respiratory, metabolic, and oncology domains.',
      icon: Layers,
    },
    {
      step: '03',
      title: 'Execute & Export Results',
      desc: 'Input patient vitals or load sample presets, review explainable AI factor breakdowns, and download PDF clinical summaries.',
      icon: FileSpreadsheet,
    },
  ];

  const features = [
    {
      icon: Cpu,
      title: '20 Specialized AI Engines',
      desc: 'Independently trained and evaluated ensemble models (Random Forest, Gradient Boosting, SVM, ResNet) with real validation metrics.',
    },
    {
      icon: TrendingUp,
      title: 'Explainable AI Insights',
      desc: 'Transparent risk stratification breaking down individual clinical factors, patient values, and medical reference baselines.',
    },
    {
      icon: FileCheck,
      title: 'Clinical PDF Reports',
      desc: 'One-click generation of comprehensive, exportable medical-grade assessment summaries formatted for clinical discussions.',
    },
    {
      icon: Lock,
      title: 'Enterprise-Grade Security',
      desc: 'JWT authentication, BCrypt password hashing, role-based authorization, and tamper-evident audit logging.',
    },
    {
      icon: Activity,
      title: 'Personal Health Analytics',
      desc: 'Longitudinal risk tracking, category radar visualizers, and historical comparison charts to monitor health parameters over time.',
    },
    {
      icon: ShieldCheck,
      title: 'Safety-First Architecture',
      desc: 'Strict non-diagnostic educational guardrails with explicit clinical notices ensuring ethical AI healthcare compliance.',
    },
  ];

  const faqs = [
    {
      q: 'What is MEDIPRED-X?',
      a: 'MEDIPRED-X is an enterprise-grade, AI-powered health risk assessment platform. It uses machine learning algorithms to evaluate clinical biomarkers across 20 distinct disease categories and calculate probabilistic risk levels.',
    },
    {
      q: 'Can I test the AI features directly from this landing page?',
      a: 'To ensure data privacy and maintain audit compliance, all interactive prediction workflows, dynamic form parameter testing, and report downloads require signing in. You can use our 1-click demo login on the Sign In page for instant access.',
    },
    {
      q: 'Are the AI predictions a formal medical diagnosis?',
      a: 'No. MEDIPRED-X provides probabilistic risk assessments and screening insights for educational and preventive purposes. It does not replace clinical diagnostic evaluation by certified medical practitioners.',
    },
    {
      q: 'How are the 20 machine learning models evaluated?',
      a: 'Each model is trained and cross-validated on benchmark clinical research datasets (such as UCI ML Repository, MIMIC-IV, NIH, and Kaggle cohorts) with calculated Accuracy, Precision, Recall, F1 Score, and ROC-AUC metrics.',
    },
    {
      q: 'Can I download and share my assessment report?',
      a: 'Yes! Every completed assessment generates an instant, beautifully structured PDF report detailing your input values, risk score, probability, and key contributing factors.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative pt-16 pb-20 overflow-hidden">
          {/* Subtle Background Glows */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-400/10 dark:bg-cyan-600/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-teal-400/10 dark:bg-teal-600/10 blur-[100px] rounded-full pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 text-cyan-800 dark:text-cyan-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>Next-Generation Healthcare Intelligence • 20 Disease Modules</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
                Machine Learning – Based{' '}
                <span className="bg-gradient-to-r from-cyan-600 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
                  Multi Disease Prediction System
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
                MEDIPRED-X is a comprehensive clinical AI screening platform covering 20 disease modules. Sign in to your account to execute assessments, test with sample patient presets, and generate clinical PDF reports.
              </p>

              {/* Action CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm shadow-lg shadow-cyan-600/25 hover:shadow-cyan-600/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                  >
                    <Activity className="w-4 h-4" />
                    <span>Open Patient Dashboard</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm shadow-lg shadow-cyan-600/25 hover:shadow-cyan-600/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Sign In to Test Features</span>
                    </Link>

                    <Link
                      to="/register"
                      className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Sparkles className="w-4 h-4 text-cyan-600" />
                      <span>Create Free Account</span>
                    </Link>
                  </>
                )}

                <Link
                  to="/diseases"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 font-bold text-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Browse 20 Disease Modules</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Login Protected Notice */}
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 bg-slate-100 dark:bg-slate-900 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800">
                  <Lock className="w-3 h-3 text-cyan-600" />
                  <span>Interactive AI assessment and testing features unlocked upon sign in</span>
                </span>
              </div>
            </div>

            {/* Platform Preview Mockup */}
            <div className="mt-12 max-w-5xl mx-auto rounded-3xl p-3 sm:p-4 bg-gradient-to-b from-cyan-500/20 to-transparent border border-cyan-500/20 shadow-2xl">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-inner grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-left space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="cyan" size="sm">Cardiovascular</Badge>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Lock className="w-2.5 h-2.5" /> Login Required</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Hypertension Risk</h4>
                  <p className="text-xs text-slate-500">Continuous SBP/DBP hemodynamics with Framingham-calibrated Random Forest.</p>
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 pt-2">89.2% Model Accuracy</div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-left space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="purple" size="sm">Metabolic & Blood</Badge>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Lock className="w-2.5 h-2.5" /> Login Required</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Anemia Evaluation</h4>
                  <p className="text-xs text-slate-500">WHO complete blood count indices & erythrocyte morphology analysis.</p>
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 pt-2">94.4% Model Accuracy</div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-left space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="danger" size="sm">Cancer / Lesion</Badge>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Lock className="w-2.5 h-2.5" /> Login Required</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Breast Neoplasm Risk</h4>
                  <p className="text-xs text-slate-500">Fine Needle Aspirate (FNA) nuclear morphometric contour classification.</p>
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 pt-2">97.4% Model Accuracy</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-STEP ACCESS WORKFLOW */}
        <section className="py-16 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                How It Works
              </h2>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                How to Test & Access AI Features
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Follow these three simple steps to start screening with our 20 clinical AI models
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {workflowSteps.map((ws, i) => {
                const Icon = ws.icon;
                return (
                  <div
                    key={i}
                    className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-4 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-600 text-white flex items-center justify-center shadow-md shadow-cyan-600/20">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-3xl font-extrabold text-slate-200 dark:text-slate-700">
                        {ws.step}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {ws.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {ws.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-md transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In to Access Clinical Modules</span>
              </Link>
            </div>
          </div>
        </section>

        {/* TRUST & DISCLAIMER BANNER */}
        <section className="py-8 bg-amber-500/10 border-y border-amber-500/20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed font-medium">
            <strong className="font-bold uppercase tracking-wider block text-amber-800 dark:text-amber-300 mb-1">
              Ethical AI & Clinical Notice
            </strong>
            "MEDIPRED-X is an AI-assisted health risk assessment platform. Results are for educational and informational screening purposes and are not a definitive medical diagnosis. Users should consult qualified healthcare professionals for formal clinical evaluation and treatment."
          </div>
        </section>

        {/* 20 DISEASE CATEGORIES SHOWCASE */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              Broad Clinical Coverage
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              20 Advanced Disease Assessment Modules
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              One unified platform covering cardiovascular, respiratory, metabolic, infectious, neurological, and neoplastic conditions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-cyan-500/40 transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 transition-colors">
                    {cat.title}
                  </h4>
                  <Badge variant="cyan" size="sm">{cat.count}</Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {cat.desc}
                </p>
                <Link
                  to={`/diseases?category=${encodeURIComponent(cat.title)}`}
                  className="text-xs font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-1 group-hover:gap-2 transition-all"
                >
                  <span>Explore modules</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES GRID SECTION */}
        <section className="py-20 bg-slate-100/70 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                Enterprise Features
              </h2>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                Everything Needed for Intelligent Health Screening
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Engineered with high performance, clinical accuracy, and patient data safety at its core.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-3"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {feat.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              Questions & Answers
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2"
              >
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="text-cyan-600">Q:</span> {faq.q}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-5">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
