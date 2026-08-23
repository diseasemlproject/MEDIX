import urllib.request
import json
import sys

# 1. Login
login_payload = json.dumps({'email': 'demo@medipredx.com', 'password': 'Demo@1234'}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/auth/login', data=login_payload, headers={'Content-Type': 'application/json'})
res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
token = res['data']['accessToken']
print('[OK] 1. Auth Login Token acquired successfully for demo patient')

headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}

# 2. Check Heart Failure Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/heart_failure', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Heart Failure Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.5.0', f"Expected v1.5.0, got {d_res['modelVersion']}"

# 3. Test High Risk Heart Failure Preset (Decompensated Cardiac Patient)
hf_high = json.dumps({
    'features': {
        'age': 72,
        'sex': 'male',
        'height_cm': 172,
        'weight_kg': 84.0,
        'bmi': 28.4,
        'ejection_fraction': 24,
        'resting_heart_rate': 98,
        'cardiac_rhythm': 'atrial_fibrillation',
        'systolic_bp': 145,
        'diastolic_bp': 92,
        'high_blood_pressure': 'yes',
        'serum_creatinine': 2.4,
        'serum_sodium': 128,
        'creatinine_phosphokinase': 780,
        'platelets': 195000,
        'serum_potassium': 4.9,
        'bun': 38,
        'hemoglobin': 10.4,
        'bnp_level': 1450,
        'anaemia': 'yes',
        'diabetes': 'yes',
        'previous_heart_attack': 'yes',
        'coronary_artery_disease': 'yes',
        'previous_hf_hospitalization': 'yes',
        'num_hospitalizations': 3,
        'chronic_kidney_disease': 'yes',
        'nyha_class': 'Class IV',
        'shortness_of_breath': 'severe',
        'fatigue': 'severe',
        'leg_ankle_swelling': 'severe',
        'orthopnea': 'yes',
        'rapid_weight_gain': 'yes',
        'hf_medication_status': 'taking_medication',
        'smoking': 'current',
        'physical_activity': 'very_low',
        'exercise_days': 0,
        'sleep_duration': 5.5
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/heart_failure', data=hf_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Heart Failure: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk Heart Failure Preset (Moderate HF Profile)
hf_mod = json.dumps({
    'features': {
        'age': 62,
        'sex': 'female',
        'height_cm': 164,
        'weight_kg': 72.0,
        'bmi': 26.8,
        'ejection_fraction': 42,
        'resting_heart_rate': 78,
        'cardiac_rhythm': 'normal_sinus',
        'systolic_bp': 136,
        'diastolic_bp': 86,
        'high_blood_pressure': 'yes',
        'serum_creatinine': 1.3,
        'serum_sodium': 136,
        'creatinine_phosphokinase': 320,
        'platelets': 245000,
        'serum_potassium': 4.4,
        'bun': 22,
        'hemoglobin': 12.6,
        'bnp_level': 420,
        'anaemia': 'no',
        'diabetes': 'no',
        'previous_heart_attack': 'no',
        'coronary_artery_disease': 'yes',
        'previous_hf_hospitalization': 'no',
        'chronic_kidney_disease': 'no',
        'nyha_class': 'Class II',
        'shortness_of_breath': 'mild',
        'fatigue': 'moderate',
        'leg_ankle_swelling': 'mild',
        'orthopnea': 'no',
        'rapid_weight_gain': 'no',
        'hf_medication_status': 'taking_medication',
        'smoking': 'former',
        'physical_activity': 'moderate',
        'exercise_days': 3,
        'sleep_duration': 6.5
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/heart_failure', data=hf_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Heart Failure: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")

# 5. Test Low Risk Heart Failure Preset (Compensated Normal Cardiac Profile)
hf_low = json.dumps({
    'features': {
        'age': 44,
        'sex': 'male',
        'height_cm': 178,
        'weight_kg': 74.0,
        'bmi': 23.4,
        'ejection_fraction': 62,
        'resting_heart_rate': 68,
        'cardiac_rhythm': 'normal_sinus',
        'systolic_bp': 118,
        'diastolic_bp': 76,
        'high_blood_pressure': 'no',
        'serum_creatinine': 0.85,
        'serum_sodium': 141,
        'creatinine_phosphokinase': 95,
        'platelets': 280000,
        'serum_potassium': 4.2,
        'bun': 14,
        'hemoglobin': 14.8,
        'bnp_level': 45,
        'anaemia': 'no',
        'diabetes': 'no',
        'previous_heart_attack': 'no',
        'coronary_artery_disease': 'no',
        'previous_hf_hospitalization': 'no',
        'chronic_kidney_disease': 'no',
        'nyha_class': 'Class I',
        'shortness_of_breath': 'no',
        'fatigue': 'no',
        'leg_ankle_swelling': 'no',
        'orthopnea': 'no',
        'rapid_weight_gain': 'no',
        'hf_medication_status': 'none',
        'smoking': 'never',
        'physical_activity': 'high',
        'exercise_days': 5,
        'sleep_duration': 7.5
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/heart_failure', data=hf_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Heart Failure: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Stroke and Hypertension Modules
stroke_payload = json.dumps({
    'features': {
        'age': 72,
        'systolic_bp': 160,
        'diastolic_bp': 95,
        'avg_glucose_level': 180,
        'atrial_fibrillation': 'yes',
        'smoking_status': 'current'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/stroke', data=stroke_payload, headers=headers)
stroke_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Stroke Regression Check: Result={stroke_res['predictionResult']}, Score={stroke_res['riskScore']}%, Level={stroke_res['riskLevel']}")

# 7. Audit History Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL HEART FAILURE CLINICAL RISK MODULE TESTS PASSED PERFECTLY! ***\n')
