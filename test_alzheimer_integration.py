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

# 2. Check Alzheimer Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/alzheimer', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Alzheimer Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.5.0', f"Expected v1.5.0, got {d_res['modelVersion']}"

# 3. Test High Risk Moderate Alzheimer Dementia Profile Preset
alz_mod = json.dumps({
    'features': {
        'age': 81,
        'gender': 'female',
        'sex': 'female',
        'education_years': 12,
        'education_level': 'secondary',
        'assessment_language': 'english',
        'mmse_score': 17,
        'mmse': 17,
        'moca_score': 14,
        'moca': 14,
        'functional_assessment_fast': '5',
        'fast_stage': 5,
        'memory_complaints': 'both patient and informant report concerns',
        'subjective_memory_complaints': 'yes',
        'repeating_questions': 'yes',
        'misplacing_objects': 'yes',
        'forgetting_conversations': 'yes',
        'forgetting_appointments': 'yes',
        'forgetting_names': 'yes',
        'getting_lost': 'yes',
        'difficulty_learning_new': 'yes',
        'onset_duration': '2–5 years',
        'progression_pattern': 'gradual progression',
        'rate_of_decline': 'moderate',
        'recent_sudden_change': 'no',
        'adl_score': 4,
        'basic_adl_score': 4,
        'managing_finances': 'dependent',
        'managing_medications': 'dependent',
        'cooking': 'dependent',
        'shopping': 'dependent',
        'transportation': 'dependent',
        'using_phone': 'needs assistance',
        'driving_status': 'stopped',
        'wandering_risk': 'yes',
        'falls_history': 'occasional',
        'informant_available': 'yes',
        'informant_relationship': 'child',
        'informant_reliability': 'reliable',
        'behavioral_symptoms': 'yes',
        'neuropsychiatric_symptoms': 'yes',
        'depression_symptoms': 'mild',
        'anxiety': 'yes',
        'apathy': 'yes',
        'agitation': 'no',
        'hallucinations': 'no',
        'delusions': 'no',
        'sleep_disturbance': 'yes',
        'sudden_onset_confusion': 'no',
        'fluctuating_attention': 'no',
        'family_history_dementia': 'yes',
        'family_history_alzheimers': 'yes',
        'hypertension': 'yes',
        'diabetes': 'no',
        'vitamin_b12_deficiency': 'no',
        'thyroid_disease': 'no',
        'brain_imaging_available': 'yes',
        'imaging_type': 'mri',
        'hippocampal_atrophy': 'moderate',
        'generalized_atrophy': 'moderate',
        'white_matter_disease': 'mild',
        'amyloid_biomarker_status': 'positive',
        'ptau_biomarker_status': 'abnormal'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/alzheimer', data=alz_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Moderate Alzheimer Dementia Profile: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_mod['riskLevel']}"

# 4. Test High Risk Functional Decline Profile Preset
alz_func = json.dumps({
    'features': {
        'age': 78,
        'gender': 'male',
        'sex': 'male',
        'education_years': 14,
        'education_level': 'higher_secondary',
        'assessment_language': 'english',
        'mmse_score': 19,
        'mmse': 19,
        'moca_score': 16,
        'moca': 16,
        'functional_assessment_fast': '5',
        'fast_stage': 5,
        'memory_complaints': 'informant reports memory concerns',
        'subjective_memory_complaints': 'yes',
        'repeating_questions': 'yes',
        'misplacing_objects': 'yes',
        'forgetting_conversations': 'yes',
        'forgetting_appointments': 'yes',
        'forgetting_names': 'yes',
        'getting_lost': 'yes',
        'difficulty_learning_new': 'yes',
        'onset_duration': '1–2 years',
        'progression_pattern': 'gradual progression',
        'rate_of_decline': 'moderate',
        'recent_sudden_change': 'no',
        'adl_score': 3,
        'basic_adl_score': 3,
        'managing_finances': 'dependent',
        'managing_medications': 'dependent',
        'cooking': 'dependent',
        'shopping': 'dependent',
        'transportation': 'dependent',
        'using_phone': 'dependent',
        'driving_status': 'stopped',
        'wandering_risk': 'yes',
        'falls_history': 'frequent',
        'informant_available': 'yes',
        'informant_relationship': 'spouse',
        'informant_reliability': 'reliable',
        'behavioral_symptoms': 'yes',
        'neuropsychiatric_symptoms': 'yes',
        'depression_symptoms': 'none',
        'anxiety': 'yes',
        'apathy': 'yes',
        'agitation': 'yes',
        'hallucinations': 'no',
        'delusions': 'no',
        'sleep_disturbance': 'yes',
        'sudden_onset_confusion': 'no',
        'fluctuating_attention': 'no',
        'family_history_dementia': 'no',
        'family_history_alzheimers': 'no',
        'hypertension': 'yes',
        'diabetes': 'yes',
        'vitamin_b12_deficiency': 'no',
        'thyroid_disease': 'no',
        'brain_imaging_available': 'yes',
        'imaging_type': 'mri',
        'hippocampal_atrophy': 'severe',
        'generalized_atrophy': 'moderate',
        'white_matter_disease': 'moderate',
        'amyloid_biomarker_status': 'not_performed',
        'ptau_biomarker_status': 'not_performed'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/alzheimer', data=alz_func, headers=headers)
p_func = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. High Risk Functional Decline Profile: Result={p_func['predictionResult']}, Score={p_func['riskScore']}%, Level={p_func['riskLevel']}")
print(f"  Explainable Factors ({len(p_func['topFactors'])}):")
for f in p_func['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_func['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_func['riskLevel']}"

# 5. Test Mild Cognitive Impairment Profile Preset
alz_mci = json.dumps({
    'features': {
        'age': 72,
        'gender': 'female',
        'sex': 'female',
        'education_years': 16,
        'education_level': 'graduate',
        'assessment_language': 'english',
        'mmse_score': 24,
        'mmse': 24,
        'moca_score': 22,
        'moca': 22,
        'functional_assessment_fast': '3',
        'fast_stage': 3,
        'memory_complaints': 'patient reports memory concerns',
        'subjective_memory_complaints': 'yes',
        'repeating_questions': 'yes',
        'misplacing_objects': 'yes',
        'forgetting_conversations': 'no',
        'forgetting_appointments': 'yes',
        'forgetting_names': 'yes',
        'getting_lost': 'no',
        'difficulty_learning_new': 'yes',
        'onset_duration': '6–12 months',
        'progression_pattern': 'gradual progression',
        'rate_of_decline': 'slow',
        'recent_sudden_change': 'no',
        'adl_score': 8,
        'basic_adl_score': 8,
        'managing_finances': 'needs assistance',
        'managing_medications': 'independent',
        'cooking': 'independent',
        'shopping': 'independent',
        'transportation': 'independent',
        'using_phone': 'independent',
        'driving_status': 'independent',
        'wandering_risk': 'no',
        'falls_history': 'no',
        'informant_available': 'yes',
        'informant_relationship': 'spouse',
        'informant_reliability': 'reliable',
        'behavioral_symptoms': 'no',
        'neuropsychiatric_symptoms': 'no',
        'depression_symptoms': 'none',
        'anxiety': 'mild',
        'apathy': 'no',
        'agitation': 'no',
        'hallucinations': 'no',
        'delusions': 'no',
        'sleep_disturbance': 'no',
        'sudden_onset_confusion': 'no',
        'fluctuating_attention': 'no',
        'family_history_dementia': 'yes',
        'family_history_alzheimers': 'no',
        'hypertension': 'no',
        'diabetes': 'no',
        'vitamin_b12_deficiency': 'no',
        'thyroid_disease': 'no',
        'brain_imaging_available': 'yes',
        'imaging_type': 'mri',
        'hippocampal_atrophy': 'mild',
        'generalized_atrophy': 'none',
        'white_matter_disease': 'none',
        'amyloid_biomarker_status': 'not_performed',
        'ptau_biomarker_status': 'not_performed'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/alzheimer', data=alz_mci, headers=headers)
p_mci = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Mild Cognitive Impairment Profile: Result={p_mci['predictionResult']}, Score={p_mci['riskScore']}%, Level={p_mci['riskLevel']}")
print(f"  Explainable Factors ({len(p_mci['topFactors'])}):")
for f in p_mci['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")

# 6. Test Normal Cognitive Profile Preset
alz_norm = json.dumps({
    'features': {
        'age': 65,
        'gender': 'male',
        'sex': 'male',
        'education_years': 16,
        'education_level': 'graduate',
        'assessment_language': 'english',
        'mmse_score': 29,
        'mmse': 29,
        'moca_score': 28,
        'moca': 28,
        'functional_assessment_fast': '1',
        'fast_stage': 1,
        'memory_complaints': 'none',
        'subjective_memory_complaints': 'no',
        'repeating_questions': 'no',
        'misplacing_objects': 'no',
        'forgetting_conversations': 'no',
        'forgetting_appointments': 'no',
        'forgetting_names': 'no',
        'getting_lost': 'no',
        'difficulty_learning_new': 'no',
        'onset_duration': 'unknown',
        'progression_pattern': 'stable',
        'rate_of_decline': 'minimal',
        'recent_sudden_change': 'no',
        'adl_score': 10,
        'basic_adl_score': 10,
        'managing_finances': 'independent',
        'managing_medications': 'independent',
        'cooking': 'independent',
        'shopping': 'independent',
        'transportation': 'independent',
        'using_phone': 'independent',
        'driving_status': 'independent',
        'wandering_risk': 'no',
        'falls_history': 'no',
        'informant_available': 'yes',
        'informant_relationship': 'spouse',
        'informant_reliability': 'reliable',
        'behavioral_symptoms': 'no',
        'neuropsychiatric_symptoms': 'no',
        'depression_symptoms': 'none',
        'anxiety': 'no',
        'apathy': 'no',
        'agitation': 'no',
        'hallucinations': 'no',
        'delusions': 'no',
        'sleep_disturbance': 'no',
        'sudden_onset_confusion': 'no',
        'fluctuating_attention': 'no',
        'family_history_dementia': 'no',
        'family_history_alzheimers': 'no',
        'hypertension': 'no',
        'diabetes': 'no',
        'vitamin_b12_deficiency': 'no',
        'thyroid_disease': 'no',
        'brain_imaging_available': 'yes',
        'imaging_type': 'mri',
        'hippocampal_atrophy': 'none',
        'generalized_atrophy': 'none',
        'white_matter_disease': 'none',
        'amyloid_biomarker_status': 'negative',
        'ptau_biomarker_status': 'normal'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/alzheimer', data=alz_norm, headers=headers)
p_norm = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Normal Cognitive Profile: Result={p_norm['predictionResult']}, Score={p_norm['riskScore']}%, Level={p_norm['riskLevel']}")
print(f"  Explainable Factors ({len(p_norm['topFactors'])}):")
for f in p_norm['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_norm['riskLevel'] == 'LOW', f"Expected LOW, got {p_norm['riskLevel']}"

# 7. Regression Check: Hepatitis Module
hep_payload = json.dumps({
    'features': {
        'alt_sgpt': 480,
        'ast_sgot': 390,
        'total_bilirubin': 4.8,
        'alkaline_phosphatase': 380,
        'albumin': 2.8,
        'anti_hav_igm': 'positive'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/hepatitis', data=hep_payload, headers=headers)
hep_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. Hepatitis Regression Check: Result={hep_res['predictionResult']}, Score={hep_res['riskScore']}%, Level={hep_res['riskLevel']}")
assert hep_res['riskLevel'] == 'HIGH', f"Expected Hepatitis HIGH, got {hep_res['riskLevel']}"

# 8. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 9. Detail Fetch Check
last_pred_id = p_mod['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 9. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL ALZHEIMER\'S DISEASE RISK ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
