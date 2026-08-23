# MEDIPRED-X Relational Database Schema & Data Dictionary

Database Platform: PostgreSQL (Production) / In-Memory H2 (Dev / Testing)

---

## 1. Table Definitions & Entity Relationships

### `roles`
Stores authorization role authorities.
- `id` (BIGINT, Primary Key)
- `name` (VARCHAR(50), Unique, Not Null) — e.g. `ROLE_USER`, `ROLE_ADMIN`

### `users`
Core user authentication table.
- `id` (BIGINT, Primary Key)
- `email` (VARCHAR(100), Unique, Not Null)
- `password` (VARCHAR(255), Not Null, BCrypt Encrypted)
- `full_name` (VARCHAR(100), Not Null)
- `date_of_birth` (DATE)
- `gender` (VARCHAR(20))
- `active` (BOOLEAN, Default: `true`)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### `user_roles`
Join table mapping users to roles (Many-to-Many).
- `user_id` (BIGINT, Foreign Key -> `users.id`)
- `role_id` (BIGINT, Foreign Key -> `roles.id`)

### `patient_profiles`
Extended clinical demographic profile.
- `id` (BIGINT, Primary Key)
- `user_id` (BIGINT, Foreign Key -> `users.id`, Unique)
- `height_cm` (DOUBLE)
- `weight_kg` (DOUBLE)
- `phone` (VARCHAR(20))
- `blood_group` (VARCHAR(10))
- `profile_image_url` (VARCHAR(255))
- `emergency_contact` (VARCHAR(100))
- `bio` (VARCHAR(500))

### `diseases`
The 20 AI disease assessment modules metadata.
- `id` (BIGINT, Primary Key)
- `code` (VARCHAR(50), Unique, Not Null) — e.g. `hypertension`, `anemia`, `stroke`
- `name` (VARCHAR(100), Not Null)
- `category` (VARCHAR(50), Not Null)
- `description` (VARCHAR(1000))
- `assessment_type` (VARCHAR(20), Not Null) — `TABULAR`, `IMAGE`, `HYBRID`
- `model_name` (VARCHAR(100))
- `model_version` (VARCHAR(20))
- `icon_name` (VARCHAR(50))
- `active` (BOOLEAN, Default: `true`)
- `display_order` (INT)

### `disease_fields`
Dynamic form fields schema for each disease module.
- `id` (BIGINT, Primary Key)
- `disease_id` (BIGINT, Foreign Key -> `diseases.id`)
- `field_name` (VARCHAR(50), Not Null)
- `label` (VARCHAR(100), Not Null)
- `field_type` (VARCHAR(30), Not Null) — `NUMBER`, `SELECT`, `RADIO`, `SLIDER`, `CHECKBOX`, `IMAGE`
- `min_val` (DOUBLE)
- `max_val` (DOUBLE)
- `step_val` (DOUBLE)
- `unit` (VARCHAR(30))
- `options_json` (VARCHAR(2000))
- `tooltip` (VARCHAR(500))
- `default_value` (VARCHAR(100))
- `required` (BOOLEAN, Default: `true`)
- `display_order` (INT)

### `predictions`
Historical risk assessment results and probabilities.
- `id` (BIGINT, Primary Key)
- `user_id` (BIGINT, Foreign Key -> `users.id`)
- `disease_id` (BIGINT, Foreign Key -> `diseases.id`)
- `disease_code` (VARCHAR(50), Not Null)
- `disease_name` (VARCHAR(100), Not Null)
- `prediction_result` (VARCHAR(50), Not Null) — `LOW_RISK`, `MODERATE_RISK`, `HIGH_RISK`
- `risk_level` (VARCHAR(20), Not Null) — `LOW`, `MODERATE`, `HIGH`
- `risk_score` (DOUBLE) — `0.0` to `100.0`
- `probability` (DOUBLE) — `0.0` to `1.0`
- `model_name` (VARCHAR(100))
- `model_version` (VARCHAR(20))
- `explanation_json` (VARCHAR(4000)) — JSON list of top contributing factors
- `clinical_notes` (VARCHAR(1000))
- `disclaimer` (VARCHAR(500))
- `uploaded_image_url` (VARCHAR(255))
- `created_at` (TIMESTAMP)

### `prediction_inputs`
Stores recorded patient inputs for each historical assessment.
- `id` (BIGINT, Primary Key)
- `prediction_id` (BIGINT, Foreign Key -> `predictions.id`)
- `field_name` (VARCHAR(50), Not Null)
- `field_label` (VARCHAR(100))
- `field_value` (VARCHAR(500))
- `unit` (VARCHAR(30))

### `model_versions`
Registry of all 20 AI models and their validation benchmarks.
- `id` (BIGINT, Primary Key)
- `disease_code` (VARCHAR(50), Not Null)
- `disease_name` (VARCHAR(100), Not Null)
- `category` (VARCHAR(50), Not Null)
- `model_name` (VARCHAR(100), Not Null)
- `version` (VARCHAR(20), Not Null)
- `algorithm` (VARCHAR(100), Not Null)
- `training_dataset` (VARCHAR(255))
- `dataset_source` (VARCHAR(255))
- `sample_size` (INT)
- `accuracy` (DOUBLE)
- `precision_val` (DOUBLE)
- `recall_val` (DOUBLE)
- `f1_score` (DOUBLE)
- `roc_auc` (DOUBLE)
- `status` (VARCHAR(20), Default: `ACTIVE`)
- `training_date` (VARCHAR(30))
- `input_type` (VARCHAR(20))
- `updated_at` (TIMESTAMP)

### `audit_logs`
Security and administrative audit trail.
- `id` (BIGINT, Primary Key)
- `user_id` (BIGINT)
- `user_email` (VARCHAR(100))
- `action` (VARCHAR(50), Not Null)
- `details` (VARCHAR(500))
- `ip_address` (VARCHAR(50))
- `status` (VARCHAR(20))
- `timestamp` (TIMESTAMP)

### `refresh_tokens`
Manages JWT refresh tokens.
- `id` (BIGINT, Primary Key)
- `user_id` (BIGINT, Foreign Key -> `users.id`)
- `token` (VARCHAR(255), Unique, Not Null)
- `expiry_date` (TIMESTAMP, Not Null)

### `contact_messages`
User and physician inquiries.
- `id` (BIGINT, Primary Key)
- `name` (VARCHAR(100), Not Null)
- `email` (VARCHAR(100), Not Null)
- `subject` (VARCHAR(150), Not Null)
- `message` (VARCHAR(2000), Not Null)
- `resolved` (BOOLEAN, Default: `false`)
- `created_at` (TIMESTAMP)
