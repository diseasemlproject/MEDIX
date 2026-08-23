# MEDIPRED-X REST API Documentation

Base URL: `http://localhost:8080/api`  
Swagger UI: `http://localhost:8080/swagger-ui.html`  
OpenAPI JSON Spec: `http://localhost:8080/v3/api-docs`

---

## 1. Authentication Endpoints

### Register User
- **Endpoint**: `POST /api/auth/register`
- **Access**: Public
- **Request Body**:
```json
{
  "fullName": "Sarah Jenkins",
  "email": "sarah@example.com",
  "password": "SecurePassword@123",
  "dateOfBirth": "1994-06-15",
  "gender": "female",
  "termsAccepted": true
}
```
- **Response**: `200 OK` (Returns JWT access token, refresh token, user profile).

### Login
- **Endpoint**: `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "sarah@example.com",
  "password": "SecurePassword@123",
  "rememberMe": true
}
```

### Refresh Token
- **Endpoint**: `POST /api/auth/refresh`
- **Request Body**: `{ "refreshToken": "uuid-token-string" }`

### Logout
- **Endpoint**: `POST /api/auth/logout`
- **Headers**: `Authorization: Bearer <JWT>`

---

## 2. Disease Catalog Endpoints

### List All Diseases
- **Endpoint**: `GET /api/diseases`
- **Query Params**:
  - `category` (optional, e.g. `Cardiovascular`)
  - `search` (optional, e.g. `Hypertension`)

### Get Disease Schema & Dynamic Fields
- **Endpoint**: `GET /api/diseases/{code}`
- **Path Param**: `code` (e.g. `hypertension`, `anemia`, `pneumonia`)
- **Response**: Returns disease metadata along with all dynamic input fields, data types, validation bounds, units, and dropdown options.

---

## 3. AI Prediction Endpoints

### Execute Tabular Assessment
- **Endpoint**: `POST /api/predictions/{diseaseCode}`
- **Headers**: `Authorization: Bearer <JWT>`
- **Request Body**:
```json
{
  "features": {
    "systolic_bp": 145,
    "diastolic_bp": 92,
    "age": 52,
    "bmi": 28.4,
    "fasting_glucose": 110,
    "cholesterol": 210,
    "smoking": "no",
    "physical_activity": 2,
    "family_history": "yes"
  }
}
```
- **Response**: Returns `predictionResult` (`LOW_RISK` / `MODERATE_RISK` / `HIGH_RISK`), `probability`, `riskScore`, `topFactors` (with patient values and impact), `modelName`, and `disclaimer`.

### Execute Medical Image Inference
- **Endpoint**: `POST /api/predictions/{diseaseCode}/upload-image`
- **Headers**: `Authorization: Bearer <JWT>`, `Content-Type: multipart/form-data`
- **Form Data**: `file` (Binary image file)

### Get User Prediction History
- **Endpoint**: `GET /api/predictions?page=0&size=10`
- **Headers**: `Authorization: Bearer <JWT>`

### Get Assessment Details
- **Endpoint**: `GET /api/predictions/{id}`
- **Headers**: `Authorization: Bearer <JWT>`

---

## 4. Reports & PDF Endpoints

### Download Clinical PDF Report
- **Endpoint**: `GET /api/reports/{predictionId}/pdf`
- **Headers**: `Authorization: Bearer <JWT>`
- **Response**: `application/pdf` binary stream.

---

## 5. Admin Endpoints (`ROLE_ADMIN` required)

- `GET /api/admin/dashboard` — Platform KPIs & telemetry
- `GET /api/admin/users` — User directory with search & pagination
- `PUT /api/admin/users/{userId}/toggle-active` — Lock/unlock user account
- `GET /api/admin/models` — All 20 AI Model validation metrics & benchmarks
- `GET /api/admin/audit-logs` — Security audit trail
