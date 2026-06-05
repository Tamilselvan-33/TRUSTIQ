# TrustIQ – AI-Powered MSME Trust Score & Credit Intelligence Platform

TrustIQ is a startup-grade, institutional credit assessment engine that generates alternate Trust Scores for Micro, Small, and Medium Enterprises (MSMEs) using non-traditional financial datasets. The platform enables fast capital lending decisions for banks and empowers small businesses to optimize their credit profile.

---

## ⚡ Key Features

* **Dynamic Trust Score Engine**: Evaluates GST compliance consistency, invoice collection velocity, turnover stability, and supplier payouts to produce a score from 100 to 1000.
* **Explainable AI (SHAP Mappings)**: Explains the precise factor contributions (additions/deductions) that influence the business's credit rating.
* **Invoice Loop Fraud Guard**: Scans incoming/outgoing bills to isolate duplicate invoices and circular cash cycles.
* **Credit Simulator Sliders**: Real-time slider controllers to test how paying vendors quicker or increasing revenue stability shifts borrowing eligibility.
* **Pre-Approved Capital Matcher**: Custom-matches loan programs from participating banks based on the real-time Trust Score.

---

## 🛠️ Technology Stack

* **Frontend**: React, Tailwind CSS, React Router v6, Axios, Recharts, Lucide React
* **Backend**: Node.js, Express.js, JWT, Mongoose, Multer
* **AI/ML Service**: Python 3.14, FastAPI, Pydantic, Scikit-Learn, Pandas

---

## 🚀 Quick Start & Launch Instructions

### Prerequisites
* **Node.js** (v18 or higher)
* **Python** (v3.10 or higher)
* **MongoDB** (running locally on port 27017 or a MongoDB Atlas URI)

### 1. Database Seeding & Setup
1. Open the backend environment folder:
   ```bash
   cd backend
   ```
2. Setup your environment variables by editing `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/trustiq
   JWT_SECRET=trustiqjwtsecretkey987654321
   AI_SERVICE_URL=http://127.0.0.1:8000
   ```
3. Run the database seeder to populate sample datasets (MSME logs, invoices, and default credentials):
   ```bash
   npm run seed
   ```

### 2. Launch Express Backend Server
1. Inside the `backend` directory, launch the Node server:
   ```bash
   npm run dev
   ```
   *The Express server boots on port `5000`.*

### 3. Launch Python AI Service
1. Open the Python AI service folder:
   ```bash
   cd ../ai_service
   ```
2. Install Python dependencies:
   ```bash
   pip install fastapi uvicorn pydantic pandas scikit-learn
   ```
3. Start the FastAPI uvicorn daemon:
   ```bash
   uvicorn app:app --reload --port 8000
   ```
   *The AI API runs on port `8000`.*

### 4. Launch React Frontend App
1. Open the frontend React workspace:
   ```bash
   cd ../frontend
   ```
2. Install client dependencies and run the developer server:
   ```bash
   npm install
   ```
3. Start Vite:
   ```bash
   npm run dev
   ```
   *Vite opens on port `3000`.*

---

## 🔑 Demo Access credentials (One-Click Login Enabled)

* **MSME Owner Account**:
  * Email: `owner@trustiq.com`
  * Password: `password123`
* **Bank Loan Officer Account**:
  * Email: `banker@trustiq.com`
  * Password: `password123`
* **System Admin Account**:
  * Email: `admin@trustiq.com`
  * Password: `password123`
