import React from 'react';
import { HelpCircle, FileQuestion, BookOpen, ShieldAlert, Mail } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { Link } from 'react-router-dom';

export const HelpPage: React.FC = () => {
  const faqs = [
    {
      q: 'What is MEDIPRED-X?',
      a: 'MEDIPRED-X is an enterprise AI-powered multi-disease risk assessment web platform. It integrates 20 specialized machine learning and deep learning models to screen and stratify clinical risk parameters across major physiological categories.',
    },
    {
      q: 'How does AI risk inference work?',
      a: 'When you submit biological vitals, lab indices, or imaging data, the Spring Boot API securely validates the parameters and transmits them to a dedicated Python FastAPI inference engine. Pre-trained and calibrated Scikit-Learn / CV pipelines execute feature transformations and calculate calibrated probabilities along with top contributing factors.',
    },
    {
      q: 'Are results medical diagnoses?',
      a: 'No. AI outputs are probabilistic risk assessments intended for educational and preventive screening purposes only. They do not constitute formal medical diagnoses or prescriptions. Users must consult licensed physicians for definitive evaluation.',
    },
    {
      q: 'How is patient data protected?',
      a: 'MEDIPRED-X implements JWT session tokens, BCrypt password hashing, Spring Security role-based access control, input validation, and audit logging to protect user data.',
    },
    {
      q: 'How can I download my assessment report?',
      a: 'Upon completing an assessment, click the "Download PDF Report" button. You can also access all historical reports anytime under the "Reports" or "My Assessments" tabs.',
    },
    {
      q: 'What are the 20 supported disease modules?',
      a: 'The 20 modules include: Hypertension, Stroke, Heart Failure, Anemia, Thyroid Disease, Obesity & Metabolic Index, PCOS, Osteoporosis, Bronchial Asthma, Pneumonia, Tuberculosis, COPD, Malaria, Dengue Fever, Viral Hepatitis, Alzheimer\'s Disease, Parkinson\'s Disease, Skin Cutaneous Lesion, Breast Neoplasm, and Prostate Neoplasm.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1 py-12 max-w-5xl mx-auto px-4 sm:px-6 w-full space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 mx-auto flex items-center justify-center font-bold">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Help Center & Clinical Guidance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Answers to common questions about AI models, clinical risk stratification, and data privacy
          </p>
        </div>

        {/* FAQs */}
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-cyan-600">Q:</span>
                {faq.q}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-5">
                {faq.a}
              </p>
            </div>
          ))}
        </div>

        {/* Support CTA */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-cyan-900 to-slate-900 text-white shadow-xl text-center space-y-4">
          <h3 className="text-lg font-bold">Still have questions or feedback?</h3>
          <p className="text-xs text-cyan-200 max-w-md mx-auto">
            Our engineering and clinical support team is here to assist with queries or academic project inquiries.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-md transition-all"
          >
            <Mail className="w-4 h-4" />
            <span>Contact Support</span>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
};
