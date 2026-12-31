
from flask import Flask, render_template, request, jsonify
from detector import check_url
from vt_checker import check_virustotal
from database import init_db, save_scan, get_history, get_stats

app = Flask(__name__)

# Initialize database
init_db()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/scan", methods=["POST"])
def scan():

    data = request.get_json()

    if not data or not data.get("url", "").strip():
        return jsonify({"error": "Please enter a URL"}), 400

    url = data["url"].strip()

    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    # Local URL detection
    local_result = check_url(url)

    # VirusTotal lookup
    vt_result = check_virustotal(url)

    # Save scan
    save_scan(
        url,
        local_result["score"],
        local_result["risk"]
    )

    return jsonify({
        "score": local_result["score"],
        "risk": local_result["risk"],
        "reasons": local_result["reasons"],
        "virustotal": vt_result
    })


@app.route("/history", methods=["GET"])
def history():

    records = get_history()

    return jsonify(records)


# Dashboard statistics
@app.route("/stats", methods=["GET"])
def stats():

    statistics = get_stats()

    return jsonify(statistics)


if __name__ == "__main__":
    app.run(debug=True)
