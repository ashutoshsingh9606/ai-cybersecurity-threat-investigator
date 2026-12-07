const form = document.getElementById("investigation-form");

function riskClass(risk) {
    if (risk === "High Risk") return "high-risk";
    if (risk === "Suspicious") return "suspicious";
    return "low-risk";
}

function riskColor(risk) {
    if (risk === "High Risk") return "#ef4444";
    if (risk === "Suspicious") return "#f59e0b";
    return "#22c55e";
}

// Investigation Console

function terminalLog(message) {
    const output = document.getElementById("terminal-output");

    if (!output) return;

    const line = document.createElement("p");

    const time = new Date().toLocaleTimeString();

    line.textContent = `[${time}] ${message}`;

    output.appendChild(line);

    output.scrollTop = output.scrollHeight;
}

// Run Investigation

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const button = document.getElementById("investigate-button");
    const formData = new FormData(form);

    button.disabled = true;
    button.textContent = "◈ Investigation in Progress...";

    document.getElementById("terminal-output").replaceChildren();

    terminalLog("[INIT] Investigation initialized.");
    terminalLog("[INFO] Sending indicators to AI agents.");

    try {

        const response = await fetch("/investigate", {
            method: "POST",
            body: formData
        });

        const report = await response.json();

        if (!response.ok) {
            throw new Error(report.error || "Investigation failed");
        }

        terminalLog("[SUCCESS] Investigation report received.");

        for (const [name, result] of Object.entries(report.agent_results)) {

            terminalLog(
                result.error
                    ? `[WARNING] ${name}: ${result.error}`
                    : `[RESULT] ${name}: ${result.score}/100`
            );
        }

        terminalLog(`[RESULT] Overall risk: ${report.risk}`);
        terminalLog("[COMPLETE] Investigation finished.");

        displayResults(report);

        await loadHistory();

        document.getElementById("results").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {

        terminalLog("[ERROR] " + error.message);

        alert(error.message);

    } finally {

        button.disabled = false;
        button.textContent = "◈ Run AI Investigation";

    }
});

// Animated Counter

function animateCounter(element, target) {

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        element.textContent = target;
        return;
    }

    const start = performance.now();
    const duration = 600;

    function update(now) {

        const progress = Math.min((now - start) / duration, 1);

        element.textContent = Math.round(target * progress);

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

// Display Investigation Results

function displayResults(report) {

    const score = document.getElementById("threat-score");
    const risk = document.getElementById("risk-level");

    animateCounter(score, report.overall_score);

    score.className = riskClass(report.risk);

    risk.textContent = report.risk;
    risk.className = riskClass(report.risk);

    const container = document.getElementById("agent-results");

    container.replaceChildren();

    for (const [name, result] of Object.entries(report.agent_results)) {

        const card = document.createElement("div");
        card.className = "agent-card";

        const heading = document.createElement("h3");
        heading.textContent = name;

        card.appendChild(heading);

        if (result.error) {

            const error = document.createElement("p");
            error.textContent = result.error;
            card.appendChild(error);

            container.appendChild(card);
            continue;
        }

        const resultHeading = document.createElement("h2");

        resultHeading.textContent =
            `${result.score}/100 - ${result.risk}`;

        resultHeading.className = riskClass(result.risk);

        const progress = document.createElement("div");
        progress.className = "progress-bar";

        const fill = document.createElement("div");
        fill.className = "progress-fill";

        fill.style.width = "0%";
        fill.style.background = riskColor(result.risk);

        progress.appendChild(fill);

        card.appendChild(resultHeading);
        card.appendChild(progress);

        const reasons = document.createElement("ul");

        for (const reason of result.reasons || []) {

            const item = document.createElement("li");
            item.textContent = reason;

            reasons.appendChild(item);
        }

        card.appendChild(reasons);
        container.appendChild(card);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                fill.style.width = `${result.score}%`;
            });
        });
    }

    const recommendations = document.getElementById("recommendations");

    recommendations.replaceChildren();

    for (const recommendation of report.recommendations || []) {

        const item = document.createElement("li");
        item.textContent = recommendation;

        recommendations.appendChild(item);
    }

    if (!recommendations.children.length) {

        const item = document.createElement("li");

        item.textContent = "No additional recommendations.";

        recommendations.appendChild(item);
    }
}

// Load Investigation History

async function loadHistory() {

    try {

        const response = await fetch("/history");

        if (!response.ok) {
            throw new Error("Unable to load history");
        }

        const records = await response.json();

        const table = document.getElementById("history-table");

        table.replaceChildren();

        document.getElementById("total-investigations")
            .textContent = records.length;

        for (const record of records) {

            const row = document.createElement("tr");

            const values = [
                record.id,
                record.date_time,
                record.phishing_score,
                record.network_score,
                record.malware_score,
                record.log_score,
                record.overall_score,
                record.risk
            ];

            values.forEach((value, index) => {

                const cell = document.createElement("td");

                cell.textContent = value ?? "--";

                if (index === 7) {
                    cell.className = riskClass(record.risk);
                }

                row.appendChild(cell);
            });

            table.appendChild(row);
        }

        drawRiskChart(records);
        drawHistoryChart(records);

    } catch (error) {

        terminalLog("[ERROR] " + error.message);
        console.error(error);

    }
}

