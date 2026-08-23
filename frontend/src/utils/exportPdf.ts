import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PredictionDetail, PredictionResponse } from '../types';

export const inferClinicalUnit = (fieldName: string = '', existingUnit?: string): string => {
  if (existingUnit && existingUnit.trim() && existingUnit !== '—' && existingUnit !== 'null') {
    return existingUnit;
  }
  const lower = fieldName.toLowerCase().trim();
  if (lower.includes('age')) return 'years';
  if (lower.includes('height')) return 'cm';
  if (lower.includes('weight')) return 'kg';
  if (lower.includes('bmi')) return 'kg/m²';
  if (lower.includes('systolic') || lower.includes('diastolic') || lower.includes('bp') || lower.includes('pressure')) return 'mmHg';
  if (lower.includes('heart_rate') || lower.includes('pulse') || lower.includes('thalach') || lower.includes('resting_heart')) return 'bpm';
  if (lower.includes('glucose') || lower.includes('fbs') || lower.includes('sugar') || lower.includes('cholesterol') || lower.includes('ldl') || lower.includes('hdl') || lower.includes('triglyceride') || lower.includes('creatinine') || lower.includes('bilirubin') || lower.includes('calcium') || lower.includes('uric_acid')) return 'mg/dL';
  if (lower.includes('psa')) return 'ng/mL';
  if (lower.includes('hemoglobin') || lower.includes('hb') || lower.includes('albumin') || lower.includes('protein')) return 'g/dL';
  if (lower.includes('platelet') || lower.includes('wbc') || lower.includes('rbc')) return '/µL';
  if (lower.includes('alt') || lower.includes('ast') || lower.includes('sgpt') || lower.includes('sgot') || lower.includes('alp') || lower.includes('ggt') || lower.includes('amylase') || lower.includes('lipase') || lower.includes('alkaline')) return 'U/L';
  if (lower.includes('hba1c') || lower.includes('ejection_fraction') || lower.includes('pct') || lower.includes('percent') || lower.includes('oxygen') || lower.includes('spo2') || lower.includes('hematocrit')) return '%';
  if (lower.includes('temp')) return '°C';
  if (lower.includes('fev1') || lower.includes('fvc')) return 'Liters (L)';
  if (lower.includes('mmse') || lower.includes('moca')) return 'Score (/30)';
  if (lower.includes('adl')) return 'Score (/10)';
  if (lower.includes('sleep')) return 'hours/night';
  if (lower.includes('falls')) return 'falls';
  if (lower.includes('parasite') || lower.includes('parasitemia')) return 'parasites/µL';
  if (lower.includes('radius') || lower.includes('diameter') || lower.includes('perimeter')) return 'mm';
  if (lower.includes('area')) return 'mm²';
  if (lower.includes('t_score')) return 'T-Score (SD)';
  if (lower.includes('fo_hz') || lower.includes('f0') || lower.includes('frequency')) return 'Hz';
  if (lower.includes('hnr')) return 'dB';
  if (lower.includes('inr')) return 'Ratio';
  return 'Standard Scale';
};

