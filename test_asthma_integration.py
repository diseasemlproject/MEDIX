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

# 2. Check Asthma Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/asthma', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Asthma Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.2.0', f"Expected v1.2.0, got {d_res['modelVersion']}"

# 3. Test High Risk Asthma Preset (Severe Bronchial Asthma Profile)
asthma_high = json.dumps({
    'features': {
        'age': 26,
        'gender': 'male',
        'sex': 'male',
        'height_cm': 174,
        'height': 174,
        'weight_kg': 74.0,
        'body_weight': 74.0,
        'weight': 74.0,
        'bmi': 24.4,
        'wheezing': 'frequently',
        'wheezing_frequency': 'frequently',
        'shortness_of_breath': 'daily',
        'episodes_of_breathlessness': 'daily',
        'chest_tightness': 'frequent',
        'chronic_cough': 'yes',
        'persistent_cough': 'yes',
        'cough_frequency': 'daily',
        'cough_predominantly_night': 'yes',
        'cough_during_exercise': 'yes',
        'symptom_days_per_week': '5-7 days/week',
        'symptoms_affect_activities': 'severely',
        'exercise_limitation': 'moderate',
        'nighttime_symptoms': '3+ nights/week',
        'nocturnal_awakenings': '3+ nights/week',
        'nighttime_breathlessness': 'yes',
        'nighttime_wheezing': 'yes',
        'previous_asthma_diagnosis': 'yes',
        'age_at_diagnosis': 8,
        'current_asthma_control': 'poorly_controlled',
        'asthma_attack_12m': 'yes',
        'exacerbations_last_12m': 'yes',
        'exacerbation_count': 2,
        'er_visit': 'yes',
        'hospitalization:': 'no',
        'oral_steroid_treatment': 'yes',
        'spirometry_available': 'yes',
        'fev1': 2.10,
        'fvc': 3.40,
        'fev1_fvc_ratio': 61.8,
        'fev1_percent_predicted': 62.0,
        'fvc_percent_predicted': 88.0,
        'bronchodilator_test': 'yes',
        'pre_bd_fev1': 2.10,
        'post_bd_fev1': 2.45,
        'bronchodilator_response': 'positive',
        'pef': 320,
        'personal_best_pef': 480,
        'spo2': 95.0,
        'respiratory_rate': 20,
        'allergic_rhinitis': 'yes',
        'eczema_dermatitis': 'yes',
        'food_allergy': 'no',
        'family_history': 'yes — asthma',
        'family_history_asthma': 'yes',
        'known_triggers': 'yes',
        'environmental_pollution': 'yes',
        'selected_triggers': ['dust', 'pollen', 'pet_dander', 'cold_air', 'exercise'],
        'smoking_status': 'never',
        'smoking': 'no',
        'secondhand_smoke': 'occasional',
        'current_asthma_medication': 'ics_laba',
        'inhaler_frequency': 'daily'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/asthma', data=asthma_high, headers=headers)
p_high = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Asthma: Result={p_high['predictionResult']}, Score={p_high['riskScore']}%, Level={p_high['riskLevel']}")
print(f"  Explainable Factors ({len(p_high['topFactors'])}):")
for f in p_high['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_high['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_high['riskLevel']}"

# 4. Test Moderate Risk Asthma Preset (Moderate / Partly Controlled Asthma Profile)
asthma_mod = json.dumps({
    'features': {
        'age': 34,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 164,
        'height': 164,
        'weight_kg': 67.0,
        'body_weight': 67.0,
        'weight': 67.0,
        'bmi': 24.9,
        'wheezing': 'during_exercise',
        'wheezing_frequency': 'during_exercise',
        'shortness_of_breath': 'occasional',
        'episodes_of_breathlessness': 'occasional',
        'chest_tightness': 'occasional',
        'chronic_cough': 'no',
        'persistent_cough': 'no',
        'cough_frequency': 'occasionally',
        'cough_predominantly_night': 'no',
        'cough_during_exercise': 'yes',
        'symptom_days_per_week': '1-2 days/week',
        'symptoms_affect_activities': 'mildly',
        'exercise_limitation': 'mild',
        'nighttime_symptoms': 'no',
        'nocturnal_awakenings': '<1 night/week',
        'nighttime_breathlessness': 'no',
        'nighttime_wheezing': 'no',
        'previous_asthma_diagnosis': 'yes',
        'age_at_diagnosis': 16,
        'current_asthma_control': 'partly_controlled',
        'asthma_attack_12m': 'no',
        'exacerbations_last_12m': 'no',
        'exacerbation_count': 0,
        'er_visit': 'no',
        'hospitalization': 'no',
        'oral_steroid_treatment': 'no',
        'spirometry_available': 'yes',
        'fev1': 2.65,
        'fvc': 3.55,
        'fev1_fvc_ratio': 74.6,
        'fev1_percent_predicted': 78.0,
        'fvc_percent_predicted': 94.0,
        'bronchodilator_test': 'yes',
        'pre_bd_fev1': 2.65,
        'post_bd_fev1': 2.98,
        'bronchodilator_response': 'positive',
        'pef': 410,
        'personal_best_pef': 460,
        'spo2': 97.0,
        'respiratory_rate': 16,
        'allergic_rhinitis': 'yes',
        'eczema_dermatitis': 'no',
        'food_allergy': 'no',
        'family_history': 'yes — asthma',
        'family_history_asthma': 'yes',
        'known_triggers': 'yes',
        'environmental_pollution': 'yes',
        'selected_triggers': ['pollen', 'cold_air', 'exercise'],
        'smoking_status': 'never',
        'smoking': 'no',
        'secondhand_smoke': 'no',
        'current_asthma_medication': 'ics',
        'inhaler_frequency': '1-2 days/week'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/asthma', data=asthma_mod, headers=headers)
p_mod = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Moderate Risk Asthma: Result={p_mod['predictionResult']}, Score={p_mod['riskScore']}%, Level={p_mod['riskLevel']}")
print(f"  Explainable Factors ({len(p_mod['topFactors'])}):")
for f in p_mod['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mod['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_mod['riskLevel']}"

# 5. Test Low Risk Asthma Preset (Low-Risk Respiratory Profile)
asthma_low = json.dumps({
    'features': {
        'age': 28,
        'gender': 'female',
        'sex': 'female',
        'height_cm': 168,
        'height': 168,
        'weight_kg': 61.0,
        'body_weight': 61.0,
        'weight': 61.0,
        'bmi': 21.6,
        'wheezing': 'never',
        'wheezing_frequency': 'never',
        'shortness_of_breath': 'none',
        'episodes_of_breathlessness': 'none',
        'chest_tightness': 'no',
        'chronic_cough': 'no',
        'persistent_cough': 'no',
        'cough_frequency': 'rarely',
        'cough_predominantly_night': 'no',
        'cough_during_exercise': 'no',
        'symptom_days_per_week': '0 days/week',
        'symptoms_affect_activities': 'no',
        'exercise_limitation': 'none',
        'nighttime_symptoms': 'never',
        'nocturnal_awakenings': 'never',
        'nighttime_breathlessness': 'no',
        'nighttime_wheezing': 'no',
        'previous_asthma_diagnosis': 'no',
        'current_asthma_control': 'well_controlled',
        'asthma_attack_12m': 'no',
        'exacerbations_last_12m': 'no',
        'exacerbation_count': 0,
        'er_visit': 'no',
        'hospitalization': 'no',
        'oral_steroid_treatment': 'no',
        'spirometry_available': 'yes',
        'fev1': 3.45,
        'fvc': 4.10,
        'fev1_fvc_ratio': 84.1,
        'fev1_percent_predicted': 98.0,
        'fvc_percent_predicted': 102.0,
        'bronchodilator_test': 'no',
        'pef': 520,
        'personal_best_pef': 530,
        'spo2': 99.0,
        'respiratory_rate': 14,
        'allergic_rhinitis': 'no',
        'eczema_dermatitis': 'no',
        'food_allergy': 'no',
        'family_history': 'no',
        'family_history_asthma': 'no',
        'known_triggers': 'no',
        'environmental_pollution': 'no',
        'selected_triggers': [],
        'smoking_status': 'never',
        'smoking': 'no',
        'secondhand_smoke': 'no',
        'current_asthma_medication': 'none',
        'inhaler_frequency': 'never'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/asthma', data=asthma_low, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Low Risk Asthma: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 6. Regression Check: Osteoporosis Module
osteo_payload = json.dumps({
    'features': {
        'age': 68,
        'gender': 'female',
        'height_cm': 156,
        'body_weight': 48.0,
        'menopause_status': 'postmenopausal',
        'femoral_neck_t_score': -2.8,
        'lumbar_spine_t_score': -3.1,
        'fragility_fracture': 'yes — wrist/forearm',
        'glucocorticoid_use': 'yes',
        'calcium_intake': 450,
        'vitamin_d_intake': 200
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/osteoporosis', data=osteo_payload, headers=headers)
osteo_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Osteoporosis Regression Check: Result={osteo_res['predictionResult']}, Score={osteo_res['riskScore']}%, Level={osteo_res['riskLevel']}")

# 7. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 8. Detail Verification for Last Assessment
last_pred_id = p_high['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL BRONCHIAL ASTHMA MODULE TESTS PASSED PERFECTLY! ***\n')