// Risk Distribution Doughnut Chart

function drawRiskChart(records) {

    const canvas = document.getElementById("risk-chart");
    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const counts = {
        "High Risk": 0,
        "Suspicious": 0,
        "Low Risk": 0
    };

    records.forEach(record => {

        if (Object.hasOwn(counts, record.risk)) {
            counts[record.risk]++;
        }
    });

    const total = records.length;

    const centerX = width / 2;
    const centerY = 100;
    const radius = 72;

    ctx.lineWidth = 25;
    ctx.strokeStyle = "#1e293b";

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();

    let startAngle = -Math.PI / 2;

    for (const [risk, count] of Object.entries(counts)) {

        if (!count || !total) continue;

        const angle = (count / total) * Math.PI * 2;

        ctx.beginPath();

        ctx.strokeStyle = riskColor(risk);

        ctx.arc(
            centerX,
            centerY,
            radius,
            startAngle,
            startAngle + angle
        );

        ctx.stroke();

        startAngle += angle;
    }

    ctx.textAlign = "center";

    ctx.fillStyle = "#67e8f9";
    ctx.font = "bold 32px Segoe UI";

    ctx.fillText(total, centerX, centerY + 5);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px Segoe UI";

    ctx.fillText("Investigations", centerX, centerY + 25);

    let y = 205;

    for (const [risk, count] of Object.entries(counts)) {

        ctx.fillStyle = riskColor(risk);

        ctx.beginPath();
        ctx.arc(65, y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#cbd5e1";
        ctx.font = "13px Segoe UI";
        ctx.textAlign = "left";

        ctx.fillText(risk, 80, y + 4);

        ctx.textAlign = "right";

        ctx.fillText(count, width - 65, y + 4);

        y += 25;
    }
}

// Investigation Score History Chart

function drawHistoryChart(records) {

    const canvas = document.getElementById("history-chart");
    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const data = [...records].reverse().slice(-10);

    const left = 45;
    const right = width - 25;
    const top = 25;
    const bottom = height - 40;

    const chartHeight = bottom - top;

    ctx.font = "12px Segoe UI";

    for (let value = 0; value <= 100; value += 25) {

        const y = bottom - (value / 100) * chartHeight;

        ctx.beginPath();
        ctx.strokeStyle = "#243247";
        ctx.lineWidth = 1;

        ctx.moveTo(left, y);
        ctx.lineTo(right, y);

        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "right";

        ctx.fillText(value, left - 10, y + 4);
    }

    if (!data.length) {

        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "center";

        ctx.fillText(
            "No investigations available",
            width / 2,
            height / 2
        );

        return;
    }

    const points = data.map((record, index) => ({

        x: data.length === 1
            ? (left + right) / 2
            : left + index * (right - left) / (data.length - 1),

        y: bottom -
            (record.overall_score / 100) * chartHeight,

        score: record.overall_score,

        id: record.id,

        risk: record.risk
    }));

    const gradient = ctx.createLinearGradient(0, top, 0, bottom);

    gradient.addColorStop(0, "#22d3ee45");
    gradient.addColorStop(1, "#22d3ee00");

    ctx.beginPath();

    ctx.moveTo(points[0].x, bottom);

    points.forEach(point => {
        ctx.lineTo(point.x, point.y);
    });

    ctx.lineTo(points[points.length - 1].x, bottom);

    ctx.closePath();

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();

    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 3;

    points.forEach((point, index) => {

        if (index === 0) {
            ctx.moveTo(point.x, point.y);
        } else {
            ctx.lineTo(point.x, point.y);
        }
    });

    ctx.stroke();

    points.forEach(point => {

        ctx.beginPath();

        ctx.fillStyle = riskColor(point.risk);

        ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);

        ctx.fill();

        ctx.font = "12px Segoe UI";
        ctx.textAlign = "center";

        ctx.fillText(point.score, point.x, point.y - 12);

        ctx.fillStyle = "#94a3b8";

        ctx.fillText("#" + point.id, point.x, bottom + 22);
    });
}

// Mouse-Following Spotlight

document.querySelectorAll(".stat-card").forEach(card => {

    card.addEventListener("mousemove", event => {

        const rect = card.getBoundingClientRect();

        card.style.setProperty(
            "--mouse-x",
            `${event.clientX - rect.left}px`
        );

        card.style.setProperty(
            "--mouse-y",
            `${event.clientY - rect.top}px`
        );
    });
});

// Active Sidebar Navigation

