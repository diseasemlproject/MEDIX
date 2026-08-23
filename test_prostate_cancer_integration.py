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

# 2. Check Prostate Cancer Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/prostate_cancer', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Prostate Cancer Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}, Type: {d_res['assessmentType']}")
assert d_res['modelVersion'] == 'v1.2.0', f"Expected v1.2.0, got {d_res['modelVersion']}"

# 3. Test High Risk Elevated Prostate Risk Profile Preset
elevated_payload = json.dumps({
    'features': {
        'age': 71,
        'gender': 'male',
        'psa_level': 9.2,
        'free_psa_ng_ml': 0.87,
        'free_psa_pct': 9.5,
        'prostate_volume_cc': 52,
        'dre_result': 'abnormal',
        'dre_finding': 'palpable nodule',
        'dre_laterality': 'right',
        'dre_consistency': 'hard',
        'family_history': 'yes',
        'family_history_prostate_cancer': 'brother',
        'prior_biopsy': 'no',
        'previous_prostate_biopsy': 'no',
        'psa_trend': 'increasing',
        'psa_velocity': '1.4',
        'mri_available': 'yes',
        'pirads_category': '4',
        'pathology_available': 'no',
        'pathology_result': 'unknown',
        'difficulty_urination': 'yes',
        'weak_stream': 'yes',
        'nocturia': 'yes',
        'bph_history': 'no',
        'prostatitis_history': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/prostate_cancer', data=elevated_payload, headers=headers)
p_elev = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. Elevated Prostate Profile: Result={p_elev['predictionResult']}, Score={p_elev['riskScore']}%, Level={p_elev['riskLevel']}")
print(f"  Explainable Factors ({len(p_elev['topFactors'])}):")
for f in p_elev['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_elev['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_elev['riskLevel']}"

# 4. Test High Risk Abnormal DRE Profile Preset
dre_payload = json.dumps({
    'features': {
        'age': 68,
        'gender': 'male',
        'psa_level': 6.5,
        'free_psa_ng_ml': 0.72,
        'free_psa_pct': 11.0,
        'prostate_volume_cc': 40,
        'dre_result': 'abnormal',
        'dre_finding': 'induration',
        'dre_laterality': 'bilateral',
        'dre_consistency': 'firm',
        'family_history': 'yes',
        'family_history_prostate_cancer': 'father',
        'prior_biopsy': 'no',
        'previous_prostate_biopsy': 'no',
        'psa_trend': 'increasing',
        'psa_velocity': '0.9',
        'mri_available': 'yes',
        'pirads_category': '4',
        'pathology_available': 'no',
        'pathology_result': 'unknown'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/prostate_cancer', data=dre_payload, headers=headers)
p_dre = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. Abnormal DRE Profile: Result={p_dre['predictionResult']}, Score={p_dre['riskScore']}%, Level={p_dre['riskLevel']}")
print(f"  Explainable Factors ({len(p_dre['topFactors'])}):")
for f in p_dre['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_dre['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_dre['riskLevel']}"

# 5. Test High PSA Density Profile Preset
psad_payload = json.dumps({
    'features': {
        'age': 65,
        'gender': 'male',
        'psa_level': 7.8,
        'free_psa_ng_ml': 0.82,
        'free_psa_pct': 10.5,
        'prostate_volume_cc': 30,
        'dre_result': 'normal',
        'family_history': 'yes',
        'family_history_prostate_cancer': 'father',
        'prior_biopsy': 'no',
        'previous_prostate_biopsy': 'no',
        'psa_trend': 'increasing',
        'mri_available': 'yes',
        'pirads_category': '4',
        'pathology_available': 'no',
        'pathology_result': 'unknown'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/prostate_cancer', data=psad_payload, headers=headers)
p_psad = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. High PSA Density Profile: Result={p_psad['predictionResult']}, Score={p_psad['riskScore']}%, Level={p_psad['riskLevel']}")
print(f"  Explainable Factors ({len(p_psad['topFactors'])}):")
for f in p_psad['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_psad['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_psad['riskLevel']}"

# 6. Test Intermediate PSA Profile Preset
inter_payload = json.dumps({
    'features': {
        'age': 62,
        'gender': 'male',
        'psa_level': 5.4,
        'free_psa_ng_ml': 0.95,
        'free_psa_pct': 17.5,
        'prostate_volume_cc': 48,
        'dre_result': 'normal',
        'family_history': 'no',
        'family_history_prostate_cancer': 'none known',
        'prior_biopsy': 'no',
        'previous_prostate_biopsy': 'no',
        'psa_trend': 'stable',
        'mri_available': 'yes',
        'pirads_category': '3',
        'pathology_available': 'no',
        'pathology_result': 'unknown',
        'bph_history': 'yes'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/prostate_cancer', data=inter_payload, headers=headers)
p_inter = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Intermediate PSA Profile: Result={p_inter['predictionResult']}, Score={p_inter['riskScore']}%, Level={p_inter['riskLevel']}")
print(f"  Explainable Factors ({len(p_inter['topFactors'])}):")
for f in p_inter['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_inter['riskLevel'] == 'MODERATE', f"Expected MODERATE, got {p_inter['riskLevel']}"

# 7. Test Lower-Risk Prostate Profile Preset
low_payload = json.dumps({
    'features': {
        'age': 54,
        'gender': 'male',
        'psa_level': 1.2,
        'free_psa_ng_ml': 0.34,
        'free_psa_pct': 28.0,
        'prostate_volume_cc': 32,
        'dre_result': 'normal',
        'family_history': 'no',
        'family_history_prostate_cancer': 'none known',
        'prior_biopsy': 'no',
        'previous_prostate_biopsy': 'no',
        'psa_trend': 'stable',
        'mri_available': 'no',
        'pirads_category': '1',
        'pathology_available': 'no',
        'pathology_result': 'unknown'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/prostate_cancer', data=low_payload, headers=headers)
p_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. Lower-Risk Profile: Result={p_low['predictionResult']}, Score={p_low['riskScore']}%, Level={p_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_low['topFactors'])}):")
for f in p_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_low['riskLevel'] == 'LOW', f"Expected LOW, got {p_low['riskLevel']}"

# 8. Regression Check: Breast Cancer Module
bc_payload = json.dumps({
    'features': {
        'radius_mean': 18.2,
        'texture_mean': 24.8,
        'perimeter_mean': 124.0,
        'area_mean': 1150.0,
        'concavity_mean': 0.225,
        'smoothness_mean': 0.118,
        'compactness_mean': 0.185,
        'symmetry_mean': 0.240,
        'fractal_dimension_mean': 0.078
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/breast_cancer', data=bc_payload, headers=headers)
bc_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. Breast Cancer Regression Check: Result={bc_res['predictionResult']}, Score={bc_res['riskScore']}%, Level={bc_res['riskLevel']}")
assert bc_res['riskLevel'] == 'HIGH', f"Expected Breast Cancer HIGH, got {bc_res['riskLevel']}"

# 9. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 9. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 10. Detail Fetch Check
last_pred_id = p_elev['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 10. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL PROSTATE NEOPLASM ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
