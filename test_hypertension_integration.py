import urllib.request
import json

# 1. Login
login_payload = json.dumps({'email': 'demo@medipredx.com', 'password': 'Demo@1234'}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/auth/login', data=login_payload, headers={'Content-Type': 'application/json'})
res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
token = res['data']['accessToken']
print('[OK] Auth Login Token acquired successfully for demo patient')

headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}

# 2. Check Hypertension Disease Details
req = urllib.request.Request('http://localhost:8080/api/diseases/hypertension', headers=headers)
d_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] Fetched Hypertension Disease: Model {d_res['modelName']} ({d_res['modelVersion']}), Fields Count: {len(d_res['fields'])}")

# 3. Test High Risk Hypertension Prediction (Wrap in features)
hyp_high = json.dumps({
    'features': {
        'age': 56,
        'sex': 'male',
        'height_cm': 175,
        'weight_kg': 95.5,
        'bmi': 31.2,
        'systolic_bp': 155,
        'diastolic_bp': 98,
        'bp_measurement_type': 'clinic',
        'previous_diagnosis': 'yes',
        'bp_medication': 'yes',
        'fasting_glucose': 125,
        'cholesterol': 245,
        'hba1c': 6.2,
        'hdl_cholesterol': 40,
        'ldl_cholesterol': 160,
        'triglycerides': 210,
        'serum_creatinine': 1.1,
        'egfr': 82,
        'diabetes_status': 'prediabetes',
        'kidney_disease': 'no',
        'previous_cvd': 'no',
        'previous_stroke': 'no',
        'family_history': 'yes',
        'smoking_status': 'current',
        'cigarettes_per_day': 15,
        'smoking_years': 22,
        'alcohol_consumption': 'moderate',
        'weekly_exercise': '1-2',
        'sleep_duration': 5.5,
        'sleep_apnea': 'yes',
        'stress_level': 'high',
        'high_salt_diet': 'yes'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/hypertension', data=hyp_high, headers=headers)
p_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] High Risk Hypertension: Result={p_res['predictionResult']}, Score={p_res['riskScore']}%, Level={p_res['riskLevel']}")
print(f"  Explainable Factors ({len(p_res['topFactors'])}):")
for f in p_res['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")

# 4. Test Low Risk Hypertension Prediction
hyp_low = json.dumps({
    'features': {
        'age': 32,
        'sex': 'female',
        'height_cm': 168,
        'weight_kg': 63.2,
        'bmi': 22.4,
        'systolic_bp': 118,
        'diastolic_bp': 76,
        'bp_measurement_type': 'home',
        'previous_diagnosis': 'no',
        'bp_medication': 'no',
        'fasting_glucose': 88,
        'cholesterol': 172,
        'hba1c': 5.1,
        'hdl_cholesterol': 58,
        'ldl_cholesterol': 92,
        'triglycerides': 110,
        'serum_creatinine': 0.85,
        'egfr': 110,
        'diabetes_status': 'no',
        'kidney_disease': 'no',
        'previous_cvd': 'no',
        'previous_stroke': 'no',
        'family_history': 'no',
        'smoking_status': 'never',
        'alcohol_consumption': 'occasional',
        'weekly_exercise': '5+',
        'sleep_duration': 7.5,
        'sleep_apnea': 'no',
        'stress_level': 'low',
        'high_salt_diet': 'no'
    }
}).encode('utf-8')

req = urllib.request.Request('http://localhost:8080/api/predictions/hypertension', data=hyp_low, headers=headers)
p_res_low = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] Low Risk Hypertension: Result={p_res_low['predictionResult']}, Score={p_res_low['riskScore']}%, Level={p_res_low['riskLevel']}")
print(f"  Explainable Factors ({len(p_res_low['topFactors'])}):")
for f in p_res_low['topFactors']:
    print(f"   * {f['featureName']}: {f['patientValue']} [{f['impact']}]")

# 5. Test Anemia (Regression test for existing 19 diseases)
anemia_payload = json.dumps({
    'features': {
        'gender': 'female',
        'hemoglobin': 10.2,
        'hematocrit': 31.0,
        'mcv': 75.0,
        'mch': 24.0,
        'mchc': 31.5,
        'rbc': 3.8,
        'serum_iron': 42.0
    }
}).encode('utf-8')
req = urllib.request.Request('http://localhost:8080/api/predictions/anemia', data=anemia_payload, headers=headers)
anemia_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] Anemia Module (Regression Check): Result={anemia_res['predictionResult']}, Score={anemia_res['riskScore']}%, Level={anemia_res['riskLevel']}")

# 6. Check Prediction History
req = urllib.request.Request('http://localhost:8080/api/predictions/all', headers=headers)
h_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] History check: Patient now has {len(h_res)} assessments in audit ledger.")

# 7. Check Detail of First Prediction
pred_id = p_res['predictionId']
req = urllib.request.Request(f'http://localhost:8080/api/predictions/{pred_id}', headers=headers)
detail_res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))['data']
print(f"[OK] Prediction Detail fetch check (ID: {pred_id}): Inputs count={len(detail_res['inputs'])}, Factors count={len(detail_res['topFactors'])}")
