
knowledge_base = {
    "Phishing": {
        "description": "Attempts to steal sensitive information",
        "indicators": [
            "Suspicious URL",
            "Missing HTTPS",
            "Suspicious keywords"
        ],
        "recommendation": "Avoid suspicious links"
    },

    "Network Attack": {
        "description": "Suspicious network activity",
        "indicators": [
            "Multiple failed login attempts",
            "Unusual network traffic",
            "Excessive connection requests"
        ],
        "recommendation": "Review network activity"
    },

    "Malware": {
        "description": "Potentially malicious software",
        "indicators": [
            "Risky file extension",
            "Suspicious filename"
        ],
        "recommendation": "Scan file using antivirus"
    },

    "Brute Force": {
        "description": "Repeated attempts to gain access",
        "indicators": [
            "Repeated failed logins",
            "Unauthorized access",
            "Access denied"
        ],
        "recommendation": "Review authentication logs"
    }
}

def inference_engine(score):
    if score >= 50:
        return "High Risk"
    elif score >= 20:
        return "Suspicious"
    else:
        return "Low Risk"

def get_threat_knowledge(threat):
    return knowledge_base.get(
        threat, {"error": "Unknown threat"}
    )

if __name__ == "__main__":
    print("CYBERSECURITY KNOWLEDGE BASE")

    for threat, details in knowledge_base.items():
        print("\nThreat:", threat)
        print("Description:", details["description"])
        print("Indicators:", details["indicators"])
        print("Recommendation:", details["recommendation"])

    print("\nInference Engine Test:")
    print("Risk Score: 80")
    print("Conclusion:", inference_engine(80))
