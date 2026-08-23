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

# 2. Check Skin Lesion Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/skin_lesion', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Skin Lesion Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}, Type: {d_res['assessmentType']}")
assert d_res['modelVersion'] == 'v2.1.0', f"Expected v2.1.0, got {d_res['modelVersion']}"

# 3. Test High Risk Malignant Melanoma ABCDE Criteria Preset
melanoma_payload = json.dumps({
    'features': {
        'age': 59,
        'gender': 'male',
        'sex': 'male',
        'body_location': 'back',
        'asymmetry': '2',
        'asymmetry_axis': 'asymmetric on 2 axes',
        'border_irregularity': '2',
        'border_type': 'notched',
        'color_variation': '4',
        'number_of_colors': '4+_colors',
        'diameter_mm': 9.5,
        'lesion_diameter': 9.5,
        'diameter_change': 'increasing',
        'evolution_changes': 'yes',
        'evolution': 'yes',
        'duration_of_lesion': '6–12 months',
        'rate_of_change': 'rapid',
        'ugly_duckling_sign': 'yes',
        'itching': 'yes',
        'bleeding': 'yes',
        'itching_bleeding': 'yes',
        'crusting_ulceration': 'yes',
        'persistent_non_healing': 'yes',
        'previous_melanoma': 'no',
        'family_history_melanoma': 'yes',
        'sun_exposure_history': '2',
        'frequent_sun_exposure': 'high',
        'history_of_sunburns': 'yes',
        'skin_phototype': 'II',
        'multiple_atypical_moles': 'yes',
        'pigment_network': 'atypical',
        'globules_streaks': 'irregular',
        'blue_white_structures': 'present',
        'vascular_structures': 'present'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/skin_lesion', data=melanoma_payload, headers=headers)
p_mel = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. Malignant Melanoma ABCDE Profile: Result={p_mel['predictionResult']}, Score={p_mel['riskScore']}%, Level={p_mel['riskLevel']}")
print(f"  Explainable Factors ({len(p_mel['topFactors'])}):")
for f in p_mel['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mel['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_mel['riskLevel']}"

# 4. Test Atypical Pigmented Lesion Preset
atypical_payload = json.dumps({
    'features': {
        'age': 52,
        'gender': 'female',
        'sex': 'female',
        'body_location': 'lower leg',
        'asymmetry': '2',
        'asymmetry_axis': 'asymmetric on 2 axes',
        'border_irregularity': '2',
        'border_type': 'scalloped',
        'color_variation': '3',
        'number_of_colors': '3_colors',
        'diameter_mm': 7.8,
        'lesion_diameter': 7.8,
        'diameter_change': 'increasing',
        'evolution_changes': 'yes',
        'evolution': 'yes',
        'duration_of_lesion': '1–6 months',
        'rate_of_change': 'moderate',
        'ugly_duckling_sign': 'yes',
        'itching': 'yes',
        'bleeding': 'no',
        'itching_bleeding': 'no',
        'crusting_ulceration': 'no',
        'persistent_non_healing': 'no',
        'previous_melanoma': 'no',
        'family_history_melanoma': 'no',
        'sun_exposure_history': '2',
        'frequent_sun_exposure': 'high',
        'history_of_sunburns': 'yes',
        'skin_phototype': 'I',
        'multiple_atypical_moles': 'yes',
        'pigment_network': 'atypical',
        'globules_streaks': 'irregular',
        'blue_white_structures': 'absent',
        'vascular_structures': 'absent'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/skin_lesion', data=atypical_payload, headers=headers)
p_aty = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Atypical Pigmented Lesion Profile: Result={p_aty['predictionResult']}, Score={p_aty['riskScore']}%, Level={p_aty['riskLevel']}")
print(f"  Explainable Factors ({len(p_aty['topFactors'])}):")
for f in p_aty['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_aty['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_aty['riskLevel']}"

# 5. Test Suspicious Changing Lesion Preset
susp_payload = json.dumps({
    'features': {
        'age': 44,
        'gender': 'male',
        'sex': 'male',
        'body_location': 'forearm',
        'asymmetry': '1',
        'asymmetry_axis': 'asymmetric on 1 axis',
        'border_irregularity': '1',
        'border_type': 'mildly_irregular',
        'color_variation': '2',
        'number_of_colors': '2_colors',
        'diameter_mm': 5.5,
        'lesion_diameter': 5.5,
        'diameter_change': 'increasing',
        'evolution_changes': 'yes',
        'evolution': 'yes',
        'duration_of_lesion': '1–5 years',
        'rate_of_change': 'slow',
        'ugly_duckling_sign': 'unsure',
        'itching': 'no',
        'bleeding': 'no',
        'itching_bleeding': 'no',
        'crusting_ulceration': 'no',
        'persistent_non_healing': 'no',
        'previous_melanoma': 'no',
        'family_history_melanoma': 'no',
        'sun_exposure_history': '1',
        'frequent_sun_exposure': 'moderate',
        'history_of_sunburns': 'no',
        'skin_phototype': 'III',
        'multiple_atypical_moles': 'no',
        'pigment_network': 'regular',
        'globules_streaks': 'regular',
        'blue_white_structures': 'absent',
        'vascular_structures': 'absent'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/skin_lesion', data=susp_payload, headers=headers)
p_susp = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Suspicious Changing Lesion Profile: Result={p_susp['predictionResult']}, Score={p_susp['riskScore']}%, Level={p_susp['riskLevel']}")
print(f"  Explainable Factors ({len(p_susp['topFactors'])}):")
for f in p_susp['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_susp['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_susp['riskLevel']}"

# 6. Test Benign Nevus Profile Preset
benign_payload = json.dumps({
    'features': {
        'age': 38,
        'gender': 'female',
        'sex': 'female',
        'body_location': 'chest',
        'asymmetry': '0',
        'asymmetry_axis': 'no asymmetry',
        'border_irregularity': '0',
        'border_type': 'regular',
        'color_variation': '1',
        'number_of_colors': '1_color',
        'diameter_mm': 3.2,
        'lesion_diameter': 3.2,
        'diameter_change': 'no change',
        'evolution_changes': 'no',
        'evolution': 'no',
        'duration_of_lesion': '> 5 years',
        'rate_of_change': 'stable',
        'ugly_duckling_sign': 'no',
        'itching': 'no',
        'bleeding': 'no',
        'itching_bleeding': 'no',
        'crusting_ulceration': 'no',
        'persistent_non_healing': 'no',
        'previous_melanoma': 'no',
        'family_history_melanoma': 'no',
        'sun_exposure_history': '0',
        'frequent_sun_exposure': 'low',
        'history_of_sunburns': 'no',
        'skin_phototype': 'IV',
        'multiple_atypical_moles': 'no',
        'pigment_network': 'regular',
        'globules_streaks': 'absent',
        'blue_white_structures': 'absent',
        'vascular_structures': 'absent'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/skin_lesion', data=benign_payload, headers=headers)
p_ben = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Benign Nevus Profile: Result={p_ben['predictionResult']}, Score={p_ben['riskScore']}%, Level={p_ben['riskLevel']}")
print(f"  Explainable Factors ({len(p_ben['topFactors'])}):")
for f in p_ben['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_ben['riskLevel'] == 'LOW', f"Expected LOW, got {p_ben['riskLevel']}"

# 7. Regression Check: Parkinson's Module
pk_payload = json.dumps({
    'features': {
        'age': 71,
        'gender': 'male',
        'mdvp_fo_hz': 122.0,
        'jitter_percent': 0.014,
        'shimmer': 0.065,
        'hnr': 14.5,
        'tremor_severity': '3',
        'bradykinesia_score': '3'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/parkinson', data=pk_payload, headers=headers)
pk_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. Parkinson Regression Check: Result={pk_res['predictionResult']}, Score={pk_res['riskScore']}%, Level={pk_res['riskLevel']}")
assert pk_res['riskLevel'] == 'HIGH', f"Expected Parkinson HIGH, got {pk_res['riskLevel']}"

# 8. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 9. Detail Fetch Check
last_pred_id = p_mel['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 9. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL SKIN LESION ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
