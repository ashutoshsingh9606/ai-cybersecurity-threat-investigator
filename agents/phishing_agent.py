
from urllib.parse import urlparse

def detect_phishing(url):
    score = 0
    reasons = []

    if not url.startswith("https://"):
        score += 20
        reasons.append("HTTPS is missing")

    if len(url) > 75:
        score += 20
        reasons.append("Unusually long URL")

    if "@" in url:
        score += 25
        reasons.append("Suspicious @ symbol")

    keywords = ["login", "verify", "urgent", "password", "update"]

    for word in keywords:
        if word in url.lower():
            score += 10
            reasons.append("Suspicious keyword: " + word)

    domain = urlparse(url).hostname or ""

    if domain.count(".") > 3:
        score += 20
        reasons.append("Too many subdomains")

    if score >= 50:
        risk = "High Risk"
    elif score >= 20:
        risk = "Suspicious"
    else:
        risk = "Low Risk"

    return {
        "url": url,
        "score": min(score, 100),
        "risk": risk,
        "reasons": reasons
    }

if __name__ == "__main__":
    url = input("Enter URL: ")
    print(detect_phishing(url))
