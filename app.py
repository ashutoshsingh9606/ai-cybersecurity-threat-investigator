
from flask import Flask, render_template, request, jsonify, send_file
from pathlib import Path
from werkzeug.utils import secure_filename
from werkzeug.exceptions import HTTPException
from tempfile import TemporaryDirectory
import sys

BASE_DIR = Path(__file__).resolve().parent

sys.path.insert(0, str(BASE_DIR / "agents"))
sys.path.insert(0, str(BASE_DIR / "knowledge"))

from investigation_agent import investigate
from phishing_agent import detect_phishing
from malware_agent import detect_malware
from knowledge_base import inference_engine
from knowledge_graph import create_knowledge_graph
from database import create_database, save_investigation, get_investigations, restore_demo_history

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

create_database()
restore_demo_history()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/quick-scan", methods=["POST"])
def quick_scan():
    try:
        scan_type = request.form.get("scan_type", "")

        if scan_type == "url":
            url = request.form.get("url", "").strip()

            if not url:
                return jsonify({"error": "Please enter a URL"}), 400

            result = detect_phishing(url)

            result["recommendation"] = (
                "Avoid opening this link until verified."
                if result["score"] >= 20
                else "No major warning signs found. Safety is not guaranteed."
            )

        elif scan_type == "file":
            file = request.files.get("file")

            if not file or not file.filename:
                return jsonify({"error": "Please upload a file"}), 400

            filename = secure_filename(file.filename)

            if not filename:
                return jsonify({"error": "Invalid filename"}), 400

            with TemporaryDirectory() as temp_dir:
                file_path = Path(temp_dir) / filename
                file.save(file_path)
                result = detect_malware(str(file_path))

            if "error" in result:
                return jsonify(result), 400

            result["recommendation"] = (
                "Do not open the file. Scan it using trusted antivirus software."
                if result["score"] >= 20
                else "No major metadata warning signs found. Use antivirus to verify."
            )

        else:
            return jsonify({"error": "Invalid scan type"}), 400

        result["scan_type"] = scan_type
        result["risk"] = inference_engine(result["score"])

        return jsonify(result)

    except HTTPException:
        raise

    except Exception:
        app.logger.exception("Quick scan failed")
        return jsonify({"error": "Quick scan failed"}), 500


@app.route("/investigate", methods=["POST"])
def run_investigation():
    try:
        url = request.form.get("url", "").strip()
        logs = request.form.get("logs", "").strip()

        logins = int(request.form.get("logins", 0))
        traffic = int(request.form.get("traffic", 0))
        connections = int(request.form.get("connections", 0))

        if min(logins, traffic, connections) < 0:
            return jsonify({"error": "Values cannot be negative"}), 400

        if not url or not logs:
            return jsonify({"error": "URL and security logs are required"}), 400

        file = request.files.get("file")

        if not file or not file.filename:
            return jsonify({"error": "Please upload a file"}), 400

        filename = secure_filename(file.filename)

        if not filename:
            return jsonify({"error": "Invalid filename"}), 400

        with TemporaryDirectory() as temp_dir:
            file_path = Path(temp_dir) / filename
            file.save(file_path)

            report = investigate(
                url,
                logins,
                traffic,
                connections,
                str(file_path),
                logs
            )

        report["risk"] = inference_engine(report["overall_score"])

        save_investigation(report)

        return jsonify(report)

    except ValueError:
        return jsonify({"error": "Please enter valid numeric values"}), 400

    except HTTPException:
        raise

    except Exception:
        app.logger.exception("Investigation failed")
        return jsonify({"error": "Investigation failed. Check the terminal."}), 500


@app.route("/history")
def history():
    return jsonify(get_investigations())


@app.route("/knowledge-graph")
def knowledge_graph():
    graph_path = BASE_DIR / "data" / "knowledge_graph.html"

    if not graph_path.exists():
        fig = create_knowledge_graph()
        fig.write_html(str(graph_path))

    return send_file(graph_path)


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({"error": "Upload size exceeds the 10 MB request limit"}), 413


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=False)


