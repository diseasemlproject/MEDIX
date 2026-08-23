import React from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Activity,
  Droplet,
  ShieldCheck,
  Scale,
  Sparkles,
  Bone,
  Wind,
  Crosshair,
  Microscope,
  ThermometerSnowflake,
  Zap,
  Brain,
  Camera,
  Target,
  ArrowRight,
  Cpu,
  Layers,
  Lock,
} from 'lucide-react';
import { DiseaseSummary } from '../../types';
import { Badge } from '../common/Badge';
import { useAuth } from '../../context/AuthContext';

const iconMap: Record<string, React.ElementType> = {
  HeartPulse: Heart,
  Activity: Activity,
  HeartCrack: Heart,
  Droplet: Droplet,
  ShieldCheck: ShieldCheck,
  Scale: Scale,
  Sparkles: Sparkles,
  Bone: Bone,
  Wind: Wind,
  Lungs: Wind,
  Crosshair: Crosshair,
  Microscope: Microscope,
  ThermometerSnowflake: ThermometerSnowflake,
  Zap: Zap,
  Brain: Brain,
  Camera: Camera,
  Target: Target,
};

const categoryBadgeColor: Record<string, 'cyan' | 'purple' | 'info' | 'warning' | 'danger' | 'success'> = {
  Cardiovascular: 'danger',
  'Blood / Endocrine / Metabolic': 'purple',
  Respiratory: 'cyan',
  'Infectious / Inflammatory': 'warning',
  Neurological: 'info',
  'Cancer / Lesion': 'danger',
};

interface DiseaseCardProps {
  disease: DiseaseSummary;
}

export const DiseaseCard: React.FC<DiseaseCardProps> = ({ disease }) => {
  const { isAuthenticated } = useAuth();
  const IconComponent = iconMap[disease.iconName] || Activity;
  const badgeColor = categoryBadgeColor[disease.category] || 'cyan';

  return (
    <div className="group relative bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-cyan-500/50 dark:hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Top Accent Gradient on Hover */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity" />

      <div>
        {/* Header: Icon & Category */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shadow-inner group-hover:scale-110 group-hover:bg-cyan-600 group-hover:text-white transition-all duration-300">
            <IconComponent className="w-6 h-6" />
          </div>
          <Badge variant={badgeColor} size="sm">
            {disease.category}
          </Badge>
        </div>

        {/* Title & Description */}
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
          {disease.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">
          {disease.description}
        </p>
      </div>

      <div>
        {/* Model info tags */}
        <div className="pt-3 mb-4 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Cpu className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
              <span>AI Model:</span>
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[150px]" title={disease.modelName}>
              {disease.modelName.split(' ')[0]} {disease.modelName.split(' ')[1] || ''}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Layers className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
              <span>Input Mode:</span>
            </span>
            <span className="font-medium text-slate-600 dark:text-slate-400">
              {disease.assessmentType === 'HYBRID' ? 'Image & Clinical' : disease.assessmentType}
            </span>
          </div>
        </div>

        {/* Start Assessment CTA */}
        {isAuthenticated ? (
          <Link
            to={`/assessment/${disease.code}`}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-slate-900 dark:bg-slate-800 text-white hover:bg-cyan-600 dark:hover:bg-cyan-600 shadow-sm group-hover:shadow-md transition-all"
          >
            <span>Start Assessment</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        ) : (
          <Link
            to="/login"
            state={{ from: { pathname: `/assessment/${disease.code}` } }}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-cyan-600/10 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 hover:bg-cyan-600 hover:text-white transition-all"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Sign In to Test Assessment</span>
          </Link>
        )}
      </div>
    </div>
  );
};
