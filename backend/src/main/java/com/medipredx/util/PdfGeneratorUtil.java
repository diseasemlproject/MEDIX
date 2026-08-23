package com.medipredx.util;

import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import com.lowagie.text.pdf.draw.LineSeparator;
import com.medipredx.dto.PredictionDTOs.FactorExplanationDTO;
import com.medipredx.dto.PredictionDTOs.PredictionDetailDTO;
import com.medipredx.dto.PredictionDTOs.PredictionInputItemDTO;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Component
public class PdfGeneratorUtil {

    private static final Color PRIMARY_COLOR = new Color(14, 116, 144); // Cyan 700
    private static final Color TEXT_DARK = new Color(30, 41, 59); // Slate 800
    private static final Color TEXT_MUTED = new Color(100, 116, 139); // Slate 500
    private static final Color BG_LIGHT = new Color(248, 250, 252); // Slate 50
    private static final Color BORDER_COLOR = new Color(226, 232, 240); // Slate 200

    public byte[] generateAssessmentReport(PredictionDetailDTO pred) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Document Header / Logo & Title
            PdfPTable headerTable = new PdfPTable(2);
            headerTable.setWidthPercentage(100);
            headerTable.setWidths(new float[]{60, 40});

            PdfPCell logoCell = new PdfPCell();
            logoCell.setBorder(Rectangle.NO_BORDER);
            
            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, PRIMARY_COLOR);
            Paragraph brandPara = new Paragraph("MEDIPRED-X", brandFont);
            Font tagFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MUTED);
            Paragraph tagPara = new Paragraph("AI-Powered Multi-Disease Risk Assessment Platform", tagFont);
            logoCell.addElement(brandPara);
            logoCell.addElement(tagPara);
            headerTable.addCell(logoCell);

            PdfPCell metaCell = new PdfPCell();
            metaCell.setBorder(Rectangle.NO_BORDER);
            metaCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            
            Font metaFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MUTED);
            String dateStr = pred.getCreatedAt() != null ? pred.getCreatedAt().format(DateTimeFormatter.ofPattern("dd MMMM yyyy, HH:mm")) : "N/A";
            Paragraph metaPara = new Paragraph("Assessment ID: #MPX-" + String.format("%06d", pred.getId()) + "\nGenerated: " + dateStr, metaFont);
            metaPara.setAlignment(Element.ALIGN_RIGHT);
            metaCell.addElement(metaPara);
            headerTable.addCell(metaCell);

            document.add(headerTable);

            // Divider line
            document.add(new Paragraph(" "));
            LineSeparator sep = new LineSeparator();
            sep.setLineColor(PRIMARY_COLOR);
            sep.setLineWidth(1.5f);
            document.add(sep);
            document.add(new Paragraph(" "));

            // Patient & Disease Info Box
            PdfPTable patientTable = new PdfPTable(4);
            patientTable.setWidthPercentage(100);
            patientTable.setWidths(new float[]{25, 25, 25, 25});

            addInfoCell(patientTable, "Patient Name", pred.getPatientName());
            addInfoCell(patientTable, "Patient Email", pred.getPatientEmail());
            addInfoCell(patientTable, "Disease Category", pred.getCategory());
            addInfoCell(patientTable, "Assessment Module", pred.getDiseaseName());

            document.add(patientTable);
            document.add(new Paragraph(" "));

            // Risk Assessment Result Highlight Card
            PdfPTable resultCard = new PdfPTable(1);
            resultCard.setWidthPercentage(100);
            
            PdfPCell cardCell = new PdfPCell();
            cardCell.setPadding(14);
            cardCell.setBackgroundColor(BG_LIGHT);
            cardCell.setBorderColor(BORDER_COLOR);
            cardCell.setBorderWidth(1);

            Font resTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, TEXT_MUTED);
            cardCell.addElement(new Paragraph("AI RISK STRATIFICATION RESULT", resTitleFont));

            Color riskColor = "HIGH".equalsIgnoreCase(pred.getRiskLevel()) ? new Color(220, 38, 38) :
                             "MODERATE".equalsIgnoreCase(pred.getRiskLevel()) ? new Color(217, 119, 6) :
                             new Color(22, 163, 74);

            Font riskFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, riskColor);
            Paragraph riskPara = new Paragraph(pred.getPredictionResult().replace("_", " ") + " (" + pred.getRiskLevel() + " RISK)", riskFont);
            cardCell.addElement(riskPara);

            Font scoreFont = FontFactory.getFont(FontFactory.HELVETICA, 10, TEXT_DARK);
            String probStr = pred.getProbability() != null ? String.format("%.1f%%", pred.getProbability() * 100) : "N/A";
            Paragraph scorePara = new Paragraph("Estimated Statistical Probability: " + probStr + "  |  Model: " + pred.getModelName() + " (" + pred.getModelVersion() + ")", scoreFont);
            cardCell.addElement(scorePara);

            resultCard.addCell(cardCell);
            document.add(resultCard);
            document.add(new Paragraph(" "));

            // AI Insights / Top Contributing Factors Table
            if (pred.getTopFactors() != null && !pred.getTopFactors().isEmpty()) {
                Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, PRIMARY_COLOR);
                document.add(new Paragraph("Key Risk Factors & AI Explainability Analysis", sectionFont));
                document.add(new Paragraph(" "));

                PdfPTable factorTable = new PdfPTable(4);
                factorTable.setWidthPercentage(100);
                factorTable.setWidths(new float[]{25, 20, 20, 35});

                addHeaderCell(factorTable, "Clinical Feature");
                addHeaderCell(factorTable, "Observed Value");
                addHeaderCell(factorTable, "Reference Range");
                addHeaderCell(factorTable, "Model Impact & Explanation");

                for (FactorExplanationDTO f : pred.getTopFactors()) {
                    addBodyCell(factorTable, f.getFeatureName());
                    addBodyCell(factorTable, String.valueOf(f.getPatientValue()));
                    addBodyCell(factorTable, f.getReferenceRange());
                    addBodyCell(factorTable, f.getImpact() + ": " + f.getDescription());
                }
                document.add(factorTable);
                document.add(new Paragraph(" "));
            }

            // Input Parameters Table
            if (pred.getInputs() != null && !pred.getInputs().isEmpty()) {
                Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, PRIMARY_COLOR);
                document.add(new Paragraph("Recorded Clinical Input Parameters", sectionFont));
                document.add(new Paragraph(" "));

                PdfPTable inputTable = new PdfPTable(3);
                inputTable.setWidthPercentage(100);
                inputTable.setWidths(new float[]{40, 35, 25});

                addHeaderCell(inputTable, "Parameter");
                addHeaderCell(inputTable, "Recorded Value");
                addHeaderCell(inputTable, "Unit");

                for (PredictionInputItemDTO inp : pred.getInputs()) {
                    addBodyCell(inputTable, inp.getFieldLabel() != null ? inp.getFieldLabel() : inp.getFieldName());
                    addBodyCell(inputTable, inp.getFieldValue() != null ? inp.getFieldValue() : "—");
                    addBodyCell(inputTable, inp.getUnit() != null ? inp.getUnit() : "—");
                }
                document.add(inputTable);
                document.add(new Paragraph(" "));
            }

            // Mandatory Medical Disclaimer Section
            PdfPTable disclaimerTable = new PdfPTable(1);
            disclaimerTable.setWidthPercentage(100);
            PdfPCell discCell = new PdfPCell();
            discCell.setPadding(8);
            discCell.setBackgroundColor(new Color(254, 242, 242));
            discCell.setBorderColor(new Color(252, 165, 165));

            Font discTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, new Color(185, 28, 28));
            discCell.addElement(new Paragraph("IMPORTANT CLINICAL NOTICE & DISCLAIMER", discTitleFont));

            Font discTextFont = FontFactory.getFont(FontFactory.HELVETICA, 7, new Color(127, 29, 29));
            Paragraph discBody = new Paragraph(
                "MEDIPRED-X is an AI-assisted health risk stratification system designed for screening and informational purposes. " +
                "This report does NOT constitute a formal medical diagnosis or prescription. Clinical decisions should be made in consultation with a qualified medical practitioner.",
                discTextFont
            );
            discCell.addElement(discBody);
            disclaimerTable.addCell(discCell);
            document.add(disclaimerTable);

            document.close();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF assessment report: " + e.getMessage(), e);
        }

        return out.toByteArray();
    }

    private void addInfoCell(PdfPTable table, String label, String value) {
        PdfPCell cell = new PdfPCell();
        cell.setPadding(6);
        cell.setBackgroundColor(BG_LIGHT);
        cell.setBorderColor(BORDER_COLOR);
        
        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7, TEXT_MUTED);
        Font valFont = FontFactory.getFont(FontFactory.HELVETICA, 9, TEXT_DARK);
        
        cell.addElement(new Paragraph(label.toUpperCase(), labelFont));
        cell.addElement(new Paragraph(value != null ? value : "—", valFont));
        table.addCell(cell);
    }

    private void addHeaderCell(PdfPTable table, String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, Color.WHITE)));
        cell.setBackgroundColor(PRIMARY_COLOR);
        cell.setPadding(6);
        cell.setBorderColor(PRIMARY_COLOR);
        table.addCell(cell);
    }

    private void addBodyCell(PdfPTable table, String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "—", FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_DARK)));
        cell.setPadding(5);
        cell.setBorderColor(BORDER_COLOR);
        table.addCell(cell);
    }
}
