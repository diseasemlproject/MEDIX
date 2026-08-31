import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldCheck, Cpu, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand & Tagline */}
          <div className="md:col-span-1 space-y-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-cyan-600 text-white flex items-center justify-center font-bold">
                <Activity className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
                MEDIPRED<span className="text-cyan-600 dark:text-cyan-400">-X</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Machine Learning – Based Multi Disease Prediction System. One unified platform providing multi-disease predictive screening and clinical risk stratification.
            </p>
          </div>

          {/* Col 2: Disease Modules */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Disease Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/diseases?category=Cardiovascular" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Cardiovascular (Hypertension, Stroke)</Link></li>
              <li><Link to="/diseases?category=Blood / Endocrine / Metabolic" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Metabolic & Endocrine (Anemia, Thyroid, PCOS)</Link></li>
              <li><Link to="/diseases?category=Respiratory" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Respiratory (Pneumonia, TB, COPD)</Link></li>
              <li><Link to="/diseases?category=Infectious / Inflammatory" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Infectious (Malaria, Dengue, Hepatitis)</Link></li>
              <li><Link to="/diseases?category=Cancer / Lesion" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Cancer & Lesion (Skin, Breast, Prostate)</Link></li>
            </ul>
          </div>

          {/* Col 3: Platform */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Platform & Architecture
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">AI Technology & Models</Link></li>
              <li><Link to="/help" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Frequently Asked Questions</Link></li>
              <li><Link to="/contact" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Clinical Support & Inquiries</Link></li>
              <li><Link to="/login" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Secure Sign In</Link></li>
            </ul>
          </div>

          {/* Col 4: Trust & Compliance */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Trust & Security
            </h4>
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>JWT & Role-Based Access Control</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-cyan-600 dark:text-cyan-400">
              <Cpu className="w-4 h-4" />
              <span>Models20 Calibrated Scikit-Learn / CV </span>
            </div>
          </div>
        </div>

        {/* Mandatory Educational Disclaimer */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-500 leading-relaxed space-y-2">
          <p>
            <strong className="text-slate-700 dark:text-slate-400">Clinical Safety Notice:</strong> MEDIPRED-X is an AI-assisted health risk stratification and educational screening platform developed as an advanced software project. Results are probabilistic classifications based on clinical research datasets and do not constitute a formal diagnosis or medical advice. Users must consult licensed physicians for clinical decisions.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2">
            <p>© {new Date().getFullYear()} MEDIPRED-X. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link to="/help" className="hover:underline">Privacy Policy</Link>
              <Link to="/help" className="hover:underline">Terms of Service</Link>
              <Link to="/about" className="hover:underline">Dataset Disclosures</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
