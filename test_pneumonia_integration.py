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

# 2. Check Pneumonia Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/pneumonia', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Pneumonia Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v2.3.0', f"Expected v2.3.0, got {d_res['modelVersion']}"

# 3. Test High Risk Pneumonia Preset (Acute Infiltrative Pneumonia Profile)
pneu_high = json.dumps({
    'features': {
        'age': 68,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 172,
        'height': 172,
        'weight_kg': 70.0,
        'body_weight': 70.0,
        'weight': 70.0,
        'bmi': 23.7,
        'fever_temp': 39.2,
        'temperature': 39.2,
        'body_temperature': 39.2,
        'spo2': 89.0,
        'spo2_percent': 89.0,
        'pulse_oximetry': 89.0,
        'respiratory_rate': 28,
        'resp_rate': 28,
        'heart_rate': 108,
        'blood_pressure_sys': 105,
        'blood_pressure_dia': 65,
        'cough_severity': 'severe',
        'productive_cough': 'severe',
        'cough_duration': '3-7 days',
        'shortness_of_breath': 'severe',
        'chest_pain': 'yes',
        'pleuritic_pain': 'yes',
        'chills': 'yes',
        'fatigue_weakness': 'severe',
        'sputum_production': 'large_amount',
        'sputum_appearance': 'green',
        'crp': 85.0,
        'crp_level': 85.0,
        'c_reactive_protein': 85.0,
        'wbc': 17.5,
        'wbc_count': 17.5,
        'white_blood_cell_count': 17.5,
        'neutrophils': 82.0,
        'lymphocytes:': 12.0,
        'platelets': 280000,
        'procalcitonin': 2.4,
        'serum_lactate': 2.1,
        'bun': 24.0,
        'blood_urea_nitrogen': 24.0,
        'serum_creatinine': 1.3,
        'chest_xray_available': 'yes',
        'xray_available': 'yes',
        'image_quality': 'good',
        'xray_view': 'pa',
        'xray_findings': 'lobar_consolidation',
        'radiographic_findings': 'lobar_consolidation',
        'previous_pneumonia': 'no',
        'recent_respiratory_infection': 'yes',
        'recent_hospitalization': 'no',
        'recent_antibiotic_use': 'no',
        'diabetes': 'no',
        'chronic_lung_disease': 'copd',
        'chronic_heart_disease': 'no',
        'immunosuppression': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/pneumonia', data=pneu_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Pneumonia: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk Pneumonia Preset (Moderate Pneumonia Clinical Profile)
pneu_mod = json.dumps({
    'features': {
        'age': 48,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 165,
        'height': 165,
        'weight_kg': 64.0,
        'body_weight': 64.0,
        'weight': 64.0,
        'bmi': 23.5,
        'fever_temp': 38.2,
        'temperature': 38.2,
        'body_temperature': 38.2,
        'spo2': 94.0,
        'spo2_percent': 94.0,
        'pulse_oximetry': 94.0,
        'respiratory_rate': 22,
        'resp_rate': 22,
        'heart_rate': 88,
        'blood_pressure_sys': 120,
        'blood_pressure_dia': 78,
        'cough_severity': 'moderate',
        'productive_cough': 'moderate',
        'cough_duration': '3-7 days',
        'shortness_of_breath': 'moderate',
        'chest_pain': 'no',
        'pleuritic_pain': 'no',
        'chills': 'yes',
        'fatigue_weakness': 'moderate',
        'sputum_production': 'moderate_amount',
        'sputum_appearance': 'yellow',
        'crp': 38.0,
        'crp_level': 38.0,
        'c_reactive_protein': 38.0,
        'wbc': 12.0,
        'wbc_count': 12.0,
        'white_blood_cell_count': 12.0,
        'neutrophils': 74.0,
        'lymphocytes': 18.0,
        'platelets': 240000,
        'procalcitonin': 0.45,
        'serum_lactate': 1.4,
        'bun': 15.0,
        'blood_urea_nitrogen': 15.0,
        'serum_creatinine': 0.9,
        'chest_xray_available': 'yes',
        'xray_available': 'yes',
        'image_quality': 'good',
        'xray_view': 'pa',
        'xray_findings': 'patchy_infiltrate',
        'radiographic_findings': 'patchy_infiltrate',
        'previous_pneumonia': 'no',
        'recent_respiratory_infection': 'no',
        'recent_hospitalization': 'no',
        'recent_antibiotic_use': 'no',
        'diabetes': 'no',
        'chronic_lung_disease': 'no',
        'chronic_heart_disease': 'no',
        'immunosuppression': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/pneumonia', data=pneu_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Pneumonia: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk Pneumonia Preset (Normal Respiratory Baseline)
pneu_low = json.dumps({
    'features': {
        'age': 32,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 168,
        'height': 168,
        'weight_kg': 59.0,
        'body_weight': 59.0,
        'weight': 59.0,
        'bmi': 20.9,
        'fever_temp': 36.8,
        'temperature': 36.8,
        'body_temperature': 36.8,
        'spo2': 99.0,
        'spo2_percent': 99.0,
        'pulse_oximetry': 99.0,
        'respiratory_rate': 14,
        'resp_rate': 14,
        'heart_rate': 72,
        'blood_pressure_sys': 118,
        'blood_pressure_dia': 74,
        'cough_severity': 'none',
        'productive_cough': 'none',
        'cough_duration': '<3 days',
        'shortness_of_breath': 'no',
        'chest_pain': 'no',
        'pleuritic_pain': 'no',
        'chills': 'no',
        'fatigue_weakness': 'no',
        'sputum_production': 'none',
        'sputum_appearance': 'clear',
        'crp': 2.5,
        'crp_level': 2.5,
        'c_reactive_protein': 2.5,
        'wbc': 6.8,
        'wbc_count': 6.8,
        'white_blood_cell_count': 6.8,
        'neutrophils': 60.0,
        'lymphocytes': 32.0,
        'platelets': 260000,
        'procalcitonin': 0.05,
        'serum_lactate': 0.9,
        'bun': 12.0,
        'blood_urea_nitrogen': 12.0,
        'serum_creatinine': 0.8,
        'chest_xray_available': 'yes',
        'xray_available': 'yes',
        'image_quality': 'good',
        'xray_view': 'pa',
        'xray_findings': 'clear',
        'radiographic_findings': 'clear',
        'previous_pneumonia': 'no',
        'recent_respiratory_infection': 'no',
        'recent_hospitalization': 'no',
        'recent_antibiotic_use': 'no',
        'diabetes': 'no',
        'chronic_lung_disease': 'no',
        'chronic_heart_disease': 'no',
        'immunosuppression': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/pneumonia', data=pneu_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Pneumonia: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Asthma Module
asthma_payload = json.dumps({
    'features': {
        'age': 26,
        'wheezing_frequency': 'frequently',
        'episodes_of_breathlessness': 'daily',
        'nocturnal_awakenings': '3+ nights/week',
        'fev1_fvc_ratio': 61.8,
        'family_history_asthma': 'yes'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/asthma', data=asthma_payload, headers=headers)
asthma_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Asthma Regression Check: Result={asthma_res['predictionResult']}, Score={asthma_res['riskScore']}%, Level={asthma_res['riskLevel']}")

# 7. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL PNEUMONIA HYBRID MODULE TESTS PASSED PERFECTLY! ***\n')
