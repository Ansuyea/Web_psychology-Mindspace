# MindSpace — Rancangan ERD & Database

> Turunan dari brief §6. Nama database: `mindspace_db`.

---

## 1. Diagram ERD (Mermaid)

```mermaid
erDiagram
    users {
        INT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password_hash
        ENUM role "user|psychologist|admin"
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    psychologists {
        INT id PK
        INT user_id FK
        VARCHAR bio
        VARCHAR license_no
        TIMESTAMP created_at
    }

    service_areas {
        INT id PK
        VARCHAR name
        VARCHAR description
    }

    psychologist_service_areas {
        INT id PK
        INT psychologist_id FK
        INT service_area_id FK
    }

    assessment_categories {
        INT id PK
        VARCHAR name
        VARCHAR description
        INT sort_order
    }

    questions {
        INT id PK
        INT category_id FK
        TEXT question_text
        ENUM is_required "required|optional"
        ENUM question_type "multiple_choice|text"
        INT sort_order
    }

    answer_options {
        INT id PK
        INT question_id FK
        VARCHAR option_text
        INT sort_order
    }

    assessment_attempts {
        INT id PK
        INT user_id FK
        TIMESTAMP started_at
        TIMESTAMP completed_at
        ENUM status "in_progress|completed"
    }

    assessment_answers {
        INT id PK
        INT attempt_id FK
        INT question_id FK
        INT answer_option_id FK "nullable"
        TEXT answer_text "nullable"
        ENUM status "answered|skipped|unsure|prefer_not_to_say"
    }

    assessment_summaries {
        INT id PK
        INT attempt_id FK
        INT user_id FK
        TEXT summary_text
        INT identified_category_id FK "nullable"
        TIMESTAMP created_at
    }

    schedules {
        INT id PK
        INT psychologist_id FK
        DATE date
        TIME start_time
        TIME end_time
        ENUM status "available|booked|blocked"
    }

    reservations {
        INT id PK
        INT user_id FK
        INT schedule_id FK
        INT psychologist_id FK
        ENUM status "pending|confirmed|completed|cancelled"
        TIMESTAMP created_at
    }

    articles {
        INT id PK
        INT category_id FK
        VARCHAR title
        TEXT content
        VARCHAR author
        TIMESTAMP published_at
    }

    article_categories {
        INT id PK
        VARCHAR name
    }

    mood_logs {
        INT id PK
        INT user_id FK "required"
        TINYINT mood_value "1-5"
        TEXT note "nullable"
        DATE logged_at "unique per user per day"
        TIMESTAMP created_at
    }

    users ||--o| psychologists : has
    psychologists ||--o{ psychologist_service_areas : has
    service_areas ||--o{ psychologist_service_areas : used_in
    assessment_categories ||--o{ questions : contains
    questions ||--o{ answer_options : has
    users ||--o{ assessment_attempts : makes
    assessment_attempts ||--o{ assessment_answers : contains
    questions ||--o{ assessment_answers : answered_by
    assessment_attempts ||--o| assessment_summaries : produces
    users ||--o{ assessment_summaries : receives
    assessment_categories ||--o{ assessment_summaries : "maybe_identified"
    psychologists ||--o{ schedules : has
    users ||--o{ reservations : makes
    schedules ||--o| reservations : booked_by
    psychologists ||--o{ reservations : gets
    article_categories ||--o{ articles : has
    users ||--o{ mood_logs : records
```

---

## 2. Relasi Kunci & Constraint

| Relasi | Jenis | Keterangan |
|---|---|---|
| `users` → `psychologists` | 1:0..1 | Satu user role `psychologist` punya profil psikolog |
| `psychologists` ↔ `service_areas` | many-to-many | via `psychologist_service_areas` |
| `assessment_categories` → `questions` | 1:N | Kategori berisi banyak pertanyaan |
| `questions` → `answer_options` | 1:N | Pertanyaan tertutup punya pilihan |
| `users` → `assessment_attempts` | 1:N | Riwayat sesi asesmen |
| `assessment_attempts` → `assessment_answers` | 1:N | Jawaban per pertanyaan |
| `assessment_attempts` → `assessment_summaries` | 1:1 | Satu ringkasan per sesi |
| `psychologists` → `schedules` | 1:N | Slot jadwal |
| `users` + `schedules` → `reservations` | N:1:1 | Satu reservasi menempati satu slot (cegah double booking) |
| `article_categories` → `articles` | 1:N | Kategori artikel |
| `users` → `mood_logs` | 1:N | Log mood harian; `user_id` wajib (NOT NULL) |

### Constraint penting
- `users.email` = `UNIQUE`.
- `mood_logs(user_id, logged_at)` = `UNIQUE` → maksimal 1 log per user per hari.
- `mood_logs.mood_value` = `TINYINT` 1–5 (skala emoji).
- `reservations.schedule_id` = `UNIQUE` (satu slot hanya untuk satu reservasi) → mencegah double booking.
- Status jawaban asesmen: `answered/skipped/unsure/prefer_not_to_say`; `skipped` ≠ "tidak ada masalah".
- Semua tabel relevan punya `created_at`/`updated_at`.

---

## 3. Catatan Privasi & Retensi

- Data asesmen & mood bersifat sensitif; hanya diakses pihak berwenang.
- Ringkasan asesmen hanya dapat dilihat psikolog yang menerima reservasi dari user tersebut.
- Data asesmen/mood tidak boleh dikirim melalui email.
- Pertimbangkan retensi/penghapusan data sensitif sesuai kebijakan (ditinjau profesional).

---

## 4. Rencana Implementasi

- `database/schema.sql` → CREATE TABLE sesuai skema di atas (dibuat pada **Fase 2**).
- `database/seed.sql` → data dummy (psikolog, area layanan, pertanyaan, artikel).
