import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  HelpCircle,
  UploadCloud,
  FileCheck,
  X,
  Play,
  RotateCcw,
  Sparkles,
  Info,
} from 'lucide-react';
import { DiseaseDetail, DiseaseField, DiseaseFieldOption } from '../../types';
import { SAMPLE_PRESETS, SamplePreset } from './SampleDataPresets';

interface DynamicDiseaseFormProps {
  disease: DiseaseDetail;
  onSubmit: (data: Record<string, any>, imageFile?: File) => void;
  isLoading: boolean;
}

export const DynamicDiseaseForm: React.FC<DynamicDiseaseFormProps> = ({
  disease,
  onSubmit,
  isLoading,
}) => {
  const { register, handleSubmit, setValue, reset, control, formState: { errors } } = useForm();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const presets: SamplePreset[] = SAMPLE_PRESETS[disease.code] || [];

  // Initialize default form values
  useEffect(() => {
    const defaults: Record<string, any> = {};
    disease.fields.forEach((field) => {
      if (field.defaultValue) {
        if (field.fieldType === 'NUMBER' || field.fieldType === 'SLIDER') {
          defaults[field.fieldName] = parseFloat(field.defaultValue);
        } else {
          defaults[field.fieldName] = field.defaultValue;
        }
      }
    });
    reset(defaults);
  }, [disease, reset]);

  const handleApplyPreset = (preset: SamplePreset) => {
    setActivePreset(preset.name);
    Object.entries(preset.values).forEach(([key, val]) => {
      setValue(key, val);
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleFormSubmit = (data: Record<string, any>) => {
    onSubmit(data, imageFile || undefined);
  };

  const renderFieldInput = (field: DiseaseField) => {
    let options: DiseaseFieldOption[] = [];
    if (field.optionsJson) {
      try {
        options = JSON.parse(field.optionsJson);
      } catch (e) {
        options = [];
      }
    }

    switch (field.fieldType) {
      case 'SELECT':
        return (
          <select
            {...register(field.fieldName, { required: field.required ? `${field.label} is required` : false })}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );

      case 'SLIDER':
        return (
          <Controller
            name={field.fieldName}
            control={control}
            defaultValue={field.defaultValue ? parseFloat(field.defaultValue) : field.minVal || 0}
            render={({ field: { value, onChange } }) => (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500">{field.minVal ?? 0}</span>
                  <span className="text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950 px-2 py-0.5 rounded">
                    {value} {field.unit}
                  </span>
                  <span className="text-slate-500">{field.maxVal ?? 100}</span>
                </div>
                <input
                  type="range"
                  min={field.minVal ?? 0}
                  max={field.maxVal ?? 100}
                  step={field.stepVal ?? 1}
                  value={value ?? field.minVal ?? 0}
                  onChange={(e) => onChange(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
              </div>
            )}
          />
        );

      case 'CHECKBOX':
        return (
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id={field.fieldName}
              {...register(field.fieldName)}
              className="w-5 h-5 text-cyan-600 bg-slate-100 border-slate-300 rounded focus:ring-cyan-500 dark:focus:ring-cyan-600 dark:ring-offset-slate-800 focus:ring-2 dark:bg-slate-700 dark:border-slate-600"
            />
            <label htmlFor={field.fieldName} className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              {field.label}
            </label>
          </div>
        );

      case 'NUMBER':
      default:
        return (
          <div className="relative">
            <input
              type="number"
              step={field.stepVal ?? 'any'}
              min={field.minVal}
              max={field.maxVal}
              placeholder={field.defaultValue || 'Enter value'}
              {...register(field.fieldName, {
                required: field.required ? `${field.label} is required` : false,
                min: field.minVal !== undefined ? { value: field.minVal, message: `Min value is ${field.minVal}` } : undefined,
                max: field.maxVal !== undefined ? { value: field.maxVal, message: `Max value is ${field.maxVal}` } : undefined,
                valueAsNumber: true,
              })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all pr-14"
            />
            {field.unit && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 bg-slate-100 dark:bg-slate-700/60 px-2 py-1 rounded-md pointer-events-none">
                {field.unit}
              </span>
            )}
          </div>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
      {/* Demo Preset Selector Bar */}
      {presets.length > 0 && (
        <div className="mb-8 p-4 rounded-2xl bg-cyan-50/60 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800/80">
          <div className="flex items-center gap-2 mb-2.5">
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-900 dark:text-cyan-200">
              Demo Presets (For Live Presentation & Viva Evaluation)
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activePreset === p.name
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-400'
                }`}
              >
                <span>{p.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${p.expectedRisk === 'HIGH' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'}`}>
                  {p.expectedRisk}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Dynamic Form Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {disease.fields.map((field) => (
            <div key={field.fieldName} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <span>{field.label}</span>
                  {field.required && <span className="text-rose-500">*</span>}
                </label>
                {field.tooltip && (
                  <div className="group relative cursor-pointer">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-cyan-600 transition-colors" />
                    <div className="absolute right-0 bottom-full mb-1.5 hidden group-hover:block w-48 p-2 bg-slate-900 text-white text-[11px] rounded-lg shadow-xl z-20 pointer-events-none">
                      {field.tooltip}
                    </div>
                  </div>
                )}
              </div>

              {renderFieldInput(field)}

              {errors[field.fieldName] && (
                <p className="text-[11px] text-rose-500 font-medium">
                  {errors[field.fieldName]?.message as string}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Image Upload Box for HYBRID / IMAGE assessment types */}
        {(disease.assessmentType === 'IMAGE' || disease.assessmentType === 'HYBRID') && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Medical Image Upload (Chest X-Ray / Dermoscopy / Blood Smear)
            </label>

            {!imagePreview ? (
              <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-cyan-500 dark:hover:border-cyan-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 transition-colors">
                <UploadCloud className="w-8 h-8 text-cyan-600 dark:text-cyan-400 mb-2" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Click or drag and drop image here
                </span>
                <span className="text-[11px] text-slate-400 mt-1">
                  Supports DICOM, JPEG, PNG (Max 15MB)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 p-3 bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-16 h-16 object-cover rounded-xl border border-slate-200 dark:border-slate-700"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-xs">
                      {imageFile?.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {imageFile ? (imageFile.size / 1024).toFixed(1) + ' KB' : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeImage}
                  className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-xl transition-colors"
                  title="Remove Image"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Submit & Reset Buttons */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => { reset(); setImageFile(null); setImagePreview(null); setActivePreset(null); }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Parameters
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-700 hover:to-teal-600 text-white text-xs font-bold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Execute AI Risk Stratification</span>
          </button>
        </div>
      </form>
    </div>
  );
};
