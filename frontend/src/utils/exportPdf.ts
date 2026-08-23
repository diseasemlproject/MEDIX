import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PredictionDetail, PredictionResponse } from '../types';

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
  doc.text(`Assessment ID: #MPX-${String(rawId).padStart(6, '0')}`, 150, 14);
  doc.text(`Date: ${new Date(dateStr).toLocaleDateString()}`, 150, 20);

  // Patient & Assessment Box
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('PATIENT & ASSESSMENT DETAILS', 14, 38);

  autoTable(doc, {
    startY: 42,
    head: [['Patient Name', 'Disease Category', 'Assessment Module', 'AI Model']],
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
    doc.text('KEY CONTRIBUTING FACTORS & AI EXPLAINABILITY', 14, currentY);

    autoTable(doc, {
      startY: currentY + 4,
      head: [['Clinical Factor', 'Observed Value', 'Reference Range', 'Impact / Rationale']],
      body: pred.topFactors.map(f => [
        f.featureName,
        String(f.patientValue),
        f.referenceRange,
        `${f.impact}: ${f.description}`
      ]),
      theme: 'striped',
      headStyles: { fillColor: [14, 116, 144], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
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

  doc.save(`MEDIPRED-X_${pred.diseaseCode}_Assessment.pdf`);
};
