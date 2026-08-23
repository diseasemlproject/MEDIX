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

# 2. Check COPD Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/copd', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched COPD Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.2.0', f"Expected v1.2.0, got {d_res['modelVersion']}"

# 3. Test High Risk COPD Preset (GOLD Grade 2 COPD — HIGH AI Risk)
copd_high = json.dumps({
    'features': {
        'age': 66,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 172,
        'height': 172,
        'body_weight': 68.0,
        'weight_kg': 68.0,
        'weight': 68.0,
        'bmi': 23.0,
        'smoking_status': 'current',
        'cigarettes_per_day': 25,
        'years_smoked': 36,
        'smoking_pack_years': 45.0,
        'tobacco_pack_years': 45.0,
        'pack_years': 45.0,
        'secondhand_smoke': 'frequent',
        'biomass_smoke': 'no',
        'occupational_exposure': 'mining_silica',
        'mmrc_dyspnea_grade': '3',
        'mmrc': '3',
        'cat_score': 24,
        'chronic_cough': 'yes',
        'cough_frequency': 'daily',
        'sputum_production': 'daily',
        'sputum_amount': 'moderate',
        'sputum_appearance': 'yellow',
        'wheezing': 'frequent',
        'chest_tightness': 'yes',
        'exercise_limitation': 'severe',
        'breathlessness_at_rest': 'no',
        'spirometry_available': 'yes',
        'pre_fev1': 1.30,
        'pre_fvc': 2.50,
        'pre_fev1_fvc_ratio': 52.0,
        'post_fev1': 1.45,
        'post_fvc': 2.65,
        'post_fev1_fvc_ratio': 54.7,
        'fev1_fvc_ratio': 54.7,
        'fev1_percent_predicted': 44.0,
        'post_fev1_predicted': 44.0,
        'exacerbations_12m': 2,
        'previous_exacerbations': 2,
        'moderate_exacerbations': 1,
        'severe_exacerbations': 1,
        'copd_hospitalization': 'yes',
        'ed_visit': 'yes',
        'steroid_treatment': 'yes',
        'antibiotic_treatment': 'yes',
        'resting_spo2': 93.0,
        'spo2': 93.0,
        'blood_eosinophils': 280,
        'current_copd_medication': ['laba', 'ics'],
        'rescue_inhaler_use': 'daily',
        'ltot_oxygen': 'no',
        'niv_support': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/copd', data=copd_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk COPD: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk COPD Preset (Moderate Symptom / Lower Exacerbation Profile)
copd_mod = json.dumps({
    'features': {
        'age': 58,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 160,
        'height': 160,
        'body_weight': 62.0,
        'weight_kg': 62.0,
        'weight': 62.0,
        'bmi': 24.2,
        'smoking_status': 'former',
        'cigarettes_per_day': 15,
        'years_smoked': 24,
        'smoking_pack_years': 18.0,
        'tobacco_pack_years': 18.0,
        'pack_years': 18.0,
        'secondhand_smoke': 'occasional',
        'biomass_smoke': 'no',
        'occupational_exposure': 'none',
        'mmrc_dyspnea_grade': '1',
        'mmrc': '1',
        'cat_score': 12,
        'chronic_cough': 'yes',
        'cough_frequency': 'occasionally',
        'sputum_production': 'occasional',
        'sputum_amount': 'small',
        'sputum_appearance': 'clear',
        'wheezing': 'occasional',
        'chest_tightness': 'no',
        'exercise_limitation': 'mild',
        'breathlessness_at_rest': 'no',
        'spirometry_available': 'yes',
        'pre_fev1': 1.95,
        'pre_fvc': 3.10,
        'pre_fev1_fvc_ratio': 62.9,
        'post_fev1': 2.10,
        'post_fvc': 3.20,
        'post_fev1_fvc_ratio': 65.6,
        'fev1_fvc_ratio': 65.6,
        'fev1_percent_predicted': 68.0,
        'post_fev1_predicted': 68.0,
        'exacerbations_12m': 0,
        'previous_exacerbations': 0,
        'moderate_exacerbations': 0,
        'severe_exacerbations': 0,
        'copd_hospitalization': 'no',
        'ed_visit': 'no',
        'steroid_treatment': 'no',
        'antibiotic_treatment': 'no',
        'resting_spo2': 96.0,
        'spo2': 96.0,
        'blood_eosinophils': 140,
        'current_copd_medication': ['lama'],
        'rescue_inhaler_use': 'weekly',
        'ltot_oxygen': 'no',
        'niv_support': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/copd', data=copd_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk COPD: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk COPD Preset (Normal Lung Function Profile)
copd_low = json.dumps({
    'features': {
        'age': 30,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 168,
        'height': 168,
        'body_weight': 58.0,
        'weight_kg': 58.0,
        'weight': 58.0,
        'bmi': 20.5,
        'smoking_status': 'never',
        'cigarettes_per_day': 0,
        'years_smoked': 0,
        'smoking_pack_years': 0.0,
        'tobacco_pack_years': 0.0,
        'pack_years': 0.0,
        'secondhand_smoke': 'no',
        'biomass_smoke': 'no',
        'occupational_exposure': 'none',
        'mmrc_dyspnea_grade': '0',
        'mmrc': '0',
        'cat_score': 3,
        'chronic_cough': 'no',
        'cough_frequency': 'rarely',
        'sputum_production': 'none',
        'sputum_amount': 'none',
        'sputum_appearance': 'clear',
        'wheezing': 'no',
        'chest_tightness': 'no',
        'exercise_limitation': 'none',
        'breathlessness_at_rest': 'no',
        'spirometry_available': 'yes',
        'pre_fev1': 3.40,
        'pre_fvc': 4.10,
        'pre_fev1_fvc_ratio': 82.9,
        'post_fev1': 3.50,
        'post_fvc': 4.20,
        'post_fev1_fvc_ratio': 83.3,
        'fev1_fvc_ratio': 83.3,
        'fev1_percent_predicted': 98.0,
        'post_fev1_predicted': 98.0,
        'exacerbations_12m': 0,
        'previous_exacerbations': 0,
        'moderate_exacerbations': 0,
        'severe_exacerbations': 0,
        'copd_hospitalization': 'no',
        'ed_visit': 'no',
        'steroid_treatment': 'no',
        'antibiotic_treatment': 'no',
        'resting_spo2': 99.0,
        'spo2': 99.0,
        'blood_eosinophils': 80,
        'current_copd_medication': ['none'],
        'rescue_inhaler_use': 'never',
        'ltot_oxygen': 'no',
        'niv_support': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/copd', data=copd_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk COPD: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: TB & Pneumonia Modules
tb_payload = json.dumps({
    'features': {
        'cough_duration_weeks': 5.0,
        'hemoptysis': 'yes',
        'night_sweats': 'yes',
        'weight_loss': 'yes',
        'fever': 'yes',
        'contact_history': 'yes',
        'xray_findings': 'apical_cavitation'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/tb', data=tb_payload, headers=headers)
tb_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. TB Regression Check: Result={tb_res['predictionResult']}, Score={tb_res['riskScore']}%, Level={tb_res['riskLevel']}")
assert tb_res['riskLevel'] == 'HIGH', f"Expected TB HIGH, got {tb_res['riskLevel']}"

# 7. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL COPD SPIROMETRIC & CLINICAL ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
