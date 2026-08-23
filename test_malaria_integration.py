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

# 2. Check Malaria Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/malaria', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Malaria Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v2.0.0', f"Expected v2.0.0, got {d_res['modelVersion']}"

# 3. Test High Risk Malaria Preset (Plasmodium Falciparum Infection)
mal_high = json.dumps({
    'features': {
        'age': 28,
        'gender': 'male',
        'sex': 'male',
        'pregnancy_status': 'not_pregnant',
        'fever_with_chills': 'severe shaking chills',
        'chills': 'severe',
        'max_temperature': 39.8,
        'fever_duration': '1-3 days',
        'fever_pattern': 'intermittent',
        'sweating': 'profuse sweating after fever',
        'profuse_sweating': 'yes',
        'sweating_episodes': 3,
        'headache': 'severe',
        'throbbing_headache': 'severe',
        'headache_duration_days': 3,
        'general_weakness': 'severe',
        'fatigue': 'severe',
        'muscle_aches': 'yes',
        'body_aches': 'yes',
        'nausea': 'yes',
        'vomiting': 'yes',
        'abdominal_pain': 'yes',
        'diarrhea': 'no',
        'loss_of_appetite': 'yes',
        'travel_endemic_area': 'travel within last 30 days',
        'recent_travel': 'travel within last 30 days',
        'residence_endemic': 'no',
        'mosquito_exposure': 'high',
        'bed_net_use': 'never',
        'repellent_use': 'never',
        'previous_malaria': 'never',
        'currently_taking_antimalarial': 'no',
        'rdt_result': 'positive',
        'rdt': 'positive',
        'antigen_detected': 'HRP2 (P. falciparum)',
        'microscopy_performed': 'yes',
        'microscopy_result': 'Plasmodium detected',
        'blood_smear_result': 'Plasmodium detected',
        'parasitemia_count': '18,500/µL',
        'parasitemia_pct': '1.2%',
        'suspected_species': 'P. falciparum',
        'blood_smear_available': 'yes',
        'platelet_count': 68,
        'hemoglobin': 10.4,
        'wbc_count': 4.8,
        'total_bilirubin': 1.8,
        'serum_creatinine': 1.1,
        'blood_glucose': 92,
        'systolic_bp': 110,
        'diastolic_bp': 72,
        'heart_rate:': 106,
        'respiratory_rate': 22,
        'resting_spo2': 97.0,
        'spo2': 97.0
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/malaria', data=mal_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Malaria: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk Malaria Preset (Suspected Malaria)
mal_mod = json.dumps({
    'features': {
        'age': 35,
        'gender': 'female',
        'sex': 'female',
        'pregnancy_status': 'not_pregnant',
        'fever_with_chills': 'moderate chills',
        'chills': 'moderate',
        'max_temperature': 38.4,
        'fever_duration': '4-7 days',
        'fever_pattern': 'intermittent',
        'sweating': 'moderate',
        'profuse_sweating': 'no',
        'sweating_episodes': 1,
        'headache': 'moderate',
        'throbbing_headache': 'moderate',
        'headache_duration_days': 4,
        'general_weakness': 'moderate',
        'fatigue': 'moderate',
        'muscle_aches': 'yes',
        'body_aches': 'yes',
        'nausea': 'no',
        'vomiting': 'no',
        'abdominal_pain': 'no',
        'diarrhea': 'no',
        'loss_of_appetite': 'no',
        'travel_endemic_area': 'travel within last 3 months',
        'recent_travel': 'travel within last 3 months',
        'residence_endemic': 'no',
        'mosquito_exposure': 'moderate',
        'bed_net_use': 'sometimes',
        'repellent_use': 'occasional',
        'previous_malaria': 'never',
        'currently_taking_antimalarial': 'no',
        'rdt_result': 'pending',
        'rdt': 'pending',
        'antigen_detected': 'Pending',
        'microscopy_performed': 'yes',
        'microscopy_result': 'Pending',
        'blood_smear_result': 'Pending',
        'parasitemia_count': 'Pending',
        'parasitemia_pct': 'Pending',
        'suspected_species': 'Plasmodium species not identified',
        'blood_smear_available': 'yes',
        'platelet_count': 140,
        'hemoglobin': 12.1,
        'wbc_count': 6.2,
        'total_bilirubin': 0.9,
        'serum_creatinine': 0.8,
        'blood_glucose': 104,
        'systolic_bp': 118,
        'diastolic_bp': 76,
        'heart_rate': 88,
        'respiratory_rate': 18,
        'resting_spo2': 98.0,
        'spo2': 98.0
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/malaria', data=mal_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Malaria: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk Malaria Preset (Normal Febrile Baseline)
mal_low = json.dumps({
    'features': {
        'age': 24,
        'gender': 'male',
        'sex': 'male',
        'pregnancy_status': 'not_pregnant',
        'fever_with_chills': 'no',
        'chills': 'no',
        'max_temperature': 37.5,
        'fever_duration': '<1 day',
        'fever_pattern': 'continuous',
        'sweating': 'no',
        'profuse_sweating': 'no',
        'sweating_episodes': 0,
        'headache': 'mild',
        'throbbing_headache': 'mild',
        'headache_duration_days': 1,
        'general_weakness': 'mild',
        'fatigue': 'mild',
        'muscle_aches': 'no',
        'body_aches': 'no',
        'nausea': 'no',
        'vomiting': 'no',
        'abdominal_pain': 'no',
        'diarrhea': 'no',
        'loss_of_appetite': 'no',
        'travel_endemic_area': 'no travel',
        'recent_travel': 'no travel',
        'residence_endemic': 'no',
        'mosquito_exposure': 'low',
        'bed_net_use': 'consistent',
        'repellent_use': 'regular',
        'previous_malaria': 'never',
        'currently_taking_antimalarial': 'no',
        'rdt_result': 'negative',
        'rdt': 'negative',
        'antigen_detected': 'None',
        'microscopy_performed': 'yes',
        'microscopy_result': 'No parasites detected',
        'blood_smear_result': 'No parasites detected',
        'parasitemia_count': '0/µL',
        'parasitemia_pct': '0.0%',
        'suspected_species': 'None',
        'blood_smear_available': 'yes',
        'platelet_count': 260,
        'hemoglobin': 14.5,
        'wbc_count': 7.1,
        'total_bilirubin': 0.6,
        'serum_creatinine': 0.9,
        'blood_glucose': 95,
        'systolic_bp': 120,
        'diastolic_bp': 80,
        'heart_rate': 76,
        'respiratory_rate': 16,
        'resting_spo2': 99.0,
        'spo2': 99.0
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/malaria', data=mal_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Malaria: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: COPD Module
copd_payload = json.dumps({
    'features': {
        'age': 66,
        'smoking_pack_years': 45.0,
        'mmrc_dyspnea_grade': 3,
        'chronic_cough': 'yes',
        'sputum_production': 'yes',
        'occupational_exposure': 'mining_silica',
        'fev1_percent_predicted': 44.0
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/copd', data=copd_payload, headers=headers)
copd_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. COPD Regression Check: Result={copd_res['predictionResult']}, Score={copd_res['riskScore']}%, Level={copd_res['riskLevel']}")
assert copd_res['riskLevel'] == 'HIGH', f"Expected COPD HIGH, got {copd_res['riskLevel']}"

# 7. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL MALARIA HYBRID ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
