
from urllib.parse import urlparse
import ipaddress

def check_url(url):

    score = 0
    reasons = []

    # Add HTTPS if the user forgets it
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    try:
        parsed = urlparse(url)
        domain = parsed.hostname

        if not domain:
            return {
                "score": 100,
                "risk": "High",
                "reasons": ["Invalid website address"]
            }

        # Check HTTPS
        if parsed.scheme != "https":
            score += 15
            reasons.append("Website does not use HTTPS")

        # Check IP address
        try:
            ipaddress.ip_address(domain)
            score += 25
            reasons.append("Uses an IP address instead of a domain")
        except ValueError:
            pass

        # Check suspicious words
        keywords = [
            "login", "verify", "password",
            "secure", "account", "update",
            "banking", "confirm"
        ]

        found = [word for word in keywords if word in url.lower()]

        if found:
            score += min(len(found) * 5, 20)
            reasons.append("Suspicious keywords found: " + ", ".join(found))

        # Check URL length
        if len(url) > 75:
            score += 10
            reasons.append("Unusually long URL")

        # Check @ symbol
        if "@" in parsed.netloc:
            score += 20
            reasons.append("Contains a suspicious @ symbol")

        # Check hyphens
        if domain.count("-") >= 3:
            score += 10
            reasons.append("Too many hyphens in domain")

        # Check subdomains
        if len(domain.split(".")) > 4:
            score += 10
            reasons.append("Too many subdomains")

        # Check punycode
        if "xn--" in domain:
            score += 15
            reasons.append("Contains an internationalised domain encoding")

        # Check URL shorteners
        shorteners = [
            "bit.ly", "tinyurl.com",
            "t.co", "is.gd"
        ]

        if domain.lower() in shorteners:
            score += 20
            reasons.append("Uses a URL shortening service")

        score = min(score, 100)

        if score >= 60:
            risk = "High"
        elif score >= 30:
            risk = "Medium"
        else:
            risk = "Low"

        if not reasons:
            reasons.append("No suspicious patterns detected by basic checks")

        return {
            "score": score,
            "risk": risk,
            "reasons": reasons
        }

    except Exception:
        return {
            "score": 100,
            "risk": "High",
            "reasons": ["Unable to analyse this URL"]
        }
