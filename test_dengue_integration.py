import urllib.request
import json
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# 1. Login
login_payload = json.dumps({'email': 'demo@medipredx.com', 'password': 'Demo@1234'}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/auth/login', data=login_payload, headers={'Content-Type': 'application/json'})
res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
token = res['data']['accessToken']
print('[OK] 1. Auth Login Token acquired successfully for demo patient')

headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}

# 2. Check Dengue Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/dengue', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Dengue Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.3.0', f"Expected v1.3.0, got {d_res['modelVersion']}"

# 3. Test High Risk Severe Dengue Preset (Severe Dengue with Thrombocytopenia)
dengue_severe = json.dumps({
    'features': {
        'age': 32,
        'gender': 'male',
        'sex': 'male',
        'pregnancy_status': 'not_pregnant',
        'body_weight': 68.0,
        'days_since_fever_started': 5,
        'fever_duration_days': 5,
        'current_fever_status': 'fever recently resolved',
        'max_temperature': 40.1,
        'temperature_today': 37.2,
        'severe_joint_pain': 'severe',
        'breakbone_pain': 'severe',
        'joint_pain': 'severe',
        'headache': 'severe',
        'retro_orbital_pain': 'yes',
        'muscle_pain': 'yes',
        'skin_rash': 'yes',
        'rash': 'yes',
        'nausea': 'yes',
        'vomiting': 'persistent',
        'nausea_vomiting': 'yes',
        'severe_abdominal_pain': 'yes',
        'abdominal_tenderness': 'yes',
        'persistent_vomiting': 'yes',
        'mucosal_bleeding': 'yes',
        'bleeding_gums': 'yes',
        'nose_bleeding': 'no',
        'blood_in_vomit': 'no',
        'blood_in_stool': 'no',
        'lethargy': 'yes',
        'restlessness': 'yes',
        'clinical_fluid_accumulation': 'yes',
        'pleural_effusion': 'yes',
        'ascites': 'no',
        'enlarged_liver': 'yes',
        'platelet_count': 42000,
        'previous_platelet_count': 110000,
        'hematocrit_pct': 49.0,
        'hematocrit': 49.0,
        'previous_hematocrit': 40.0,
        'baseline_hematocrit': 40.0,
        'wbc_count': 2800,
        'hemoglobin': 16.2,
        'ast_sgot': 180,
        'alt_sgpt': 145,
        'total_bilirubin': 1.2,
        'albumin': 3.1,
        'systolic_bp': 94,
        'diastolic_bp': 76,
        'heart_rate': 112,
        'respiratory_rate': 24,
        'spo2': 96.0,
        'resting_spo2': 96.0,
        'dizziness_fainting': 'yes',
        'cold_clammy_skin': 'yes',
        'reduced_urine_output': 'yes',
        'altered_mental_status': 'no',
        'tourniquet_test': 'positive',
        'ns1_antigen': 'positive',
        'ns1_result': 'positive',
        'dengue_pcr': 'positive',
        'dengue_igm': 'positive',
        'dengue_igg': 'positive',
        'denv_serotype': 'DENV-2',
        'previous_dengue': 'yes',
        'travel_endemic_area': 'yes'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/dengue', data=dengue_severe, headers=headers)
p_sev = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Severe Dengue: Result={p_sev['predictionResult']}, Score={p_sev['riskScore']}%, Level={p_sev['riskLevel']}")
print(f"  Explainable Factors ({len(p_sev['topFactors'])}):")
for f in p_sev['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_sev['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_sev['riskLevel']}"

# 4. Test High Risk Dengue with Warning Signs Preset
dengue_warning = json.dumps({
    'features': {
        'age': 26,
        'gender': 'female',
        'sex': 'female',
        'pregnancy_status': 'not_pregnant',
        'body_weight': 54.0,
        'days_since_fever_started': 4,
        'fever_duration_days': 4,
        'current_fever_status': 'fever ongoing',
        'max_temperature': 39.4,
        'temperature_today': 39.1,
        'severe_joint_pain': 'severe',
        'breakbone_pain': 'severe',
        'joint_pain': 'severe',
        'headache': 'severe',
        'retro_orbital_pain': 'yes',
        'muscle_pain': 'yes',
        'skin_rash': 'no',
        'rash': 'no',
        'nausea': 'yes',
        'vomiting': 'persistent',
        'nausea_vomiting': 'yes',
        'severe_abdominal_pain': 'yes',
        'abdominal_tenderness': 'yes',
        'persistent_vomiting': 'yes',
        'mucosal_bleeding': 'yes',
        'bleeding_gums': 'no',
        'nose_bleeding': 'yes',
        'blood_in_vomit': 'no',
        'blood_in_stool': 'no',
        'lethargy': 'yes',
        'restlessness': 'no',
        'clinical_fluid_accumulation': 'no',
        'pleural_effusion': 'no',
        'ascites': 'no',
        'enlarged_liver': 'no',
        'platelet_count': 78000,
        'previous_platelet_count': 155000,
        'hematocrit_pct': 46.5,
        'hematocrit': 46.5,
        'previous_hematocrit': 39.0,
        'baseline_hematocrit': 39.0,
        'wbc_count': 3400,
        'hemoglobin': 14.8,
        'ast_sgot': 95,
        'alt_sgpt': 80,
        'total_bilirubin': 0.9,
        'albumin': 3.6,
        'systolic_bp': 106,
        'diastolic_bp': 72,
        'heart_rate': 98,
        'respiratory_rate': 20,
        'spo2': 98.0,
        'resting_spo2': 98.0,
        'dizziness_fainting': 'no',
        'cold_clammy_skin': 'no',
        'reduced_urine_output': 'no',
        'altered_mental_status': 'no',
        'tourniquet_test': 'positive',
        'ns1_antigen': 'positive',
        'ns1_result': 'positive',
        'dengue_pcr': 'positive',
        'dengue_igm': 'pending',
        'dengue_igg': 'negative',
        'denv_serotype': 'DENV-1',
        'previous_dengue': 'no',
        'travel_endemic_area': 'yes'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/dengue', data=dengue_warning, headers=headers)
p_warn = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. High Risk Dengue with Warning Signs: Result={p_warn['predictionResult']}, Score={p_warn['riskScore']}%, Level={p_warn['riskLevel']}")
print(f"  Explainable Factors ({len(p_warn['topFactors'])}):")
for f in p_warn['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_warn['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_warn['riskLevel']}"

# 5. Test Early Dengue Without Warning Signs Preset
dengue_mod = json.dumps({
    'features': {
        'age': 29,
        'gender': 'male',
        'sex': 'male',
        'pregnancy_status': 'not_pregnant',
        'body_weight': 72.0,
        'days_since_fever_started': 3,
        'fever_duration_days': 3,
        'current_fever_status': 'fever ongoing',
        'max_temperature': 38.8,
        'temperature_today': 38.6,
        'severe_joint_pain': 'moderate',
        'breakbone_pain': 'moderate',
        'joint_pain': 'moderate',
        'headache': 'moderate',
        'retro_orbital_pain': 'yes',
        'muscle_pain': 'yes',
        'skin_rash': 'no',
        'rash': 'no',
        'nausea': 'yes',
        'vomiting': 'no',
        'nausea_vomiting': 'yes',
        'severe_abdominal_pain': 'no',
        'abdominal_tenderness': 'no',
        'persistent_vomiting': 'no',
        'mucosal_bleeding': 'no',
        'bleeding_gums': 'no',
        'nose_bleeding': 'no',
        'blood_in_vomit': 'no',
        'blood_in_stool': 'no',
        'lethargy': 'no',
        'restlessness': 'no',
        'clinical_fluid_accumulation': 'no',
        'pleural_effusion': 'no',
        'ascites': 'no',
        'enlarged_liver': 'no',
        'platelet_count': 115000,
        'previous_platelet_count': 140000,
        'hematocrit_pct': 43.0,
        'hematocrit': 43.0,
        'previous_hematocrit': 42.0,
        'baseline_hematocrit': 42.0,
        'wbc_count': 3800,
        'hemoglobin': 13.9,
        'ast_sgot': 45,
        'alt_sgpt': 40,
        'total_bilirubin': 0.7,
        'albumin': 4.1,
        'systolic_bp': 118,
        'diastolic_bp': 78,
        'heart_rate': 86,
        'respiratory_rate': 18,
        'spo2': 99.0,
        'resting_spo2': 99.0,
        'dizziness_fainting': 'no',
        'cold_clammy_skin': 'no',
        'reduced_urine_output': 'no',
        'altered_mental_status': 'no',
        'tourniquet_test': 'negative',
        'ns1_antigen': 'positive',
        'ns1_result': 'positive',
        'dengue_pcr': 'positive',
        'dengue_igm': 'negative',
        'dengue_igg': 'negative',
        'denv_serotype': 'DENV-3',
        'previous_dengue': 'no',
        'travel_endemic_area': 'yes'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/dengue', data=dengue_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Moderate Risk Early Dengue: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 6. Test Low Risk Dengue (Low-Risk Febrile Profile)
dengue_low = json.dumps({
    'features': {
        'age': 22,
        'gender': 'female',
        'sex': 'female',
        'pregnancy_status': 'not_pregnant',
        'body_weight': 58.0,
        'days_since_fever_started': 1,
        'fever_duration_days': 1,
        'current_fever_status': 'fever ongoing',
        'max_temperature': 37.6,
        'temperature_today': 37.5,
        'severe_joint_pain': 'none',
        'breakbone_pain': 'none',
        'joint_pain': 'none',
        'headache': 'mild',
        'retro_orbital_pain': 'no',
        'muscle_pain': 'no',
        'skin_rash': 'no',
        'rash': 'no',
        'nausea': 'no',
        'vomiting': 'no',
        'nausea_vomiting': 'no',
        'severe_abdominal_pain': 'no',
        'abdominal_tenderness': 'no',
        'persistent_vomiting': 'no',
        'mucosal_bleeding': 'no',
        'bleeding_gums': 'no',
        'nose_bleeding': 'no',
        'blood_in_vomit': 'no',
        'blood_in_stool': 'no',
        'lethargy': 'no',
        'restlessness': 'no',
        'clinical_fluid_accumulation': 'no',
        'pleural_effusion': 'no',
        'ascites': 'no',
        'enlarged_liver': 'no',
        'platelet_count': 260000,
        'previous_platelet_count': 270000,
        'hematocrit_pct': 39.0,
        'hematocrit': 39.0,
        'previous_hematocrit': 39.0,
        'baseline_hematocrit': 39.0,
        'wbc_count': 7500,
        'hemoglobin': 13.2,
        'ast_sgot': 28,
        'alt_sgpt': 24,
        'total_bilirubin': 0.5,
        'albumin': 4.5,
        'systolic_bp': 120,
        'diastolic_bp': 80,
        'heart_rate': 74,
        'respiratory_rate': 16,
        'spo2': 99.0,
        'resting_spo2': 99.0,
        'dizziness_fainting': 'no',
        'cold_clammy_skin': 'no',
        'reduced_urine_output': 'no',
        'altered_mental_status': 'no',
        'tourniquet_test': 'negative',
        'ns1_antigen': 'negative',
        'ns1_result': 'negative',
        'dengue_pcr': 'negative',
        'dengue_igm': 'negative',
        'dengue_igg': 'negative',
        'denv_serotype': 'Not identified',
        'previous_dengue': 'no',
        'travel_endemic_area': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/dengue', data=dengue_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Low Risk Dengue: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 7. Regression Check: Malaria Module
mal_payload = json.dumps({
    'features': {
        'fever_with_chills': 'severe shaking chills',
        'sweating': 'profuse sweating after fever',
        'travel_endemic_area': 'travel within last 30 days',
        'rdt_result': 'positive'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/malaria', data=mal_payload, headers=headers)
mal_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. Malaria Regression Check: Result={mal_res['predictionResult']}, Score={mal_res['riskScore']}%, Level={mal_res['riskLevel']}")
assert mal_res['riskLevel'] == 'HIGH', f"Expected Malaria HIGH, got {mal_res['riskLevel']}"

# 8. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 9. Detail Fetch Check
last_pred_id = p_sev['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 9. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL DENGUE FEVER RISK ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
