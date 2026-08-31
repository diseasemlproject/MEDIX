import React from 'react';
import { Activity, Cpu, Database, ShieldCheck, CheckCircle2, Code2, Server } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1 py-12 max-w-5xl mx-auto px-4 sm:px-6 w-full space-y-12">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            About MEDIPRED-X
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Machine Learning – Based Multi Disease Prediction System
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            A comprehensive, full-stack multi-disease clinical risk stratification web platform built for high reliability, explainability, and multi-system medical screening.
          </p>
        </div>

        {/* 3 Pillars Architecture */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950 text-cyan-600 flex items-center justify-center">
              <Code2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Modern Frontend</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              React 18, TypeScript, Tailwind CSS, Recharts, and dynamic form engines providing responsive, accessible SaaS UX with light/dark theme persistence.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 flex items-center justify-center">
              <Server className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Spring Boot 3 Backend</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Enterprise Java 17/21 microservices, Spring Security JWT, Spring Data JPA, Hibernate, OpenAPI 3 Swagger, and OpenPDF medical report generator.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-600 flex items-center justify-center">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Python ML Microservice</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              FastAPI service hosting 20 calibrated Scikit-Learn and Computer Vision models with clinical feature impact analysis and cross-validation metrics.
            </p>
          </div>
        </div>

        {/* Dataset Disclosures & Research Basis */}
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <span>Research Basis & Dataset Disclosures</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            All 20 disease models in MEDIPRED-X are calibrated against established open biomedical and clinical research repositories, including:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>UCI Machine Learning Repository (WDBC, Heart, Liver, Thyroid)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>CDC NHANES & Framingham Heart Study Cohort</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>PhysioNet Clinical Research Databases (CBC, ECG, ICU)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>NIH / NLM Tuberculosis & Kermany Pneumonia Chest X-Ray sets</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>ISIC Archive / HAM10000 Cutaneous Dermoscopy dataset</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>ADNI Alzheimer's & Oxford Parkinson's voice telemonitoring</span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
