import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# ==========================
# Load Dataset
# ==========================
df = pd.read_csv("dataset/cheating_dataset.csv")

# ==========================
# Features & Target
# ==========================
X = df.drop("Cheating?", axis=1)

y = df["Cheating?"].map({
    "No": 0,
    "Yes": 1
})

# ==========================
# Train-Test Split
# ==========================
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# ==========================
# Train Model
# ==========================
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

model.fit(X_train, y_train)

# ==========================
# Predictions
# ==========================
y_pred = model.predict(X_test)

# ==========================
# Accuracy
# ==========================
accuracy = accuracy_score(y_test, y_pred)

print("=" * 60)
print("Accuracy")
print("=" * 60)
print(f"{accuracy * 100:.2f}%")

# ==========================
# Classification Report
# ==========================
print("\nClassification Report")
print(classification_report(y_test, y_pred))

# ==========================
# Confusion Matrix
# ==========================
print("Confusion Matrix")
print(confusion_matrix(y_test, y_pred))


print("\nFeature Importance")
importance = pd.DataFrame({
    "Feature": X.columns,
    "Importance": model.feature_importances_
}).sort_values(by="Importance", ascending=False)

print(importance)

from sklearn.model_selection import cross_val_score

scores = cross_val_score(
    model,
    X,
    y,
    cv=5,
    scoring="accuracy"
)

print("\nCross Validation Scores")
print(scores)

print("\nAverage Accuracy")
print(scores.mean())



import joblib

joblib.dump(model, "models/cheating_model.pkl")

print("Model Saved Successfully!")