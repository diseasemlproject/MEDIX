package com.medipredx.config;

import com.medipredx.entity.*;
import com.medipredx.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {
    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientProfileRepository patientProfileRepository;

    @Autowired
    private DiseaseRepository diseaseRepository;

    @Autowired
    private DiseaseFieldRepository diseaseFieldRepository;

    @Autowired
    private ModelVersionRepository modelVersionRepository;

    @Autowired
    private PredictionRepository predictionRepository;

    @Autowired
    private PredictionInputRepository predictionInputRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired(required = false)
    private com.medipredx.repository.mongo.MongoUserRepository mongoUserRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (roleRepository.count() == 0) {
            logger.info("Initializing MEDIPRED-X Database with default roles, users, 20 diseases, and model metrics...");
            seedRoles();
            seedUsers();
            seedDiseasesAndFields();
            seedModelVersions();
            seedSamplePredictions();
            logger.info("MEDIPRED-X Database initialization completed successfully!");
        }
        // Always restore registered persistent users from MongoDB Atlas on wake-up / startup
        restoreUsersFromMongo();
    }

    private void restoreUsersFromMongo() {
        if (mongoUserRepository == null) return;
        try {
            List<com.medipredx.entity.mongo.UserDocument> mongoUsers = mongoUserRepository.findAll();
            Role userRole = roleRepository.findByName("ROLE_USER").orElse(null);
            Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElse(null);

            for (com.medipredx.entity.mongo.UserDocument doc : mongoUsers) {
                if (doc.getEmail() == null || doc.getEmail().isBlank()) continue;
                String cleanEmail = doc.getEmail().toLowerCase().trim();
                if (!userRepository.existsByEmail(cleanEmail)) {
                    User u = new User();
                    u.setEmail(cleanEmail);
                    u.setPassword(doc.getPassword()); // Preserves BCrypt hash from Mongo
                    u.setFullName(doc.getFullName() != null ? doc.getFullName() : "User");
                    u.setDateOfBirth(doc.getDateOfBirth());
                    u.setGender(doc.getGender());
                    u.setActive(true);

                    if (doc.getRoles() != null && doc.getRoles().contains("ROLE_ADMIN")) {
                        if (userRole != null && adminRole != null) {
                            u.setRoles(Set.of(userRole, adminRole));
                        }
                    } else if (userRole != null) {
                        u.setRoles(Set.of(userRole));
                    }

                    User saved = userRepository.save(u);
                    patientProfileRepository.save(new PatientProfile(saved));
                    logger.info("Successfully restored registered user from MongoDB Atlas: {}", cleanEmail);
                }
            }
        } catch (Exception e) {
            logger.warn("Could not sync users from MongoDB on startup: {}", e.getMessage());
        }
    }

    private void seedRoles() {
        roleRepository.save(new Role("ROLE_USER"));
        roleRepository.save(new Role("ROLE_ADMIN"));
    }

    private void seedUsers() {
        Role userRole = roleRepository.findByName("ROLE_USER").orElseThrow();
        Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseThrow();

        // 1. Admin User
        User admin = new User("admin@medipredx.com", passwordEncoder.encode("Admin@1234"), "Dr. Alexander Wright", LocalDate.of(1985, 4, 12), "male");
        admin.setRoles(Set.of(userRole, adminRole));
        User savedAdmin = userRepository.save(admin);

        PatientProfile adminProfile = new PatientProfile(savedAdmin);
        adminProfile.setHeightCm(180.0);
        adminProfile.setWeightKg(76.0);
        adminProfile.setPhone("+1 (555) 019-2834");
        adminProfile.setBloodGroup("O+");
        adminProfile.setBio("Chief Medical Information Officer & AI Clinical Director at MEDIPRED-X.");
        patientProfileRepository.save(adminProfile);

        // 2. Demo User
        User demo = new User("demo@medipredx.com", passwordEncoder.encode("Demo@1234"), "Sarah Jenkins", LocalDate.of(1992, 8, 20), "female");
        demo.setRoles(Set.of(userRole));
        User savedDemo = userRepository.save(demo);

        PatientProfile demoProfile = new PatientProfile(savedDemo);
        demoProfile.setHeightCm(168.0);
        demoProfile.setWeightKg(62.5);
        demoProfile.setPhone("+1 (555) 384-9102");
        demoProfile.setBloodGroup("A+");
        demoProfile.setBio("Health enthusiast and regular preventive screening participant.");
        patientProfileRepository.save(demoProfile);

        // Sync to MongoDB
        if (mongoUserRepository != null) {
            try {
                mongoUserRepository.save(new com.medipredx.entity.mongo.UserDocument(
                        savedAdmin.getEmail(), savedAdmin.getPassword(), savedAdmin.getFullName(),
                        savedAdmin.getDateOfBirth(), savedAdmin.getGender(), Set.of("ROLE_USER", "ROLE_ADMIN")
                ));
                mongoUserRepository.save(new com.medipredx.entity.mongo.UserDocument(
                        savedDemo.getEmail(), savedDemo.getPassword(), savedDemo.getFullName(),
                        savedDemo.getDateOfBirth(), savedDemo.getGender(), Set.of("ROLE_USER")
                ));
            } catch (Exception ignored) {}
        }
    }

    private void seedDiseasesAndFields() {
        // --- 1. Hypertension ---
        Disease d1 = createDisease("hypertension", "Hypertension Risk", "Cardiovascular",
                "Assesses resting blood pressure, vascular resistance, and hemodynamic parameters to estimate essential hypertension risk.",
                "TABULAR", "Hypertension Random Forest Classifier", "v2.0.0", "HeartPulse", 1);
        addField(d1, "age", "Patient Age", "NUMBER", 18.0, 105.0, 1.0, "years", null, "Chronological age in completed years", "48", true, 1);
        addField(d1, "sex", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex affects hemodynamic reference ranges", "male", true, 2);
        addField(d1, "height_cm", "Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "172", true, 3);
        addField(d1, "weight_kg", "Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight in kilograms", "76.5", true, 4);
        addField(d1, "systolic_bp", "Systolic Blood Pressure (SBP)", "NUMBER", 70.0, 240.0, 1.0, "mmHg", null, "Peak arterial pressure during cardiac contraction (Normal: <120 mmHg)", "128", true, 5);
        addField(d1, "diastolic_bp", "Diastolic Blood Pressure (DBP)", "NUMBER", 40.0, 150.0, 1.0, "mmHg", null, "Minimum arterial pressure between cardiac contractions (Normal: <80 mmHg)", "82", true, 6);
        addField(d1, "bp_measurement_type", "Measurement Setting", "SELECT", null, null, null, null, "[{\"label\":\"Clinic / Office Reading\",\"value\":\"clinic\"},{\"label\":\"Home Monitor Reading\",\"value\":\"home\"},{\"label\":\"Multiple Readings Average\",\"value\":\"average\"}]", "Setting where blood pressure was recorded", "clinic", false, 7);
        addField(d1, "previous_diagnosis", "Prior Hypertension Diagnosis", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Diagnosed)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "History of physician-diagnosed high blood pressure", "no", false, 8);
        addField(d1, "bp_medication", "On Antihypertensive Medication", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Active Prescriptions)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Currently taking blood pressure lowering medications", "no", false, 9);
        addField(d1, "fasting_glucose", "Fasting Blood Glucose", "NUMBER", 40.0, 500.0, 1.0, "mg/dL", null, "Fasting serum blood sugar level (Normal: < 100 mg/dL)", "98", false, 10);
        addField(d1, "cholesterol", "Total Serum Cholesterol", "NUMBER", 80.0, 500.0, 1.0, "mg/dL", null, "Total circulating blood cholesterol level (Normal: < 200 mg/dL)", "195", false, 11);
        addField(d1, "hba1c", "HbA1c", "NUMBER", 3.0, 18.0, 0.1, "%", null, "Glycated hemoglobin (Normal: < 5.7%)", "5.4", false, 12);
        addField(d1, "hdl_cholesterol", "HDL Cholesterol", "NUMBER", 10.0, 150.0, 1.0, "mg/dL", null, "High-density lipoprotein (Optimal: > 45 mg/dL)", "48", false, 13);
        addField(d1, "ldl_cholesterol", "LDL Cholesterol", "NUMBER", 20.0, 350.0, 1.0, "mg/dL", null, "Low-density lipoprotein (Optimal: < 100 mg/dL)", "115", false, 14);
        addField(d1, "triglycerides", "Serum Triglycerides", "NUMBER", 30.0, 1000.0, 1.0, "mg/dL", null, "Triglycerides blood level (Normal: < 150 mg/dL)", "140", false, 15);
        addField(d1, "serum_creatinine", "Serum Creatinine", "NUMBER", 0.2, 15.0, 0.05, "mg/dL", null, "Renal filtration marker (Normal: 0.7 - 1.2 mg/dL)", "0.95", false, 16);
        addField(d1, "egfr", "eGFR", "NUMBER", 5.0, 200.0, 1.0, "mL/min", null, "Estimated glomerular filtration rate (Normal: > 90 mL/min)", "95", false, 17);
        addField(d1, "diabetes_status", "Diabetes Status", "SELECT", null, null, null, null, "[{\"label\":\"No Diabetes\",\"value\":\"no\"},{\"label\":\"Prediabetes\",\"value\":\"prediabetes\"},{\"label\":\"Type 2 Diabetes\",\"value\":\"type2\"},{\"label\":\"Type 1 Diabetes\",\"value\":\"type1\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Diabetes status", "no", true, 18);
        addField(d1, "kidney_disease", "Chronic Kidney Disease", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Diagnosed CKD)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Chronic renal pathology history", "no", false, 19);
        addField(d1, "previous_cvd", "Pre-existing Heart Disease (CVD)", "SELECT", null, null, null, null, "[{\"label\":\"No Known CVD\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "History of myocardial infarction, angina, or coronary disease", "no", false, 20);
        addField(d1, "previous_stroke", "Previous Stroke or TIA", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "History of cerebrovascular accident", "no", false, 21);
        addField(d1, "family_history", "Family History of Hypertension", "SELECT", null, null, null, null, "[{\"label\":\"No Family History\",\"value\":\"no\"},{\"label\":\"Yes (First-Degree Relative)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Hypertension in biological parents or siblings", "yes", true, 22);
        addField(d1, "smoking_status", "Tobacco Smoking Status", "SELECT", null, null, null, null, "[{\"label\":\"Never Smoker\",\"value\":\"never\"},{\"label\":\"Former Smoker\",\"value\":\"former\"},{\"label\":\"Current Smoker\",\"value\":\"current\"}]", "Current or prior tobacco cigarette use", "never", true, 23);
        addField(d1, "weekly_exercise", "Weekly Physical Activity", "SELECT", null, null, null, null, "[{\"label\":\"0 days (Sedentary)\",\"value\":\"0\"},{\"label\":\"1-2 days / week\",\"value\":\"1-2\"},{\"label\":\"3-4 days / week (Recommended)\",\"value\":\"3-4\"},{\"label\":\"5+ days / week (Highly Active)\",\"value\":\"5+\"}]", "Moderate-to-vigorous exercise sessions per week", "3-4", true, 24);
        addField(d1, "alcohol_consumption", "Alcohol Consumption", "SELECT", null, null, null, null, "[{\"label\":\"None / Non-Drinker\",\"value\":\"none\"},{\"label\":\"Occasional\",\"value\":\"occasional\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"High\",\"value\":\"high\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Weekly alcohol intake pattern", "occasional", false, 25);
        addField(d1, "sleep_duration", "Average Sleep Duration", "NUMBER", 2.0, 16.0, 0.5, "hours/night", null, "Typical sleep duration per night", "7.0", false, 26);
        addField(d1, "sleep_apnea", "Sleep Apnea / Heavy Snoring", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Suspected / Frequent Snoring\",\"value\":\"suspected\"},{\"label\":\"Yes (Diagnosed OSA)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Obstructive sleep apnea symptoms", "no", false, 27);
        addField(d1, "stress_level", "Perceived Daily Stress Level", "SELECT", null, null, null, null, "[{\"label\":\"Low Stress\",\"value\":\"low\"},{\"label\":\"Moderate Stress\",\"value\":\"moderate\"},{\"label\":\"High / Chronic Stress\",\"value\":\"high\"}]", "Subjective psychological stress", "moderate", false, 28);
        addField(d1, "high_salt_diet", "High-Sodium / High-Salt Diet", "SELECT", null, null, null, null, "[{\"label\":\"No (Normal Sodium)\",\"value\":\"no\"},{\"label\":\"Yes (Frequent High Sodium)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Regular intake of high-sodium or processed foods", "no", false, 29);

        // --- 2. Stroke ---
        Disease d2 = createDisease("stroke", "Cerebrovascular Stroke Risk", "Cardiovascular",
                "Evaluates neurological stroke risk using AHA/ASA multi-factorial guidelines, hemodynamics, AFib dysrhythmia, and metabolic biomarkers.",
                "TABULAR", "Stroke Gradient Boosting Machine", "v2.2.0", "Brain", 2);
        addField(d2, "age", "Patient Age", "NUMBER", 18.0, 105.0, 1.0, "years", null, "Chronological age in completed years", "58", true, 1);
        addField(d2, "sex", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex affects cerebrovascular baseline risk", "male", true, 2);
        addField(d2, "height_cm", "Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "172", true, 3);
        addField(d2, "weight_kg", "Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight in kilograms", "78.0", true, 4);
        addField(d2, "systolic_bp", "Systolic Blood Pressure (SBP)", "NUMBER", 70.0, 240.0, 1.0, "mmHg", null, "Peak arterial pressure (Normal: <120 mmHg)", "130", true, 5);
        addField(d2, "diastolic_bp", "Diastolic Blood Pressure (DBP)", "NUMBER", 40.0, 150.0, 1.0, "mmHg", null, "Minimum arterial pressure (Normal: <80 mmHg)", "84", true, 6);
        addField(d2, "bp_measurement_type", "BP Measurement Setting", "SELECT", null, null, null, null, "[{\"label\":\"Clinic measurement\",\"value\":\"clinic\"},{\"label\":\"Home measurement\",\"value\":\"home\"},{\"label\":\"Average of multiple readings\",\"value\":\"average\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Setting where blood pressure was recorded", "clinic", false, 7);
        addField(d2, "hypertension", "Diagnosed Hypertension", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "History of clinical high blood pressure", "no", true, 8);
        addField(d2, "bp_medication", "Blood Pressure Medication", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Taking antihypertensive prescriptions", "no", false, 9);
        addField(d2, "bp_controlled", "Blood Pressure Controlled", "SELECT", null, null, null, null, "[{\"label\":\"Controlled (<130/80 mmHg)\",\"value\":\"controlled\"},{\"label\":\"Uncontrolled (>=130/80 mmHg)\",\"value\":\"uncontrolled\"},{\"label\":\"Unknown / Not sure\",\"value\":\"unknown\"}]", "Control status of blood pressure", "unknown", false, 10);
        addField(d2, "avg_glucose_level", "Average Blood Glucose", "NUMBER", 40.0, 400.0, 0.1, "mg/dL", null, "Serum blood glucose level (Normal: 70 - 99 mg/dL)", "105.0", true, 11);
        addField(d2, "diabetes_status", "Diabetes Status", "SELECT", null, null, null, null, "[{\"label\":\"No diabetes\",\"value\":\"no\"},{\"label\":\"Prediabetes\",\"value\":\"prediabetes\"},{\"label\":\"Type 2 diabetes\",\"value\":\"type2\"},{\"label\":\"Type 1 diabetes\",\"value\":\"type1\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Glycemic disorder classification", "no", true, 12);
        addField(d2, "hba1c", "HbA1c", "NUMBER", 3.0, 18.0, 0.1, "%", null, "Glycated hemoglobin percentage (Normal: < 5.7%)", "5.5", false, 13);
        addField(d2, "cholesterol", "Total Cholesterol", "NUMBER", 80.0, 500.0, 1.0, "mg/dL", null, "Total circulating blood cholesterol (Normal: < 200 mg/dL)", "195", false, 14);
        addField(d2, "ldl_cholesterol", "LDL Cholesterol", "NUMBER", 20.0, 350.0, 1.0, "mg/dL", null, "Low-density lipoprotein (Optimal: < 100 mg/dL)", "115", false, 15);
        addField(d2, "hdl_cholesterol", "HDL Cholesterol", "NUMBER", 10.0, 150.0, 1.0, "mg/dL", null, "High-density lipoprotein (Optimal: > 45 mg/dL)", "48", false, 16);
        addField(d2, "triglycerides", "Serum Triglycerides", "NUMBER", 30.0, 1000.0, 1.0, "mg/dL", null, "Serum triglycerides level (Normal: < 150 mg/dL)", "145", false, 17);
        addField(d2, "heart_disease", "Pre-existing Heart Disease", "SELECT", null, null, null, null, "[{\"label\":\"No known heart disease\",\"value\":\"no\"},{\"label\":\"Coronary artery disease (CAD)\",\"value\":\"coronary_artery_disease\"},{\"label\":\"Heart attack history (MI)\",\"value\":\"heart_attack\"},{\"label\":\"Heart failure\",\"value\":\"heart_failure\"},{\"label\":\"Other heart disease\",\"value\":\"other\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Coronary artery disease, myocardial infarction, or heart failure", "no", true, 18);
        addField(d2, "atrial_fibrillation", "Atrial Fibrillation (AFib)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Diagnosed AFib)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "High-priority cardioembolic stroke risk factor", "no", true, 19);
        addField(d2, "afib_treatment", "AFib Treatment Status", "SELECT", null, null, null, null, "[{\"label\":\"On treatment\",\"value\":\"on_treatment\"},{\"label\":\"Not on treatment\",\"value\":\"not_on_treatment\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Current management with anticoagulants or antiarrhythmics", "unknown", false, 20);
        addField(d2, "previous_stroke", "Previous Stroke", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Prior Stroke)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Prior cerebrovascular event history", "no", true, 21);
        addField(d2, "previous_tia", "Previous TIA / Mini-Stroke", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Transient Ischemic Attack)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Transient ischemic attack history", "no", true, 22);
        addField(d2, "family_history_stroke", "Family History of Stroke", "SELECT", null, null, null, null, "[{\"label\":\"No family history\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Stroke in biological parents or siblings", "no", true, 23);
        addField(d2, "smoking_status", "Smoking History", "SELECT", null, null, null, null, "[{\"label\":\"Never smoked\",\"value\":\"never\"},{\"label\":\"Former smoker\",\"value\":\"former\"},{\"label\":\"Current smoker\",\"value\":\"current\"}]", "Current or prior tobacco cigarette use", "never", true, 24);
        addField(d2, "weekly_exercise", "Weekly Physical Activity", "SELECT", null, null, null, null, "[{\"label\":\"Very low (0 days / week)\",\"value\":\"very_low\"},{\"label\":\"Low (1-2 days / week)\",\"value\":\"low\"},{\"label\":\"Moderate (3-4 days / week)\",\"value\":\"moderate\"},{\"label\":\"High (5+ days / week)\",\"value\":\"high\"}]", "Moderate-to-vigorous physical exercise frequency", "moderate", true, 25);
        addField(d2, "sedentary_time", "Daily Sedentary Time", "SELECT", null, null, null, null, "[{\"label\":\"< 2 hours/day\",\"value\":\"<2 hours/day\"},{\"label\":\"2-4 hours/day\",\"value\":\"2-4 hours/day\"},{\"label\":\"4-6 hours/day\",\"value\":\"4-6 hours/day\"},{\"label\":\"> 6 hours/day\",\"value\":\">6 hours/day\"}]", "Daily prolonged sitting time", "2-4 hours/day", false, 26);
        addField(d2, "alcohol_consumption", "Alcohol Consumption", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Occasional\",\"value\":\"occasional\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"High\",\"value\":\"high\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Weekly alcohol intake pattern", "occasional", false, 27);
        addField(d2, "diet_quality", "Dietary Pattern Quality", "SELECT", null, null, null, null, "[{\"label\":\"Healthy (Mediterranean / DASH)\",\"value\":\"healthy\"},{\"label\":\"Average\",\"value\":\"average\"},{\"label\":\"Poor\",\"value\":\"poor\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Dietary habits alignment with AHA guidelines", "healthy", false, 28);
        addField(d2, "high_salt_diet", "High-Salt / High-Sodium Diet", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "High dietary sodium consumption", "no", false, 29);
        addField(d2, "sleep_duration", "Average Sleep Duration", "NUMBER", 2.0, 16.0, 0.5, "hours/night", null, "Typical sleep duration per night", "7.0", false, 30);
        addField(d2, "sleep_apnea", "Sleep Apnea / Heavy Snoring", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Suspected / Frequent Snoring\",\"value\":\"suspected\"},{\"label\":\"Yes (Diagnosed OSA)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Obstructive sleep apnea symptoms", "no", false, 31);
        addField(d2, "kidney_disease", "Chronic Kidney Disease", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Renal disease history", "no", false, 32);
        addField(d2, "work_type", "Work & Occupational Setting", "SELECT", null, null, null, null, "[{\"label\":\"Private employment\",\"value\":\"Private\"},{\"label\":\"Self-employed\",\"value\":\"Self-employed\"},{\"label\":\"Government employment\",\"value\":\"Govt_job\"},{\"label\":\"Manual labor\",\"value\":\"Manual_labor\"},{\"label\":\"Retired\",\"value\":\"Retired\"},{\"label\":\"Stay at home / Never worked\",\"value\":\"Never_worked\"},{\"label\":\"Student\",\"value\":\"Student\"},{\"label\":\"Other\",\"value\":\"Other\"}]", "Primary daily occupational setting", "Private", false, 33);

        // --- 3. Heart Failure ---
        Disease d3 = createDisease("heart_failure", "Heart Failure Clinical Risk", "Cardiovascular",
                "Evaluates left ventricular systolic contractility, cardiorenal impairment, and survival risk using the UCI Heart Failure clinical ensemble.",
                "TABULAR", "Heart Failure Survival Random Forest", "v1.5.0", "HeartCrack", 3);
        addField(d3, "age", "Patient Age", "NUMBER", 18.0, 105.0, 1.0, "years", null, "Chronological age in completed years", "62", true, 1);
        addField(d3, "sex", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d3, "height_cm", "Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "172", false, 3);
        addField(d3, "weight_kg", "Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight in kilograms", "78.0", false, 4);
        addField(d3, "ejection_fraction", "Left Ventricular Ejection Fraction (LVEF)", "NUMBER", 10.0, 80.0, 1.0, "%", null, "Percentage of blood leaving heart on each contraction (Normal: 50-70%)", "42", true, 5);
        addField(d3, "resting_heart_rate", "Resting Heart Rate", "NUMBER", 40.0, 180.0, 1.0, "bpm", null, "Resting pulse in beats per minute", "76", false, 6);
        addField(d3, "cardiac_rhythm", "Cardiac Rhythm", "SELECT", null, null, null, null, "[{\"label\":\"Normal sinus rhythm\",\"value\":\"normal_sinus\"},{\"label\":\"Atrial fibrillation (AFib)\",\"value\":\"atrial_fibrillation\"},{\"label\":\"Other arrhythmia\",\"value\":\"other_arrhythmia\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "ECG rhythm assessment", "normal_sinus", false, 7);
        addField(d3, "high_blood_pressure", "High Blood Pressure (Hypertension)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "History of clinical hypertension", "yes", true, 8);
        addField(d3, "systolic_bp", "Systolic Blood Pressure", "NUMBER", 70.0, 240.0, 1.0, "mmHg", null, "Resting systolic arterial pressure", "130", false, 9);
        addField(d3, "diastolic_bp", "Diastolic Blood Pressure", "NUMBER", 40.0, 150.0, 1.0, "mmHg", null, "Resting diastolic arterial pressure", "82", false, 10);
        addField(d3, "serum_creatinine", "Serum Creatinine", "NUMBER", 0.4, 12.0, 0.05, "mg/dL", null, "Renal cardiorenal filtration marker (Normal: 0.7 - 1.2 mg/dL)", "1.20", true, 11);
        addField(d3, "serum_sodium", "Serum Sodium", "NUMBER", 105.0, 160.0, 1.0, "mEq/L", null, "Serum electrolyte concentration (Normal: 135 - 145 mEq/L)", "137", true, 12);
        addField(d3, "creatinine_phosphokinase", "CPK Enzyme Level", "NUMBER", 20.0, 8000.0, 1.0, "mcg/L", null, "Creatine phosphokinase enzyme level (Normal: 10 - 120 mcg/L)", "280", true, 13);
        addField(d3, "platelets", "Platelet Count", "NUMBER", 25000.0, 900000.0, 1000.0, "kilo-platelets/mL", null, "Circulating blood platelets (Normal: 150k - 450k)", "250000", true, 14);
        addField(d3, "serum_potassium", "Serum Potassium", "NUMBER", 2.0, 8.0, 0.1, "mEq/L", null, "Electrolyte potassium level (Normal: 3.5 - 5.0 mEq/L)", "4.4", false, 15);
        addField(d3, "bun", "Blood Urea Nitrogen (BUN)", "NUMBER", 4.0, 120.0, 1.0, "mg/dL", null, "Renal nitrogenous waste marker (Normal: 7 - 20 mg/dL)", "20", false, 16);
        addField(d3, "hemoglobin", "Hemoglobin (Hb)", "NUMBER", 4.0, 20.0, 0.1, "g/dL", null, "Blood oxygen-carrying capacity (Normal: 12.0 - 17.5 g/dL)", "13.5", false, 17);
        addField(d3, "bnp_level", "BNP / NT-proBNP", "NUMBER", 10.0, 10000.0, 1.0, "pg/mL", null, "Ventricular stretch neurohormone biomarker", "350", false, 18);
        addField(d3, "anaemia", "Anaemia Diagnosis", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Anaemic)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Presence of clinical anaemia", "no", true, 19);
        addField(d3, "diabetes", "Diabetes Diagnosis", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "History of Diabetes Mellitus", "no", true, 20);
        addField(d3, "previous_heart_attack", "Previous Heart Attack (MI)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Prior myocardial infarction", "no", false, 21);
        addField(d3, "coronary_artery_disease", "Coronary Artery Disease (CAD)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Ischemic heart disease", "no", false, 22);
        addField(d3, "previous_hf_hospitalization", "Previous HF Hospitalization", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Prior acute decompensation admission", "no", false, 23);
        addField(d3, "chronic_kidney_disease", "Chronic Kidney Disease", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Known renal disease history", "no", false, 24);
        addField(d3, "nyha_class", "NYHA Functional Class", "SELECT", null, null, null, null, "[{\"label\":\"Class I (No limitation)\",\"value\":\"Class I\"},{\"label\":\"Class II (Slight limitation)\",\"value\":\"Class II\"},{\"label\":\"Class III (Marked limitation)\",\"value\":\"Class III\"},{\"label\":\"Class IV (Severe limitation)\",\"value\":\"Class IV\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "New York Heart Association functional classification", "Class II", false, 25);
        addField(d3, "shortness_of_breath", "Shortness of Breath (Dyspnea)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe\",\"value\":\"severe\"}]", "Dyspnea severity grade", "mild", false, 26);
        addField(d3, "leg_ankle_swelling", "Peripheral Edema (Leg Swelling)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe\",\"value\":\"severe\"}]", "Dependent fluid retention", "no", false, 27);
        addField(d3, "orthopnea", "Orthopnea (Difficulty Lying Flat)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Paroxysmal nocturnal dyspnea or orthopnea", "no", false, 28);
        addField(d3, "rapid_weight_gain", "Rapid Weight Gain (>2kg in 3 days)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Sudden fluid weight accumulation", "no", false, 29);
        addField(d3, "smoking", "Smoking History", "SELECT", null, null, null, null, "[{\"label\":\"Never smoked\",\"value\":\"never\"},{\"label\":\"Former smoker\",\"value\":\"former\"},{\"label\":\"Current smoker\",\"value\":\"current\"}]", "Tobacco smoking habit", "never", true, 30);
        addField(d3, "physical_activity", "Physical Activity Level", "SELECT", null, null, null, null, "[{\"label\":\"Very low\",\"value\":\"very_low\"},{\"label\":\"Low\",\"value\":\"low\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"High\",\"value\":\"high\"}]", "Exercise frequency", "moderate", false, 31);

        // --- 4. Anemia ---
        Disease d4 = createDisease("anemia", "Anemia Evaluation", "Blood / Endocrine / Metabolic",
                "Evaluates complete blood count (CBC) erythrocytes and iron indices to detect microcytic, normocytic, or macrocytic anemia patterns.",
                "TABULAR", "Hematology Anemia Extra Trees Classifier", "v1.2.0", "Droplet", 4);
        addField(d4, "age", "Patient Age", "NUMBER", 1.0, 105.0, 1.0, "years", null, "Patient chronological age", "32", true, 1);
        addField(d4, "gender", "Sex / Gender", "SELECT", null, null, null, null, "[{\"label\":\"Female (WHO Hb: <12.0 g/dL)\",\"value\":\"female\"},{\"label\":\"Male (WHO Hb: <13.0 g/dL)\",\"value\":\"male\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex affects WHO diagnostic thresholds", "female", true, 2);
        addField(d4, "height_cm", "Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "165", false, 3);
        addField(d4, "weight_kg", "Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight in kilograms", "60.0", false, 4);
        addField(d4, "hemoglobin", "Hemoglobin (Hb)", "NUMBER", 3.0, 22.0, 0.1, "g/dL", null, "Blood oxygen-carrying protein (Normal: >12.0 F, >13.0 M)", "12.8", true, 5);
        addField(d4, "hematocrit", "Hematocrit (HCT)", "NUMBER", 10.0, 65.0, 0.1, "%", null, "Percentage of blood volume composed of RBCs (Normal: 36 - 50%)", "39.5", true, 6);
        addField(d4, "rbc", "Red Blood Cell Count (RBC)", "NUMBER", 1.0, 8.0, 0.01, "million/µL", null, "Total erythrocyte concentration (Normal: 4.0 - 5.8 M/µL)", "4.5", true, 7);
        addField(d4, "mcv", "Mean Corpuscular Volume (MCV)", "NUMBER", 40.0, 135.0, 0.1, "fL", null, "Average volume of single red blood cell (Normal: 80 - 100 fL)", "88.0", true, 8);
        addField(d4, "mch", "Mean Corpuscular Hemoglobin (MCH)", "NUMBER", 12.0, 45.0, 0.1, "pg", null, "Average mass of hemoglobin per red cell (Normal: 27 - 33 pg)", "29.5", true, 9);
        addField(d4, "mchc", "MCHC", "NUMBER", 20.0, 42.0, 0.1, "g/dL", null, "Mean corpuscular hemoglobin concentration (Normal: 32 - 36 g/dL)", "33.5", true, 10);
        addField(d4, "serum_iron", "Serum Iron", "NUMBER", 10.0, 250.0, 1.0, "µg/dL", null, "Circulating transferrin-bound iron (Normal: 60 - 170 µg/dL)", "75", true, 11);
        addField(d4, "ferritin", "Ferritin", "NUMBER", 2.0, 1000.0, 1.0, "ng/mL", null, "Primary cellular iron storage protein (Normal: 20 - 200 ng/mL)", "55", false, 12);
        addField(d4, "tibc", "Total Iron Binding Capacity (TIBC)", "NUMBER", 150.0, 650.0, 1.0, "µg/dL", null, "Maximum iron capacity of serum transferrin", "340", false, 13);
        addField(d4, "rdw", "Red Cell Distribution Width (RDW)", "NUMBER", 9.0, 30.0, 0.1, "%", null, "Variation in red blood cell volume (Normal: 11.5 - 14.5%)", "13.2", false, 14);
        addField(d4, "reticulocyte_count", "Reticulocyte Count", "NUMBER", 0.1, 15.0, 0.1, "%", null, "Immature red blood cell percentage (Normal: 0.5 - 2.5%)", "1.2", false, 15);
        addField(d4, "vitamin_b12", "Vitamin B12", "NUMBER", 50.0, 2000.0, 1.0, "pg/mL", null, "Cobalamin level for macrocytic evaluation", "450", false, 16);
        addField(d4, "folate", "Serum Folate", "NUMBER", 1.0, 40.0, 0.1, "ng/mL", null, "Serum folic acid concentration", "10.5", false, 17);
        addField(d4, "kidney_disease", "Chronic Kidney Disease", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Renal impairment can induce erythropoietin deficiency", "no", false, 18);
        addField(d4, "recent_blood_loss", "Recent Blood Loss", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Acute or subacute blood loss history", "no", false, 19);
        addField(d4, "dietary_pattern", "Dietary Pattern", "SELECT", null, null, null, null, "[{\"label\":\"Mixed diet\",\"value\":\"mixed\"},{\"label\":\"Vegetarian\",\"value\":\"vegetarian\"},{\"label\":\"Vegan\",\"value\":\"vegan\"},{\"label\":\"Other\",\"value\":\"other\"}]", "Nutritional iron and B12 source pattern", "mixed", false, 20);
        addField(d4, "fatigue", "Fatigue Severity", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe\",\"value\":\"severe\"}]", "Exertional or chronic exhaustion", "none", false, 21);
        addField(d4, "pale_skin", "Pale Skin / Pallor", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Visible pallor of conjunctiva or dermis", "no", false, 22);

        // --- 5. Thyroid ---
        Disease d5 = createDisease("thyroid", "Primary Hypothyroidism Risk Assessment", "Blood / Endocrine / Metabolic",
                "Evaluates pituitary-thyroid hormone assays (TSH, Total T4, Free T4, T3, FTI) and autoimmune markers to stratify primary hypothyroidism and thyroid dysfunction.",
                "TABULAR", "Thyroid Pathology Random Forest Classifier", "v1.4.0", "ShieldCheck", 5);
        addField(d5, "age", "Patient Age", "NUMBER", 15.0, 105.0, 1.0, "years", null, "Patient chronological age", "45", true, 1);
        addField(d5, "sex", "Sex / Gender", "SELECT", null, null, null, null, "[{\"label\":\"Female (Higher autoimmune prevalence)\",\"value\":\"female\"},{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex affects thyroid epidemiology", "female", true, 2);
        addField(d5, "height_cm", "Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "165", false, 3);
        addField(d5, "weight_kg", "Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight in kilograms", "68.0", false, 4);
        addField(d5, "tsh", "Thyroid Stimulating Hormone (TSH)", "NUMBER", 0.01, 100.0, 0.01, "mIU/L", null, "Pituitary hormone regulating thyroid output (Normal: 0.45 - 4.50 mIU/L)", "2.1", true, 5);
        addField(d5, "tt4", "Total Thyroxine (TT4)", "NUMBER", 10.0, 300.0, 1.0, "nmol/L", null, "Primary circulating thyroxine hormone (Normal: 60 - 150 nmol/L)", "100", true, 6);
        addField(d5, "t3", "Triiodothyronine (T3)", "NUMBER", 0.1, 10.0, 0.05, "nmol/L", null, "Active peripheral thyroid hormone (Normal: 1.2 - 3.1 nmol/L)", "1.8", true, 7);
        addField(d5, "free_t4", "Free Thyroxine (FT4)", "NUMBER", 0.1, 8.0, 0.05, "ng/dL", null, "Unbound bioactive thyroxine (Normal: 0.8 - 1.8 ng/dL)", "1.2", false, 8);
        addField(d5, "t4u", "T4 Uptake (T4U)", "NUMBER", 0.4, 2.5, 0.01, "ratio", null, "Thyroxine-binding protein saturation index (Normal: 0.80 - 1.20)", "0.98", false, 9);
        addField(d5, "fti", "Free Thyroxine Index (FTI)", "NUMBER", 10.0, 300.0, 0.5, "index", null, "Calculated bioactive free hormone index (Normal: 70 - 140)", "102", true, 10);
        addField(d5, "anti_tpo", "Anti-TPO Autoantibodies", "SELECT", null, null, null, null, "[{\"label\":\"Negative (< 35 IU/mL)\",\"value\":\"negative\"},{\"label\":\"Positive (Hashimoto Trait)\",\"value\":\"positive\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Thyroid peroxidase autoantibodies", "negative", false, 11);
        addField(d5, "goitre", "Enlarged Goitre Palpable", "SELECT", null, null, null, null, "[{\"label\":\"No Goitre\",\"value\":\"no\"},{\"label\":\"Mild Enlargement\",\"value\":\"mild\"},{\"label\":\"Moderate Enlargement\",\"value\":\"moderate\"},{\"label\":\"Severe Enlargement\",\"value\":\"severe\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Physical palpation of thyroid gland", "no", true, 12);
        addField(d5, "on_thyroxine", "Currently On Thyroxine Medication", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Patient taking exogenous levothyroxine replacement", "no", true, 13);
        addField(d5, "thyroid_nodule", "Thyroid Nodule", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Palpated discrete glandular nodule", "no", false, 14);
        addField(d5, "previous_thyroid_disease", "Previous Thyroid Diagnosis", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Hypothyroidism\",\"value\":\"hypothyroidism\"},{\"label\":\"Hyperthyroidism\",\"value\":\"hyperthyroidism\"},{\"label\":\"Thyroiditis\",\"value\":\"thyroiditis\"},{\"label\":\"Other\",\"value\":\"other\"}]", "Prior clinical endocrine diagnosis", "no", false, 15);
        addField(d5, "fatigue", "Fatigue Severity", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe\",\"value\":\"severe\"}]", "Systemic metabolic fatigue", "none", false, 16);
        addField(d5, "cold_intolerance", "Cold Intolerance", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Impaired thermogenesis", "no", false, 17);
        addField(d5, "unexplained_weight_gain", "Unexplained Weight Gain", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Hypometabolic weight accumulation", "no", false, 18);
        addField(d5, "family_history_thyroid", "Family History of Thyroid Disease", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Familial endocrine predisposition", "no", false, 19);

        // --- 6. Obesity ---
        Disease d6 = createDisease("obesity", "Obesity & Metabolic Health Risk Stratification", "Blood / Endocrine / Metabolic",
                "Evaluates anthropometric adiposity indices, central waist distribution, dietary habits, and cardiometabolic markers to stratify metabolic health.",
                "TABULAR", "Metabolic Health Random Forest", "v2.1.0", "Scale", 6);
        addField(d6, "age", "Patient Age", "NUMBER", 10.0, 100.0, 1.0, "years", null, "Chronological age in years", "28", true, 1);
        addField(d6, "gender", "Sex / Gender", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex affects fat distribution patterns", "male", true, 2);
        addField(d6, "height_cm", "Standing Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "175", true, 3);
        addField(d6, "weight_kg", "Body Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Current body mass in kilograms", "78.0", true, 4);
        addField(d6, "waist_circumference", "Waist Circumference", "NUMBER", 50.0, 200.0, 0.5, "cm", null, "Central visceral adiposity metric (<90 M, <80 F)", "86.0", true, 5);
        addField(d6, "systolic_bp", "Systolic Blood Pressure", "NUMBER", 80.0, 240.0, 1.0, "mmHg", null, "Arterial vascular pressure (Normal: < 120 mmHg)", "120", true, 6);
        addField(d6, "diastolic_bp", "Diastolic Blood Pressure", "NUMBER", 50.0, 140.0, 1.0, "mmHg", null, "Diastolic resting pressure (Normal: < 80 mmHg)", "80", true, 7);
        addField(d6, "fasting_glucose", "Fasting Blood Glucose", "NUMBER", 50.0, 400.0, 1.0, "mg/dL", null, "Plasma glucose after overnight fast (Normal: 70 - 99 mg/dL)", "92", true, 8);
        addField(d6, "favc", "Frequent High-Calorie Food Intake", "SELECT", null, null, null, null, "[{\"label\":\"Rarely\",\"value\":\"rarely\"},{\"label\":\"Occasionally\",\"value\":\"occasionally\"},{\"label\":\"Frequently\",\"value\":\"frequently\"},{\"label\":\"Daily\",\"value\":\"daily\"}]", "Consumption of calorie-dense processed foods", "occasionally", true, 9);
        addField(d6, "faf", "Physical Activity Frequency", "SELECT", null, null, null, null, "[{\"label\":\"Less than 1 day/week (Sedentary)\",\"value\":\"less than 1 day/week\"},{\"label\":\"1-2 days/week\",\"value\":\"1-2 days/week\"},{\"label\":\"3-4 days/week\",\"value\":\"3-4 days/week\"},{\"label\":\"5-7 days/week\",\"value\":\"5-7 days/week\"}]", "Weekly structured aerobic or resistance exercise", "1-2 days/week", true, 10);
        addField(d6, "family_history_overweight", "Family History of Obesity", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Genetic predisposition to obesity in immediate family", "yes", true, 11);
        addField(d6, "fruit_vegetable_intake", "Fruit & Vegetable Consumption", "SELECT", null, null, null, null, "[{\"label\":\"Low (Rarely)\",\"value\":\"low\"},{\"label\":\"Moderate (Sometimes)\",\"value\":\"moderate\"},{\"label\":\"High (Every meal)\",\"value\":\"high\"}]", "Dietary micronutrient & fiber density", "moderate", false, 12);
        addField(d6, "sedentary_screen_time", "Sedentary Screen Time", "SELECT", null, null, null, null, "[{\"label\":\"< 2 hours/day\",\"value\":\"< 2 hours/day\"},{\"label\":\"2-4 hours/day\",\"value\":\"2-4 hours/day\"},{\"label\":\"4-6 hours/day\",\"value\":\"4-6 hours/day\"},{\"label\":\"> 6 hours/day\",\"value\":\"> 6 hours/day\"}]", "Daily non-active screen exposure", "2-4 hours/day", false, 13);
        addField(d6, "sleep_duration", "Average Sleep Duration", "NUMBER", 3.0, 14.0, 0.5, "hours/night", null, "Nightly sleep duration (Optimal: 7 - 9 hours)", "7.0", false, 14);
        addField(d6, "hba1c", "HbA1c", "NUMBER", 4.0, 16.0, 0.1, "%", null, "Glycated hemoglobin percentage (Normal: < 5.7%)", "5.4", false, 15);
        addField(d6, "triglycerides", "Triglycerides", "NUMBER", 40.0, 800.0, 1.0, "mg/dL", null, "Circulating lipid particles (Normal: < 150 mg/dL)", "130", false, 16);
        addField(d6, "hdl_cholesterol", "HDL Cholesterol", "NUMBER", 15.0, 120.0, 1.0, "mg/dL", null, "High-density protective lipoprotein (>40 M, >50 F)", "50", false, 17);
        addField(d6, "smoking_status", "Smoking Status", "SELECT", null, null, null, null, "[{\"label\":\"Never smoker\",\"value\":\"never\"},{\"label\":\"Former smoker\",\"value\":\"former\"},{\"label\":\"Current smoker\",\"value\":\"current\"}]", "Tobacco smoke exposure", "never", false, 18);

        // --- 7. PCOS ---
        Disease d7 = createDisease("pcos", "Polycystic Ovary Syndrome (PCOS)", "Blood / Endocrine / Metabolic",
                "Screens for endocrine ovulatory dysfunction, clinical/biochemical hyperandrogenism, and polycystic ovarian morphology based on Rotterdam criteria.",
                "TABULAR", "Endocrine PCOS Ensemble Classifier", "v1.2.0", "Sparkles", 7);
        addField(d7, "age", "Patient Age", "NUMBER", 12.0, 55.0, 1.0, "years", null, "Chronological age in years", "25", true, 1);
        addField(d7, "height_cm", "Standing Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Height in centimeters", "160", true, 2);
        addField(d7, "weight_kg", "Body Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight in kilograms", "62.0", true, 3);
        addField(d7, "cycle_regularity", "Menstrual Cycle Regularity", "SELECT", null, null, null, null, "[{\"label\":\"Regular (21-35 days)\",\"value\":\"regular\"},{\"label\":\"Oligomenorrhea (>35 days)\",\"value\":\"oligomenorrhea\"},{\"label\":\"Amenorrhea (>90 days)\",\"value\":\"amenorrhea\"},{\"label\":\"Irregular\",\"value\":\"irregular\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Regularity of menstrual cycles (Domain 1)", "regular", true, 4);
        addField(d7, "cycle_length_days", "Average Cycle Length", "NUMBER", 15.0, 180.0, 1.0, "days", null, "Average number of days between cycles", "28", false, 5);
        addField(d7, "cycles_per_year", "Cycles Per Year", "NUMBER", 0.0, 16.0, 1.0, "cycles/yr", null, "Number of menstrual cycles experienced per year", "12", false, 6);
        addField(d7, "hirsutism", "Excess Hair / Hirsutism", "SELECT", null, null, null, null, "[{\"label\":\"No noticeable hirsutism\",\"value\":\"none\"},{\"label\":\"Mild (Upper lip / chin)\",\"value\":\"mild\"},{\"label\":\"Moderate (Face / chest / abdomen)\",\"value\":\"moderate\"},{\"label\":\"Severe generalized hirsutism\",\"value\":\"severe\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Clinical sign of hyperandrogenism (Domain 2)", "none", true, 7);
        addField(d7, "acne", "Moderate to Severe Acne", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate inflammatory acne\",\"value\":\"moderate\"},{\"label\":\"Severe cystic acne\",\"value\":\"severe\"}]", "Inflammatory or cystic androgenic acne", "none", true, 8);
        addField(d7, "hair_loss", "Scalp Hair Thinning / Alopecia", "SELECT", null, null, null, null, "[{\"label\":\"No hair loss\",\"value\":\"no\"},{\"label\":\"Mild thinning\",\"value\":\"mild_thinning\"},{\"label\":\"Moderate Ludwig pattern\",\"value\":\"moderate\"},{\"label\":\"Severe androgenic alopecia\",\"value\":\"severe\"}]", "Female pattern hair loss / crown thinning", "no", false, 9);
        addField(d7, "skin_darkening", "Acanthosis Nigricans", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Neck folds\",\"value\":\"neck\"},{\"label\":\"Axillary folds\",\"value\":\"axilla\"},{\"label\":\"Multiple areas\",\"value\":\"multiple_areas\"}]", "Velvety cutaneous hyperpigmentation indicating hyperinsulinemia", "none", false, 10);
        addField(d7, "total_testosterone", "Total Testosterone", "NUMBER", 5.0, 350.0, 0.5, "ng/dL", null, "Circulating total testosterone (Normal: 15 - 70 ng/dL)", "35", false, 11);
        addField(d7, "free_testosterone", "Free Testosterone", "NUMBER", 0.1, 30.0, 0.1, "pg/mL", null, "Bioactive unbound testosterone (Normal: 0.5 - 5.0 pg/mL)", "1.8", false, 12);
        addField(d7, "shbg", "Sex Hormone Binding Globulin (SHBG)", "NUMBER", 5.0, 200.0, 1.0, "nmol/L", null, "Hepatic binding globulin (Normal: 20 - 100 nmol/L)", "55", false, 13);
        addField(d7, "dhea_s", "DHEA-S", "NUMBER", 20.0, 900.0, 1.0, "µg/dL", null, "Adrenal androgen marker (Normal: 65 - 380 µg/dL)", "180", false, 14);
        addField(d7, "ultrasound_available", "Pelvic Ultrasound Available", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Availability of transvaginal or transabdominal ultrasound", "no", false, 15);
        addField(d7, "ovarian_morphology", "Polycystic Ovarian Morphology (PCOM)", "SELECT", null, null, null, null, "[{\"label\":\"Not Present (< 20 follicles)\",\"value\":\"not_present\"},{\"label\":\"Present (≥ 20 follicles / vol ≥ 10 mL)\",\"value\":\"present\"},{\"label\":\"Indeterminate\",\"value\":\"indeterminate\"}]", "Rotterdam Domain 3 ultrasound criterion", "not_present", false, 16);
        addField(d7, "amh", "Anti-Müllerian Hormone (AMH)", "NUMBER", 0.1, 30.0, 0.1, "ng/mL", null, "Ovarian follicular reserve marker (Adult Normal: 1.0 - 4.0 ng/mL)", "2.5", false, 17);
        addField(d7, "tsh", "TSH (Thyroid Function)", "NUMBER", 0.1, 50.0, 0.1, "mIU/L", null, "Thyroid stimulating hormone to rule out thyroid disorder", "1.8", false, 18);
        addField(d7, "prolactin", "Serum Prolactin", "NUMBER", 1.0, 200.0, 0.5, "ng/mL", null, "Pituitary prolactin to rule out hyperprolactinemia", "12.0", false, 19);
        addField(d7, "fasting_glucose", "Fasting Glucose", "NUMBER", 50.0, 300.0, 1.0, "mg/dL", null, "Screening for impaired fasting glycemia", "88", false, 20);

        // --- 8. Osteoporosis ---
        Disease d8 = createDisease("osteoporosis", "Osteoporosis & Bone Density Risk", "Blood / Endocrine / Metabolic",
                "Evaluates low bone mineral density (osteopenia/osteoporosis), DXA T-scores, and fragility fracture risk based on FRAX determinants.",
                "TABULAR", "Bone Mineral Risk Logistic Model", "v1.1.0", "Bone", 8);
        addField(d8, "age", "Patient Age", "NUMBER", 18.0, 100.0, 1.0, "years", null, "Chronological age in years", "68", true, 1);
        addField(d8, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex for reference peak bone mass", "female", true, 2);
        addField(d8, "height_cm", "Standing Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "156", true, 3);
        addField(d8, "body_weight", "Body Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Lower body weight is a recognized independent fracture risk factor", "48.0", true, 4);
        addField(d8, "menopause_status", "Menopause / Estrogen Changes", "SELECT", null, null, null, null, "[{\"label\":\"Postmenopausal\",\"value\":\"postmenopausal\"},{\"label\":\"Perimenopausal\",\"value\":\"perimenopausal\"},{\"label\":\"Premenopausal\",\"value\":\"premenopausal\"},{\"label\":\"Premature menopause (<40 yrs)\",\"value\":\"premature_menopause\"},{\"label\":\"Surgical menopause\",\"value\":\"surgical_menopause\"}]", "Estrogen status determining osteoclast resorption", "postmenopausal", true, 5);
        addField(d8, "dxa_available", "DXA Scan Report Available", "SELECT", null, null, null, null, "[{\"label\":\"No (Clinical Risk Stratification)\",\"value\":\"no\"},{\"label\":\"Yes (Enter T-score / BMD values)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Availability of Dual-Energy X-ray Absorptiometry report", "yes", false, 6);
        addField(d8, "femoral_neck_t_score", "Femoral Neck T-score", "NUMBER", -6.0, 4.0, 0.1, "SD", null, "WHO osteoporosis criterion: T-score <= -2.5", "-2.8", false, 7);
        addField(d8, "total_hip_t_score", "Total Hip T-score", "NUMBER", -6.0, 4.0, 0.1, "SD", null, "WHO osteoporosis criterion: T-score <= -2.5", "-2.6", false, 8);
        addField(d8, "lumbar_spine_t_score", "Lumbar Spine T-score", "NUMBER", -6.0, 4.0, 0.1, "SD", null, "WHO osteoporosis criterion: T-score <= -2.5", "-3.1", false, 9);
        addField(d8, "fragility_fracture", "Prior Fragility Fracture", "SELECT", null, null, null, null, "[{\"label\":\"No prior low-trauma fracture\",\"value\":\"no\"},{\"label\":\"Yes — Hip fracture\",\"value\":\"yes — hip\"},{\"label\":\"Yes — Vertebral / Spine\",\"value\":\"yes — spine\"},{\"label\":\"Yes — Wrist / Forearm\",\"value\":\"yes — wrist/forearm\"},{\"label\":\"Yes — Shoulder / Humerus\",\"value\":\"yes — shoulder/humerus\"},{\"label\":\"Multiple fragility fractures\",\"value\":\"multiple fragility fractures\"}]", "History of low-trauma fracture from standing height", "yes — wrist/forearm", true, 10);
        addField(d8, "parent_hip_fracture", "Parent with Hip Fracture", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Mother or Father)\",\"value\":\"yes\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Established FRAX clinical risk determinant", "yes", false, 11);
        addField(d8, "glucocorticoid_use", "Oral Glucocorticoid Therapy", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Prednisone / Steroids)\",\"value\":\"yes\"}]", "Oral corticosteroid exposure >= 3 months", "yes", false, 12);
        addField(d8, "calcium_intake", "Daily Dietary Calcium", "NUMBER", 100.0, 2500.0, 50.0, "mg/day", null, "Total daily dietary and supplemental calcium (Rec: 1000 - 1200 mg/d)", "450", true, 13);
        addField(d8, "vitamin_d_intake", "Daily Vitamin D Intake", "NUMBER", 0.0, 4000.0, 50.0, "IU/day", null, "Total daily Vitamin D intake (Rec: 600 - 800 IU/d)", "200", true, 14);
        addField(d8, "serum_vitamin_d", "Serum 25-OH Vitamin D", "NUMBER", 5.0, 120.0, 0.5, "ng/mL", null, "Serum 25-hydroxyvitamin D (Optimal: > 30 ng/mL)", "14.0", false, 15);
        addField(d8, "weight_bearing_exercise", "Weight-Bearing Exercise", "SELECT", null, null, null, null, "[{\"label\":\"None / Sedentary\",\"value\":\"none\"},{\"label\":\"< 1 day/week\",\"value\":\"<1 day/week\"},{\"label\":\"1-2 days/week\",\"value\":\"1-2 days/week\"},{\"label\":\"3-4 days/week\",\"value\":\"3-4 days/week\"},{\"label\":\"5+ days/week\",\"value\":\"5+ days/week\"}]", "Dynamic mechanical loading for osteocyte stimulation", "<1 day/week", false, 16);
        addField(d8, "smoking_status", "Smoking Status", "SELECT", null, null, null, null, "[{\"label\":\"Never smoker\",\"value\":\"never\"},{\"label\":\"Former smoker\",\"value\":\"former\"},{\"label\":\"Current smoker\",\"value\":\"current\"}]", "Tobacco smoking accelerating bone resorption", "current", false, 17);
        addField(d8, "history_of_falls", "History of Falls (Last 12 Months)", "SELECT", null, null, null, null, "[{\"label\":\"No falls\",\"value\":\"no\"},{\"label\":\"Yes (1 or more falls)\",\"value\":\"yes\"}]", "Key predictor of future osteoporotic fracture", "yes", false, 18);

        // --- 9. Asthma ---
        Disease d9 = createDisease("asthma", "Bronchial Asthma Assessment", "Respiratory",
                "Quantifies bronchial hyperreactivity, GINA symptom control burden, and spirometric airflow limitation using gradient boosting.",
                "TABULAR", "Pulmonary Asthma Gradient Boosting", "v1.2.0", "Wind", 9);
        addField(d9, "age", "Patient Age", "NUMBER", 5.0, 95.0, 1.0, "years", null, "Chronological age in years", "26", true, 1);
        addField(d9, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d9, "height_cm", "Standing Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "174", true, 3);
        addField(d9, "body_weight", "Body Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight in kilograms", "74.0", true, 4);
        addField(d9, "wheezing_frequency", "Wheezing / Whistling Breath Sound", "SELECT", null, null, null, null, "[{\"label\":\"Never\",\"value\":\"never\"},{\"label\":\"Occasionally (Few times/month)\",\"value\":\"occasionally\"},{\"label\":\"Frequently (> 2 days/week)\",\"value\":\"frequently\"},{\"label\":\"During / After Exercise\",\"value\":\"during_exercise\"},{\"label\":\"Predominantly at Night\",\"value\":\"during_nighttime\"}]", "Hallmark sign of diffuse bronchial narrowing", "frequently", true, 5);
        addField(d9, "episodes_of_breathlessness", "Episodes of Breathlessness", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Occasional exertional\",\"value\":\"occasional\"},{\"label\":\"Frequent (> 2 days/week)\",\"value\":\"frequent\"},{\"label\":\"Daily episodes of dyspnea\",\"value\":\"daily\"},{\"label\":\"Breathlessness at Rest\",\"value\":\"at_rest\"}]", "Episodic or chronic dyspnea", "daily", true, 6);
        addField(d9, "nocturnal_awakenings", "Nocturnal Awakenings Due to Cough/Chest", "SELECT", null, null, null, null, "[{\"label\":\"Never\",\"value\":\"never\"},{\"label\":\"< 1 night/week\",\"value\":\"<1 night/week\"},{\"label\":\"1-2 nights/week\",\"value\":\"1-2 nights/week\"},{\"label\":\"3+ nights/week\",\"value\":\"3+ nights/week\"},{\"label\":\"Almost every night\",\"value\":\"almost every night\"}]", "Key GINA indicator of uncontrolled bronchial hyperreactivity", "3+ nights/week", true, 7);
        addField(d9, "chest_tightness", "Chest Tightness", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Occasional\",\"value\":\"occasional\"},{\"label\":\"Frequent\",\"value\":\"frequent\"},{\"label\":\"Severe\",\"value\":\"severe\"}]", "Sensation of thoracic constriction", "frequent", true, 8);
        addField(d9, "persistent_cough", "Persistent / Recurrent Cough", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"}]", "Nocturnal or exercise-induced dry cough", "yes", false, 9);
        addField(d9, "symptom_days_per_week", "Symptom Days Per Week", "SELECT", null, null, null, null, "[{\"label\":\"0 days/week\",\"value\":\"0 days/week\"},{\"label\":\"1-2 days/week\",\"value\":\"1-2 days/week\"},{\"label\":\"3-4 days/week\",\"value\":\"3-4 days/week\"},{\"label\":\"5-7 days/week (Daily)\",\"value\":\"5-7 days/week\"}]", "Daytime symptom frequency for GINA assessment", "5-7 days/week", false, 10);
        addField(d9, "spirometry_available", "Spirometry Report Available", "SELECT", null, null, null, null, "[{\"label\":\"No (Clinical / GINA Assessment)\",\"value\":\"no\"},{\"label\":\"Yes (Enter Spirometry Data)\",\"value\":\"yes\"}]", "Availability of forced expiratory flow testing", "yes", false, 11);
        addField(d9, "fev1", "FEV1 (Forced Expiratory Vol)", "NUMBER", 0.5, 7.0, 0.01, "L", null, "Volume exhaled in first second of forced expiration", "2.10", false, 12);
        addField(d9, "fvc", "FVC (Forced Vital Capacity)", "NUMBER", 0.5, 8.0, 0.01, "L", null, "Total volume exhaled with maximum effort", "3.40", false, 13);
        addField(d9, "fev1_fvc_ratio", "FEV1/FVC Ratio", "NUMBER", 30.0, 100.0, 0.1, "%", null, "Obstructive defect confirmed if FEV1/FVC < 70%", "61.8", false, 14);
        addField(d9, "fev1_percent_predicted", "FEV1 % Predicted", "NUMBER", 20.0, 150.0, 1.0, "%", null, "Percentage of reference predicted value", "62", false, 15);
        addField(d9, "spo2", "Resting Oxygen Saturation (SpO2)", "NUMBER", 70.0, 100.0, 0.5, "%", null, "Pulse oximetry resting oxygen saturation", "95.0", false, 16);
        addField(d9, "family_history_asthma", "Family History of Asthma or Atopy", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes — Asthma in 1st degree relative\",\"value\":\"yes — asthma\"},{\"label\":\"Yes — Allergic disease\",\"value\":\"yes — allergic disease\"},{\"label\":\"Multiple family members\",\"value\":\"multiple\"}]", "Genetic Th2 atopic predisposition", "yes — asthma", true, 17);
        addField(d9, "known_triggers", "Environmental / Inhalant Triggers", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Dust, Pollen, Cold air, Exercise)\",\"value\":\"yes\"}]", "Airway hyperresponsiveness to non-specific irritants", "yes", false, 18);
        addField(d9, "asthma_attack_12m", "Asthma Attack in Last 12 Months", "SELECT", null, null, null, null, "[{\"label\":\"No attacks\",\"value\":\"no\"},{\"label\":\"Yes (Exacerbation episode)\",\"value\":\"yes\"}]", "Recent acute exacerbation episode", "yes", false, 19);

        // --- 10. Pneumonia ---
        Disease d10 = createDisease("pneumonia", "Pneumonia Clinical Assessment", "Respiratory",
                "Screens for acute infectious alveolar consolidation via multimodal chest radiographs, inflammatory biomarkers, and clinical vitals.",
                "HYBRID", "Pneumonia Hybrid Radiomics & Clinical Ensemble", "v2.3.0", "Lungs", 10);
        addField(d10, "age", "Patient Age", "NUMBER", 1.0, 100.0, 1.0, "years", null, "Chronological age in years", "68", true, 1);
        addField(d10, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d10, "height_cm", "Standing Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "172", false, 3);
        addField(d10, "body_weight", "Body Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight in kilograms", "70.0", false, 4);
        addField(d10, "fever_temp", "Core Body Temperature", "NUMBER", 34.0, 43.0, 0.1, "°C", null, "Oral or tympanic temperature (Fever: >= 38.0°C)", "39.2", true, 5);
        addField(d10, "spo2", "Pulse Oximetry (SpO2)", "NUMBER", 70.0, 100.0, 0.5, "%", null, "Peripheral arterial oxygen saturation (Hypoxemia: < 93%)", "89.0", true, 6);
        addField(d10, "respiratory_rate", "Respiratory Rate", "NUMBER", 8.0, 60.0, 1.0, "breaths/min", null, "Breathing rate per minute (Tachypnea: >= 24/min)", "28", true, 7);
        addField(d10, "heart_rate", "Heart Rate (Pulse)", "NUMBER", 40.0, 200.0, 1.0, "bpm", null, "Resting heart rate in beats per minute", "108", false, 8);
        addField(d10, "cough_severity", "Productive Cough Severity", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Mild (Occasional dry cough)\",\"value\":\"mild\"},{\"label\":\"Moderate (Purulent sputum)\",\"value\":\"moderate\"},{\"label\":\"Severe (Incessant purulent cough)\",\"value\":\"severe\"}]", "Cough intensity and sputum production", "severe", true, 9);
        addField(d10, "crp", "C-Reactive Protein (CRP)", "NUMBER", 0.1, 400.0, 0.5, "mg/L", null, "Acute phase inflammatory biomarker (Normal: < 5.0 mg/L)", "85.0", true, 10);
        addField(d10, "wbc", "White Blood Cell Count", "NUMBER", 1.0, 50.0, 0.1, "10³/µL", null, "Leukocyte count (Leukocytosis: > 12.0 k/uL)", "17.5", true, 11);
        addField(d10, "procalcitonin", "Procalcitonin (PCT)", "NUMBER", 0.0, 50.0, 0.05, "ng/mL", null, "Specific bacterial lower respiratory biomarker (Bacterial: > 0.5 ng/mL)", "2.4", false, 12);
        addField(d10, "bun", "Blood Urea Nitrogen (BUN)", "NUMBER", 1.0, 100.0, 0.5, "mg/dL", null, "CURB-65 prognostic determinant (> 19 mg/dL)", "24.0", false, 13);
        addField(d10, "chest_xray_available", "Chest X-Ray Available", "SELECT", null, null, null, null, "[{\"label\":\"Yes (Frontal Radiograph Available)\",\"value\":\"yes\"},{\"label\":\"No (Clinical-Only Assessment)\",\"value\":\"no\"}]", "Availability of chest radiograph", "yes", false, 14);
        addField(d10, "xray_findings", "Radiographic Pattern Findings", "SELECT", null, null, null, null, "[{\"label\":\"Dense Lobar Consolidation\",\"value\":\"lobar_consolidation\"},{\"label\":\"Patchy Bronchopneumonic Infiltrates\",\"value\":\"patchy_infiltrate\"},{\"label\":\"Diffuse Interstitial Opacities\",\"value\":\"interstitial_opacity\"},{\"label\":\"Clear Lung Fields\",\"value\":\"clear\"}]", "Alveolar parenchymal opacity classification", "lobar_consolidation", false, 15);
        addField(d10, "chronic_lung_disease", "Pre-existing Lung Disease", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"no\"},{\"label\":\"COPD\",\"value\":\"copd\"},{\"label\":\"Bronchial Asthma\",\"value\":\"asthma\"},{\"label\":\"Bronchiectasis\",\"value\":\"bronchiectasis\"}]", "Underlying respiratory condition", "copd", false, 16);
        addField(d10, "confusion", "New-Onset Mental Confusion", "SELECT", null, null, null, null, "[{\"label\":\"No (Alert & Oriented)\",\"value\":\"no\"},{\"label\":\"Yes (Disoriented)\",\"value\":\"yes\"}]", "CURB-65 mental status criterion", "no", false, 17);

        // --- 11. Tuberculosis (TB) ---
        Disease d11 = createDisease("tb", "Tuberculosis (TB) Assessment", "Respiratory",
                "Evaluates mycobacterial pulmonary disease probability utilizing WHO symptom complexes, close contact exposure, and chest radiograph analysis.",
                "HYBRID", "TB Multi-modal Screening Engine", "v1.4.0", "Crosshair", 11);
        addField(d11, "age", "Patient Age", "NUMBER", 1.0, 100.0, 1.0, "years", null, "Chronological patient age", "42", true, 1);
        addField(d11, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d11, "height_cm", "Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height in centimeters", "170", false, 3);
        addField(d11, "body_weight", "Current Body Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Current weight in kilograms", "52.0", false, 4);
        addField(d11, "previous_weight_kg", "Previous Usual Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Weight prior to symptom onset (for % weight loss calculation)", "60.0", false, 5);
        addField(d11, "cough_duration_weeks", "Duration of Persistent Cough", "NUMBER", 0.0, 52.0, 0.5, "weeks", null, "WHO TB screening threshold is >= 2 weeks", "5.0", true, 6);
        addField(d11, "cough_type", "Cough Type", "SELECT", null, null, null, null, "[{\"label\":\"Productive (Phlegm/Sputum)\",\"value\":\"productive\"},{\"label\":\"Dry / Non-productive\",\"value\":\"dry\"},{\"label\":\"Mixed\",\"value\":\"mixed\"}]", "Productivity of cough", "productive", false, 7);
        addField(d11, "hemoptysis", "Hemoptysis (Coughing Blood)", "SELECT", null, null, null, null, "[{\"label\":\"No blood present\",\"value\":\"no\"},{\"label\":\"Blood streaks in sputum\",\"value\":\"blood streaks\"},{\"label\":\"Blood present in sputum\",\"value\":\"blood present in sputum\"},{\"label\":\"Significant bleeding\",\"value\":\"significant bleeding\"}]", "Presence of blood in expectorated sputum", "blood present in sputum", true, 8);
        addField(d11, "fever", "Low-Grade Evening Fever", "SELECT", null, null, null, null, "[{\"label\":\"No fever\",\"value\":\"no\"},{\"label\":\"Occasional fever\",\"value\":\"occasional fever\"},{\"label\":\"Persistent fever\",\"value\":\"persistent fever\"},{\"label\":\"Evening-predominant fever\",\"value\":\"evening-predominant fever\"}]", "Sub-febrile temperature spikes in late afternoon/evening", "evening-predominant fever", true, 9);
        addField(d11, "night_sweats", "Drenching Night Sweats", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Frequent\",\"value\":\"frequent\"},{\"label\":\"Drenching (Requires changing clothes)\",\"value\":\"drenching / requires changing clothes\"}]", "Characteristic mycobacterial B-symptom", "drenching / requires changing clothes", true, 10);
        addField(d11, "weight_loss", "Unintentional Weight Loss", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"< 5% body weight\",\"value\":\"<5%\"},{\"label\":\"5% – 10% body weight\",\"value\":\"5-10%\"},{\"label\":\"> 10% body weight\",\"value\":\">10%\"}]", "Progressive loss of body mass", ">10%", true, 11);
        addField(d11, "contact_history", "Close Contact with Confirmed TB Patient", "SELECT", null, null, null, null, "[{\"label\":\"No known contact\",\"value\":\"no known contact\"},{\"label\":\"Household contact (High risk)\",\"value\":\"household contact\"},{\"label\":\"Workplace contact\",\"value\":\"workplace contact\"},{\"label\":\"Healthcare exposure\",\"value\":\"healthcare exposure\"},{\"label\":\"Multiple contacts\",\"value\":\"multiple contacts\"}]", "Epidemiological transmission risk", "household contact", true, 12);
        addField(d11, "xpert_result", "Xpert MTB/RIF Ultra Molecular Result", "SELECT", null, null, null, null, "[{\"label\":\"Not performed\",\"value\":\"not_performed\"},{\"label\":\"MTB DETECTED\",\"value\":\"mtb_detected\"},{\"label\":\"MTB Not Detected\",\"value\":\"mtb_not_detected\"},{\"label\":\"Pending\",\"value\":\"pending\"}]", "WHO-recommended initial rapid diagnostic test", "mtb_detected", false, 13);
        addField(d11, "rifampicin_resistance", "Rifampicin Resistance Status", "SELECT", null, null, null, null, "[{\"label\":\"Not tested\",\"value\":\"not_tested\"},{\"label\":\"Resistance NOT Detected\",\"value\":\"not_detected\"},{\"label\":\"Resistance DETECTED (RR-TB)\",\"value\":\"detected\"}]", "Molecular detection of rpoB gene mutations", "not_detected", false, 14);
        addField(d11, "chest_xray_available", "Chest X-Ray Available", "SELECT", null, null, null, null, "[{\"label\":\"Yes (Frontal Radiograph Available)\",\"value\":\"yes\"},{\"label\":\"No (Clinical-Only Assessment)\",\"value\":\"no\"}]", "Availability of chest radiograph", "yes", false, 15);
        addField(d11, "xray_findings", "Radiographic Pattern Findings", "SELECT", null, null, null, null, "[{\"label\":\"Apical Cavitation & Upper-Zone Infiltrate\",\"value\":\"apical_cavitation\"},{\"label\":\"Patchy Upper-Lobe Infiltrates\",\"value\":\"patchy_infiltrate\"},{\"label\":\"Hilar / Mediastinal Lymphadenopathy\",\"value\":\"hilar_adenopathy\"},{\"label\":\"Clear Lung Fields\",\"value\":\"clear\"}]", "Radiographic parenchymal lesion pattern", "apical_cavitation", false, 16);
        addField(d11, "hiv_status", "HIV Status", "SELECT", null, null, null, null, "[{\"label\":\"Negative\",\"value\":\"negative\"},{\"label\":\"Positive (Priority Population)\",\"value\":\"positive\"},{\"label\":\"Unknown / Not tested\",\"value\":\"unknown\"},{\"label\":\"Prefer not to say\",\"value\":\"prefer_not_to_say\"}]", "High-priority immunosuppressive risk factor", "negative", false, 17);

        // --- 12. COPD ---
        Disease d12 = createDisease("copd", "Chronic Obstructive Pulmonary Disease (COPD)", "Respiratory",
                "Assesses airflow obstruction, symptom burden, exacerbation history and COPD-related clinical risk using spirometric and clinical features.",
                "TABULAR", "COPD Spirometric & Clinical SVM", "v1.2.0", "Activity", 12);
        addField(d12, "age", "Patient Age", "NUMBER", 18.0, 100.0, 1.0, "years", null, "Patient chronological age", "66", true, 1);
        addField(d12, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d12, "height_cm", "Height", "NUMBER", 50.0, 272.0, 0.5, "cm", null, "Standing height", "172", false, 3);
        addField(d12, "body_weight", "Body Weight", "NUMBER", 10.0, 650.0, 0.5, "kg", null, "Body weight", "68.0", false, 4);
        addField(d12, "smoking_status", "Smoking Status", "SELECT", null, null, null, null, "[{\"label\":\"Never smoker\",\"value\":\"never\"},{\"label\":\"Former smoker\",\"value\":\"former\"},{\"label\":\"Current smoker\",\"value\":\"current\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Tobacco consumption status", "current", true, 5);
        addField(d12, "smoking_pack_years", "Tobacco Pack-Years", "NUMBER", 0.0, 150.0, 0.5, "pack-years", null, "(Cigarettes per day / 20) × years smoked", "45.0", true, 6);
        addField(d12, "occupational_exposure", "Occupational / Inhalational Exposure", "SELECT", null, null, null, null, "[{\"label\":\"None known\",\"value\":\"none\"},{\"label\":\"Mining / Silica dust\",\"value\":\"mining_silica\"},{\"label\":\"Construction / Industrial dust\",\"value\":\"construction\"},{\"label\":\"Chemical fumes\",\"value\":\"chemical_fumes\"},{\"label\":\"Biomass smoke\",\"value\":\"biomass\"}]", "Airway irritant exposure", "mining_silica", false, 7);
        addField(d12, "spirometry_available", "Spirometry Available", "SELECT", null, null, null, null, "[{\"label\":\"Yes (Spirometry Conducted)\",\"value\":\"yes\"},{\"label\":\"No (Clinical-Only)\",\"value\":\"no\"}]", "Availability of spirometric testing", "yes", false, 8);
        addField(d12, "post_fev1", "Post-BD FEV1", "NUMBER", 0.4, 7.0, 0.01, "L", null, "Post-bronchodilator Forced Expiratory Volume in 1 second", "1.45", true, 9);
        addField(d12, "post_fvc", "Post-BD FVC", "NUMBER", 0.5, 8.0, 0.01, "L", null, "Post-bronchodilator Forced Vital Capacity", "2.65", true, 10);
        addField(d12, "fev1_percent_predicted", "Post-BD FEV1 % Predicted", "NUMBER", 10.0, 150.0, 1.0, "%", null, "Percentage of predicted normal FEV1 (GOLD Grading determinant)", "44.0", true, 11);
        addField(d12, "mmrc_dyspnea_grade", "mMRC Dyspnea Grade", "SELECT", null, null, null, null, "[{\"label\":\"Grade 0: Only on strenuous exercise\",\"value\":\"0\"},{\"label\":\"Grade 1: Short of breath when hurrying\",\"value\":\"1\"},{\"label\":\"Grade 2: Walks slower than contemporaries\",\"value\":\"2\"},{\"label\":\"Grade 3: Stops for breath after 100 meters\",\"value\":\"3\"},{\"label\":\"Grade 4: Too breathless to leave house\",\"value\":\"4\"}]", "Modified Medical Research Council Dyspnea Scale", "3", true, 12);
        addField(d12, "cat_score", "COPD Assessment Test (CAT) Score", "NUMBER", 0.0, 40.0, 1.0, "points", null, "Validated 8-item symptom questionnaire (0-40, High burden >= 10)", "24", true, 13);
        addField(d12, "chronic_cough", "Chronic Cough with Sputum", "SELECT", null, null, null, null, "[{\"label\":\"No cough\",\"value\":\"no\"},{\"label\":\"Dry cough\",\"value\":\"dry\"},{\"label\":\"Cough with sputum\",\"value\":\"yes\"},{\"label\":\"Frequent productive cough\",\"value\":\"frequent\"}]", "Productivity and chronicity of cough", "yes", true, 14);
        addField(d12, "exacerbations_12m", "Exacerbations in Previous 12 Months", "NUMBER", 0.0, 20.0, 1.0, "events", null, "Acute worsening events requiring oral steroids or antibiotics", "2", true, 15);
        addField(d12, "copd_hospitalization", "COPD Hospitalization History", "SELECT", null, null, null, null, "[{\"label\":\"No hospitalizations\",\"value\":\"no\"},{\"label\":\"Yes (>= 1 Inpatient Hospitalization)\",\"value\":\"yes\"}]", "Severe exacerbation requiring inpatient admission", "yes", false, 16);
        addField(d12, "resting_spo2", "Resting Pulse Oximetry (SpO2)", "NUMBER", 70.0, 100.0, 0.5, "%", null, "Resting peripheral oxygen saturation", "93.0", true, 17);
        addField(d12, "blood_eosinophils", "Blood Eosinophil Count", "NUMBER", 0.0, 2000.0, 10.0, "cells/µL", null, "Circulating eosinophil biomarker for ICS response", "280", false, 18);

        // --- 13. Malaria ---
        Disease d13 = createDisease("malaria", "Malaria Infection", "Infectious / Inflammatory",
                "Identifies Plasmodium parasitic infection utilizing peripheral blood smear microscopy and clinical febrile paroxysm markers.",
                "HYBRID", "Malaria Smear & Clinical Diagnostic Engine", "v2.0.0", "Microscope", 13);
        addField(d13, "age", "Patient Age", "NUMBER", 1.0, 100.0, 1.0, "years", null, "Patient chronological age", "28", true, 1);
        addField(d13, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d13, "fever_with_chills", "High Fever with Rigors/Chills", "SELECT", null, null, null, null, "[{\"label\":\"No chills\",\"value\":\"no\"},{\"label\":\"Mild chills\",\"value\":\"mild chills\"},{\"label\":\"Moderate chills\",\"value\":\"moderate chills\"},{\"label\":\"Severe shaking chills\",\"value\":\"severe shaking chills\"}]", "Classic malarial paroxysmal rigor cycle", "severe shaking chills", true, 3);
        addField(d13, "max_temperature", "Maximum Temperature", "NUMBER", 35.0, 43.0, 0.1, "°C", null, "Peak recorded core body temperature", "39.8", true, 4);
        addField(d13, "fever_duration", "Fever Duration", "SELECT", null, null, null, null, "[{\"label\":\"< 1 day\",\"value\":\"<1 day\"},{\"label\":\"1–3 days\",\"value\":\"1-3 days\"},{\"label\":\"4–7 days\",\"value\":\"4-7 days\"},{\"label\":\"> 7 days\",\"value\":\"> 7 days\"}]", "Duration of active febrile illness", "1-3 days", false, 5);
        addField(d13, "sweating", "Profuse Sweating Episode", "SELECT", null, null, null, null, "[{\"label\":\"No sweating\",\"value\":\"no\"},{\"label\":\"Mild sweating\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Profuse sweating after fever\",\"value\":\"profuse sweating after fever\"}]", "Post-febrile defervescence diaphoresis", "profuse sweating after fever", true, 6);
        addField(d13, "headache", "Severe Throbbing Headache", "SELECT", null, null, null, null, "[{\"label\":\"No headache\",\"value\":\"no\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe throbbing\",\"value\":\"severe\"}]", "Severe frontal or generalized cephalea", "severe", true, 7);
        addField(d13, "general_weakness", "General Weakness / Prostration", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"no\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe (Prostration)\",\"value\":\"severe\"}]", "Systemic inflammatory fatigue and weakness", "severe", false, 8);
        addField(d13, "travel_endemic_area", "Recent Travel to Malaria-Endemic Zone", "SELECT", null, null, null, null, "[{\"label\":\"No travel\",\"value\":\"no travel\"},{\"label\":\"Within last 7 days\",\"value\":\"travel within last 7 days\"},{\"label\":\"Within last 30 days\",\"value\":\"travel within last 30 days\"},{\"label\":\"Within last 3 months\",\"value\":\"travel within last 3 months\"},{\"label\":\"> 3 months ago\",\"value\":\"travel > 3 months ago\"}]", "Anopheles mosquito vector habitat exposure", "travel within last 30 days", true, 9);
        addField(d13, "rdt_result", "Rapid Diagnostic Antigen Test (RDT)", "SELECT", null, null, null, null, "[{\"label\":\"Not performed\",\"value\":\"not_performed\"},{\"label\":\"POSITIVE (Antigen Captured)\",\"value\":\"positive\"},{\"label\":\"Negative\",\"value\":\"negative\"},{\"label\":\"Pending\",\"value\":\"pending\"},{\"label\":\"Invalid\",\"value\":\"invalid\"}]", "Point-of-care immunochromatographic strip test", "positive", true, 10);
        addField(d13, "antigen_detected", "Antigen Target Detected", "SELECT", null, null, null, null, "[{\"label\":\"None / Negative\",\"value\":\"None\"},{\"label\":\"HRP2 (P. falciparum)\",\"value\":\"HRP2 (P. falciparum)\"},{\"label\":\"pLDH (Pan-Plasmodium)\",\"value\":\"pLDH (Pan-Plasmodium)\"},{\"label\":\"Combination\",\"value\":\"Combination (HRP2 + pLDH)\"}]", "Specific Plasmodium biomarker captured", "HRP2 (P. falciparum)", false, 11);
        addField(d13, "microscopy_result", "Blood Smear Microscopy Result", "SELECT", null, null, null, null, "[{\"label\":\"No parasites detected\",\"value\":\"No parasites detected\"},{\"label\":\"Plasmodium detected (Positive)\",\"value\":\"Plasmodium detected\"},{\"label\":\"Pending\",\"value\":\"Pending\"},{\"label\":\"Indeterminate\",\"value\":\"Indeterminate\"}]", "Gold standard Giemsa-stained thick/thin film examination", "Plasmodium detected", true, 12);
        addField(d13, "suspected_species", "Suspected / Identified Species", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"None\"},{\"label\":\"Plasmodium falciparum\",\"value\":\"P. falciparum\"},{\"label\":\"Plasmodium vivax\",\"value\":\"P. vivax\"},{\"label\":\"Plasmodium malariae\",\"value\":\"P. malariae\"},{\"label\":\"Plasmodium ovale\",\"value\":\"P. ovale\"},{\"label\":\"Plasmodium knowlesi\",\"value\":\"P. knowlesi\"},{\"label\":\"Mixed infection\",\"value\":\"Mixed infection\"},{\"label\":\"Species not identified\",\"value\":\"Plasmodium species not identified\"}]", "Morphologically or serologically determined Plasmodium species", "P. falciparum", false, 13);
        addField(d13, "parasitemia_count", "Quantitative Parasitemia Count", "NUMBER", 0.0, 500000.0, 100.0, "parasites/µL", null, "Asexual parasite density per microliter of blood", "18500", false, 14);
        addField(d13, "platelet_count", "Platelet Count", "NUMBER", 5.0, 800.0, 1.0, "10³/µL", null, "Thrombocytopenia is a prominent feature of active malaria", "68", false, 15);
        addField(d13, "hemoglobin", "Hemoglobin (Hb)", "NUMBER", 3.0, 22.0, 0.1, "g/dL", null, "Hemolytic destruction marker", "10.4", false, 16);
        addField(d13, "blood_smear_available", "Peripheral Blood Smear Available", "SELECT", null, null, null, null, "[{\"label\":\"Yes (Microscopy Image Available)\",\"value\":\"yes\"},{\"label\":\"No (Clinical / RDT Assessment)\",\"value\":\"no\"}]", "Availability of blood film microscopy image", "yes", false, 17);

        // --- 14. Dengue ---
        Disease d14 = createDisease("dengue", "Dengue Fever Risk", "Infectious / Inflammatory",
                "Evaluates acute arboviral Dengue infection, thrombocytopenia, and plasma leakage signs to identify early severe Dengue risk.",
                "TABULAR", "Dengue Serological & Hematological Classifier", "v1.3.0", "ThermometerSnowflake", 14);
        addField(d14, "age", "Patient Age", "NUMBER", 1.0, 100.0, 1.0, "years", null, "Patient age", "32", true, 1);
        addField(d14, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d14, "days_since_fever_started", "Days Since Fever Started", "NUMBER", 0.0, 30.0, 1.0, "days", null, "Critical defervescence phase typically occurs days 3-7", "5", true, 3);
        addField(d14, "current_fever_status", "Current Fever Status", "SELECT", null, null, null, null, "[{\"label\":\"Fever ongoing\",\"value\":\"fever ongoing\"},{\"label\":\"Fever recently resolved (Critical Phase)\",\"value\":\"fever recently resolved\"},{\"label\":\"Fever returned (Biphasic)\",\"value\":\"fever returned\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Phase of febrile illness", "fever recently resolved", true, 4);
        addField(d14, "max_temperature", "Maximum Temperature", "NUMBER", 35.0, 43.0, 0.1, "°C", null, "Peak recorded core body temperature", "40.1", true, 5);
        addField(d14, "severe_joint_pain", "Breakbone Joint / Bone Pain", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe Breakbone Pain\",\"value\":\"severe\"}]", "Classic severe arthralgia and myalgia", "severe", true, 6);
        addField(d14, "headache", "Severe Frontal / Retro-orbital Headache", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe\",\"value\":\"severe\"}]", "Retro-orbital pain on eye movement", "severe", false, 7);
        addField(d14, "skin_rash", "Dengue Skin Rash", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Maculopapular / Flushing / Petechiae)\",\"value\":\"yes\"}]", "Flaviviral capillary cutaneous rash", "yes", false, 8);
        addField(d14, "nausea_vomiting", "Nausea & Persistent Vomiting", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Occasional nausea\",\"value\":\"occasional\"},{\"label\":\"Persistent vomiting (>=3/day)\",\"value\":\"persistent\"}]", "GI manifestation and fluid loss", "persistent", false, 9);
        addField(d14, "severe_abdominal_pain", "Severe Abdominal Pain / Tenderness", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Severe pain/tenderness)\",\"value\":\"yes\"}]", "WHO High-Priority Warning Sign", "yes", true, 10);
        addField(d14, "mucosal_bleeding", "Mucosal Bleeding (Gums/Nose)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Spontaneous mucosal bleed)\",\"value\":\"yes\"}]", "Spontaneous mucosal hemorrhage", "yes", true, 11);
        addField(d14, "clinical_fluid_accumulation", "Clinical Fluid Accumulation (Pleural/Ascites)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Effusion / Ascites / Edema)\",\"value\":\"yes\"}]", "Direct evidence of microvascular plasma leakage", "yes", true, 12);
        addField(d14, "platelet_count", "Current Platelet Count", "NUMBER", 5000.0, 800000.0, 1000.0, "/µL", null, "Platelet count (Thrombocytopenia warning: < 100,000 /µL)", "42000", true, 13);
        addField(d14, "previous_platelet_count", "Previous Platelet Count", "NUMBER", 5000.0, 800000.0, 1000.0, "/µL", null, "Baseline or previous platelet count for trend calculation", "110000", false, 14);
        addField(d14, "hematocrit_pct", "Current Hematocrit (HCT)", "NUMBER", 20.0, 65.0, 0.1, "%", null, "Hemoconcentration marker (Warning: > 45% or >=20% rise)", "49.0", true, 15);
        addField(d14, "baseline_hematocrit", "Baseline Hematocrit", "NUMBER", 20.0, 65.0, 0.1, "%", null, "Pre-illness or normal reference baseline hematocrit", "40.0", false, 16);
        addField(d14, "wbc_count", "WBC Count", "NUMBER", 500.0, 30000.0, 100.0, "/µL", null, "Leukopenia is an early sensitive dengue indicator", "2800", false, 17);
        addField(d14, "tourniquet_test", "Tourniquet Capillary Fragility Test", "SELECT", null, null, null, null, "[{\"label\":\"Not performed\",\"value\":\"not_performed\"},{\"label\":\"Negative (< 10-20 petechiae)\",\"value\":\"negative\"},{\"label\":\"POSITIVE (>= 10-20 petechiae / sq inch)\",\"value\":\"positive\"}]", "Assessment of microvascular fragility", "positive", true, 18);
        addField(d14, "ns1_antigen", "Dengue NS1 Antigen Test", "SELECT", null, null, null, null, "[{\"label\":\"Not performed\",\"value\":\"not_performed\"},{\"label\":\"POSITIVE (Antigen Detected)\",\"value\":\"positive\"},{\"label\":\"Negative\",\"value\":\"negative\"},{\"label\":\"Pending\",\"value\":\"pending\"}]", "Early non-structural protein 1 glycoprotein biomarker", "positive", true, 19);
        addField(d14, "systolic_bp", "Systolic Blood Pressure", "NUMBER", 50.0, 240.0, 1.0, "mmHg", null, "Systolic arterial pressure", "94", false, 20);
        addField(d14, "diastolic_bp", "Diastolic Blood Pressure", "NUMBER", 30.0, 150.0, 1.0, "mmHg", null, "Diastolic arterial pressure (Pulse Pressure = SBP - DBP)", "76", false, 21);

        // --- 15. Hepatitis ---
        Disease d15 = createDisease("hepatitis", "Hepatitis — Viral/Inflammatory", "Infectious / Inflammatory",
                "Screens for hepatocellular necrosis and acute/chronic viral hepatitis using serum transaminases and bilirubin kinetics.",
                "TABULAR", "Hepatic Function Gradient Boosting", "v1.2.0", "Zap", 15);
        addField(d15, "age", "Patient Age", "NUMBER", 1.0, 100.0, 1.0, "years", null, "Patient age", "41", true, 1);
        addField(d15, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d15, "alt_sgpt", "ALT (SGPT)", "NUMBER", 1.0, 5000.0, 1.0, "U/L", null, "Alanine Aminotransferase (Hepatocellular specific, Normal: 7-56 U/L)", "480", true, 3);
        addField(d15, "ast_sgot", "AST (SGOT)", "NUMBER", 1.0, 5000.0, 1.0, "U/L", null, "Aspartate Aminotransferase (Normal: 10-40 U/L)", "390", true, 4);
        addField(d15, "total_bilirubin", "Total Serum Bilirubin", "NUMBER", 0.1, 40.0, 0.1, "mg/dL", null, "Jaundice indicator (Normal: 0.2-1.2 mg/dL)", "4.8", true, 5);
        addField(d15, "direct_bilirubin", "Direct (Conjugated) Bilirubin", "NUMBER", 0.0, 30.0, 0.1, "mg/dL", null, "Conjugated bilirubin fraction", "3.2", false, 6);
        addField(d15, "alkaline_phosphatase", "Alkaline Phosphatase (ALP)", "NUMBER", 10.0, 3000.0, 1.0, "U/L", null, "Biliary canalicular enzyme (Normal: 44-147 U/L)", "380", true, 7);
        addField(d15, "ggt_gamma_gt", "GGT (Gamma-Glutamyl Transferase)", "NUMBER", 5.0, 2000.0, 1.0, "U/L", null, "Canalicular and alcohol sensitive enzyme", "195", false, 8);
        addField(d15, "albumin", "Serum Albumin", "NUMBER", 1.0, 6.0, 0.1, "g/dL", null, "Hepatic synthetic function marker (Normal: 3.5-5.5 g/dL)", "2.8", true, 9);
        addField(d15, "total_proteins", "Total Serum Protein", "NUMBER", 3.0, 12.0, 0.1, "g/dL", null, "Total circulating serum protein", "6.2", false, 10);
        addField(d15, "inr", "INR (Coagulation Screen)", "NUMBER", 0.5, 10.0, 0.05, "ratio", null, "Prothrombin Time INR (Normal: 0.8-1.2)", "1.65", true, 11);
        addField(d15, "anti_hav_igm", "Anti-HAV IgM (Acute Hepatitis A)", "SELECT", null, null, null, null, "[{\"label\":\"Negative\",\"value\":\"negative\"},{\"label\":\"POSITIVE (Acute HAV)\",\"value\":\"positive\"},{\"label\":\"Pending\",\"value\":\"pending\"},{\"label\":\"Not performed\",\"value\":\"not_performed\"}]", "Specific marker for acute HAV infection", "positive", true, 12);
        addField(d15, "hbsag", "HBsAg (Hepatitis B Surface Antigen)", "SELECT", null, null, null, null, "[{\"label\":\"Negative\",\"value\":\"negative\"},{\"label\":\"POSITIVE (HBV Detected)\",\"value\":\"positive\"},{\"label\":\"Pending\",\"value\":\"pending\"},{\"label\":\"Not performed\",\"value\":\"not_performed\"}]", "Diagnostic marker of active HBV infection", "negative", true, 13);
        addField(d15, "anti_hcv", "Anti-HCV (Hepatitis C Antibody)", "SELECT", null, null, null, null, "[{\"label\":\"Negative\",\"value\":\"negative\"},{\"label\":\"POSITIVE (HCV Screen+)\",\"value\":\"positive\"},{\"label\":\"Pending\",\"value\":\"pending\"},{\"label\":\"Not performed\",\"value\":\"not_performed\"}]", "Screening marker for HCV exposure", "negative", true, 14);
        addField(d15, "jaundice", "Clinical Jaundice / Scleral Icterus", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Yellow eyes/skin)\",\"value\":\"yes\"}]", "Visible cutaneous or scleral icterus", "yes", false, 15);
        addField(d15, "dark_urine", "Dark Urine (Bilirubinuria)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"}]", "Excretion of conjugated bilirubin", "yes", false, 16);
        addField(d15, "altered_mental_status", "Altered Sensorium / Asterixis", "SELECT", null, null, null, null, "[{\"label\":\"No (Alert & Oriented)\",\"value\":\"no\"},{\"label\":\"Yes (Confusion / Asterixis)\",\"value\":\"yes\"}]", "Hepatic encephalopathy emergency warning", "no", false, 17);

        // --- 16. Alzheimer's ---
        Disease d16 = createDisease("alzheimer", "Alzheimer's Disease Risk", "Neurological",
                "Evaluates neurocognitive decline, memory deficits, and functional staging using standardized MMSE and clinical dementia batteries.",
                "TABULAR", "Cognitive Assessment Random Forest Classifier", "v1.5.0", "Brain", 16);
        addField(d16, "age", "Patient Age", "NUMBER", 40.0, 105.0, 1.0, "years", null, "Age in completed years", "81", true, 1);
        addField(d16, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "female", true, 2);
        addField(d16, "education_level", "Education Level", "SELECT", null, null, null, null, "[{\"label\":\"No Formal Education (<5 yrs)\",\"value\":\"no_formal\"},{\"label\":\"Primary (5-8 yrs)\",\"value\":\"primary\"},{\"label\":\"Secondary (9-12 yrs)\",\"value\":\"secondary\"},{\"label\":\"Higher Secondary (13-14 yrs)\",\"value\":\"higher_secondary\"},{\"label\":\"Graduate (15-16 yrs)\",\"value\":\"graduate\"},{\"label\":\"Postgraduate (>16 yrs)\",\"value\":\"postgraduate\"}]", "Educational attainment", "secondary", true, 3);
        addField(d16, "mmse_score", "Mini-Mental State Exam (MMSE)", "NUMBER", 0.0, 30.0, 1.0, "Score (/30)", null, "Standardized cognitive screening tool (Dementia threshold: <= 23)", "17", true, 4);
        addField(d16, "moca_score", "Montreal Cognitive Assessment (MoCA)", "NUMBER", 0.0, 30.0, 1.0, "Score (/30)", null, "Executive and visuospatial sensitive battery", "14", false, 5);
        addField(d16, "functional_assessment_fast", "FAST Dementia Stage", "SELECT", null, null, null, null, "[{\"label\":\"Stage 1: Normal Adult\",\"value\":\"1\"},{\"label\":\"Stage 2: Normal Aged Forgetfulness\",\"value\":\"2\"},{\"label\":\"Stage 3: Mild Cognitive Impairment\",\"value\":\"3\"},{\"label\":\"Stage 4: Mild Dementia (IADL deficits)\",\"value\":\"4\"},{\"label\":\"Stage 5: Moderate Dementia (ADL assistance)\",\"value\":\"5\"},{\"label\":\"Stage 6: Moderately Severe Dementia\",\"value\":\"6\"},{\"label\":\"Stage 7: Severe Dementia\",\"value\":\"7\"}]", "Functional Assessment Staging Tool", "5", true, 6);
        addField(d16, "memory_complaints", "Subjective / Informant Memory Complaints", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Patient reports memory concerns\",\"value\":\"patient reports memory concerns\"},{\"label\":\"Informant reports memory concerns\",\"value\":\"informant reports memory concerns\"},{\"label\":\"Both patient and informant report concerns\",\"value\":\"both patient and informant report concerns\"}]", "Short-term episodic memory deficits", "both patient and informant report concerns", true, 7);
        addField(d16, "adl_score", "Activities of Daily Living (ADL Score)", "NUMBER", 0.0, 10.0, 1.0, "Score (/10)", null, "Independence in dressing, feeding, bathing (10 = fully independent)", "4", true, 8);
        addField(d16, "onset_duration", "Symptom Duration / Onset", "SELECT", null, null, null, null, "[{\"label\":\"< 6 months\",\"value\":\"< 6 months\"},{\"label\":\"6-12 months\",\"value\":\"6–12 months\"},{\"label\":\"1-2 years\",\"value\":\"1–2 years\"},{\"label\":\"2-5 years\",\"value\":\"2–5 years\"},{\"label\":\"> 5 years\",\"value\":\"> 5 years\"}]", "Duration of observed cognitive decline", "2–5 years", false, 9);
        addField(d16, "managing_finances", "Managing Finances (Banking/Bills)", "SELECT", null, null, null, null, "[{\"label\":\"Independent\",\"value\":\"independent\"},{\"label\":\"Needs assistance\",\"value\":\"needs assistance\"},{\"label\":\"Dependent\",\"value\":\"dependent\"}]", "Instrumental Activity of Daily Living", "dependent", false, 10);
        addField(d16, "managing_medications", "Managing Medications", "SELECT", null, null, null, null, "[{\"label\":\"Independent\",\"value\":\"independent\"},{\"label\":\"Needs assistance\",\"value\":\"needs assistance\"},{\"label\":\"Dependent\",\"value\":\"dependent\"}]", "Instrumental Activity of Daily Living", "dependent", false, 11);
        addField(d16, "driving_status", "Driving Status", "SELECT", null, null, null, null, "[{\"label\":\"Independent\",\"value\":\"independent\"},{\"label\":\"Restricted\",\"value\":\"restricted\"},{\"label\":\"Stopped\",\"value\":\"stopped\"},{\"label\":\"Unknown\",\"value\":\"unknown\"}]", "Safety and driving capability", "stopped", false, 12);
        addField(d16, "behavioral_symptoms", "Neuropsychiatric / Behavioral Symptoms", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Apathy, Agitation, Sleep-Wake Disruption)\",\"value\":\"yes\"}]", "Neuropsychiatric symptoms in dementia", "yes", false, 13);
        addField(d16, "sudden_onset_confusion", "Sudden Onset Confusion (<48h)", "SELECT", null, null, null, null, "[{\"label\":\"No (Gradual progression)\",\"value\":\"no\"},{\"label\":\"Yes (Acute delirium alert)\",\"value\":\"yes\"}]", "Delirium and acute confusional state screening", "no", false, 14);
        addField(d16, "family_history_alzheimers", "Family History of Alzheimer's Disease", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (First-degree relative)\",\"value\":\"yes\"}]", "Genetic and familial predisposition", "yes", false, 15);
        addField(d16, "hippocampal_atrophy", "Medial Temporal / Hippocampal Atrophy", "SELECT", null, null, null, null, "[{\"label\":\"None\",\"value\":\"none\"},{\"label\":\"Mild\",\"value\":\"mild\"},{\"label\":\"Moderate\",\"value\":\"moderate\"},{\"label\":\"Severe\",\"value\":\"severe\"}]", "Neuroimaging structural atrophy marker", "moderate", false, 16);

        // --- 17. Parkinson's ---
        Disease d17 = createDisease("parkinson", "Parkinson's Disease Assessment", "Neurological",
                "Analyzes vocal acoustic dysphonia perturbations (Jitter, Shimmer, HNR) and cardinal extrapyramidal motor signs.",
                "TABULAR", "Parkinson Voice & Motor Acoustic SVM", "v1.3.0", "Activity", 17);
        addField(d17, "age", "Patient Age", "NUMBER", 30.0, 100.0, 1.0, "years", null, "Age in completed years", "71", true, 1);
        addField(d17, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d17, "diagnosis_status", "Diagnosis Status", "SELECT", null, null, null, null, "[{\"label\":\"No previous Parkinson's diagnosis\",\"value\":\"no previous parkinsons diagnosis\"},{\"label\":\"Previously diagnosed Parkinson's disease\",\"value\":\"previously diagnosed parkinsons disease\"},{\"label\":\"Suspected Parkinsonism\",\"value\":\"suspected parkinsonism\"}]", "Clinical diagnostic status", "previously diagnosed parkinsons disease", false, 3);
        addField(d17, "mdvp_fo_hz", "Fundamental Vocal Frequency (Fo)", "NUMBER", 60.0, 300.0, 0.1, "Hz", null, "Average fundamental vocal pitch (Normal: 120-220 Hz)", "122.0", true, 4);
        addField(d17, "jitter_percent", "MDVP Jitter % (Frequency Perturbation)", "NUMBER", 0.0001, 0.05, 0.0001, "%", null, "Cycle-to-cycle frequency variation (Normal: < 0.004)", "0.014", true, 5);
        addField(d17, "shimmer", "MDVP Shimmer (Amplitude Perturbation)", "NUMBER", 0.001, 0.25, 0.001, "Ratio", null, "Cycle-to-cycle amplitude variation (Normal: < 0.025)", "0.065", true, 6);
        addField(d17, "hnr", "Harmonics-to-Noise Ratio (HNR)", "NUMBER", 0.0, 45.0, 0.1, "dB", null, "Vocal clarity vs acoustic noise (Normal: > 20 dB)", "14.5", true, 7);
        addField(d17, "tremor_severity", "Resting Tremor Severity Score", "SELECT", null, null, null, null, "[{\"label\":\"0: None (Absent)\",\"value\":\"0\"},{\"label\":\"1: Mild (Intermittent)\",\"value\":\"1\"},{\"label\":\"2: Moderate amplitude\",\"value\":\"2\"},{\"label\":\"3: Severe amplitude / Persistent\",\"value\":\"3\"},{\"label\":\"4: Very Severe\",\"value\":\"4\"}]", "Pill-rolling resting tremor score", "3", true, 8);
        addField(d17, "bradykinesia_score", "Bradykinesia / Motor Slowness Score", "SELECT", null, null, null, null, "[{\"label\":\"0: Normal speed & amplitude\",\"value\":\"0\"},{\"label\":\"1: Mild slowness\",\"value\":\"1\"},{\"label\":\"2: Moderate hesitation\",\"value\":\"2\"},{\"label\":\"3: Severe slowness / arrest\",\"value\":\"3\"},{\"label\":\"4: Very Severe\",\"value\":\"4\"}]", "Finger-tapping slowness & decrement", "3", true, 9);
        addField(d17, "muscle_rigidity", "Muscle Rigidity (Lead-pipe / Cogwheel)", "SELECT", null, null, null, null, "[{\"label\":\"None (Normal tone)\",\"value\":\"none\"},{\"label\":\"Mild tone on activation\",\"value\":\"mild\"},{\"label\":\"Moderate tone\",\"value\":\"moderate\"},{\"label\":\"Severe rigidity\",\"value\":\"severe\"}]", "Muscle stiffness and resistance to passive movement", "moderate", false, 10);
        addField(d17, "shuffling_gait", "Shuffling Gait", "SELECT", null, null, null, null, "[{\"label\":\"No (Normal stride)\",\"value\":\"no\"},{\"label\":\"Yes (Shuffling footsteps)\",\"value\":\"yes\"}]", "Short steps and reduced floor clearance", "yes", false, 11);
        addField(d17, "freezing_of_gait", "Freezing of Gait (FOG)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Feet glued to floor)\",\"value\":\"yes\"}]", "Episodic inability to generate effective stepping", "no", false, 12);
        addField(d17, "postural_instability", "Postural Instability (Pull Test)", "SELECT", null, null, null, null, "[{\"label\":\"No (Stable balance)\",\"value\":\"no\"},{\"label\":\"Yes (Retropulsion >2 steps)\",\"value\":\"yes\"}]", "Impaired postural recovery reflexes", "yes", false, 13);
        addField(d17, "falls_last_6m", "Falls in Last 6 Months", "NUMBER", 0.0, 50.0, 1.0, "falls", null, "Documented fall frequency", "1", false, 14);
        addField(d17, "taking_medication", "Parkinson's Medication", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Levodopa / Agonist)\",\"value\":\"yes\"}]", "Dopaminergic pharmacotherapy", "yes", false, 15);
        addField(d17, "wearing_off", "Wearing-Off Episodes", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (End-of-dose motor decline)\",\"value\":\"yes\"}]", "Predictable recurrence of motor symptoms before next dose", "yes", false, 16);
        addField(d17, "loss_of_smell", "Loss of Smell (Hyposmia)", "SELECT", null, null, null, null, "[{\"label\":\"No (Intact olfaction)\",\"value\":\"no\"},{\"label\":\"Yes (Hyposmia / Anosmia)\",\"value\":\"yes\"}]", "Early non-motor prodromal biomarker", "yes", false, 17);
        addField(d17, "rem_sleep_behavior", "REM Sleep Behavior Disorder (RBD)", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Acting out dreams / thrashing)\",\"value\":\"yes\"}]", "Parasomnia associated with synucleinopathy", "yes", false, 18);

        // --- 18. Skin Lesion ---
        Disease d18 = createDisease("skin_lesion", "Skin Cutaneous Lesion Risk", "Cancer / Lesion",
                "Assesses pigmented dermoscopic cutaneous lesions using clinical ABCDE criteria and convolutional neural network feature maps.",
                "HYBRID", "Dermoscopic Lesion Classification Engine", "v2.1.0", "Camera", 18);
        addField(d18, "age", "Patient Age", "NUMBER", 1.0, 105.0, 1.0, "years", null, "Patient age in years", "59", true, 1);
        addField(d18, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d18, "body_location", "Body Location", "SELECT", null, null, null, null, "[{\"label\":\"Back\",\"value\":\"back\"},{\"label\":\"Chest\",\"value\":\"chest\"},{\"label\":\"Abdomen\",\"value\":\"abdomen\"},{\"label\":\"Face\",\"value\":\"face\"},{\"label\":\"Scalp\",\"value\":\"scalp\"},{\"label\":\"Neck\",\"value\":\"neck\"},{\"label\":\"Upper Arm\",\"value\":\"upper arm\"},{\"label\":\"Forearm\",\"value\":\"forearm\"},{\"label\":\"Hand\",\"value\":\"hand\"},{\"label\":\"Lower Leg\",\"value\":\"lower leg\"},{\"label\":\"Foot\",\"value\":\"foot\"},{\"label\":\"Other Location\",\"value\":\"other\"}]", "Anatomical cutaneous distribution", "back", true, 3);
        addField(d18, "asymmetry", "Lesion Asymmetry (A in ABCDE)", "SELECT", null, null, null, null, "[{\"label\":\"0: Completely Symmetric\",\"value\":\"0\"},{\"label\":\"1: Asymmetric along 1 axis\",\"value\":\"1\"},{\"label\":\"2: Asymmetric along both axes\",\"value\":\"2\"}]", "One half does not match the other", "2", true, 4);
        addField(d18, "border_irregularity", "Border Irregularity (B in ABCDE)", "SELECT", null, null, null, null, "[{\"label\":\"0: Smooth, well-defined border\",\"value\":\"0\"},{\"label\":\"1: Uneven / Wavy\",\"value\":\"1\"},{\"label\":\"2: Notched, scalloped, or blurred\",\"value\":\"2\"}]", "Edges are jagged or poorly circumscribed", "2", true, 5);
        addField(d18, "color_variation", "Number of Colors (C in ABCDE)", "SELECT", null, null, null, null, "[{\"label\":\"1 Uniform Color\",\"value\":\"1\"},{\"label\":\"2 Distinct Shades\",\"value\":\"2\"},{\"label\":\"3 Colors\",\"value\":\"3\"},{\"label\":\"4+ Colors (Brown, Black, Red, Blue, White)\",\"value\":\"4\"}]", "Multi-colored melanocytic distribution", "4", true, 6);
        addField(d18, "diameter_mm", "Lesion Diameter (D in ABCDE)", "NUMBER", 0.5, 50.0, 0.1, "mm", null, "Maximum lesion diameter (Warning: > 6.0 mm)", "9.5", true, 7);
        addField(d18, "evolution_changes", "Evolution / Dynamic Change (E in ABCDE)", "SELECT", null, null, null, null, "[{\"label\":\"No recent change (Stable)\",\"value\":\"no\"},{\"label\":\"Yes (Changing size, shape, or color)\",\"value\":\"yes\"}]", "Single most critical clinical indicator", "yes", true, 8);
        addField(d18, "ugly_duckling_sign", "Ugly Duckling Sign", "SELECT", null, null, null, null, "[{\"label\":\"No (Uniform mole pattern)\",\"value\":\"no\"},{\"label\":\"Yes (Distinct outlier mole)\",\"value\":\"yes\"},{\"label\":\"Unsure\",\"value\":\"unsure\"}]", "Lesion differs noticeably from patient's other moles", "yes", false, 9);
        addField(d18, "bleeding", "Spontaneous Bleeding", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Bleeds without trauma)\",\"value\":\"yes\"}]", "Epithelial friability and ulceration", "yes", false, 10);
        addField(d18, "crusting_ulceration", "Crusting / Non-Healing Ulcer", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes\",\"value\":\"yes\"}]", "Persistent crusting or non-healing cutaneous erosion", "yes", false, 11);
        addField(d18, "skin_phototype", "Fitzpatrick Skin Phototype", "SELECT", null, null, null, null, "[{\"label\":\"Type I (Always burns, never tans)\",\"value\":\"I\"},{\"label\":\"Type II (Usually burns, tans minimally)\",\"value\":\"II\"},{\"label\":\"Type III (Sometimes mild burn, tans uniformly)\",\"value\":\"III\"},{\"label\":\"Type IV (Burns minimally, always tans)\",\"value\":\"IV\"},{\"label\":\"Type V (Rarely burns, tans profusely)\",\"value\":\"V\"},{\"label\":\"Type VI (Never burns, deeply pigmented)\",\"value\":\"VI\"}]", "Constitutive melanin phototype", "II", false, 12);
        addField(d18, "sun_exposure_history", "UV Exposure History", "SELECT", null, null, null, null, "[{\"label\":\"0: Low / Indoor Lifestyle\",\"value\":\"0\"},{\"label\":\"1: Moderate Recreation\",\"value\":\"1\"},{\"label\":\"2: High / Outdoor Occupation\",\"value\":\"2\"},{\"label\":\"3: Severe Sunburns / Tanning Beds\",\"value\":\"3\"}]", "Cumulative lifetime and intermittent ultraviolet radiation exposure", "2", false, 13);
        addField(d18, "family_history_melanoma", "Family History of Melanoma", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (First-degree relative)\",\"value\":\"yes\"}]", "Genetic predisposition and CDKN2A / CDK4 risk", "yes", false, 14);
        addField(d18, "pigment_network", "Dermoscopic Pigment Network", "SELECT", null, null, null, null, "[{\"label\":\"Regular / Homogeneous\",\"value\":\"regular\"},{\"label\":\"Atypical / Irregular branching\",\"value\":\"atypical\"},{\"label\":\"Absent\",\"value\":\"absent\"}]", "Dermoscopic reticular pigment pattern", "atypical", false, 15);
        addField(d18, "blue_white_structures", "Blue-White Structures (Veil / Peppering)", "SELECT", null, null, null, null, "[{\"label\":\"Absent\",\"value\":\"absent\"},{\"label\":\"Present (Blue-white veil / gray peppering)\",\"value\":\"present\"}]", "Orthokeratosis and dermal melanin aggregates", "present", false, 16);

        // --- 19. Breast Neoplasm ---
        Disease d19 = createDisease("breast_cancer", "Breast Neoplasm Risk", "Cancer / Lesion",
                "Classifies benign versus malignant breast lesions based on computerized Fine Needle Aspirate (FNA) nuclear morphometry.",
                "TABULAR", "Wisconsin Diagnostic Breast Cancer (WDBC) Classifier", "v2.0.0", "Target", 19);
        addField(d19, "age", "Patient Age", "NUMBER", 18.0, 105.0, 1.0, "years", null, "Patient age in completed years", "58", true, 1);
        addField(d19, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Female\",\"value\":\"female\"},{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "female", true, 2);
        addField(d19, "family_history_breast_cancer", "Family History of Breast Cancer", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (First-degree relative / BRCA+)\",\"value\":\"yes\"}]", "Familial/hereditary cancer predisposition", "yes", false, 3);
        addField(d19, "radius_mean", "Mean Nuclear Radius", "NUMBER", 5.0, 35.0, 0.1, "Dataset Units", null, "Mean of distances from center to perimeter points (Normal: < 13.5)", "18.2", true, 4);
        addField(d19, "texture_mean", "Mean Nuclear Texture", "NUMBER", 5.0, 45.0, 0.1, "Gray-scale", null, "Standard deviation of gray-scale values (Normal: < 18.5)", "24.8", true, 5);
        addField(d19, "perimeter_mean", "Mean Nuclear Perimeter", "NUMBER", 40.0, 200.0, 0.5, "Dataset Units", null, "Perimeter of cell nuclei (Normal: < 88.0)", "124.0", true, 6);
        addField(d19, "area_mean", "Mean Nuclear Area", "NUMBER", 100.0, 2800.0, 1.0, "Dataset Units", null, "Area pixel count of cell nuclei (Normal: < 550.0)", "1150.0", true, 7);
        addField(d19, "concavity_mean", "Mean Nuclear Concavity", "NUMBER", 0.0, 0.50, 0.001, "Ratio", null, "Severity of concave portions of contour (Normal: < 0.050)", "0.225", true, 8);
        addField(d19, "smoothness_mean", "Mean Local Smoothness", "NUMBER", 0.05, 0.20, 0.001, "Ratio", null, "Local variation in radius lengths (Normal: < 0.095)", "0.118", true, 9);
        addField(d19, "compactness_mean", "Mean Compactness", "NUMBER", 0.01, 0.40, 0.001, "Ratio", null, "Perimeter² / Area - 1.0 structural complexity", "0.185", false, 10);
        addField(d19, "palpable_lump", "Palpable Breast Lump", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Discrete palpable mass)\",\"value\":\"yes\"}]", "Physical examination finding", "yes", false, 11);
        addField(d19, "bloody_nipple_discharge", "Bloody Nipple Discharge", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Spontaneous / Sanguineous)\",\"value\":\"yes\"}]", "Spontaneous unilateral bloody ductal discharge", "yes", false, 12);
        addField(d19, "skin_retraction", "Skin Retraction / Dimpling", "SELECT", null, null, null, null, "[{\"label\":\"No\",\"value\":\"no\"},{\"label\":\"Yes (Cooper's ligament involvement)\",\"value\":\"yes\"}]", "Architectural distortion and skin tethering", "yes", false, 13);
        addField(d19, "birads_category", "BI-RADS Staging Category", "SELECT", null, null, null, null, "[{\"label\":\"BI-RADS 1: Negative\",\"value\":\"1\"},{\"label\":\"BI-RADS 2: Benign\",\"value\":\"2\"},{\"label\":\"BI-RADS 3: Probably Benign\",\"value\":\"3\"},{\"label\":\"BI-RADS 4: Suspicious\",\"value\":\"4\"},{\"label\":\"BI-RADS 5: Highly Suggestive of Malignancy\",\"value\":\"5\"},{\"label\":\"BI-RADS 6: Proven Malignancy\",\"value\":\"6\"}]", "Radiological diagnostic category", "5", false, 14);
        addField(d19, "pathology_result", "Confirmed Pathology Status", "SELECT", null, null, null, null, "[{\"label\":\"Pending / Unknown\",\"value\":\"unknown\"},{\"label\":\"Confirmed Benign (Fibroadenoma)\",\"value\":\"benign\"},{\"label\":\"Confirmed Atypical (ADH/LCIS)\",\"value\":\"atypical / indeterminate\"},{\"label\":\"Confirmed Malignant (Carcinoma)\",\"value\":\"malignant\"}]", "Histopathological reference confirmation", "unknown", false, 15);

        // --- 20. Prostate Neoplasm ---
        Disease d20 = createDisease("prostate_cancer", "Prostate Neoplasm Risk", "Cancer / Lesion",
                "Estimates prostate malignancy risk based on serum PSA kinetics, free-to-total PSA ratio, prostate volume, and digital rectal examination.",
                "TABULAR", "Prostate Biomarker & DRE Risk Engine", "v1.2.0", "Activity", 20);
        addField(d20, "age", "Patient Age", "NUMBER", 30.0, 100.0, 1.0, "years", null, "Patient age in completed years", "71", true, 1);
        addField(d20, "gender", "Biological Sex", "SELECT", null, null, null, null, "[{\"label\":\"Male\",\"value\":\"male\"},{\"label\":\"Prefer not to say\",\"value\":\"other\"}]", "Biological sex", "male", true, 2);
        addField(d20, "psa_level", "Total Serum PSA", "NUMBER", 0.1, 100.0, 0.1, "ng/mL", null, "Total Prostate-Specific Antigen (Normal: < 4.0 ng/mL)", "9.2", true, 3);
        addField(d20, "free_psa_ng_ml", "Free Serum PSA (fPSA)", "NUMBER", 0.01, 25.0, 0.01, "ng/mL", null, "Unbound free PSA concentration", "0.87", false, 4);
        addField(d20, "free_psa_pct", "Free PSA Percentage (%fPSA)", "NUMBER", 1.0, 60.0, 0.1, "%", null, "Ratio of free to total PSA (High risk if < 15.0%)", "9.5", true, 5);
        addField(d20, "prostate_volume_cc", "Prostate Volume", "NUMBER", 10.0, 200.0, 1.0, "cc", null, "Prostate volume from TRUS / MRI (Normal: 20–35 cc)", "52", true, 6);
        addField(d20, "dre_result", "Digital Rectal Exam (DRE)", "SELECT", null, null, null, null, "[{\"label\":\"Normal (Smooth / Symmetrical)\",\"value\":\"normal\"},{\"label\":\"Abnormal (Palpable Nodule / Induration)\",\"value\":\"abnormal\"},{\"label\":\"Not Performed\",\"value\":\"not performed\"}]", "Digital palpation findings", "abnormal", true, 7);
        addField(d20, "dre_finding", "DRE Palpable Feature", "SELECT", null, null, null, null, "[{\"label\":\"Normal (Smooth)\",\"value\":\"normal\"},{\"label\":\"Palpable Discrete Nodule\",\"value\":\"palpable nodule\"},{\"label\":\"Diffuse Induration\",\"value\":\"induration\"},{\"label\":\"Lobar Asymmetry\",\"value\":\"asymmetry\"}]", "Specific palpatory finding", "palpable nodule", false, 8);
        addField(d20, "family_history_prostate_cancer", "Family History of Prostate Cancer", "SELECT", null, null, null, null, "[{\"label\":\"None Known\",\"value\":\"none known\"},{\"label\":\"Father Diagnosed\",\"value\":\"father\"},{\"label\":\"Brother Diagnosed\",\"value\":\"brother\"},{\"label\":\"Multiple 1st-Degree Relatives\",\"value\":\"multiple first-degree relatives\"}]", "Familial oncological burden", "brother", false, 9);
        addField(d20, "prior_biopsy", "Previous Prostate Biopsy", "SELECT", null, null, null, null, "[{\"label\":\"No (Biopsy-Naïve)\",\"value\":\"no\"},{\"label\":\"Yes (Prior Biopsy)\",\"value\":\"yes\"}]", "Previous prostate histological biopsy", "no", false, 10);
        addField(d20, "psa_trend", "Longitudinal PSA Trend", "SELECT", null, null, null, null, "[{\"label\":\"Stable\",\"value\":\"stable\"},{\"label\":\"Increasing (Rising Velocity)\",\"value\":\"increasing\"},{\"label\":\"Decreasing\",\"value\":\"decreasing\"},{\"label\":\"Insufficient Data\",\"value\":\"insufficient data\"}]", "Multi-year observed PSA kinetics", "increasing", false, 11);
        addField(d20, "pirads_category", "mpMRI PI-RADS Category", "SELECT", null, null, null, null, "[{\"label\":\"PI-RADS 1: Very Low\",\"value\":\"1\"},{\"label\":\"PI-RADS 2: Low\",\"value\":\"2\"},{\"label\":\"PI-RADS 3: Intermediate\",\"value\":\"3\"},{\"label\":\"PI-RADS 4: High\",\"value\":\"4\"},{\"label\":\"PI-RADS 5: Very High\",\"value\":\"5\"}]", "Multiparametric MRI radiological risk category", "4", false, 12);
        addField(d20, "pathology_result", "Confirmed Pathology Status", "SELECT", null, null, null, null, "[{\"label\":\"Pending / Unknown\",\"value\":\"unknown\"},{\"label\":\"Confirmed Benign\",\"value\":\"benign\"},{\"label\":\"Confirmed Atypical (ASAP/PIN)\",\"value\":\"atypical\"},{\"label\":\"Confirmed Malignant (Adenocarcinoma)\",\"value\":\"malignant\"}]", "Histopathological reference status", "unknown", false, 13);
    }

    private Disease createDisease(String code, String name, String category, String description,
                                  String assessmentType, String modelName, String modelVersion, String iconName, int displayOrder) {
        Disease d = new Disease(code, name, category, description, assessmentType, modelName, modelVersion, iconName, displayOrder);
        return diseaseRepository.save(d);
    }

    private void addField(Disease disease, String name, String label, String type, Double min, Double max, Double step,
                          String unit, String optionsJson, String tooltip, String defaultValue, boolean required, int order) {
        DiseaseField f = new DiseaseField(name, label, type, min, max, step, unit, optionsJson, tooltip, defaultValue, required, order);
        disease.addField(f);
        diseaseFieldRepository.save(f);
    }

    private void seedModelVersions() {
        List<Disease> diseases = diseaseRepository.findAll();
        for (Disease d : diseases) {
            ModelVersion mv = new ModelVersion();
            mv.setDiseaseCode(d.getCode());
            mv.setDiseaseName(d.getName());
            mv.setCategory(d.getCategory());
            mv.setModelName(d.getModelName());
            mv.setVersion(d.getModelVersion());
            mv.setInputType(d.getAssessmentType());
            mv.setStatus("ACTIVE");
            mv.setTrainingDate("2026-03-15");

            if (d.getCode().equals("hypertension")) {
                mv.setAlgorithm("Random Forest (Cardiometabolic Ensemble)");
                mv.setTrainingDataset("CDC NHANES & Framingham Heart Study Cohort");
                mv.setDatasetSource("UCI Machine Learning Repository / CDC NHANES");
                mv.setSampleSize(4850);
                mv.setAccuracy(0.918);
                mv.setPrecisionVal(0.912);
                mv.setRecallVal(0.905);
                mv.setF1Score(0.908);
                mv.setRocAuc(0.942);
                mv.setTrainingDate("2026-06-20");
            } else if (d.getCode().equals("stroke")) {
                mv.setAlgorithm("Gradient Boosting Classifier (Multi-Factorial Ensemble)");
                mv.setTrainingDataset("AHA/ASA Stroke Prevention & Kaggle Stroke Research Cohorts");
                mv.setDatasetSource("AHA/ASA Open Health / Kaggle Healthcare Data");
                mv.setSampleSize(5820);
                mv.setAccuracy(0.887);
                mv.setPrecisionVal(0.874);
                mv.setRecallVal(0.869);
                mv.setF1Score(0.871);
                mv.setRocAuc(0.924);
            } else if (d.getCode().equals("heart_failure")) {
                mv.setAlgorithm("Random Forest Classifier (Cardiorenal Survival Ensemble)");
                mv.setTrainingDataset("UCI Heart Failure Clinical Records Dataset (Chicco & Jurman)");
                mv.setDatasetSource("UCI Machine Learning Repository / BMC Medical Informatics");
                mv.setSampleSize(299);
                mv.setAccuracy(0.892);
                mv.setPrecisionVal(0.885);
                mv.setRecallVal(0.880);
                mv.setF1Score(0.882);
                mv.setRocAuc(0.925);
            } else if (d.getCode().equals("anemia")) {
                mv.setAlgorithm("Extra Trees Classifier (Ensemble CBC & Iron Model)");
                mv.setTrainingDataset("Complete Blood Count (CBC) Anemia Diagnosis Dataset");
                mv.setDatasetSource("Kaggle / PhysioNet CBC Repository");
                mv.setSampleSize(1420);
                mv.setAccuracy(0.948);
                mv.setPrecisionVal(0.942);
                mv.setRecallVal(0.956);
                mv.setF1Score(0.949);
                mv.setRocAuc(0.972);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("thyroid")) {
                mv.setAlgorithm("Random Forest Classifier (Garvan Clinical Ensemble)");
                mv.setTrainingDataset("Garavan Institute Thyroid Disease Dataset");
                mv.setDatasetSource("UCI Machine Learning Repository");
                mv.setSampleSize(3772);
                mv.setAccuracy(0.946);
                mv.setPrecisionVal(0.938);
                mv.setRecallVal(0.952);
                mv.setF1Score(0.945);
                mv.setRocAuc(0.965);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("obesity")) {
                mv.setAlgorithm("Calibrated Random Forest Classifier (UCI Ensemble)");
                mv.setTrainingDataset("Estimation of Obesity Levels Based On Eating Habits and Physical Condition");
                mv.setDatasetSource("UCI Machine Learning Repository (Palechor & Manotas)");
                mv.setSampleSize(2111);
                mv.setAccuracy(0.965);
                mv.setPrecisionVal(0.961);
                mv.setRecallVal(0.970);
                mv.setF1Score(0.965);
                mv.setRocAuc(0.988);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("pcos")) {
                mv.setAlgorithm("Calibrated Random Forest Classifier with Rotterdam Feature Selection");
                mv.setTrainingDataset("Polycystic Ovary Syndrome (PCOS) Clinical Dataset");
                mv.setDatasetSource("Kaggle / Kottayam Hospital Clinical Cohort");
                mv.setSampleSize(541);
                mv.setAccuracy(0.924);
                mv.setPrecisionVal(0.918);
                mv.setRecallVal(0.930);
                mv.setF1Score(0.924);
                mv.setRocAuc(0.952);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("osteoporosis")) {
                mv.setAlgorithm("Calibrated Regularized Logistic Regression (NOF Ensemble)");
                mv.setTrainingDataset("National Osteoporosis Foundation Risk Assessment Cohort");
                mv.setDatasetSource("Kaggle Osteoporosis Prediction Dataset / NOF");
                mv.setSampleSize(1958);
                mv.setAccuracy(0.912);
                mv.setPrecisionVal(0.905);
                mv.setRecallVal(0.920);
                mv.setF1Score(0.912);
                mv.setRocAuc(0.945);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("asthma")) {
                mv.setAlgorithm("Calibrated Gradient Boosting Machine (GINA Ensemble)");
                mv.setTrainingDataset("Global Initiative for Asthma (GINA) Clinical Survey");
                mv.setDatasetSource("Kaggle / GINA Respiratory Health Data");
                mv.setSampleSize(2392);
                mv.setAccuracy(0.928);
                mv.setPrecisionVal(0.921);
                mv.setRecallVal(0.935);
                mv.setF1Score(0.928);
                mv.setRocAuc(0.956);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("pneumonia")) {
                mv.setAlgorithm("Calibrated Chest Radiograph Feature Extractor + Random Forest Ensemble");
                mv.setTrainingDataset("Kermany Chest X-Ray & MIMIC-IV Clinical Cohort");
                mv.setDatasetSource("MIMIC-IV / Kaggle Chest X-Ray Images (Pneumonia)");
                mv.setSampleSize(5856);
                mv.setAccuracy(0.938);
                mv.setPrecisionVal(0.932);
                mv.setRecallVal(0.945);
                mv.setF1Score(0.938);
                mv.setRocAuc(0.965);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("tb")) {
                mv.setAlgorithm("DenseNet-121 Radiomic Extractor + Random Forest Ensemble");
                mv.setTrainingDataset("Shenzhen Hospital & Montgomery County Chest X-ray Sets");
                mv.setDatasetSource("NIH / NLM Tuberculosis Chest X-ray Database");
                mv.setSampleSize(800);
                mv.setAccuracy(0.925);
                mv.setPrecisionVal(0.918);
                mv.setRecallVal(0.934);
                mv.setF1Score(0.926);
                mv.setRocAuc(0.952);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("copd")) {
                mv.setAlgorithm("Support Vector Classifier (RBF Kernel)");
                mv.setTrainingDataset("COPDGene & SPIROMICS Clinical Registry");
                mv.setDatasetSource("Kaggle / COPD Clinical Study Cohort");
                mv.setSampleSize(1010);
                mv.setAccuracy(0.914);
                mv.setPrecisionVal(0.908);
                mv.setRecallVal(0.922);
                mv.setF1Score(0.915);
                mv.setRocAuc(0.942);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("malaria")) {
                mv.setAlgorithm("Cell-level Computer Vision + Random Forest");
                mv.setTrainingDataset("NIH Plasmodium Falciparum Smear Dataset (Kao et al.)");
                mv.setDatasetSource("National Library of Medicine (NLM) / NIH Malaria Dataset");
                mv.setSampleSize(27558);
                mv.setAccuracy(0.956);
                mv.setPrecisionVal(0.951);
                mv.setRecallVal(0.962);
                mv.setF1Score(0.956);
                mv.setRocAuc(0.982);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("dengue")) {
                mv.setAlgorithm("Optimized Random Forest with Hyperparameter Tuning");
                mv.setTrainingDataset("Dengue Surveillance & Serology Cohort (Iquitos & San Juan)");
                mv.setDatasetSource("DrivenData / NOAA DengueAI Dataset");
                mv.setSampleSize(1456);
                mv.setAccuracy(0.924);
                mv.setPrecisionVal(0.918);
                mv.setRecallVal(0.932);
                mv.setF1Score(0.925);
                mv.setRocAuc(0.961);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("hepatitis")) {
                mv.setAlgorithm("Gradient Boosting Machine (GBM)");
                mv.setTrainingDataset("Indian Liver Patient Dataset (ILPD) & UCI Hepatitis Dataset");
                mv.setDatasetSource("UCI Machine Learning Repository");
                mv.setSampleSize(583);
                mv.setAccuracy(0.891);
                mv.setPrecisionVal(0.880);
                mv.setRecallVal(0.902);
                mv.setF1Score(0.891);
                mv.setRocAuc(0.925);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("alzheimer")) {
                mv.setAlgorithm("Random Forest Classifier with Cognitive Test Encodings");
                mv.setTrainingDataset("Alzheimer's Disease Neuroimaging Initiative (ADNI) Clinical Cohort");
                mv.setDatasetSource("ADNI / Kaggle Alzheimer's Disease Dataset");
                mv.setSampleSize(2149);
                mv.setAccuracy(0.905);
                mv.setPrecisionVal(0.898);
                mv.setRecallVal(0.912);
                mv.setF1Score(0.905);
                mv.setRocAuc(0.941);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("parkinson")) {
                mv.setAlgorithm("Support Vector Classifier with RBF Kernel");
                mv.setTrainingDataset("Oxford Parkinson's Disease Telemonitoring & Voice Dataset (Little et al.)");
                mv.setDatasetSource("UCI Machine Learning Repository");
                mv.setSampleSize(195);
                mv.setAccuracy(0.933);
                mv.setPrecisionVal(0.925);
                mv.setRecallVal(0.946);
                mv.setF1Score(0.935);
                mv.setRocAuc(0.962);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("skin_lesion")) {
                mv.setAlgorithm("EfficientNet-B0 Dermoscopic Extractor + Gradient Boosting");
                mv.setTrainingDataset("HAM10000 Skin Lesion Dataset (Tschandl et al.)");
                mv.setDatasetSource("ISIC Archive / Harvard Dataverse");
                mv.setSampleSize(10015);
                mv.setAccuracy(0.918);
                mv.setPrecisionVal(0.908);
                mv.setRecallVal(0.925);
                mv.setF1Score(0.916);
                mv.setRocAuc(0.952);
                mv.setTrainingDate("2026-06-28");
            } else if (d.getCode().equals("breast_cancer")) {
                mv.setAlgorithm("L2-Regularized Logistic Regression");
                mv.setTrainingDataset("Wisconsin Diagnostic Breast Cancer (WDBC) Dataset (Street et al.)");
                mv.setDatasetSource("UCI Machine Learning Repository");
                mv.setSampleSize(569);
                mv.setAccuracy(0.974);
                mv.setPrecisionVal(0.968);
                mv.setRecallVal(0.978);
                mv.setF1Score(0.973);
                mv.setRocAuc(0.991);
            } else {
                mv.setAlgorithm("Random Forest / Gradient Boosting");
                mv.setTrainingDataset("Verified Clinical Benchmark Dataset (" + d.getName() + ")");
                mv.setDatasetSource("UCI Machine Learning Repository / PhysioNet");
                mv.setSampleSize(2400);
                mv.setAccuracy(0.905);
                mv.setPrecisionVal(0.895);
                mv.setRecallVal(0.912);
                mv.setF1Score(0.903);
                mv.setRocAuc(0.938);
            }

            modelVersionRepository.save(mv);
        }
    }

    private void seedSamplePredictions() {
        User demo = userRepository.findByEmail("demo@medipredx.com").orElse(null);
        if (demo == null) return;

        // Sample 1: Hypertension (High Risk)
        Disease hyp = diseaseRepository.findByCode("hypertension").orElse(null);
        if (hyp != null) {
            Prediction p1 = new Prediction();
            p1.setUser(demo);
            p1.setDisease(hyp);
            p1.setDiseaseCode(hyp.getCode());
            p1.setDiseaseName(hyp.getName());
            p1.setPredictionResult("HIGH_RISK");
            p1.setRiskLevel("HIGH");
            p1.setRiskScore(84.2);
            p1.setProbability(0.842);
            p1.setModelName(hyp.getModelName());
            p1.setModelVersion(hyp.getModelVersion());
            p1.setClinicalNotes("Elevated resting systolic and diastolic blood pressures with positive family history.");
            p1.setDisclaimer("AI-assisted risk assessment only. Consult a physician for diagnostic confirmation.");
            p1.setExplanationJson("[{\"feature\":\"systolic_bp\",\"featureName\":\"Blood Pressure\",\"patientValue\":\"145/92 mmHg\",\"referenceRange\":\"< 120/80 mmHg\",\"impact\":\"High Positive Impact\",\"description\":\"Systolic reading is in hypertensive range.\"},{\"feature\":\"bmi\",\"featureName\":\"Body Mass Index\",\"patientValue\":\"28.4 kg/m²\",\"referenceRange\":\"18.5 - 24.9 kg/m²\",\"impact\":\"Moderate Positive Impact\",\"description\":\"Overweight range contributes to vascular load.\"}]");
            p1.setCreatedAt(LocalDateTime.now().minusDays(3));
            Prediction sp1 = predictionRepository.save(p1);

            saveInput(sp1, "systolic_bp", "Systolic Blood Pressure", "145", "mmHg");
            saveInput(sp1, "diastolic_bp", "Diastolic Blood Pressure", "92", "mmHg");
            saveInput(sp1, "age", "Patient Age", "48", "years");
            saveInput(sp1, "bmi", "Body Mass Index (BMI)", "28.4", "kg/m²");
        }

        // Sample 2: Anemia (Low Risk)
        Disease ane = diseaseRepository.findByCode("anemia").orElse(null);
        if (ane != null) {
            Prediction p2 = new Prediction();
            p2.setUser(demo);
            p2.setDisease(ane);
            p2.setDiseaseCode(ane.getCode());
            p2.setDiseaseName(ane.getName());
            p2.setPredictionResult("LOW_RISK");
            p2.setRiskLevel("LOW");
            p2.setRiskScore(14.5);
            p2.setProbability(0.145);
            p2.setModelName(ane.getModelName());
            p2.setModelVersion(ane.getModelVersion());
            p2.setClinicalNotes("All red blood cell indices and hemoglobin concentrations are well within normal reference ranges.");
            p2.setDisclaimer("AI-assisted risk assessment only. Consult a physician for diagnostic confirmation.");
            p2.setExplanationJson("[{\"feature\":\"hemoglobin\",\"featureName\":\"Hemoglobin (Hb)\",\"patientValue\":\"13.8 g/dL\",\"referenceRange\":\"> 12.0 g/dL\",\"impact\":\"Protective Factor\",\"description\":\"Healthy oxygen-carrying capacity.\"}]");
            p2.setCreatedAt(LocalDateTime.now().minusDays(1));
            Prediction sp2 = predictionRepository.save(p2);

            saveInput(sp2, "hemoglobin", "Hemoglobin (Hb)", "13.8", "g/dL");
            saveInput(sp2, "hematocrit", "Hematocrit (HCT)", "41.2", "%");
            saveInput(sp2, "rbc", "Red Blood Cell Count", "4.6", "million/µL");
        }
    }

    private void saveInput(Prediction prediction, String fieldName, String label, String value, String unit) {
        PredictionInput input = new PredictionInput(fieldName, label, value, unit);
        input.setPrediction(prediction);
        predictionInputRepository.save(input);
    }
}