export const exportPredictionToPdf = (pred: PredictionDetail | PredictionResponse, patientName: string = 'User') => {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(14, 116, 144); // Cyan 700
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('MEDIPRED-X', 14, 15);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('AI-Powered Multi-Disease Health Risk Stratification Platform', 14, 22);

  const dateStr = (pred as any).createdAt || (pred as any).assessmentDate || new Date().toISOString();
  const rawId = (pred as any).predictionId || (pred as any).id || 1;
  doc.text(`Assessment ID: #MPX-${String(rawId).padStart(6, '0')}`, 145, 14);
  doc.text(`Date: ${new Date(dateStr).toLocaleDateString()}`, 145, 20);

  // Patient & Assessment Box
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('PATIENT & ASSESSMENT DETAILS', 14, 38);

  autoTable(doc, {
    startY: 42,
    head: [['Patient Name', 'Disease Category', 'Assessment Module', 'AI Model Architecture']],
    body: [[
      patientName,
      pred.category || 'Clinical Assessment',
      pred.diseaseName,
      `${pred.modelName} (${pred.modelVersion})`
    ]],
    theme: 'grid',
    headStyles: { fillColor: [241, 245, 249], textColor: [71, 85, 105], fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 8, textColor: [30, 41, 59] },
  });

  // Risk Stratification Card
  const resultY = (doc as any).lastAutoTable.finalY + 8;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, resultY, 182, 26, 3, 3, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('AI RISK STRATIFICATION RESULT', 20, resultY + 8);

  const isHigh = pred.riskLevel === 'HIGH';
  const isMod = pred.riskLevel === 'MODERATE';
  const riskColor: [number, number, number] = isHigh ? [220, 38, 38] : isMod ? [217, 119, 6] : [22, 163, 74];

  doc.setTextColor(...riskColor);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`${pred.predictionResult.replace('_', ' ')} (${pred.riskLevel} RISK)`, 20, resultY + 16);

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  const probVal = pred.probability !== undefined ? `${(pred.probability * 100).toFixed(1)}%` : `${pred.riskScore}%`;
  doc.text(`Calculated Statistical Probability: ${probVal}  |  Risk Score: ${pred.riskScore}/100`, 20, resultY + 22);

  // Top Factors Table
  let currentY = resultY + 34;
  if (pred.topFactors && pred.topFactors.length > 0) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(14, 116, 144);
    doc.text('KEY CONTRIBUTING FACTORS & AI EXPLAINABILITY (WITH UNITS)', 14, currentY);

    autoTable(doc, {
      startY: currentY + 4,
      head: [['Clinical Factor', 'Observed Value & Unit', 'Reference Range', 'Impact & Clinical Rationale']],
      body: pred.topFactors.map(f => {
        const unit = inferClinicalUnit(f.feature || f.featureName);
        let valStr = String(f.patientValue);
        if (!valStr.includes(unit) && !unit.includes('Scale') && !unit.includes('Index')) {
          valStr = `${valStr} ${unit}`;
        }
        return [
          f.featureName,
          valStr,
          f.referenceRange || 'Standard Threshold',
          `${f.impact}: ${f.description}`
        ];
      }),
      theme: 'striped',
      headStyles: { fillColor: [14, 116, 144], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
      styles: { fontSize: 8, textColor: [30, 41, 59] },
    });
    currentY = (doc as any).lastAutoTable.finalY + 8;
  }

  // Recorded Inputs Table (if available on PredictionDetail)
  const inputs = (pred as any).inputs;
  if (inputs && Array.isArray(inputs) && inputs.length > 0) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(14, 116, 144);
    doc.text('RECORDED CLINICAL PARAMETERS & MEASUREMENT UNITS', 14, currentY);

    autoTable(doc, {
      startY: currentY + 4,
      head: [['Clinical Parameter', 'Recorded Value', 'Measurement Unit']],
      body: inputs.map((inp: any) => {
        const unit = inferClinicalUnit(inp.fieldName || inp.fieldLabel, inp.unit);
        return [
          inp.fieldLabel || inp.fieldName,
          String(inp.fieldValue ?? '—'),
          unit
        ];
      }),
      theme: 'grid',
      headStyles: { fillColor: [241, 245, 249], textColor: [71, 85, 105], fontStyle: 'bold', fontSize: 8 },
      styles: { fontSize: 8, textColor: [30, 41, 59] },
    });
    currentY = (doc as any).lastAutoTable.finalY + 8;
  }

  // Clinical Notes & Disclaimer
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(252, 165, 165);
  doc.roundedRect(14, currentY, 182, 20, 2, 2, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(185, 28, 28);
  doc.text('MANDATORY CLINICAL DISCLAIMER & SAFETY NOTICE', 18, currentY + 6);

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(127, 29, 29);
  doc.text(
    'MEDIPRED-X is an educational AI-assisted screening tool. This output is NOT a medical diagnosis or prescription.\nAlways consult a certified medical doctor for formal clinical diagnostic evaluation and therapeutic decisions.',
    18,
    currentY + 11
  );

  doc.save(`MEDIPRED-X_${pred.diseaseCode}_Assessment_Report.pdf`);
};

