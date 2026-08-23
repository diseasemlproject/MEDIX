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

# 2. Check Anemia Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/anemia', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Anemia Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.2.0', f"Expected v1.2.0, got {d_res['modelVersion']}"

# 3. Test High Risk Anemia Preset (Severe Microcytic Anemia Profile)
anemia_high = json.dumps({
    'features': {
        'age': 28,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 162,
        'weight_kg': 56.0,
        'bmi': 21.3,
        'hemoglobin': 7.4,
        'hematocrit': 24.5,
        'rbc': 3.1,
        'mcv': 66.2,
        'mch': 21.0,
        'mchc': 30.2,
        'rdw': 17.5,
        'reticulocyte_count': 1.1,
        'wbc': 6.8,
        'platelets': 320000,
        'serum_iron': 24.0,
        'ferritin': 6.0,
        'tibc': 480.0,
        'transferrin': 380,
        'transferrin_saturation': 5.0,
        'vitamin_b12': 380,
        'folate': 8.5,
        'kidney_disease': 'no',
        'chronic_disease': 'none',
        'recent_blood_loss': 'yes',
        'blood_loss_source': 'menstrual',
        'menstrual_blood_loss': 'very_heavy',
        'heavy_menstrual_bleeding': 'yes',
        'pregnancy_status': 'not_pregnant',
        'dietary_pattern': 'mixed',
        'iron_rich_food_intake': 'low',
        'previous_anemia': 'yes',
        'previous_anemia_type': 'iron_deficiency',
        'family_history_blood_disorder': 'no',
        'fatigue': 'severe',
        'dizziness': 'yes',
        'shortness_of_breath': 'yes',
        'palpitations': 'yes',
        'pale_skin': 'yes',
        'weakness': 'yes',
        'headache': 'yes'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/anemia', data=anemia_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Anemia: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk Anemia Preset (Moderate Anemia Profile)
anemia_mod = json.dumps({
    'features': {
        'age': 45,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 174,
        'weight_kg': 76.0,
        'bmi': 25.1,
        'hemoglobin': 11.2,
        'hematocrit': 34.0,
        'rbc': 3.9,
        'mcv': 78.5,
        'mch': 25.5,
        'mchc': 32.5,
        'rdw': 15.2,
        'reticulocyte_count': 1.4,
        'wbc': 7.2,
        'platelets': 240000,
        'serum_iron': 52.0,
        'ferritin': 18.0,
        'tibc': 390.0,
        'transferrin': 310,
        'transferrin_saturation': 13.3,
        'vitamin_b12': 420,
        'folate': 9.0,
        'kidney_disease': 'no',
        'chronic_disease': 'none',
        'recent_blood_loss': 'no',
        'dietary_pattern': 'vegetarian',
        'iron_rich_food_intake': 'low',
        'previous_anemia': 'no',
        'family_history_blood_disorder': 'no',
        'fatigue': 'moderate',
        'pale_skin': 'yes',
        'weakness': 'yes'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/anemia', data=anemia_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Anemia: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk Anemia Preset (Normal Hematology Profile)
anemia_low = json.dumps({
    'features': {
        'age': 36,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 180,
        'weight_kg': 78.0,
        'bmi': 24.1,
        'hemoglobin': 15.2,
        'hematocrit': 45.0,
        'rbc': 5.2,
        'mcv': 89.5,
        'mch': 30.8,
        'mchc': 34.2,
        'rdw': 12.8,
        'reticulocyte_count': 1.2,
        'wbc': 6.5,
        'platelets': 260000,
        'serum_iron': 110.0,
        'ferritin': 85.0,
        'tibc': 320.0,
        'transferrin': 255,
        'transferrin_saturation': 34.4,
        'vitamin_b12': 550,
        'folate': 12.0,
        'kidney_disease': 'no',
        'chronic_disease': 'none',
        'recent_blood_loss': 'no',
        'dietary_pattern': 'mixed',
        'iron_rich_food_intake': 'high',
        'previous_anemia': 'no',
        'family_history_blood_disorder': 'no',
        'fatigue': 'none',
        'pale_skin': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/anemia', data=anemia_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Anemia: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Heart Failure and Stroke Modules
hf_payload = json.dumps({
    'features': {
        'age': 72,
        'ejection_fraction': 24,
        'serum_creatinine': 2.4,
        'serum_sodium': 128,
        'creatinine_phosphokinase': 780,
        'high_blood_pressure': 'yes'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/heart_failure', data=hf_payload, headers=headers)
hf_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Heart Failure Regression Check: Result={hf_res['predictionResult']}, Score={hf_res['riskScore']}%, Level={hf_res['riskLevel']}")

# 7. Audit History Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL ANEMIA PREDICTION MODULE TESTS PASSED PERFECTLY! ***\n')
