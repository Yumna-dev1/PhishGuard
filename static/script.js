let lastScanData = null;
async function scanURL() {
    const url = document.getElementById("urlInput").value.trim();
    const result = document.getElementById("result");
    const button = document.getElementById("scanButton");
    const buttonText = document.getElementById("buttonText");
    const animation = document.getElementById("scanAnimation");

    if (!url) {
        result.textContent = "Please enter a website URL!";
        return;
    }

    button.disabled = true;
    button.classList.add("scanning");
    buttonText.textContent = "Scanning...";
    animation.classList.add("active");
    result.innerHTML = "";

    try {
        const response = await fetch("/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: url })
        });

        const data = await response.json();

        if (!response.ok) {
            result.textContent = data.error || "Scan failed.";
            return;
        }

        const score = Math.max(0, Math.min(100, Number(data.score) || 0));
        lastScanData = {
    url: url,
    score: score,
    risk: data.risk,
    reasons: data.reasons,
    virustotal: data.virustotal,
    date: new Date().toLocaleString()
};
addActivity(
    "Website scanned: " + url + " — " + data.risk + " Risk"
);
        const risk = String(data.risk || "Low");
        const riskClass = "risk-" + risk.toLowerCase();

        const escapeHTML = (value) => {
            return String(value).replace(/[&<>"']/g, char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]);
        };

        const reasons = data.reasons.map(reason =>
            `<li>${escapeHTML(reason)}</li>`
        ).join("");

        // VirusTotal results
        const vt = data.virustotal;
        let vtHTML = "";

        if (vt.status === "found") {
            vtHTML = `
                <div class="result-card">
                    <h3>VirusTotal Intelligence</h3>

                    <div class="virustotal-stats">
                        <div class="vt-stat vt-malicious">
                            <h2>${Number(vt.malicious)}</h2>
                            <p>Malicious</p>
                        </div>

                        <div class="vt-stat vt-suspicious">
                            <h2>${Number(vt.suspicious)}</h2>
                            <p>Suspicious</p>
                        </div>

                        <div class="vt-stat vt-harmless">
                            <h2>${Number(vt.harmless)}</h2>
                            <p>Harmless</p>
                        </div>

                        <div class="vt-stat vt-undetected">
                            <h2>${Number(vt.undetected)}</h2>
                            <p>Undetected</p>
                        </div>
                    </div>

                    <div class="vt-warning">
                        Results are based on VirusTotal security vendor reports.
                        Zero malicious detections does not guarantee safety.
                    </div>
                </div>
            `;
        } else {
            const messages = {
                not_found: "No existing VirusTotal report was found for this URL.",
                not_configured: "VirusTotal API key is not configured.",
                error: vt.message || "VirusTotal lookup failed."
            };

            vtHTML = `
                <div class="result-card">
                   <h3>VirusTotal Intelligence</h3>
<p class="vt-subtitle">GLOBAL THREAT INTELLIGENCE NETWORK</p>
                    <p>${escapeHTML(
                        messages[vt.status] || "Report unavailable."
                    )}</p>
                </div>
            `;
        }

        // Circular risk meter
        result.innerHTML = `
            <div class="result-card security-result">

                <h3>Security Analysis</h3>

                <div class="risk-meter ${riskClass}">
                    <svg viewBox="0 0 160 160">
                        <circle
                            class="meter-track"
                            cx="80"
                            cy="80"
                            r="68"
                        ></circle>

                        <circle
                            class="meter-progress"
                            cx="80"
                            cy="80"
                            r="68"
                            style="--score: ${score}"
                        ></circle>
                    </svg>

                    <div class="meter-content">
                        <span class="meter-number">${score}</span>
                        <span class="meter-total">/ 100</span>
                    </div>
                </div>

                <h3 class="meter-risk ${riskClass}">
                    ${escapeHTML(risk)} Risk
                </h3>

                <p class="meter-caption">Website Risk Score</p>

                <h3>Detection Details</h3>

                <ul>${reasons}</ul>

                <p class="disclaimer">
                    Results are based on basic URL analysis.
                    A low risk score does not guarantee safety.
                </p>
               <div class="report-actions">
    <button onclick="downloadReport()" class="download-button">
        Download Report
    </button>

    <button onclick="copyReport()" class="copy-button">
        Copy Report
    </button>
</div>

            </div>

            ${vtHTML}
        `;

    } catch (error) {
        result.textContent =
            "Unable to connect to the scanner. Please try again.";

        console.error("Scan error:", error);

    } finally {
        button.disabled = false;
        button.classList.remove("scanning");
        buttonText.textContent = "Scan Website";
        animation.classList.remove("active");
    }
}


// Load scan history
async function loadHistory() {
    const history = document.getElementById("history");

    try {
        const response = await fetch("/history");
        const records = await response.json();

        if (!response.ok) {
            history.textContent = "Unable to load scan history.";
            return;
        }

        if (records.length === 0) {
            history.textContent = "No previous scans yet. Start scanning!";
            return;
        }

        history.innerHTML = records.map(record => {
            const riskClass = "history-" + record.risk.toLowerCase();

            return `
                <div class="history-item">
                    <p><strong>Website:</strong>
                    ${escapeHistoryHTML(record.url)}</p>

                    <p><strong>Risk Score:</strong>
                    ${Number(record.score)}/100</p>

                    <p class="${riskClass}">
                    <strong>Risk Level:</strong>
                    ${escapeHistoryHTML(record.risk)}</p>

                    <p><strong>Scanned At:</strong>
                    ${escapeHistoryHTML(record.scanned_at)}</p>
                </div>
            `;
        }).join("");

    } catch (error) {
        history.textContent = "Unable to connect to scan history.";
        console.error(error);
    }
}


// Escape database content
function escapeHistoryHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// Load dashboard
async function loadDashboard() {
    try {
        const response = await fetch("/stats");
        const data = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load dashboard");
        }

        document.getElementById("totalScans").textContent = data.total;
        document.getElementById("lowScans").textContent = data.low;
        document.getElementById("mediumScans").textContent = data.medium;
        document.getElementById("highScans").textContent = data.high;

        const total = data.total || 1;

        const lowPercent = (data.low / total) * 100;
        const mediumPercent = (data.medium / total) * 100;
        const highPercent = (data.high / total) * 100;

        document.getElementById("lowBar").style.width =
            lowPercent + "%";

        document.getElementById("mediumBar").style.width =
            mediumPercent + "%";

        document.getElementById("highBar").style.width =
            highPercent + "%";

        document.getElementById("chartLabels").innerHTML = `
            <p class="chart-label">
                Low Risk: ${data.low} (${lowPercent.toFixed(1)}%)
            </p>

            <p class="chart-label">
                Medium Risk: ${data.medium} (${mediumPercent.toFixed(1)}%)
            </p>

            <p class="chart-label">
                High Risk: ${data.high} (${highPercent.toFixed(1)}%)
            </p>
        `;

    } catch (error) {
        console.error("Dashboard error:", error);
    }
}


