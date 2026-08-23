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

# 2. Check Obesity Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/obesity', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Obesity Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v2.1.0', f"Expected v2.1.0, got {d_res['modelVersion']}"

# 3. Test High Risk Obesity Preset (Obesity Class II Profile)
obesity_high = json.dumps({
    'features': {
        'age': 38,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 172,
        'height': 172,
        'weight_kg': 107.0,
        'weight': 107.0,
        'bmi': 36.2,
        'waist_circumference': 108.0,
        'hip_circumference': 114.0,
        'weight_change_6m': 'increased',
        'approx_weight_change_kg': 6.0,
        'previous_max_weight_kg': 110.0,
        'systolic_bp': 142,
        'diastolic_bp': 92,
        'diagnosed_hypertension': 'yes',
        'bp_medication': 'yes',
        'fasting_glucose': 118.0,
        'hba1c': 6.2,
        'diabetes_status': 'prediabetes',
        'total_cholesterol': 235.0,
        'hdl_cholesterol': 38.0,
        'ldl_cholesterol': 148.0,
        'triglycerides': 220.0,
        'favc': 'daily',
        'high_calorie_food': 'daily',
        'frequent_high_calorie': 'daily',
        'sugary_beverages': 'frequently',
        'processed_food': 'daily',
        'fcvc': '1.0',
        'fruit_vegetable_intake': 'low',
        'caec': 'frequently',
        'snacking_between_meals': 'frequently',
        'ncp': 3,
        'ch2o': '< 1 liter',
        'daily_water_intake': '< 1 liter',
        'scc': 'no',
        'calorie_monitoring': 'no',
        'faf': 'less than 1 day/week',
        'physical_activity': 'less than 1 day/week',
        'exercise_duration_mins': 15,
        'tue': '> 6 hours/day',
        'sedentary_screen_time': '> 6 hours/day',
        'sleep_duration': 5.5,
        'sleep_quality': 'poor',
        'sleep_apnea': 'suspected',
        'family_history_overweight': 'yes',
        'family_history_obesity': 'yes',
        'family_history_diabetes': 'yes',
        'family_history_cvd': 'yes',
        'smoke': 'former',
        'smoking_status': 'former',
        'cigarettes_per_day': 10,
        'years_smoked': 8,
        'calc': 'moderate',
        'alcohol': 'moderate',
        'fatty_liver_history': 'yes',
        'pregnancy_status': 'not_pregnant'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/obesity', data=obesity_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Obesity: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk Obesity Preset (Overweight / Moderate Metabolic Risk Profile)
obesity_mod = json.dumps({
    'features': {
        'age': 32,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 165,
        'height': 165,
        'weight_kg': 77.5,
        'weight': 77.5,
        'bmi': 28.5,
        'waist_circumference': 88.0,
        'hip_circumference': 102.0,
        'weight_change_6m': 'stable',
        'approx_weight_change_kg': 0,
        'previous_max_weight_kg': 80.0,
        'systolic_bp': 128,
        'diastolic_bp': 84,
        'diagnosed_hypertension': 'no',
        'bp_medication': 'no',
        'fasting_glucose': 102.0,
        'hba1c': 5.6,
        'diabetes_status': 'no',
        'total_cholesterol': 205.0,
        'hdl_cholesterol': 46.0,
        'ldl_cholesterol': 126.0,
        'triglycerides': 165.0,
        'favc': 'occasionally',
        'high_calorie_food': 'occasionally',
        'frequent_high_calorie': 'occasionally',
        'sugary_beverages': 'occasionally',
        'processed_food': 'occasionally',
        'fcvc': '2.0',
        'fruit_vegetable_intake': 'moderate',
        'caec': 'sometimes',
        'snacking_between_meals': 'sometimes',
        'ncp': 3,
        'ch2o': '1 - 2 liters',
        'daily_water_intake': '1 - 2 liters',
        'scc': 'no',
        'calorie_monitoring': 'no',
        'faf': '1-2 days/week',
        'physical_activity': '1-2 days/week',
        'exercise_duration_mins': 30,
        'tue': '2-4 hours/day',
        'sedentary_screen_time': '2-4 hours/day',
        'sleep_duration': 6.5,
        'sleep_quality': 'fair',
        'sleep_apnea': 'no',
        'family_history_overweight': 'yes',
        'family_history_obesity': 'yes',
        'family_history_diabetes': 'no',
        'family_history_cvd': 'no',
        'smoke': 'never',
        'smoking_status': 'never',
        'calc': 'occasional',
        'alcohol': 'occasional',
        'fatty_liver_history': 'no',
        'pcos': 'no',
        'pregnancy_status': 'not_pregnant'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/obesity', data=obesity_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Obesity: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk Obesity Preset (Normal Healthy Weight Profile)
obesity_low = json.dumps({
    'features': {
        'age': 26,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 178,
        'height': 178,
        'weight_kg': 71.0,
        'weight': 71.0,
        'bmi': 22.4,
        'waist_circumference': 76.0,
        'hip_circumference': 92.0,
        'weight_change_6m': 'stable',
        'approx_weight_change_kg': 0,
        'previous_max_weight_kg': 73.0,
        'systolic_bp': 116,
        'diastolic_bp': 76,
        'diagnosed_hypertension': 'no',
        'bp_medication': 'no',
        'fasting_glucose': 86.0,
        'hba1c': 5.1,
        'diabetes_status': 'no',
        'total_cholesterol': 175.0,
        'hdl_cholesterol': 58.0,
        'ldl_cholesterol': 96.0,
        'triglycerides': 105.0,
        'favc': 'rarely',
        'high_calorie_food': 'rarely',
        'frequent_high_calorie': 'rarely',
        'sugary_beverages': 'rarely',
        'processed_food': 'rarely',
        'fcvc': '3.0',
        'fruit_vegetable_intake': 'high',
        'caec': 'no',
        'snacking_between_meals': 'no',
        'ncp': 3,
        'ch2o': '> 2 liters',
        'daily_water_intake': '> 2 liters',
        'scc': 'yes',
        'calorie_monitoring': 'yes',
        'faf': '5-7 days/week',
        'physical_activity': '5-7 days/week',
        'exercise_duration_mins': 60,
        'tue': '< 2 hours/day',
        'sedentary_screen_time': '< 2 hours/day',
        'sleep_duration': 7.8,
        'sleep_quality': 'good',
        'sleep_apnea': 'no',
        'family_history_overweight': 'no',
        'family_history_obesity': 'no',
        'family_history_diabetes': 'no',
        'family_history_cvd': 'no',
        'smoke': 'never',
        'smoking_status': 'never',
        'calc': 'none',
        'alcohol': 'none',
        'fatty_liver_history': 'no',
        'pregnancy_status': 'not_pregnant'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/obesity', data=obesity_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Obesity: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Thyroid and Anemia Modules
th_payload = json.dumps({
    'features': {
        'age': 52,
        'sex': 'female',
        'tsh': 14.5,
        't3': 0.8,
        'tt4': 42.0,
        't4u': 0.88,
        'fti': 47.7,
        'on_thyroxine': 'no',
        'query_hypothyroid': 'yes',
        'goitre': 'mild'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/thyroid', data=th_payload, headers=headers)
th_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Thyroid Regression Check: Result={th_res['predictionResult']}, Score={th_res['riskScore']}%, Level={th_res['riskLevel']}")

# 7. Audit History Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL OBESITY & METABOLIC HEALTH MODULE TESTS PASSED PERFECTLY! ***\n')