document.querySelectorAll(".sidebar nav a").forEach(link => {

    link.addEventListener("click", () => {

        document.querySelectorAll(".sidebar nav a")
            .forEach(item => item.classList.remove("active"));

        link.classList.add("active");
    });
});

// Reduced Motion Support

const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

function updateMotion() {

    document.querySelectorAll(".network-svg").forEach(svg => {

        if (motionPreference.matches) {
            svg.pauseAnimations();
        } else {
            svg.unpauseAnimations();
        }
    });
}

motionPreference.addEventListener("change", updateMotion);

updateMotion();

// Initialize Dashboard

loadHistory();


// ========================================
// QUICK SCAN MODE
// ========================================

(() => {

    const quickForm = document.getElementById("quick-scan-form");

    const urlTab = document.getElementById("url-tab");
    const fileTab = document.getElementById("file-tab");

    const scanType = document.getElementById("scan-type");

    const urlSection = document.getElementById("quick-url-section");
    const fileSection = document.getElementById("quick-file-section");

    const urlInput = document.getElementById("quick-url");
    const fileInput = document.getElementById("quick-file");

    const scanButton = document.getElementById("quick-scan-button");

    const loading = document.getElementById("quick-scan-loading");
    const resultBox = document.getElementById("quick-scan-result");
    const errorBox = document.getElementById("quick-scan-error");

    if (!quickForm) return;

    function switchScanMode(mode) {

        scanType.value = mode;

        const isURL = mode === "url";

        urlTab.classList.toggle("active", isURL);
        fileTab.classList.toggle("active", !isURL);

        urlSection.hidden = !isURL;
        fileSection.hidden = isURL;

        urlInput.required = isURL;
        urlInput.disabled = !isURL;

        fileInput.required = !isURL;
        fileInput.disabled = isURL;

        resultBox.hidden = true;
        errorBox.hidden = true;
    }

    urlTab.addEventListener("click", () => {
        switchScanMode("url");
    });

    fileTab.addEventListener("click", () => {
        switchScanMode("file");
    });

    quickForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        resultBox.hidden = true;
        errorBox.hidden = true;

        const formData = new FormData(quickForm);

        loading.hidden = false;

        scanButton.disabled = true;
        urlTab.disabled = true;
        fileTab.disabled = true;
        urlInput.disabled = true;
        fileInput.disabled = true;

        scanButton.textContent = "Scanning...";

        try {

            const response = await fetch("/quick-scan", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || data.error) {
                throw new Error(data.error || "Scan failed");
            }

            displayQuickResult(data);

        } catch (error) {

            errorBox.textContent = error.message;
            errorBox.hidden = false;

        } finally {

            loading.hidden = true;

            scanButton.disabled = false;
            urlTab.disabled = false;
            fileTab.disabled = false;

            urlInput.disabled = scanType.value !== "url";
            fileInput.disabled = scanType.value !== "file";

            scanButton.textContent = "⚡ Start Quick Scan";
        }
    });

    function displayQuickResult(data) {

        const scoreElement = document.getElementById("quick-score");
        const riskElement = document.getElementById("quick-risk");
        const progressBar = document.getElementById("quick-progress-bar");
        const reasonsList = document.getElementById("quick-reasons");

        const recommendation = document.getElementById(
            "quick-recommendation"
        );

        const fileDetails = document.getElementById(
            "quick-file-details"
        );

        const score = Math.max(
            0, Math.min(100, Number(data.score) || 0)
        );

        let color;
        let riskClass;

        if (score >= 50) {

            color = "#ef4444";
            riskClass = "high";

        } else if (score >= 20) {

            color = "#eab308";
            riskClass = "medium";

        } else {

            color = "#22c55e";
            riskClass = "low";
        }

        scoreElement.textContent = score + "/100";
        scoreElement.style.color = color;

        riskElement.textContent = data.risk;
        riskElement.className = "quick-risk-badge " + riskClass;

        progressBar.style.width = "0%";
        progressBar.style.background = color;

        reasonsList.replaceChildren();

        if (data.reasons && data.reasons.length > 0) {

            data.reasons.forEach(reason => {

                const li = document.createElement("li");

                li.textContent = reason;

                reasonsList.appendChild(li);
            });

        } else {

            const li = document.createElement("li");

            li.textContent = "No major warning signs detected.";

            reasonsList.appendChild(li);
        }

        recommendation.textContent = data.recommendation || "";

        fileDetails.replaceChildren();

        if (data.scan_type === "file") {

            const details = [
                "Filename: " + data.filename,
                "File Size: " + data.size + " bytes",
                "SHA-256: " + data.hash
            ];

            details.forEach(detail => {

                const p = document.createElement("p");

                p.textContent = detail;

                fileDetails.appendChild(p);
            });
        }

        resultBox.hidden = false;

        requestAnimationFrame(() => {

            requestAnimationFrame(() => {

                progressBar.style.width = score + "%";
            });
        });
    }

    switchScanMode("url");

})();







































