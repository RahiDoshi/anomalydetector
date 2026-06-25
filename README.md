# Credit Card Anomaly Detection System

An end-to-end full-stack web application designed to detect fraudulent or anomalous credit card transactions. The system parses PDF credit card statements, extracts transaction details, processes them through a pre-trained machine learning model (Isolation Forest), and displays interactive visualization dashboards.

---

## 🚀 Key Features

* **FastAPI Backend (v2.0.0)**: High-performance backend hosting REST API endpoints for statement processing, predictive scoring, and reporting.
* **React + Vite Frontend**: Modern dashboard containing interactive charts (Recharts), anomaly detection tables, risk metrics cards, and a drag-and-drop statement uploader.
* **Unsupervised Machine Learning**: Powered by an Isolation Forest model to detect suspicious transaction behavior globally without requiring labeled fraud datasets.
* **Flexible Storage Modes**:
  * **Demo Mode (Default)**: Runs completely locally with zero setup, storing transaction files in localized JSON stores (`data/demo_store/`).
  * **Connected Mode**: Integrates directly with Supabase for user authentication, statement metadata storage, and transaction persistence.
* **PDF Parser**: Built-in parsers using `pdfplumber` and `pypdf` to extract dates, descriptions, amounts, and balances from credit card statements.

---

## 📁 Repository Structure

```
├── backend/                  # FastAPI Application
│   ├── routers/              # API endpoints (/upload, /predict, /dashboard, /report)
│   ├── services/             # Core logic (PDF parser, feature engineering, model loader, Supabase client)
│   ├── tests/                # Automated tests for parsing & API functions
│   ├── requirements.txt      # Python dependencies
│   └── .env.example          # Sample environment configuration file
│
├── frontend/                 # React SPA (Vite + Tailwind CSS v4)
│   ├── src/
│   │   ├── components/       # Reusable components (Navbar, StatsCard, AnomalyChart, TransactionTable)
│   │   ├── pages/            # View pages (Landing, Login, Dashboard, Upload, Results)
│   │   └── lib/              # API client & Supabase helpers
│   └── package.json          # Node dependencies & project scripts
│
├── models/                   # Serialized ML Models
│   └── isolation_forest.pkl  # Trained Isolation Forest model artifact
│
├── src/                      # Machine Learning Pipeline & Legacy code
│   ├── train_model.py        # Model training script
│   ├── preprocess.py         # Feature engineering helpers
│   ├── predict.py            # Local predictions script
│   └── load_data.py          # Legacy data load operations
│
└── supabase/                 # Database schema
    └── schema.sql            # Table definitions (uploads, transactions, results) & RLS policies
```

---

## 🛠️ Installation & Setup

### Prerequisites
* Python 3.11+
* Node.js 18+
* Supabase Account (Optional, only needed for Connected Mode)

---

### 1. Backend Setup

1. Navigate to the root directory and create a virtual environment:
   ```bash
   python -m venv venv311
   .\venv311\Scripts\activate
   ```
2. Install the required dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Configure environment variables:
   * Copy `backend/.env.example` to `backend/.env`.
   * For **Demo Mode (Local)**: Leave the Supabase keys empty.
   * For **Connected Mode (Supabase)**: Fill in your Supabase project details:
     ```env
     SUPABASE_URL=https://your-project-id.supabase.co
     SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
     ```
4. Start the FastAPI server:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port 8001 --reload
   ```
   * Open [http://localhost:8001/](http://localhost:8001/) to check the status.
   * View the Swagger API documentation at [http://localhost:8001/docs](http://localhost:8001/docs).

---

### 2. Frontend Setup

1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install Node packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open the app in your browser at [http://localhost:5173](http://localhost:5173).

---

### 3. Supabase Setup (Optional)
If running in Connected Mode:
1. Log in to your Supabase Console.
2. Open the **SQL Editor** in your project dashboard.
3. Paste the contents of [supabase/schema.sql](file:///c:/projects/creditcard/supabase/schema.sql) and click **Run**.
4. This will create the `uploads`, `transactions`, and `results` tables, and enable Row Level Security (RLS) policies.

---

## 🧠 Machine Learning Model

The anomaly detection engine uses an **Isolation Forest** classifier (`scikit-learn`):
* **Why Isolation Forest?** It isolates anomalies instead of profiling normal data. Anomalies require fewer random splits in a decision tree path to be isolated, giving them a shorter path length and higher anomaly score.
* **Contamination Rate**: Configured to `0.02` (2%), classifying the top 2% most extreme/diverging transactions as anomalies.
* **Features**: The model assesses features such as `amount`, `user_avg_amt`, `amt_ratio`, `balance_diff`, and `txn_count_user` to detect risk.

### Retraining the Model
You can retrain the model locally using the data pipeline:
```bash
python src/train_model.py
```
This updates the model pickle file saved at [models/isolation_forest.pkl](file:///c:/projects/creditcard/models/isolation_forest.pkl).

---

## 🧪 Verification & Testing

To run the automated tests for backend services (such as the PDF parser):
```bash
python -m unittest discover -s backend/tests -p "test_*.py"
```
