import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib
import os


data = pd.DataFrame({
    "pitch": [250, 270, 280, 120, 130, 110],
    "label": [1, 1, 1, 0, 0, 0]
})

X = data[["pitch"]]
y = data["label"]

model = RandomForestClassifier()

model.fit(X, y)

os.makedirs("models", exist_ok=True)

joblib.dump(
    model,
    "models/speaker_classifier.pkl"
)

print("Model Saved Successfully")