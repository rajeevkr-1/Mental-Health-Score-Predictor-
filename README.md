# 🧠 Student Mental Health Score Predictor

An end-to-end ML project that predicts a student's mental 
health score (out of 10) from social media usage,
lifestyle, and academic habits. It is served through
a **FastAPI** backend with a custom web UI.



![Demo](mental_health_UI.png)

## 🔬 What I Did
- **EDA and preprocessing:** cleaned data, grouped rare countries, scaled numeric features, encoded categorical ones
- **Pipeline:** built a single Scikit-learn pipeline (`ColumnTransformer` + model), saved with `joblib`
- **Modeling:** compared **Linear Regression** vs **Random Forest** with hyperparameter tuning and cross-validation
- **Deployment:** exposed the model through a FastAPI `/predict` endpoint, with an HTML/CSS/JS frontend



## 🔌 API
`POST /predict` takes 12 inputs (age, gender, country, academic level, platform, purpose, daily usage, unlocks, study, activity, sleep, stress).



## ⚡ Run Locally
```bash
pip install -r requirement.txt
uvicorn main:app --port 8000 --reload
```
Then open `index.html` in your browser. API docs are at `http://127.0.0.1:8000/docs`.

## 📂 Structure
```
├── main.py                    # FastAPI app
├── Mental_Health_Model.pkl    # Trained pipeline
├── ML_project.ipynb           # EDA, training, tuning
├── requirement.txt
├── index.html, style.css, script.js   # Frontend
└── mental_health_UI.png
```

## ⚠️ Disclaimer
For educational use only. Predictions are statistical estimates, not a medical diagnosis.

