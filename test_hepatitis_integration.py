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

# 2. Check Hepatitis Disease Metadata
req = urllib.request.Request('http://localhost:8080/api/diseases/hepatitis', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 2. Fetched Hepatitis Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")
assert d_res['modelVersion'] == 'v1.2.0', f"Expected v1.2.0, got {d_res['modelVersion']}"

# 3. Test High Risk Acute Hepatocellular Injury Preset
hep_acute = json.dumps({
    'features': {
        'age': 41,
        'gender': 'male',
        'sex': 'male',
        'pregnancy_status': 'not_pregnant',
        'body_weight': 74.0,
        'height_cm': 175.0,
        'alt_sgpt': 480,
        'alt': 480,
        'ast_sgot': 390,
        'ast': 390,
        'total_bilirubin': 4.8,
        'bilirubin': 4.8,
        'direct_bilirubin': 3.2,
        'alkaline_phosphatase': 380,
        'alp': 380,
        'ggt_gamma_gt': 195,
        'total_proteins': 6.2,
        'total_protein': 6.2,
        'albumin': 2.8,
        'serum_albumin': 2.8,
        'prothrombin_time': 19.5,
        'inr': 1.65,
        'alt_uln': 40.0,
        'alp_uln': 120.0,
        'jaundice': 'yes',
        'jaundice_severity': 'moderate',
        'dark_urine': 'yes',
        'pale_clay_stool': 'no',
        'fatigue': 'severe',
        'loss_of_appetite': 'yes',
        'nausea': 'yes',
        'vomiting': 'yes',
        'ruq_pain': 'yes',
        'fever': 'yes',
        'joint_pain': 'yes',
        'pruritus': 'no',
        'anti_hav_igm': 'positive',
        'hbsag': 'negative',
        'anti_hbc_igm': 'negative',
        'anti_hcv': 'negative',
        'anti_hev_igm': 'negative',
        'clinical_course': 'newly detected acute',
        'alcohol_use': 'none',
        'wbc_count': 5.8,
        'platelet_count': 185,
        'hemoglobin': 13.8,
        'serum_creatinine': 1.1
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/hepatitis', data=hep_acute, headers=headers)
p_acute = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 3. High Risk Acute Hepatocellular Injury: Result={p_acute['predictionResult']}, Score={p_acute['riskScore']}%, Level={p_acute['riskLevel']}")
print(f"  Explainable Factors ({len(p_acute['topFactors'])}):")
for f in p_acute['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_acute['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_acute['riskLevel']}"

# 4. Test High Risk Acute Viral Hepatitis Pattern Preset
hep_viral = json.dumps({
    'features': {
        'age': 29,
        'gender': 'male',
        'sex': 'male',
        'pregnancy_status': 'not_pregnant',
        'body_weight': 68.0,
        'height_cm': 172.0,
        'alt_sgpt': 850,
        'alt': 850,
        'ast_sgot': 640,
        'ast': 640,
        'total_bilirubin': 5.4,
        'bilirubin': 5.4,
        'direct_bilirubin': 3.8,
        'alkaline_phosphatase': 220,
        'alp': 220,
        'ggt_gamma_gt': 160,
        'total_proteins': 6.5,
        'total_protein': 6.5,
        'albumin': 3.3,
        'serum_albumin': 3.3,
        'prothrombin_time': 16.2,
        'inr': 1.35,
        'alt_uln': 40.0,
        'alp_uln': 120.0,
        'jaundice': 'yes',
        'jaundice_severity': 'severe',
        'dark_urine': 'yes',
        'pale_clay_stool': 'no',
        'fatigue': 'severe',
        'loss_of_appetite': 'yes',
        'nausea': 'yes',
        'vomiting': 'no',
        'ruq_pain': 'yes',
        'fever': 'yes',
        'joint_pain': 'yes',
        'pruritus': 'no',
        'anti_hav_igm': 'negative',
        'hbsag': 'positive',
        'anti_hbc_igm': 'positive',
        'total_anti_hbc': 'positive',
        'anti_hbs': 'negative',
        'hbeag': 'positive',
        'anti_hbe': 'negative',
        'hbv_dna': '1,200,000 IU/mL',
        'anti_hcv': 'negative',
        'anti_hev_igm': 'negative',
        'clinical_course': 'newly detected acute',
        'alcohol_use': 'none',
        'wbc_count': 4.9,
        'platelet_count': 160,
        'hemoglobin': 14.2,
        'serum_creatinine': 0.9
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/hepatitis', data=hep_viral, headers=headers)
p_viral = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 4. High Risk Acute Viral Hepatitis Pattern: Result={p_viral['predictionResult']}, Score={p_viral['riskScore']}%, Level={p_viral['riskLevel']}")
print(f"  Explainable Factors ({len(p_viral['topFactors'])}):")
for f in p_viral['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_viral['riskLevel'] == 'HIGH', f"Expected HIGH, got {p_viral['riskLevel']}"

# 5. Test Cholestatic Liver Injury Preset
hep_chole = json.dumps({
    'features': {
        'age': 52,
        'gender': 'female',
        'sex': 'female',
        'pregnancy_status': 'not_pregnant',
        'body_weight': 62.0,
        'height_cm': 160.0,
        'alt_sgpt': 85,
        'alt': 85,
        'ast_sgot': 75,
        'ast': 75,
        'total_bilirubin': 2.8,
        'bilirubin': 2.8,
        'direct_bilirubin': 2.0,
        'alkaline_phosphatase': 480,
        'alp': 480,
        'ggt_gamma_gt': 320,
        'total_proteins': 6.8,
        'total_protein': 6.8,
        'albumin': 3.5,
        'serum_albumin': 3.5,
        'prothrombin_time': 13.0,
        'inr': 1.05,
        'alt_uln': 40.0,
        'alp_uln': 120.0,
        'jaundice': 'yes',
        'jaundice_severity': 'mild',
        'dark_urine': 'yes',
        'pale_clay_stool': 'yes',
        'fatigue': 'moderate',
        'loss_of_appetite': 'no',
        'nausea': 'no',
        'vomiting': 'no',
        'ruq_pain': 'no',
        'fever': 'no',
        'joint_pain': 'no',
        'pruritus': 'yes',
        'anti_hav_igm': 'negative',
        'hbsag': 'negative',
        'anti_hbc_igm': 'negative',
        'anti_hcv': 'negative',
        'anti_hev_igm': 'negative',
        'clinical_course': 'cholestatic investigation',
        'alcohol_use': 'occasional',
        'wbc_count': 6.5,
        'platelet_count': 240,
        'hemoglobin': 12.8,
        'serum_creatinine': 0.8
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/hepatitis', data=hep_chole, headers=headers)
p_chole = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 5. Cholestatic Liver Injury: Result={p_chole['predictionResult']}, Score={p_chole['riskScore']}%, Level={p_chole['riskLevel']}")
print(f"  Explainable Factors ({len(p_chole['topFactors'])}):")
for f in p_chole['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")

# 6. Test Normal Liver Function Preset
hep_norm = json.dumps({
    'features': {
        'age': 28,
        'gender': 'male',
        'sex': 'male',
        'pregnancy_status': 'not_pregnant',
        'body_weight': 70.0,
        'height_cm': 178.0,
        'alt_sgpt': 24,
        'alt': 24,
        'ast_sgot': 22,
        'ast': 22,
        'total_bilirubin': 0.8,
        'bilirubin': 0.8,
        'direct_bilirubin': 0.2,
        'alkaline_phosphatase': 75,
        'alp': 75,
        'ggt_gamma_gt': 28,
        'total_proteins': 7.2,
        'total_protein': 7.2,
        'albumin': 4.4,
        'serum_albumin': 4.4,
        'prothrombin_time': 12.0,
        'inr': 1.00,
        'alt_uln': 40.0,
        'alp_uln': 120.0,
        'jaundice': 'no',
        'dark_urine': 'no',
        'pale_clay_stool': 'no',
        'fatigue': 'none',
        'loss_of_appetite': 'no',
        'nausea': 'no',
        'vomiting': 'no',
        'ruq_pain': 'no',
        'fever': 'no',
        'joint_pain': 'no',
        'pruritus': 'no',
        'anti_hav_igm': 'negative',
        'hbsag': 'negative',
        'anti_hbc_igm': 'negative',
        'anti_hcv': 'negative',
        'anti_hev_igm': 'negative',
        'clinical_course': 'normal baseline screening',
        'alcohol_use': 'none',
        'wbc_count': 7.1,
        'platelet_count': 280,
        'hemoglobin': 15.0,
        'serum_creatinine': 0.9
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/hepatitis', data=hep_norm, headers=headers)
p_norm = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 6. Normal Liver Function: Result={p_norm['predictionResult']}, Score={p_norm['riskScore']}%, Level={p_norm['riskLevel']}")
print(f"  Explainable Factors ({len(p_norm['topFactors'])}):")
for f in p_norm['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")
assert p_norm['riskLevel'] == 'LOW', f"Expected LOW, got {p_norm['riskLevel']}"

# 7. Regression Check: Dengue Module
dengue_payload = json.dumps({
    'features': {
        'fever_duration_days': 5,
        'platelet_count': 42000,
        'hematocrit_pct': 49.0,
        'ns1_antigen': 'positive',
        'severe_joint_pain': 'yes',
        'tourniquet_test': 'positive'
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/dengue', data=dengue_payload, headers=headers)
dengue_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 7. Dengue Regression Check: Result={dengue_res['predictionResult']}, Score={dengue_res['riskScore']}%, Level={dengue_res['riskLevel']}")
assert dengue_res['riskLevel'] == 'HIGH', f"Expected Dengue HIGH, got {dengue_res['riskLevel']}"

# 8. History Audit Ledger Check
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
history_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 8. History Audit Ledger Check: Total assessments recorded = {len(history_res)}")

# 9. Detail Fetch Check
last_pred_id = p_acute['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{last_pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] 9. Detail Fetch (ID: {last_pred_id}): Disease={detail_res['diseaseName']}, Model={detail_res['modelName']} ({detail_res['modelVersion']}), Stored Inputs={len(detail_res['inputs'])}, Stored Factors={len(detail_res['topFactors'])}")

print('\n*** ALL HEPATITIS — VIRAL/INFLAMMATORY ASSESSMENT MODULE TESTS PASSED PERFECTLY! ***\n')
