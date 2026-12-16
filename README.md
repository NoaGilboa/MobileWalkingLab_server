# Mobile Walking Lab: Backend Server

The backend of **Mobile Walking Lab**, a gait-assessment system for physiotherapists. ESP32-S3 sensor devices on a treadmill record walking speed, hand pressure and foot lift; this **Node.js / Express** server stores the measurements, manages patients and session videos, and asks an LLM for treatment suggestions that the therapist reviews.

Built as a team project. Part of a larger system: [React dashboard](https://github.com/NoaGilboa/Mobile-Walking-Lab) · [ESP32-S3 sensor firmware](https://github.com/NoaGilboa/ESP32-S3-project) · [ESP32 camera firmware](https://github.com/NoaGilboa/esp32-camera-project)

## What it does

- **Therapists and patients**: registration, login, patient CRUD with search, sorting and paging, and timestamped notes per patient.
- **Device integration**: the ESP32 polls the server for start and stop commands, then uploads the session's sensor data as JSON.
- **Video**: session recordings are stored in **Azure Blob Storage** and served through read-only SAS links.
- **AI suggestions**: the patient's measurements are summarised and sent to the OpenAI API, which returns treatment recommendations for the therapist to review.
- **Security**: therapist passwords are hashed with bcrypt, and older plain-text passwords are re-hashed on the next login.
- **Deployment**: GitHub Actions builds and deploys to **Azure App Service**.

## Tech stack

Node.js · Express 5 · Azure SQL (mssql) · Azure Blob Storage · OpenAI API · Multer · Jest + Supertest · GitHub Actions

## Architecture

```
ESP32-S3 devices ──► Express API ──► Azure SQL
React dashboard  ──►     │      ──► Azure Blob Storage (video)
                          └────────► OpenAI API (recommendations)
```

Code is layered: `controllers/` (routes) → `services/` (business logic) → `dataAccess/` (SQL).

## Run locally

```bash
npm install
cp .env.example .env     # fill in the values below
npm start                # http://localhost:5001
```

| Variable | Purpose |
| --- | --- |
| `DB_SERVER`, `DB_NAME`, `DB_USER`, `DB_PASS` | Azure SQL connection |
| `AZURE_STORAGE_CONNECTION_STRING` | Video storage |
| `OPENAI_API_KEY` | Treatment recommendations |
| `PORT` | Server port (default 5001) |

## API overview

| Area | Base path |
| --- | --- |
| Therapists | `/api/therapists` |
| Patients, measurements, notes, AI recommendations | `/api/patients` |
| ESP32 commands and data upload | `/api/device` |
| Video upload and playback links | `/api/video` |

Full endpoint reference, database schema and the device protocol: [docs/API.md](docs/API.md).

## Tests

```bash
npm test
```

Jest and Supertest tests cover the therapist, patient and device controllers.
