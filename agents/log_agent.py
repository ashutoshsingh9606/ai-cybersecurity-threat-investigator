
import re

def investigate_logs(log_text):
    score = 0
    reasons = []
    text = log_text.lower()

    failed_logins = text.count("failed login")

    if failed_logins >= 3:
        score += 40
        reasons.append("Possible brute-force attack")

    if "unauthorized" in text:
        score += 30
        reasons.append("Unauthorized access detected")

    if "access denied" in text:
        score += 20
        reasons.append("Access denied event detected")

    if "malware" in text:
        score += 30
        reasons.append("Malware-related log entry")

    if "suspicious" in text:
        score += 20
        reasons.append("Suspicious activity detected")

    ip_addresses = re.findall(
        r"\b(?:\d{1,3}\.){3}\d{1,3}\b", log_text
    )

    if score >= 50:
        risk = "High Risk"
    elif score >= 20:
        risk = "Suspicious"
    else:
        risk = "Low Risk"

    return {
        "failed_logins": failed_logins,
        "ip_addresses": list(set(ip_addresses)),
        "score": min(score, 100),
        "risk": risk,
        "reasons": reasons
    }

if __name__ == "__main__":
    logs = input("Enter security logs: ")
    print(investigate_logs(logs))
