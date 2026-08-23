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

# 2. Check TB Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/tb', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched TB Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.4.0', f"Expected v1.4.0, got {d_res['modelVersion']}"

# 3. Test High Risk TB Preset (Active Pulmonary TB Presentation)
tb_high = json.dumps({
    'features': {
        'age': 42,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 170,
        'height': 170,
        'body_weight': 52.0,
        'weight_kg': 52.0,
        'weight': 52.0,
        'previous_weight_kg': 60.0,
        'percentage_weight_loss': 13.3,
        'bmi': 18.0,
        'cough_duration_weeks': 5.0,
        'cough_duration': '5.0',
        'cough_type': 'productive',
        'sputum_production': 'yes',
        'sputum_amount': 'large',
        'sputum_appearance': 'blood_stained',
        'hemoptysis': 'blood present in sputum',
        'fever': 'evening-predominant fever',
        'low_grade_fever': 'yes',
        'max_temperature': 38.6,
        'fever_duration_days': 21,
        'night_sweats': 'drenching / requires changing clothes',
        'weight_loss': '>10%',
        'unintentional_weight_loss': '>10%',
        'fatigue': 'severe',
        'loss_of_appetite': 'yes',
        'general_weakness': 'yes',
        'chest_pain': 'yes',
        'shortness_of_breath': 'moderate',
        'contact_history': 'household contact',
        'close_contact': 'household contact',
        'contact_type': 'household',
        'last_known_exposure': '1-3 months',
        'previous_tb_diagnosis': 'never',
        'currently_on_tb_treatment': 'no',
        'hiv_status': 'negative',
        'immunosuppression': 'no',
        'diabetes': 'no',
        'nutritional_status': 'underweight',
        'smoking_status': 'former',
        'alcohol_use': 'occasional',
        'occupational_exposure': 'none',
        'crowded_environment': 'yes',
        'exposure_setting': 'higher_burden',
        'sputum_sample_available': 'yes',
        'xpert_result': 'mtb_detected',
        'molecular_test': 'positive',
        'rifampicin_resistance': 'not_detected',
        'afb_smear': 'positive',
        'mycobacterial_culture': 'pending',
        'chest_xray_available': 'yes',
        'xray_available': 'yes',
        'image_quality': 'good',
        'xray_view': 'pa',
        'xray_findings': 'apical_cavitation',
        'radiographic_findings': 'apical_cavitation'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/tb', data=tb_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk TB: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk TB Preset (Suspected Pulmonary TB)
tb_mod = json.dumps({
    'features': {
        'age': 35,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 162,
        'height': 162,
        'body_weight': 56.0,
        'weight_kg': 56.0,
        'weight': 56.0,
        'previous_weight_kg': 58.0,
        'percentage_weight_loss': 3.4,
        'bmi': 21.3,
        'cough_duration_weeks': 2.5,
        'cough_duration': '2.5',
        'cough_type': 'productive',
        'sputum_production': 'yes',
        'sputum_amount': 'small',
        'sputum_appearance': 'yellow',
        'hemoptysis': 'no',
        'fever': 'occasional fever',
        'low_grade_fever': 'yes',
        'max_temperature': 37.8,
        'fever_duration_days': 10,
        'night_sweats': 'frequent',
        'weight_loss': '<5%',
        'unintentional_weight_loss': '<5%',
        'fatigue': 'moderate',
        'loss_of_appetite': 'no',
        'general_weakness': 'no',
        'chest_pain': 'no',
        'shortness_of_breath': 'mild',
        'contact_history': 'workplace contact',
        'close_contact': 'workplace contact',
        'contact_type': 'workplace',
        'last_known_exposure': '3-6 months',
        'previous_tb_diagnosis': 'never',
        'currently_on_tb_treatment': 'no',
        'hiv_status': 'negative',
        'immunosuppression': 'no',
        'diabetes': 'no',
        'nutritional_status': 'normal',
        'smoking_status': 'never',
        'alcohol_use': 'none',
        'occupational_exposure': 'none',
        'crowded_environment': 'no',
        'exposure_setting': 'low_exposure',
        'sputum_sample_available': 'yes',
        'xpert_result': 'pending',
        'molecular_test': 'pending',
        'rifampicin_resistance': 'not_tested',
        'afb_smear': 'pending',
        'mycobacterial_culture': 'not_performed',
        'chest_xray_available': 'yes',
        'xray_available': 'yes',
        'image_quality': 'good',
        'xray_view': 'pa',
        'xray_findings': 'patchy_infiltrate',
        'radiographic_findings': 'patchy_infiltrate'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/tb', data=tb_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk TB: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk TB Preset (Low-Risk Respiratory Profile)
tb_low = json.dumps({
    'features': {
        'age': 28,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 176,
        'height': 176,
        'body_weight': 72.0,
        'weight_kg': 72.0,
        'weight': 72.0,
        'previous_weight_kg': 72.0,
        'percentage_weight_loss': 0.0,
        'bmi': 23.2,
        'cough_duration_weeks': 0.5,
        'cough_duration': '0.5',
        'cough_type': 'dry',
        'sputum_production': 'no',
        'sputum_amount': 'none',
        'sputum_appearance': 'clear',
        'hemoptysis': 'no',
        'fever': 'no',
        'low_grade_fever': 'no',
        'max_temperature': 36.7,
        'fever_duration_days': 0,
        'night_sweats': 'none',
        'weight_loss': 'none',
        'unintentional_weight_loss': 'none',
        'fatigue': 'none',
        'loss_of_appetite': 'no',
        'general_weakness': 'no',
        'chest_pain': 'no',
        'shortness_of_breath': 'no',
        'contact_history': 'no known contact',
        'close_contact': 'no known contact',
        'contact_type': 'none',
        'last_known_exposure': 'unknown',
        'previous_tb_diagnosis': 'never',
        'currently_on_tb_treatment': 'no',
        'hiv_status': 'negative',
        'immunosuppression': 'no',
        'diabetes': 'no',
        'nutritional_status': 'normal',
        'smoking_status': 'never',
        'alcohol_use': 'none',
        'occupational_exposure': 'none',
        'crowded_environment': 'no',
        'exposure_setting': 'low_exposure',
        'sputum_sample_available': 'no',
        'xpert_result': 'not_performed',
        'molecular_test': 'not_performed',
        'rifampicin_resistance': 'not_tested',
        'afb_smear': 'not_performed',
        'mycobacterial_culture': 'not_performed',
        'chest_xray_available': 'yes',
        'xray_available': 'yes',
        'image_quality': 'good',
        'xray_view': 'pa',
        'xray_findings': 'clear',
        'radiographic_findings': 'clear'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/tb', data=tb_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk TB: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Pneumonia Module
pneu_payload = json.dumps({
    'features': {
        'fever_temp': 39.2,
        'spo2': 89.0,
        'respiratory_rate': 28,
        'cough_severity': 'severe',
        'crp': 85.0,
        'wbc': 17.5
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/pneumonia', data=pneu_payload, headers=headers)
pneu_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Pneumonia Regression Check: Result={pneu_res['predictionResult']}, Score={pneu_res['riskScore']}%, Level={pneu_res['riskLevel']}")
assert pneu_res['riskLevel'] == 'HIGH', f"Expected Pneumonia HIGH, got {pneu_res['riskLevel']}"

# 7. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL TUBERCULOSIS (TB) MULTI-MODAL MODULE TESTS PASSED PERFECTLY! ***\n')
