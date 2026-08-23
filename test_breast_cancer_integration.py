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

# 2. Check Breast Cancer Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/breast_cancer', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Breast Cancer Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}, Type: {d_res['assessmentType']}")
assert d_res['modelVersion'] == 'v2.0.0', f"Expected v2.0.0, got {d_res['modelVersion']}"

# 3. Test High Risk Malignant Fine Needle Aspirate Preset
malignant_payload = json.dumps({
    'features': {
        'age': 58,
        'gender': 'female',
        'sex': 'female',
        'family_history_breast_cancer': 'yes',
        'previous_breast_cancer': 'no',
        'previous_breast_biopsy': 'yes',
        'previous_atypical_lesion': 'no',
        'palpable_lump': 'yes',
        'lump_duration': '1–6 months',
        'lump_change': 'increasing',
        'breast_pain': 'no',
        'nipple_discharge': 'yes',
        'bloody_nipple_discharge': 'yes',
        'nipple_retraction': 'yes',
        'skin_retraction': 'yes',
        'skin_thickening': 'no',
        'axillary_lump': 'yes',
        'breast_side': 'left',
        'lesion_location': 'upper outer quadrant',
        'imaging_available': 'yes',
        'imaging_type': 'mammogram',
        'imaging_result': 'highly suspicious',
        'birads_category': '5',
        'sample_available': 'yes',
        'sample_type': 'fine needle aspirate',
        'pathology_available': 'no',
        'pathology_result': 'unknown',
        'radius_mean': 18.2,
        'texture_mean': 24.8,
        'perimeter_mean': 124.0,
        'area_mean': 1150.0,
        'smoothness_mean': 0.118,
        'compactness_mean': 0.185,
        'concavity_mean': 0.225,
        'symmetry_mean': 0.240,
        'fractal_dimension_mean': 0.078
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/breast_cancer', data=malignant_payload, headers=headers)
p_mal = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. Malignant FNA Profile: Result={p_mal['predictionResult']}, Score={p_mal['riskScore']}%, Level={p_mal['riskLevel']}")
print(f"  Explainable Factors ({len(p_mal['topFactors'])}):")
for f in p_mal['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_mal['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_mal['riskLevel']}"

# 4. Test Borderline / Indeterminate Morphology Preset
borderline_payload = json.dumps({
    'features': {
        'age': 49,
        'gender': 'female',
        'sex': 'female',
        'family_history_breast_cancer': 'no',
        'previous_breast_cancer': 'no',
        'previous_breast_biopsy': 'no',
        'previous_atypical_lesion': 'no',
        'palpable_lump': 'yes',
        'lump_duration': '6–12 months',
        'lump_change': 'stable',
        'breast_pain': 'no',
        'nipple_discharge': 'no',
        'bloody_nipple_discharge': 'no',
        'nipple_retraction': 'no',
        'skin_retraction': 'no',
        'skin_thickening': 'no',
        'axillary_lump': 'no',
        'breast_side': 'right',
        'lesion_location': 'upper inner quadrant',
        'imaging_available': 'yes',
        'imaging_type': 'breast ultrasound',
        'imaging_result': 'suspicious',
        'birads_category': '4',
        'sample_available': 'yes',
        'sample_type': 'fine needle aspirate',
        'pathology_available': 'no',
        'pathology_result': 'unknown',
        'radius_mean': 14.8,
        'texture_mean': 19.5,
        'perimeter_mean': 95.0,
        'area_mean': 680.0,
        'smoothness_mean': 0.098,
        'compactness_mean': 0.108,
        'concavity_mean': 0.085,
        'symmetry_mean': 0.185,
        'fractal_dimension_mean': 0.064
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/breast_cancer', data=borderline_payload, headers=headers)
p_bord = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Borderline FNA Profile: Result={p_bord['predictionResult']}, Score={p_bord['riskScore']}%, Level={p_bord['riskLevel']}")
print(f"  Explainable Factors ({len(p_bord['topFactors'])}):")
for f in p_bord['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_bord['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_bord['riskLevel']}"

# 5. Test High-Risk Clinical Context with Atypical Biopsy Preset
atypical_payload = json.dumps({
    'features': {
        'age': 54,
        'gender': 'female',
        'sex': 'female',
        'family_history_breast_cancer': 'yes',
        'previous_breast_cancer': 'no',
        'previous_breast_biopsy': 'yes',
        'previous_atypical_lesion': 'yes',
        'palpable_lump': 'yes',
        'lump_duration': '1–6 months',
        'lump_change': 'increasing',
        'breast_pain': 'yes',
        'nipple_discharge': 'no',
        'bloody_nipple_discharge': 'no',
        'nipple_retraction': 'no',
        'skin_retraction': 'no',
        'skin_thickening': 'no',
        'axillary_lump': 'no',
        'breast_side': 'left',
        'lesion_location': 'upper outer quadrant',
        'imaging_available': 'yes',
        'imaging_type': 'mammogram',
        'imaging_result': 'suspicious',
        'birads_category': '4',
        'sample_available': 'yes',
        'sample_type': 'core needle biopsy',
        'pathology_available': 'yes',
        'pathology_result': 'atypical / indeterminate',
        'radius_mean': 14.6,
        'texture_mean': 20.8,
        'perimeter_mean': 94.0,
        'area_mean': 665.0,
        'smoothness_mean': 0.096,
        'compactness_mean': 0.105,
        'concavity_mean': 0.082,
        'symmetry_mean': 0.182,
        'fractal_dimension_mean': 0.063
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/breast_cancer', data=atypical_payload, headers=headers)
p_aty = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. High-Risk Context Profile: Result={p_aty['predictionResult']}, Score={p_aty['riskScore']}%, Level={p_aty['riskLevel']}")
print(f"  Explainable Factors ({len(p_aty['topFactors'])}):")
for f in p_aty['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_aty['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_aty['riskLevel']}"

# 6. Test Benign Fibroadenoma Preset
benign_payload = json.dumps({
    'features': {
        'age': 32,
        'gender': 'female',
        'sex': 'female',
        'family_history_breast_cancer': 'no',
        'previous_breast_cancer': 'no',
        'previous_breast_biopsy': 'no',
        'previous_atypical_lesion': 'no',
        'palpable_lump': 'yes',
        'lump_duration': '> 1 year',
        'lump_change': 'stable',
        'breast_pain': 'no',
        'nipple_discharge': 'no',
        'bloody_nipple_discharge': 'no',
        'nipple_retraction': 'no',
        'skin_retraction': 'no',
        'skin_thickening': 'no',
        'axillary_lump': 'no',
        'breast_side': 'right',
        'lesion_location': 'lower outer quadrant',
        'imaging_available': 'yes',
        'imaging_type': 'breast ultrasound',
        'imaging_result': 'probably benign',
        'birads_category': '2',
        'sample_available': 'yes',
        'sample_type': 'fine needle aspirate',
        'pathology_available': 'yes',
        'pathology_result': 'benign',
        'radius_mean': 11.5,
        'texture_mean': 15.2,
        'perimeter_mean': 74.0,
        'area_mean': 420.0,
        'smoothness_mean': 0.082,
        'compactness_mean': 0.045,
        'concavity_mean': 0.025,
        'symmetry_mean': 0.160,
        'fractal_dimension_mean': 0.058
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/breast_cancer', data=benign_payload, headers=headers)
p_ben = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Benign Fibroadenoma Profile: Result={p_ben['predictionResult']}, Score={p_ben['riskScore']}%, Level={p_ben['riskLevel']}")
print(f"  Explainable Factors ({len(p_ben['topFactors'])}):")
for f in p_ben['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_ben['riskLevel'] == 'LOW', f"Expected LOW, got {p_ben['riskLevel']}"

# 7. Regression Check: Skin Lesion Module
sl_payload = json.dumps({
    'features': {
        'age': 59,
        'asymmetry': '2',
        'border_irregularity': '2',
        'color_variation': '4',
        'diameter_mm': 9.5,
        'evolution_changes': 'yes',
        'bleeding': 'yes'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/skin_lesion', data=sl_payload, headers=headers)
sl_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. Skin Lesion Regression Check: Result={sl_res['predictionResult']}, Score={sl_res['riskScore']}%, Level={sl_res['riskLevel']}")
assert sl_res['riskLevel'] == 'HIGH', f"Expected Skin Lesion HIGH, got {sl_res['riskLevel']}"

# 8. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 9. Detail Fetch Check
last_pred_id = p_mal['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 9. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL BREAST NEOPLASM ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
