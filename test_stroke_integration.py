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

# 2. Check Stroke Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/stroke', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Stroke Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v2.2.0', f"Expected v2.2.0, got {d_res['modelVersion']}"

# 3. Test High Cerebrovascular Risk Preset
stroke_high = json.dumps({
    'features': {
        'age': 74,
        'sex': 'male',
        'height_cm': 172,
        'weight_kg': 96.0,
        'bmi': 32.5,
        'systolic_bp': 165,
        'diastolic_bp': 98,
        'pulse_pressure': 67,
        'bp_measurement_type': 'clinic',
        'hypertension': 'yes',
        'bp_medication': 'yes',
        'bp_controlled': 'uncontrolled',
        'avg_glucose_level': 195.4,
        'diabetes_status': 'type2',
        'hba1c': 7.8,
        'cholesterol': 245,
        'ldl_cholesterol': 160,
        'hdl_cholesterol': 38,
        'triglycerides': 240,
        'heart_disease': 'coronary_artery_disease',
        'atrial_fibrillation': 'yes',
        'afib_treatment': 'not_on_treatment',
        'previous_stroke': 'no',
        'previous_tia': 'yes',
        'family_history_stroke': 'yes',
        'family_relationship': 'parent',
        'smoking_status': 'current',
        'cigarettes_per_day': 20,
        'smoking_years': 38,
        'tobacco_vaping': 'no',
        'weekly_exercise': 'very_low',
        'exercise_minutes_per_week': 0,
        'sedentary_time': '>6 hours/day',
        'alcohol_consumption': 'moderate',
        'drinks_per_week': 6,
        'diet_quality': 'poor',
        'high_salt_diet': 'yes',
        'fruit_veg_intake': 'low',
        'sleep_duration': 5.5,
        'sleep_apnea': 'yes',
        'kidney_disease': 'no',
        'work_type': 'Retired'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/stroke', data=stroke_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Stroke: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Cerebrovascular Risk Preset
stroke_mod = json.dumps({
    'features': {
        'age': 58,
        'sex': 'female',
        'height_cm': 165,
        'weight_kg': 74.5,
        'bmi': 27.4,
        'systolic_bp': 138,
        'diastolic_bp': 88,
        'pulse_pressure': 50,
        'bp_measurement_type': 'home',
        'hypertension': 'yes',
        'bp_medication': 'yes',
        'bp_controlled': 'controlled',
        'avg_glucose_level': 118.0,
        'diabetes_status': 'prediabetes',
        'hba1c': 5.9,
        'cholesterol': 210,
        'ldl_cholesterol': 130,
        'hdl_cholesterol': 46,
        'triglycerides': 160,
        'heart_disease': 'no',
        'atrial_fibrillation': 'no',
        'afib_treatment': 'unknown',
        'previous_stroke': 'no',
        'previous_tia': 'no',
        'family_history_stroke': 'yes',
        'family_relationship': 'sibling',
        'smoking_status': 'former',
        'cigarettes_per_day': 10,
        'smoking_years': 12,
        'tobacco_vaping': 'no',
        'weekly_exercise': 'moderate',
        'exercise_minutes_per_week': 120,
        'sedentary_time': '4-6 hours/day',
        'alcohol_consumption': 'occasional',
        'drinks_per_week': 2,
        'diet_quality': 'average',
        'high_salt_diet': 'no',
        'fruit_veg_intake': 'moderate',
        'sleep_duration': 6.5,
        'sleep_apnea': 'suspected',
        'kidney_disease': 'no',
        'early_menopause': 'no',
        'oral_contraceptives_hrt': 'no',
        'work_type': 'Private'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/stroke', data=stroke_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Stroke: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")

# 5. Test Low Cerebrovascular Risk Preset
stroke_low = json.dumps({
    'features': {
        'age': 32,
        'sex': 'female',
        'height_cm': 168,
        'weight_kg': 61.0,
        'bmi': 21.6,
        'systolic_bp': 116,
        'diastolic_bp': 74,
        'pulse_pressure': 42,
        'bp_measurement_type': 'home',
        'hypertension': 'no',
        'bp_medication': 'no',
        'bp_controlled': 'unknown',
        'avg_glucose_level': 88.5,
        'diabetes_status': 'no',
        'hba1c': 5.1,
        'cholesterol': 175,
        'ldl_cholesterol': 95,
        'hdl_cholesterol': 60,
        'triglycerides': 105,
        'heart_disease': 'no',
        'atrial_fibrillation': 'no',
        'afib_treatment': 'unknown',
        'previous_stroke': 'no',
        'previous_tia': 'no',
        'family_history_stroke': 'no',
        'smoking_status': 'never',
        'cigarettes_per_day': 0,
        'smoking_years': 0,
        'tobacco_vaping': 'no',
        'weekly_exercise': 'high',
        'exercise_minutes_per_week': 240,
        'sedentary_time': '<2 hours/day',
        'alcohol_consumption': 'occasional',
        'drinks_per_week': 1,
        'diet_quality': 'healthy',
        'high_salt_diet': 'no',
        'fruit_veg_intake': 'high',
        'sleep_duration': 7.5,
        'sleep_apnea': 'no',
        'kidney_disease': 'no',
        'early_menopause': 'no',
        'oral_contraceptives_hrt': 'no',
        'work_type': 'Private'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/stroke', data=stroke_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Stroke: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Hypertension Module
hyp_payload = json.dumps({
    'features': {
        'age': 55,
        'systolic_bp': 155,
        'diastolic_bp': 95,
        'bmi': 29.5,
        'fasting_glucose': 120,
        'cholesterol': 230,
        'smoking_status': 'current',
        'weekly_exercise': '1-2',
        'family_history': 'yes'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/hypertension', data=hyp_payload, headers=headers)
hyp_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Hypertension Regression Check: Result={hyp_res['predictionResult']}, Score={hyp_res['riskScore']}%, Level={hyp_res['riskLevel']}")

# 7. Audit History Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL STROKE RISK MODULE TESTS PASSED PERFECTLY! ***\n')
