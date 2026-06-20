import joblib

model = joblib.load(
    "models/speaker_classifier.pkl"
)


def classify_voice(pitch):

    prediction = model.predict([[pitch]])[0]

    if prediction == 1:
        return {
            "speaker_type": "Child",
            "confidence": 85
        }

    return {
        "speaker_type": "Adult",
        "confidence": 85
    }