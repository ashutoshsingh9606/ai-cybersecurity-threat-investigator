

from phishing_agent import detect_phishing
from network_agent import detect_network_threat
from malware_agent import detect_malware
from log_agent import investigate_logs

def investigate(url, logins, traffic, connections, path, logs):

    results = {
        "Phishing Agent": detect_phishing(url),
        "Network Agent": detect_network_threat(
            logins, traffic, connections
        ),
        "Malware Agent": detect_malware(path),
        "Log Agent": investigate_logs(logs)
    }

    scores = []
    recommendations = []

    for agent, result in results.items():
        if "score" in result:
            scores.append(result["score"])

    overall_score = max(scores, default=0)

    if overall_score >= 50:
        risk = "High Risk"
    elif overall_score >= 20:
        risk = "Suspicious"
    else:
        risk = "Low Risk"

    if results["Phishing Agent"]["score"] >= 20:
        recommendations.append("Avoid suspicious URLs")

    if results["Network Agent"]["score"] >= 20:
        recommendations.append("Review network activity")

    if results["Malware Agent"].get("score", 0) >= 20:
        recommendations.append("Scan file using antivirus")

    if results["Log Agent"]["score"] >= 20:
        recommendations.append("Investigate security logs")

    if "error" in results["Malware Agent"]:
        recommendations.append("File analysis incomplete")

    return {
        "overall_score": overall_score,
        "risk": risk,
        "agent_results": results,
        "recommendations": recommendations
    }

if __name__ == "__main__":

    report = investigate(
        "http://urgent-verify.example/login",
        15,
        800,
        100,
        "data/virus_sample.txt",
        "Failed login, Failed login, Failed login, "
        "Unauthorized access, Access denied"
    )

    print("\nCYBERSECURITY INVESTIGATION REPORT")
    print("---------------------------------")

    for agent, result in report["agent_results"].items():
        print(agent, ":", result)

    print("\nOverall Score:", report["overall_score"])
    print("Threat Level:", report["risk"])

    print("\nSecurity Recommendations:")

    for item in report["recommendations"]:
        print("-", item)
