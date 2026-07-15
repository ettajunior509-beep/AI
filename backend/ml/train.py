"""
Train a Random Forest Classifier on synthetic student performance data.
Run: python ml/train.py
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import joblib
import os

np.random.seed(42)
N = 1000

def generate_label(row):
    score = (
        row['attendance_percent'] * 0.20 +
        row['assignment_score'] * 0.15 +
        row['cat_score'] * 0.20 +
        row['quiz_score'] * 0.10 +
        row['previous_gpa'] * 10 * 0.15 +
        row['practical_score'] * 0.10 +
        row['participation'] * 5 * 0.05 +
        row['study_hours'] * 5 * 0.05
    )
    if score >= 65:
        return 2  # Pass
    elif score >= 45:
        return 1  # At Risk
    else:
        return 0  # Fail

data = pd.DataFrame({
    'attendance_percent': np.clip(np.random.normal(72, 20, N), 0, 100),
    'assignment_score':   np.clip(np.random.normal(65, 20, N), 0, 100),
    'cat_score':          np.clip(np.random.normal(60, 22, N), 0, 100),
    'quiz_score':         np.clip(np.random.normal(58, 20, N), 0, 100),
    'previous_gpa':       np.clip(np.random.normal(2.8, 0.9, N), 0, 4.0),
    'practical_score':    np.clip(np.random.normal(62, 20, N), 0, 100),
    'participation':      np.clip(np.random.normal(6, 2.5, N), 0, 10),
    'study_hours':        np.clip(np.random.normal(4, 2, N), 0, 12),
})

data['label'] = data.apply(generate_label, axis=1)

X = data.drop('label', axis=1)
y = data['label']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestClassifier(n_estimators=200, max_depth=10, random_state=42)
model.fit(X_train, y_train)

print("Classification Report:")
print(classification_report(y_test, model.predict(X_test), target_names=["Fail", "At Risk", "Pass"]))

os.makedirs("ml", exist_ok=True)
joblib.dump(model, "ml/model.pkl")
print("[OK] Model saved to ml/model.pkl")
