
import numpy as np
from sklearn.ensemble import IsolationForest

training_data = np.array([
    [1, 100, 5],
    [2, 150, 8],
    [0, 80, 3],
    [3, 200, 10],
    [1, 120, 6],
    [2, 180, 9],
    [0, 90, 4]
])

model = IsolationForest(
    contamination=0.1,
    random_state=42
)

model.fit(training_data)

def detect_network_threat(failed_logins, traffic, connections):
    prediction = model.predict([
        [failed_logins, traffic, connections]
    ])[0]

    score = 0
    reasons = []

    if failed_logins > 5:
        score += 40
        reasons.append("Multiple failed login attempts")

    if traffic > 500:
        score += 30
        reasons.append("Unusual network traffic")

    if connections > 50:
        score += 30
        reasons.append("Excessive connection requests")

    if prediction == -1:
        score += 20
        reasons.append("ML detected abnormal behaviour")

    if score >= 50:
        risk = "High Risk"
    elif score >= 20:
        risk = "Suspicious"
    else:
        risk = "Low Risk"

    return {
        "score": min(score, 100),
        "risk": risk,
        "reasons": reasons
    }

if __name__ == "__main__":
    logins = int(input("Failed login attempts: "))
    traffic = int(input("Network traffic (MB): "))
    connections = int(input("Connection requests: "))

    print(detect_network_threat(
        logins, traffic, connections
    ))
