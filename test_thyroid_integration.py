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

# 2. Check Thyroid Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/thyroid', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Thyroid Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.4.0', f"Expected v1.4.0, got {d_res['modelVersion']}"

# 3. Test High Risk Thyroid Preset (Primary Hypothyroidism Profile)
thyroid_high = json.dumps({
    'features': {
        'age': 52,
        'sex': 'female',
        'gender': 'female',
        'height_cm': 162,
        'weight_kg': 74.0,
        'bmi': 28.2,
        'tsh': 14.5,
        't3': 0.8,
        'tt4': 42.0,
        't4': 42.0,
        'free_t4': 0.6,
        't4u': 0.88,
        'fti': 47.7,
        'anti_tpo': 'positive',
        'anti_tpo_value': 380,
        'anti_tg': 'positive',
        'on_thyroxine': 'no',
        'currently_on_thyroxine': 'no',
        'treatment_duration': 'none',
        'treatment_adherence': 'none',
        'goitre': 'mild',
        'enlarged_goitre': 'mild',
        'thyroid_nodule': 'no',
        'ultrasound_findings': 'heterogeneous',
        'previous_thyroid_disease': 'no',
        'previous_thyroid_surgery': 'no',
        'radioactive_iodine_treatment': 'no',
        'query_hypothyroid': 'yes',
        'fatigue': 'severe',
        'unexplained_weight_gain': 'yes',
        'cold_intolerance': 'yes',
        'constipation': 'yes',
        'dry_skin': 'yes',
        'hair_thinning': 'yes',
        'muscle_weakness_cramps': 'yes',
        'low_energy_sleepiness': 'yes',
        'difficulty_concentrating': 'yes',
        'menstrual_changes': 'yes',
        'family_history_thyroid': 'yes',
        'family_thyroid_condition': 'hashimoto',
        'family_history_autoimmune': 'yes',
        'pregnancy_status': 'not_pregnant',
        'relevant_medications': 'none',
        'iodine_nutritional_risk': 'no_concern',
        'systolic_bp': 138,
        'diastolic_bp': 88,
        'heart_rate': 58,
        'total_cholesterol': 245
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/thyroid', data=thyroid_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Thyroid: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk Thyroid Preset (Borderline Thyroid Profile)
thyroid_mod = json.dumps({
    'features': {
        'age': 46,
        'sex': 'female',
        'gender': 'female',
        'height_cm': 166,
        'weight_kg': 68.0,
        'bmi': 24.7,
        'tsh': 5.8,
        't3': 1.3,
        'tt4': 68.0,
        't4': 68.0,
        'free_t4': 0.9,
        't4u': 0.94,
        'fti': 72.3,
        'anti_tpo': 'positive',
        'anti_tpo_value': 120,
        'anti_tg': 'unknown',
        'on_thyroxine': 'no',
        'currently_on_thyroxine': 'no',
        'treatment_duration': 'none',
        'treatment_adherence': 'none',
        'goitre': 'no',
        'enlarged_goitre': 'no',
        'thyroid_nodule': 'no',
        'ultrasound_findings': 'normal',
        'previous_thyroid_disease': 'no',
        'previous_thyroid_surgery': 'no',
        'radioactive_iodine_treatment': 'no',
        'query_hypothyroid': 'yes',
        'fatigue': 'mild',
        'unexplained_weight_gain': 'yes',
        'cold_intolerance': 'no',
        'constipation': 'no',
        'dry_skin': 'yes',
        'hair_thinning': 'no',
        'muscle_weakness_cramps': 'no',
        'low_energy_sleepiness': 'mild',
        'difficulty_concentrating': 'no',
        'menstrual_changes': 'no',
        'family_history_thyroid': 'no',
        'family_history_autoimmune': 'no',
        'pregnancy_status': 'not_pregnant',
        'relevant_medications': 'none',
        'iodine_nutritional_risk': 'no_concern',
        'systolic_bp': 124,
        'diastolic_bp': 78,
        'heart_rate': 66,
        'total_cholesterol': 205
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/thyroid', data=thyroid_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Thyroid: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk Thyroid Preset (Euthyroid Normal Profile)
thyroid_low = json.dumps({
    'features': {
        'age': 34,
        'sex': 'male',
        'gender': 'male',
        'height_cm': 178,
        'weight_kg': 75.0,
        'bmi': 23.7,
        'tsh': 1.85,
        't3': 1.9,
        'tt4': 105.0,
        't4': 105.0,
        'free_t4': 1.3,
        't4u': 0.97,
        'fti': 108.2,
        'anti_tpo': 'negative',
        'anti_tpo_value': 12,
        'anti_tg': 'negative',
        'on_thyroxine': 'no',
        'currently_on_thyroxine': 'no',
        'treatment_duration': 'none',
        'treatment_adherence': 'none',
        'goitre': 'no',
        'enlarged_goitre': 'no',
        'thyroid_nodule': 'no',
        'ultrasound_findings': 'normal',
        'previous_thyroid_disease': 'no',
        'previous_thyroid_surgery': 'no',
        'radioactive_iodine_treatment': 'no',
        'query_hypothyroid': 'no',
        'fatigue': 'none',
        'unexplained_weight_gain': 'no',
        'cold_intolerance': 'no',
        'constipation': 'no',
        'dry_skin': 'no',
        'hair_thinning': 'no',
        'muscle_weakness_cramps': 'no',
        'low_energy_sleepiness': 'none',
        'difficulty_concentrating': 'no',
        'menstrual_changes': 'no',
        'family_history_thyroid': 'no',
        'family_history_autoimmune': 'no',
        'pregnancy_status': 'not_pregnant',
        'relevant_medications': 'none',
        'iodine_nutritional_risk': 'no_concern',
        'systolic_bp': 118,
        'diastolic_bp': 76,
        'heart_rate': 72,
        'total_cholesterol': 175
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/thyroid', data=thyroid_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Thyroid: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Anemia and Heart Failure Modules
anemia_payload = json.dumps({
    'features': {
        'age': 28,
        'gender': 'female',
        'hemoglobin': 7.4,
        'hematocrit': 24.5,
        'rbc': 3.1,
        'mcv': 66.2,
        'mch': 21.0,
        'mchc': 30.2,
        'serum_iron': 24.0
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/anemia', data=anemia_payload, headers=headers)
anemia_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Anemia Regression Check: Result={anemia_res['predictionResult']}, Score={anemia_res['riskScore']}%, Level={anemia_res['riskLevel']}")

# 7. Audit History Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL THYROID PREDICTION MODULE TESTS PASSED PERFECTLY! ***\n')
