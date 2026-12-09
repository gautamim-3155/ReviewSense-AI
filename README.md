
# ReviewSense AI
### AI-Powered Customer Review Intelligence Platform

ReviewSense AI is a full-stack application that analyzes customer reviews using machine learning and natural language processing. It helps users understand customer sentiment, identify product strengths and weaknesses, and compare customer feedback across products.

## Features

- **Sentiment Analysis:** Classifies reviews as positive, negative, or neutral.
- **Aspect-Based Analysis:** Identifies aspects such as camera, battery, display, performance, and price, then estimates sentiment for each aspect.
- **Bulk Review Analysis:** Upload multiple CSV, TXT, JSON, or XLSX files for analysis.
- **Product Comparison:** Compare review sentiment, ratings, and product aspects.
- **Analytics Dashboard:** View review statistics and sentiment distribution.
- **Reports & Export:** View platform-level insights and export reviews as CSV.
- **Review Management:** Add, search, filter, and view stored reviews.
- **Theme Switching:** Supports dark and light themes.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn, TF-IDF, Logistic Regression |
| Data Processing | Pandas, NumPy |
| Database | MongoDB |
| API Communication | Axios |

## Project Structure

```text
ReviewSense-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── ml/
│   │   ├── database.py
│   │   └── main.py
│   ├── requirements.txt
│   └── .env
│
└── README.md
```

## Getting Started

### Prerequisites

Install the following:

- Python 3.12 recommended
- Node.js and npm
- MongoDB Community Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ReviewSense-AI.git
cd ReviewSense-AI
```

### 2. Configure MongoDB

Start your local MongoDB service.

Create a `.env` file inside the `backend` directory:

```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=reviewsense_db
```

### 3. Set Up the Backend

Open a terminal:

```bash
cd backend
python -m venv venv
```

Activate the environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 4. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Machine Learning Approach

ReviewSense AI uses a TF-IDF vectorization pipeline with Logistic Regression for its initial sentiment classification model.

### Pipeline

1. Collect labeled customer review text.
2. Convert text into numerical features using TF-IDF.
3. Train a Logistic Regression classifier.
4. Predict positive, negative, or neutral sentiment.
5. Return prediction probabilities with the result.

Aspect-based sentiment analysis currently uses a rule-based keyword and sentiment approach.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/reviews/` | Add a review |
| GET | `/api/reviews/` | Retrieve reviews |
| GET | `/api/reviews/{review_id}` | Retrieve one review |
| POST | `/api/analyze-sentiment` | Analyze sentiment |
| POST | `/api/analyze-aspects` | Analyze review aspects |
| POST | `/api/bulk-reviews/upload` | Upload and analyze files |
| GET | `/api/comparison/products` | List comparable products |
| GET | `/api/comparison/compare` | Compare two products |
| GET | `/api/reports/summary` | Retrieve report statistics |
| GET | `/api/reports/export` | Export reviews as CSV |

## Current Limitations

- The initial sentiment model uses a relatively small training dataset and is experimental.
- Aspect-based sentiment analysis uses rule-based heuristics and may not correctly interpret every sentence.
- Product comparisons depend on reviews having product names.
- Local MongoDB is used in the current development setup.
- Automated collection from external platforms is not included in the current version.

## Future Improvements

- Expand the labeled review dataset.
- Evaluate advanced transformer-based sentiment models.
- Improve aspect-based sentiment analysis.
- Add OCR-based review extraction from images.
- Add multilingual support for English, Hindi, and Marathi.
- Integrate authorized external review data sources.
- Add user authentication and role-based access.

## Project Status

Core MVP features implemented:
- Review management
- Sentiment analysis
- Aspect analysis
- Bulk file analysis
- Product comparison
- Reports and CSV export

## Author

Developed as a full-stack machine learning project.
