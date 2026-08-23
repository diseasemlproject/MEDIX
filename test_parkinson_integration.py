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

# 2. Check Parkinson Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/parkinson', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Parkinson Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.3.0', f"Expected v1.3.0, got {d_res['modelVersion']}"

# 3. Test High Risk Parkinsonian Motor & Phonation Impairment Preset
pd_high = json.dumps({
    'features': {
        'age': 71,
        'gender': 'male',
        'sex': 'male',
        'diagnosis_status': 'previously diagnosed parkinsons disease',
        'mdvp_fo_hz': 122.0,
        'fo': 122.0,
        'mdvp_fhi_hz': 150.0,
        'mdvp_flo_hz': 95.0,
        'jitter_percent': 0.014,
        'mdvp_jitter': 0.014,
        'shimmer': 0.065,
        'mdvp_shimmer': 0.065,
        'hnr': 14.5,
        'nhr': 0.045,
        'rpde': 0.62,
        'dfa': 0.76,
        'dysphonia_severity': 'moderate',
        'tremor_severity': '3',
        'resting_tremor_severity': 'moderate',
        'tremor_distribution': 'both hands',
        'tremor_at_rest': 'yes',
        'tremor_action': 'no',
        'bradykinesia_score': '3',
        'bradykinesia': 'moderate',
        'finger_tapping_difficulty': 'moderate',
        'rapid_alternating_movements': 'moderate',
        'movement_initiation_difficulty': 'moderate',
        'muscle_rigidity': 'moderate',
        'rigidity_distribution': 'bilateral',
        'neck_rigidity': 'yes',
        'walking_difficulty': 'moderate',
        'shuffling_gait': 'yes',
        'reduced_arm_swing': 'yes',
        'freezing_of_gait': 'no',
        'turning_difficulty': 'yes',
        'postural_instability': 'yes',
        'falls_last_6m': 1,
        'near_falls': 'occasional',
        'taking_medication': 'yes',
        'medication_category': 'levodopa',
        'medication_state': 'on',
        'levodopa_response': 'moderate improvement',
        'wearing_off': 'yes',
        'dyskinesia': 'no',
        'loss_of_smell': 'yes',
        'constipation': 'yes',
        'orthostatic_dizziness': 'yes',
        'rem_sleep_behavior': 'yes',
        'excessive_daytime_sleepiness': 'yes',
        'dressing': 'needs assistance',
        'bathing': 'needs assistance',
        'eating': 'independent',
        'toileting': 'independent',
        'medication_management': 'needs assistance',
        'financial_management': 'needs assistance',
        'disease_duration_years': 4,
        'progression_rate': 'moderate progression'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/parkinson', data=pd_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Parkinsonian Motor & Phonation Profile: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Advanced Motor Impairment Preset
pd_adv = json.dumps({
    'features': {
        'age': 76,
        'gender': 'female',
        'sex': 'female',
        'diagnosis_status': 'previously diagnosed parkinsons disease',
        'mdvp_fo_hz': 115.0,
        'fo': 115.0,
        'mdvp_fhi_hz': 140.0,
        'mdvp_flo_hz': 88.0,
        'jitter_percent': 0.018,
        'mdvp_jitter': 0.018,
        'shimmer': 0.082,
        'mdvp_shimmer': 0.082,
        'hnr': 11.8,
        'nhr': 0.060,
        'rpde': 0.68,
        'dfa': 0.79,
        'dysphonia_severity': 'severe',
        'tremor_severity': '4',
        'resting_tremor_severity': 'severe',
        'tremor_distribution': 'both hands',
        'tremor_at_rest': 'yes',
        'tremor_action': 'yes',
        'bradykinesia_score': '4',
        'bradykinesia': 'severe',
        'finger_tapping_difficulty': 'severe',
        'rapid_alternating_movements': 'severe',
        'movement_initiation_difficulty': 'severe',
        'muscle_rigidity': 'severe',
        'rigidity_distribution': 'generalized',
        'neck_rigidity': 'yes',
        'walking_difficulty': 'severe',
        'shuffling_gait': 'yes',
        'reduced_arm_swing': 'yes',
        'freezing_of_gait': 'yes',
        'turning_difficulty': 'yes',
        'postural_instability': 'yes',
        'falls_last_6m': 3,
        'near_falls': 'frequent',
        'taking_medication': 'yes',
        'medication_category': 'levodopa',
        'medication_state': 'off',
        'levodopa_response': 'moderate improvement',
        'wearing_off': 'yes',
        'dyskinesia': 'yes',
        'loss_of_smell': 'yes',
        'constipation': 'yes',
        'orthostatic_dizziness': 'yes',
        'rem_sleep_behavior': 'yes',
        'excessive_daytime_sleepiness': 'yes',
        'dressing': 'dependent',
        'bathing': 'dependent',
        'eating': 'needs assistance',
        'toileting': 'needs assistance',
        'medication_management': 'dependent',
        'financial_management': 'dependent',
        'disease_duration_years': 8,
        'progression_rate': 'moderate progression'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/parkinson', data=pd_adv, headers=headers)
p_adv = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Advanced Motor Impairment Profile: Result={p_adv['predictionResult']}, Score={p_adv['riskScore']}%, Level={p_adv['riskLevel']}")
print(f"  Explainable Factors ({len(p_adv['topFactors'])}):")
for f in p_adv['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_adv['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_adv['riskLevel']}"

# 5. Test Early Parkinsonian Features Preset
pd_early = json.dumps({
    'features': {
        'age': 64,
        'gender': 'male',
        'sex': 'male',
        'diagnosis_status': 'suspected parkinsonism',
        'mdvp_fo_hz': 145.0,
        'fo': 145.0,
        'mdvp_fhi_hz': 175.0,
        'mdvp_flo_hz': 110.0,
        'jitter_percent': 0.007,
        'mdvp_jitter': 0.007,
        'shimmer': 0.035,
        'mdvp_shimmer': 0.035,
        'hnr': 19.5,
        'nhr': 0.025,
        'rpde': 0.52,
        'dfa': 0.72,
        'dysphonia_severity': 'mild',
        'tremor_severity': '1',
        'resting_tremor_severity': 'mild',
        'tremor_distribution': 'right hand',
        'tremor_at_rest': 'yes',
        'tremor_action': 'no',
        'bradykinesia_score': '2',
        'bradykinesia': 'mild',
        'finger_tapping_difficulty': 'mild',
        'rapid_alternating_movements': 'mild',
        'movement_initiation_difficulty': 'mild',
        'muscle_rigidity': 'mild',
        'rigidity_distribution': 'right side',
        'neck_rigidity': 'no',
        'walking_difficulty': 'none',
        'shuffling_gait': 'no',
        'reduced_arm_swing': 'yes',
        'freezing_of_gait': 'no',
        'turning_difficulty': 'no',
        'postural_instability': 'no',
        'falls_last_6m': 0,
        'near_falls': 'no',
        'taking_medication': 'no',
        'medication_category': 'none',
        'medication_state': 'not applicable',
        'levodopa_response': 'unknown',
        'wearing_off': 'no',
        'dyskinesia': 'no',
        'loss_of_smell': 'yes',
        'constipation': 'yes',
        'orthostatic_dizziness': 'no',
        'rem_sleep_behavior': 'yes',
        'excessive_daytime_sleepiness': 'no',
        'dressing': 'independent',
        'bathing': 'independent',
        'eating': 'independent',
        'toileting': 'independent',
        'medication_management': 'independent',
        'financial_management': 'independent',
        'disease_duration_years': 1,
        'progression_rate': 'slow progression'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/parkinson', data=pd_early, headers=headers)
p_early = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Early Parkinsonian Features Profile: Result={p_early['predictionResult']}, Score={p_early['riskScore']}%, Level={p_early['riskLevel']}")
print(f"  Explainable Factors ({len(p_early['topFactors'])}):")
for f in p_early['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_early['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_early['riskLevel']}"

# 6. Test Normal Voice & Motor Profile Preset
pd_norm = json.dumps({
    'features': {
        'age': 58,
        'gender': 'female',
        'sex': 'female',
        'diagnosis_status': 'no previous parkinsons diagnosis',
        'mdvp_fo_hz': 185.0,
        'fo': 185.0,
        'mdvp_fhi_hz': 220.0,
        'mdvp_flo_hz': 145.0,
        'jitter_percent': 0.0025,
        'mdvp_jitter': 0.0025,
        'shimmer': 0.015,
        'mdvp_shimmer': 0.015,
        'hnr': 27.5,
        'nhr': 0.008,
        'rpde': 0.35,
        'dfa': 0.62,
        'dysphonia_severity': 'none',
        'tremor_severity': '0',
        'resting_tremor_severity': 'none',
        'tremor_distribution': 'other',
        'tremor_at_rest': 'no',
        'tremor_action': 'no',
        'bradykinesia_score': '0',
        'bradykinesia': 'none',
        'finger_tapping_difficulty': 'none',
        'rapid_alternating_movements': 'none',
        'movement_initiation_difficulty': 'none',
        'muscle_rigidity': 'none',
        'rigidity_distribution': 'unknown',
        'neck_rigidity': 'no',
        'walking_difficulty': 'none',
        'shuffling_gait': 'no',
        'reduced_arm_swing': 'no',
        'freezing_of_gait': 'no',
        'turning_difficulty': 'no',
        'postural_instability': 'no',
        'falls_last_6m': 0,
        'near_falls': 'no',
        'taking_medication': 'no',
        'medication_category': 'none',
        'medication_state': 'not applicable',
        'levodopa_response': 'unknown',
        'wearing_off': 'no',
        'dyskinesia': 'no',
        'loss_of_smell': 'no',
        'constipation': 'no',
        'orthostatic_dizziness': 'no',
        'rem_sleep_behavior': 'no',
        'excessive_daytime_sleepiness': 'no',
        'dressing': 'independent',
        'bathing': 'independent',
        'eating': 'independent',
        'toileting': 'independent',
        'medication_management': 'independent',
        'financial_management': 'independent',
        'disease_duration_years': 0,
        'progression_rate': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/parkinson', data=pd_norm, headers=headers)
p_norm = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Normal Voice & Motor Profile: Result={p_norm['predictionResult']}, Score={p_norm['riskScore']}%, Level={p_norm['riskLevel']}")
print(f"  Explainable Factors ({len(p_norm['topFactors'])}):")
for f in p_norm['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_norm['riskLevel'] == 'LOW', f"Expected LOW, got {p_norm['riskLevel']}"

# 7. Regression Check: Alzheimer's Module
alz_payload = json.dumps({
    'features': {
        'age': 81,
        'mmse_score': 17,
        'functional_assessment_fast': 5,
        'memory_complaints': 'both patient and informant report concerns',
        'adl_score': 4
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/alzheimer', data=alz_payload, headers=headers)
alz_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. Alzheimer Regression Check: Result={alz_res['predictionResult']}, Score={alz_res['riskScore']}%, Level={alz_res['riskLevel']}")
assert alz_res['riskLevel'] == 'HIGH', f"Expected Alzheimer HIGH, got {alz_res['riskLevel']}"

# 8. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 9. Detail Fetch Check
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 9. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL PARKINSON\'S DISEASE ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
