import joblib
import os
import json

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

RECOMMENDATIONS = {
    "Fail": [
        "Attend all tutorial and remedial classes immediately.",
        "Meet your lecturer for one-on-one academic support.",
        "Improve your attendance — aim for at least 80%.",
        "Complete all missing assignments before the deadline.",
        "Study at least 4 hours daily and form a study group.",
        "Visit the academic counselor for a personal improvement plan.",
        "Review previous exam papers and practice regularly.",
    ],
    "At Risk": [
        "Increase your class attendance — you are below the safe zone.",
        "Submit all pending assignments promptly.",
        "Dedicate extra time to difficult topics before the exam.",
        "Participate actively in class discussions and quizzes.",
        "Seek peer tutoring or join a study group.",
        "Aim to improve your CAT score in the next assessment.",
        "Track your progress weekly with your lecturer.",
    ],
    "Pass": [
        "Maintain your current study habits — you are on track!",
        "Consider joining advanced or honour study groups.",
        "Help mentor weaker students; teaching reinforces your own learning.",
        "Maintain your attendance and assignment submission record.",
        "Prepare well for the final exam to maximise your grade.",
    ],
}

LABEL_MAP = {0: "Fail", 1: "At Risk", 2: "Pass"}


def load_model():
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            "ML model not found. Run: python ml/train.py from the backend directory."
        )
    return joblib.load(MODEL_PATH)


def predict_student(score) -> dict:
    model = load_model()

    features = [[
        float(score.attendance_percent or 0),
        float(score.assignment_score or 0),
        float(score.cat_score or 0),
        float(score.quiz_score or 0),
        float(score.previous_gpa or 0),
        float(score.practical_score or 0),
        float(score.participation or 0),
        float(score.study_hours or 0),
    ]]

    prediction = model.predict(features)[0]
    proba = model.predict_proba(features)[0]
    confidence = float(proba[prediction])
    label = LABEL_MAP[int(prediction)]

    recs = RECOMMENDATIONS[label]

    return {
        "label": label,
        "confidence": confidence,
        "confidence_percent": round(confidence * 100, 1),
        "recommendations": json.dumps(recs),
        "all_probabilities": {
            "fail": round(float(proba[0]) * 100, 1),
            "at_risk": round(float(proba[1]) * 100, 1),
            "pass": round(float(proba[2]) * 100, 1),
        },
    }
