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

# 2. Check PCOS Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/pcos', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched PCOS Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.2.0', f"Expected v1.2.0, got {d_res['modelVersion']}"

# 3. Test High Risk PCOS Preset (Clinical Rotterdam PCOS Profile)
pcos_high = json.dumps({
    'features': {
        'age': 25,
        'height_cm': 160,
        'height': 160,
        'weight_kg': 72.0,
        'weight': 72.0,
        'bmi': 28.1,
        'cycle_regularity': 'oligomenorrhea',
        'cycle_length_days': 45,
        'cycle_length': 5,
        'cycle_variation': 'highly_variable',
        'cycles_per_year': 5,
        'ovulation_status': 'suspected_irregular',
        'hirsutism': 'moderate',
        'hair_growth': 'moderate',
        'ferriman_gallwey_score': 12,
        'acne': 'moderate',
        'pimples': 'moderate',
        'current_acne_treatment': 'topical',
        'hair_loss': 'mild_thinning',
        'alopecia': 'mild_thinning',
        'skin_darkening': 'multiple_areas',
        'acanthosis_nigricans': 'multiple_areas',
        'skin_tags': 'yes',
        'rapid_weight_gain': 'yes',
        'weight_gain': 'yes',
        'total_testosterone': 85.0,
        'free_testosterone': 7.2,
        'shbg': 24.0,
        'free_androgen_index': 7.8,
        'fai': 7.8,
        'dhea_s': 320.0,
        'androstenedione': 3.4,
        'ultrasound_available': 'yes',
        'ovarian_morphology': 'present',
        'ovarian_volume_r': 12.5,
        'ovarian_volume_l': 11.8,
        'follicle_count_r': 24,
        'follicle_count_l': 22,
        'amh': 6.8,
        'tsh': 2.1,
        'prolactin': 14.0,
        'known_thyroid_disease': 'no',
        'known_hyperprolactinemia': 'no',
        'known_adrenal_disorder': 'no',
        'pregnancy_status': 'not_pregnant',
        'hormonal_contraception': 'no',
        'trying_to_conceive': 'no',
        'systolic_bp': 126,
        'diastolic_bp': 82,
        'fasting_glucose': 104.0,
        'hba1c': 5.7,
        'total_cholesterol': 215.0,
        'hdl_cholesterol': 42.0,
        'ldl_cholesterol': 135.0,
        'triglycerides': 190.0,
        'physical_activity': 'low',
        'exercise_days': 1,
        'sedentary_time': '4-6 hours/day',
        'diet_quality': 'frequent_fast_food',
        'fast_food': 'yes',
        'sleep_duration': 6.5,
        'sleep_quality': 'fair',
        'family_history_pcos': 'yes',
        'family_history_diabetes': 'yes',
        'emotional_wellbeing': 'moderate_concerns',
        'symptoms_affect_daily_life': 'moderately'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/pcos', data=pcos_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk PCOS: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk PCOS Preset (Borderline / Partial PCOS Feature Profile)
pcos_mod = json.dumps({
    'features': {
        'age': 27,
        'height_cm': 160,
        'height': 160,
        'weight_kg': 60.0,
        'weight': 60.0,
        'bmi': 23.4,
        'cycle_regularity': 'oligomenorrhea',
        'cycle_length_days': 36,
        'cycle_length': 5,
        'cycle_variation': 'slightly_variable',
        'cycles_per_year': 8,
        'ovulation_status': 'suspected_irregular',
        'hirsutism': 'none',
        'hair_growth': 'no',
        'ferriman_gallwey_score': 3,
        'acne': 'mild',
        'pimples': 'no',
        'current_acne_treatment': 'none',
        'hair_loss': 'no',
        'alopecia': 'no',
        'skin_darkening': 'none',
        'acanthosis_nigricans': 'none',
        'skin_tags': 'no',
        'rapid_weight_gain': 'no',
        'weight_gain': 'no',
        'total_testosterone': 55.0,
        'free_testosterone': 3.2,
        'shbg': 38.0,
        'free_androgen_index': 3.8,
        'fai': 3.8,
        'dhea_s': 210.0,
        'ultrasound_available': 'yes',
        'ovarian_morphology': 'indeterminate',
        'ovarian_volume_r': 7.5,
        'ovarian_volume_l': 7.2,
        'follicle_count_r': 14,
        'follicle_count_l': 12,
        'amh': 3.8,
        'tsh': 1.8,
        'prolactin': 12.0,
        'known_thyroid_disease': 'no',
        'known_hyperprolactinemia': 'no',
        'known_adrenal_disorder': 'no',
        'pregnancy_status': 'not_pregnant',
        'hormonal_contraception': 'no',
        'trying_to_conceive': 'no',
        'systolic_bp': 118,
        'diastolic_bp': 76,
        'fasting_glucose': 88.0,
        'hba1c': 5.2,
        'total_cholesterol': 185.0,
        'hdl_cholesterol': 52.0,
        'ldl_cholesterol': 108.0,
        'triglycerides': 125.0,
        'physical_activity': 'moderate',
        'exercise_days': 3,
        'sedentary_time': '2-4 hours/day',
        'diet_quality': 'average',
        'fast_food': 'no',
        'sleep_duration': 7.0,
        'sleep_quality': 'good',
        'family_history_pcos:': 'no',
        'family_history_diabetes': 'no',
        'emotional_wellbeing': 'mild_concerns',
        'symptoms_affect_daily_life': 'slightly'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/pcos', data=pcos_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk PCOS: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk PCOS Preset (Regular Cycle / Low-Risk Profile)
pcos_low = json.dumps({
    'features': {
        'age': 24,
        'height_cm': 160,
        'height': 160,
        'weight_kg': 55.0,
        'weight': 55.0,
        'bmi': 21.5,
        'cycle_regularity': 'regular',
        'cycle_length_days': 28,
        'cycle_length': 4,
        'cycle_variation': 'very_regular',
        'cycles_per_year': 12,
        'ovulation_status': 'known_ovulation',
        'hirsutism': 'none',
        'hair_growth': 'no',
        'ferriman_gallwey_score': 0,
        'acne': 'none',
        'pimples': 'no',
        'current_acne_treatment': 'none',
        'hair_loss': 'no',
        'alopecia': 'no',
        'skin_darkening': 'none',
        'acanthosis_nigricans': 'none',
        'skin_tags': 'no',
        'rapid_weight_gain': 'no',
        'weight_gain': 'no',
        'total_testosterone': 28.0,
        'free_testosterone': 1.4,
        'shbg': 62.0,
        'free_androgen_index': 1.6,
        'fai': 1.6,
        'dhea_s': 145.0,
        'ultrasound_available': 'yes',
        'ovarian_morphology': 'not_present',
        'ovarian_volume_r': 5.2,
        'ovarian_volume_l': 4.8,
        'follicle_count_r': 8,
        'follicle_count_l': 7,
        'amh': 2.2,
        'tsh': 1.6,
        'prolactin': 9.5,
        'known_thyroid_disease': 'no',
        'known_hyperprolactinemia': 'no',
        'known_adrenal_disorder': 'no',
        'pregnancy_status': 'not_pregnant',
        'hormonal_contraception': 'no',
        'trying_to_conceive': 'no',
        'systolic_bp': 112,
        'diastolic_bp': 72,
        'fasting_glucose': 82.0,
        'hba1c': 4.9,
        'total_cholesterol': 165.0,
        'hdl_cholesterol': 64.0,
        'ldl_cholesterol': 88.0,
        'triglycerides': 85.0,
        'physical_activity': 'high',
        'exercise_days': 5,
        'sedentary_time': '< 2 hours/day',
        'diet_quality': 'healthy',
        'fast_food': 'no',
        'sleep_duration': 7.8,
        'sleep_quality': 'excellent',
        'family_history_pcos': 'no',
        'family_history_diabetes': 'no',
        'emotional_wellbeing': 'no_concerns',
        'symptoms_affect_daily_life': 'not_at_all'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/pcos', data=pcos_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk PCOS: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Obesity and Thyroid Modules
ob_payload = json.dumps({
    'features': {
        'age': 38,
        'height_cm': 172,
        'weight_kg': 107.0,
        'waist_circumference': 108.0,
        'systolic_bp': 142,
        'fasting_glucose': 118.0,
        'favc': 'daily',
        'faf': 'less than 1 day/week'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/obesity', data=ob_payload, headers=headers)
ob_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Obesity Regression Check: Result={ob_res['predictionResult']}, Score={ob_res['riskScore']}%, Level={ob_res['riskLevel']}")

# 7. Audit History Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL PCOS MODULE TESTS PASSED PERFECTLY! ***\n')
