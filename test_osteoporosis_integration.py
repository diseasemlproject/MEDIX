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

# 2. Check Osteoporosis Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/osteoporosis', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Osteoporosis Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.1.0', f"Expected v1.1.0, got {d_res['modelVersion']}"

# 3. Test High Risk Osteoporosis Preset (Postmenopausal Osteoporotic Risk)
osteo_high = json.dumps({
    'features': {
        'age': 68,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 156,
        'height': 156,
        'body_weight': 48.0,
        'weight_kg': 48.0,
        'weight': 48.0,
        'bmi': 19.7,
        'menopause_status': 'postmenopausal',
        'hormonal_changes': 'yes',
        'age_at_menopause': 49,
        'hrt_use': 'no',
        'dxa_available': 'yes',
        'femoral_neck_t_score': -2.8,
        'total_hip_t_score': -2.6,
        'lumbar_spine_t_score': -3.1,
        'femoral_neck_bmd': 0.62,
        'total_hip_bmd': 0.68,
        'lumbar_spine_bmd': 0.71,
        'fragility_fracture': 'yes — wrist/forearm',
        'prior_fractures': 'yes',
        'age_at_first_fracture': 64,
        'recent_fracture': 'yes_within_12m',
        'parent_hip_fracture': 'yes',
        'parent_fracture_detail': 'mother',
        'family_history': 'yes',
        'vertebral_fracture_imaging': 'vertebral_fracture_detected',
        'glucocorticoid_use': 'yes',
        'steroid_duration': '> 6 months',
        'current_steroid_use': 'yes',
        'steroid_type': 'prednisone',
        'calcium_intake': 450,
        'vitamin_d_intake': 200,
        'serum_vitamin_d': 14.0,
        'smoking_status': 'current',
        'smoking': 'yes',
        'cigarettes_per_day': 15,
        'years_smoked': 35,
        'alcohol_consumption': 'moderate',
        'alcohol': 'yes',
        'drinks_per_day': 2,
        'weight_bearing_exercise': '<1 day/week',
        'physical_activity': 0.5,
        'resistance_exercise': 'none',
        'history_of_falls': 'yes',
        'falls_last_12m': 2,
        'balance_problems': 'yes',
        'difficulty_walking': 'yes',
        'assistive_device': 'cane',
        'height_loss': '> 4 cm',
        'rheumatoid_arthritis': 'no',
        'thyroid_disease': 'none',
        'current_osteoporosis_meds': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/osteoporosis', data=osteo_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Osteoporosis: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk Osteoporosis Preset (Osteopenia / Moderate Fracture Risk)
osteo_mod = json.dumps({
    'features': {
        'age': 58,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 162,
        'height': 162,
        'body_weight': 58.0,
        'weight_kg': 58.0,
        'weight': 58.0,
        'bmi': 22.1,
        'menopause_status': 'postmenopausal',
        'hormonal_changes': 'yes',
        'age_at_menopause': 53,
        'hrt_use': 'no',
        'dxa_available': 'yes',
        'femoral_neck_t_score': -1.6,
        'total_hip_t_score': -1.4,
        'lumbar_spine_t_score': -1.8,
        'femoral_neck_bmd': 0.76,
        'total_hip_bmd': 0.82,
        'lumbar_spine_bmd': 0.84,
        'fragility_fracture': 'no',
        'prior_fractures': 'no',
        'parent_hip_fracture': 'no',
        'family_history': 'no',
        'vertebral_fracture_imaging': 'normal',
        'glucocorticoid_use': 'no',
        'calcium_intake': 750,
        'vitamin_d_intake': 500,
        'serum_vitamin_d': 24.0,
        'smoking_status': 'never',
        'smoking': 'no',
        'alcohol_consumption': 'occasional',
        'alcohol': 'no',
        'drinks_per_day': 0.5,
        'weight_bearing_exercise': '1-2 days/week',
        'physical_activity': 2.0,
        'resistance_exercise': 'occasionally',
        'history_of_falls': 'no',
        'balance_problems': 'no',
        'assistive_device': 'none',
        'height_loss': '< 2 cm',
        'rheumatoid_arthritis': 'no',
        'thyroid_disease': 'none',
        'current_osteoporosis_meds': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/osteoporosis', data=osteo_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Osteoporosis: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk Osteoporosis Preset (Healthy Bone Profile)
osteo_low = json.dumps({
    'features': {
        'age': 36,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 165,
        'height': 165,
        'body_weight': 64.0,
        'weight_kg': 64.0,
        'weight': 64.0,
        'bmi': 23.5,
        'menopause_status': 'premenopausal',
        'hormonal_changes': 'no',
        'hrt_use': 'no',
        'dxa_available': 'yes',
        'femoral_neck_t_score': 0.5,
        'total_hip_t_score': 0.6,
        'lumbar_spine_t_score': 0.8,
        'femoral_neck_bmd': 0.95,
        'total_hip_bmd': 0.98,
        'lumbar_spine_bmd': 1.05,
        'fragility_fracture': 'no',
        'prior_fractures': 'no',
        'parent_hip_fracture': 'no',
        'family_history': 'no',
        'vertebral_fracture_imaging': 'not_performed',
        'glucocorticoid_use': 'no',
        'calcium_intake': 1100,
        'vitamin_d_intake': 800,
        'serum_vitamin_d': 36.0,
        'smoking_status': 'never',
        'smoking': 'no',
        'alcohol_consumption': 'none',
        'alcohol': 'no',
        'drinks_per_day': 0,
        'weight_bearing_exercise': '3-4 days/week',
        'physical_activity': 4.0,
        'resistance_exercise': 'regularly',
        'history_of_falls': 'no',
        'balance_problems': 'no',
        'assistive_device': 'none',
        'height_loss': 'no_height_loss',
        'rheumatoid_arthritis': 'no',
        'thyroid_disease': 'none',
        'current_osteoporosis_meds': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/osteoporosis', data=osteo_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Osteoporosis: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: PCOS Module
pcos_payload = json.dumps({
    'features': {
        'age': 25,
        'height_cm': 160,
        'weight_kg': 72.0,
        'cycle_regularity': 'oligomenorrhea',
        'hirsutism': 'moderate',
        'total_testosterone': 85.0,
        'ovarian_morphology': 'present',
        'amh': 6.8
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/pcos', data=pcos_payload, headers=headers)
pcos_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. PCOS Regression Check: Result={pcos_res['predictionResult']}, Score={pcos_res['riskScore']}%, Level={pcos_res['riskLevel']}")

# 7. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL OSTEOPOROSIS MODULE TESTS PASSED PERFECTLY! ***\n')
