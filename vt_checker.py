
import os
import base64
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("VIRUSTOTAL_API_KEY")

def check_virustotal(url):

    if not API_KEY:
        return {
            "status": "not_configured",
            "message": "VirusTotal API key is missing."
        }

    # Create VirusTotal's URL identifier
    url_id = base64.urlsafe_b64encode(
        url.encode()
    ).decode().strip("=")

    api_url = f"https://www.virustotal.com/api/v3/urls/{url_id}"

    headers = {
        "x-apikey": API_KEY,
        "accept": "application/json"
    }

    try:
        response = requests.get(
            api_url,
            headers=headers,
            timeout=15
        )

        if response.status_code == 404:
            return {
                "status": "not_found",
                "message": "No existing VirusTotal report was found."
            }

        if response.status_code == 401:
            return {
                "status": "error",
                "message": "Invalid VirusTotal API key."
            }

        if response.status_code == 429:
            return {
                "status": "error",
                "message": "VirusTotal API rate limit reached."
            }

        response.raise_for_status()

        data = response.json()["data"]["attributes"]
        stats = data.get("last_analysis_stats", {})

        return {
            "status": "found",
            "malicious": stats.get("malicious", 0),
            "suspicious": stats.get("suspicious", 0),
            "harmless": stats.get("harmless", 0),
            "undetected": stats.get("undetected", 0)
        }

    except requests.RequestException:
        return {
            "status": "error",
            "message": "Unable to connect to VirusTotal."
        }