// Refresh after each scan
const originalScanURL = scanURL;

scanURL = async function () {
    await originalScanURL();
    await loadHistory();
    await loadDashboard();
};


// Load information when page opens
document.addEventListener("DOMContentLoaded", () => {
    loadHistory();
    loadDashboard();
});

function downloadReport() {
    if (!lastScanData) {
        alert("Please scan a website first.");
        return;
    }

    const report = `
PHISHGUARD - SECURITY SCAN REPORT
=================================

Website: ${lastScanData.url}

Scan Date: ${lastScanData.date}

RISK ANALYSIS
-------------
Risk Score: ${lastScanData.score}/100
Risk Level: ${lastScanData.risk}

DETECTION DETAILS
-----------------
${lastScanData.reasons.map(reason => "- " + reason).join("\n")}

VIRUSTOTAL INTELLIGENCE
-----------------------
Status: ${lastScanData.virustotal.status}
Malicious: ${lastScanData.virustotal.malicious ?? "N/A"}
Suspicious: ${lastScanData.virustotal.suspicious ?? "N/A"}
Harmless: ${lastScanData.virustotal.harmless ?? "N/A"}
Undetected: ${lastScanData.virustotal.undetected ?? "N/A"}

DISCLAIMER
----------
A low risk score does not guarantee that a website is safe.
This report is generated by the PhishGuard prototype.
`;

    const blob = new Blob([report], { type: "text/plain" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "PhishGuard_Security_Report.txt";

    link.click();

    URL.revokeObjectURL(link.href);
}
// Add activity to the security feed
function addActivity(message) {
    const feed = document.getElementById("activityFeed");

    if (!feed) return;

    const item = document.createElement("div");
    item.className = "activity-item";

    const dot = document.createElement("span");
    dot.className = "activity-dot";

    const text = document.createElement("span");
    text.textContent = message;

    item.appendChild(dot);
    item.appendChild(text);

    feed.prepend(item);

    // Keep the latest five events
    while (feed.children.length > 5) {
        feed.removeChild(feed.lastElementChild);
    }
}

async function copyReport() {
    if (!lastScanData) {
        alert("Please scan a website first.");
        return;
    }

    const vt = lastScanData.virustotal;

    const report = `
PHISHGUARD SECURITY REPORT
==========================

Website: ${lastScanData.url}
Date: ${lastScanData.date}

Risk Score: ${lastScanData.score}/100
Risk Level: ${lastScanData.risk}

DETECTION DETAILS
${lastScanData.reasons.map(reason => "- " + reason).join("\n")}

VIRUSTOTAL
Status: ${vt.status}
Malicious: ${vt.malicious ?? "N/A"}
Suspicious: ${vt.suspicious ?? "N/A"}
Harmless: ${vt.harmless ?? "N/A"}
Undetected: ${vt.undetected ?? "N/A"}

A low risk score does not guarantee website safety.
`;

    try {
        await navigator.clipboard.writeText(report);
        alert("Security report copied successfully!");
    } catch (error) {
        alert("Unable to copy. Please use Download Report instead.");
    }
}
