import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Mail, Send, CheckCircle2, User, MessageSquare, Loader2, MapPin, Phone } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import api from '../api/client';

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const res = await api.post('/contact', data);
      if (res.data?.success) {
        setSubmitted(true);
        reset();
      }
    } catch (e) {
      alert('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1 py-12 max-w-5xl mx-auto px-4 sm:px-6 w-full space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Get in Touch
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Contact Clinical Support
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Have questions about MEDIPRED-X disease models, integration, or academic research?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Info Card (5 cols) */}
          <div className="md:col-span-5 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-cyan-900 via-teal-900 to-slate-900 text-white shadow-xl space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-xl font-bold">MEDIPRED-X Support</h3>
              <p className="text-xs text-cyan-200 leading-relaxed">
                Our support team and clinical informatics researchers respond within 24 business hours.
              </p>

              <div className="space-y-3 pt-4 text-xs text-cyan-100">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-cyan-400" />
                  <span>support@medipredx.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-cyan-400" />
                  <span>+1 (800) 555-MEDI</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <span>AI Healthcare Research Center</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-cyan-950/60 border border-cyan-800/80 text-[11px] text-cyan-200">
              <strong>Emergency Note:</strong> MEDIPRED-X is not an emergency response system. In case of acute medical emergencies, call your local emergency services (e.g. 911 / 112) immediately.
            </div>
          </div>

          {/* Form Card (7 cols) */}
          <div className="md:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Message Dispatched Successfully!
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Thank you for reaching out. A confirmation has been logged in our support inbox.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold mt-2"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Jane Doe"
                    {...register('name', { required: 'Name is required' })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-cyan-500"
                  />
                  {errors.name && <p className="text-[11px] text-rose-500 mt-1">{errors.name.message as string}</p>}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Your Email *
                  </label>
                  <input
                    type="email"
                    placeholder="name@organization.com"
                    {...register('email', { required: 'Email is required' })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-cyan-500"
                  />
                  {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email.message as string}</p>}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Subject *
                  </label>
                  <input
                    type="text"
                    placeholder="Inquiry / Model Question / Support Request"
                    {...register('subject', { required: 'Subject is required' })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-cyan-500"
                  />
                  {errors.subject && <p className="text-[11px] text-rose-500 mt-1">{errors.subject.message as string}</p>}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Please describe your question or message in detail..."
                    {...register('message', { required: 'Message cannot be empty' })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-cyan-500"
                  />
                  {errors.message && <p className="text-[11px] text-rose-500 mt-1">{errors.message.message as string}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-md shadow-cyan-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>Transmit Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
