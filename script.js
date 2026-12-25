// 1. Ohm's Law & Power Calculator
function calculateOhmsLaw() {
    const v = parseFloat(document.getElementById('voltage').value);
    const i = parseFloat(document.getElementById('current').value);
    const r = parseFloat(document.getElementById('resistance').value);
    const resultBox = document.getElementById('calc-result');

    const hasV = !isNaN(v);
    const hasI = !isNaN(i);
    const hasR = !isNaN(r);

    if ((hasV && hasI && hasR) || (!hasV && !hasI) || (!hasV && !hasR) || (!hasI && !hasR)) {
        resultBox.innerHTML = "<span class='error'>Please enter exactly TWO values.</span>";
        return;
    }

    if (!hasV) {
        const calcV = (i * r).toFixed(2);
        document.getElementById('voltage').value = calcV;
        resultBox.innerHTML = `Calculated Voltage: <strong>${calcV} V</strong> (Power: ${(calcV * i).toFixed(2)} W)`;
    } else if (!hasI) {
        if (r === 0) {
            resultBox.innerHTML = "<span class='error'>Resistance cannot be zero.</span>";
            return;
        }
        const calcI = (v / r).toFixed(4);
        document.getElementById('current').value = calcI;
        resultBox.innerHTML = `Calculated Current: <strong>${calcI} A</strong> (Power: ${(v * calcI).toFixed(2)} W)`;
    } else if (!hasR) {
        if (i === 0) {
            resultBox.innerHTML = "<span class='error'>Current cannot be zero.</span>";
            return;
        }
        const calcR = (v / i).toFixed(2);
        document.getElementById('resistance').value = calcR;
        resultBox.innerHTML = `Calculated Resistance: <strong>${calcR} Ω</strong> (Power: ${(v * i).toFixed(2)} W)`;
    }
}

function clearCalculator() {
    document.getElementById('voltage').value = '';
    document.getElementById('current').value = '';
    document.getElementById('resistance').value = '';
    document.getElementById('calc-result').innerHTML = '';
}

// 2. RC Low-Pass Filter Cutoff Calculator
function calculateRCFilter() {
    const r = parseFloat(document.getElementById('rc-resistance').value);
    const cMicro = parseFloat(document.getElementById('rc-capacitance').value);
    const resultBox = document.getElementById('rc-result');

    if (isNaN(r) || isNaN(cMicro)) {
        resultBox.innerHTML = "<span class='error'>Please enter both Resistance and Capacitance.</span>";
        return;
    }

    if (r <= 0 || cMicro <= 0) {
        resultBox.innerHTML = "<span class='error'>Values must be greater than zero.</span>";
        return;
    }

    const cFarads = cMicro * 1e-6;
    const fc = 1 / (2 * Math.PI * r * cFarads);

    let displayFreq = "";
    if (fc >= 1000) {
        displayFreq = `${(fc / 1000).toFixed(2)} kHz`;
    } else {
        displayFreq = `${fc.toFixed(2)} Hz`;
    }

    resultBox.innerHTML = `Cutoff Frequency (f<sub>c</sub>): <strong>${displayFreq}</strong>`;
}

function clearRCFilter() {
    document.getElementById('rc-resistance').value = '';
    document.getElementById('rc-capacitance').value = '';
    document.getElementById('rc-result').innerHTML = '';
}

// 3. Study Notes Live Search Filter
function filterNotes() {
    const query = document.getElementById('note-search').value.toLowerCase();
    const notes = document.querySelectorAll('#notes-container .note-item');

    notes.forEach(note => {
        const text = note.textContent.toLowerCase();
        note.style.display = text.includes(query) ? 'block' : 'none';
    });
}
// 4. Copy Code Snippet to Clipboard
function copyCode(button) {
    const codeBlock = button.closest('.details-content').querySelector('code');
    const text = codeBlock.innerText;

    navigator.clipboard.writeText(text).then(() => {
        const originalText = button.innerText;
        button.innerText = 'Copied!';
        button.style.backgroundColor = '#16a34a';

        setTimeout(() => {
            button.innerText = originalText;
            button.style.backgroundColor = '';
        }, 2000);
    });
}
// 5. Electronic Components Live Search Filter
function filterComponents() {
    const query = document.getElementById('comp-search').value.toLowerCase();
    const items = document.querySelectorAll('#components-container .comp-item');

    items.forEach(item => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(query) ? 'block' : 'none';
    });
}
// Live Signal Oscilloscope (Function Generator + Live Mic Mode)
const canvas = document.getElementById('signalCanvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    const waveSelect = document.getElementById('waveType');
    const freqSlider = document.getElementById('freqSlider');
    const ampSlider = document.getElementById('ampSlider');
    const freqInput = document.getElementById('freqInput');
    const ampInput = document.getElementById('ampInput');

    let phase = 0;
    let analyser = null;
    let micData = null;

    window.syncControls = function(type) {
        if (type === 'freq') freqSlider.value = freqInput.value || 1;
        if (type === 'amp') ampSlider.value = ampInput.value || 10;
    };

    window.syncSliders = function(type) {
        if (type === 'freq') freqInput.value = freqSlider.value;
        if (type === 'amp') ampInput.value = ampSlider.value;
    };

    window.toggleMicInput = async function() {
        if (waveSelect.value === 'mic' && !analyser) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const source = audioCtx.createMediaStreamSource(stream);
                analyser = audioCtx.createAnalyser();
                analyser.fftSize = 1024;
                source.connect(analyser);
                micData = new Uint8Array(analyser.frequencyBinCount);
            } catch (err) {
                alert("Microphone access denied or unavailable. Switching back to Sine Wave.");
                waveSelect.value = 'sine';
            }
        }
    };

    function drawScope() {
        canvas.width = canvas.clientWidth;
        const w = canvas.width;
        const h = canvas.height;
        const midY = h / 2;

        const freq = parseFloat(freqInput.value) || 5;
        const amp = parseFloat(ampInput.value) || 70;
        const type = waveSelect.value;

        ctx.fillStyle = '#09111e';
        ctx.fillRect(0, 0, w, h);

        // Grid
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 40) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += 40) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }

        // Center Axis
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(w, midY); ctx.stroke();

        // Waveform
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();

        if (type === 'mic' && analyser && micData) {
            analyser.getByteTimeDomainData(micData);
            const sliceWidth = w / micData.length;
            let x = 0;
            for (let i = 0; i < micData.length; i++) {
                const v = micData[i] / 128.0;
                const y = (v * h) / 2;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
                x += sliceWidth;
            }
        } else {
            for (let x = 0; x < w; x++) {
                const angle = (x / w) * freq * Math.PI * 2 + phase;
                let yOffset = 0;

                if (type === 'sine') yOffset = Math.sin(angle) * amp;
                else if (type === 'square') yOffset = (Math.sin(angle) >= 0 ? 1 : -1) * amp * 0.85;
                else if (type === 'triangle') yOffset = (2 / Math.PI) * Math.asin(Math.sin(angle)) * amp;
                else if (type === 'am') {
                    yOffset = Math.sin(angle * 4) * (0.5 + 0.5 * Math.sin(angle * 0.5)) * amp;
                }

                const y = midY - yOffset;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            phase -= 0.05;
        }

        ctx.stroke();
        requestAnimationFrame(drawScope);
    }

    drawScope();
}

// 7. Interactive 4-Band Resistor Color Code Calculator
function calculateResistor() {
    const b1 = document.getElementById('band1');
    const b2 = document.getElementById('band2');
    const b3 = document.getElementById('band3');
    const b4 = document.getElementById('band4');

    if (!b1) return;

    // Update colored stripes on the resistor graphic
    document.getElementById('visual-b1').style.backgroundColor = b1.options[b1.selectedIndex].dataset.color;
    document.getElementById('visual-b2').style.backgroundColor = b2.options[b2.selectedIndex].dataset.color;
    document.getElementById('visual-b3').style.backgroundColor = b3.options[b3.selectedIndex].dataset.color;
    document.getElementById('visual-b4').style.backgroundColor = b4.options[b4.selectedIndex].dataset.color;

    const digits = parseInt(b1.value + b2.value);
    const multiplier = parseFloat(b3.value);
    const tolerance = b4.value;
    const ohms = digits * multiplier;

    let formatted = "";
    if (ohms >= 1e6) {
        formatted = `${(ohms / 1e6).toFixed(2)} MΩ`;
    } else if (ohms >= 1e3) {
        formatted = `${(ohms / 1e3).toFixed(2)} kΩ`;
    } else {
        formatted = `${ohms.toFixed(2)} Ω`;
    }

    document.getElementById('resistor-output').innerHTML = 
        `Resistance Value: <strong>${formatted} ${tolerance}</strong> (${ohms.toLocaleString()} Ω)`;
}

// 8. Light / Dark Theme ("Lab Mode") Toggle with Memory
function toggleTheme() {
    const body = document.body;
    const btn = document.getElementById('theme-toggle');
    body.classList.toggle('dark-theme');

    const isDark = body.classList.contains('dark-theme');
    localStorage.setItem('circuitLabTheme', isDark ? 'dark' : 'light');

    if (btn) {
        btn.innerHTML = isDark ? '☀️ Day Mode' : '🌙 Lab Mode';
    }
}

// Automatically apply saved theme when any page loads
(function applySavedTheme() {
    const saved = localStorage.getItem('circuitLabTheme');
    const btn = document.getElementById('theme-toggle');
    if (saved === 'dark') {
        document.body.classList.add('dark-theme');
        if (btn) btn.innerHTML = '☀️ Day Mode';
    }
})();

// 9. Project Category Filter
function filterProjects(category, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// 10. Voltage Divider Calculator
function calculateVoltageDivider() {
    const vin = parseFloat(document.getElementById('vd-vin').value);
    const r1 = parseFloat(document.getElementById('vd-r1').value);
    const r2 = parseFloat(document.getElementById('vd-r2').value);
    const resultBox = document.getElementById('vd-result');

    if (isNaN(vin) || isNaN(r1) || isNaN(r2)) {
        resultBox.innerHTML = "<span class='error'>Please enter Vin, R1, and R2.</span>";
        return;
    }
    if (r1 + r2 === 0) {
        resultBox.innerHTML = "<span class='error'>R1 + R2 cannot be zero.</span>";
        return;
    }

    const vout = vin * (r2 / (r1 + r2));
    resultBox.innerHTML = `Output Voltage (V<sub>out</sub>): <strong>${vout.toFixed(2)} V</strong>`;
}

function clearVoltageDivider() {
    document.getElementById('vd-vin').value = '';
    document.getElementById('vd-r1').value = '';
    document.getElementById('vd-r2').value = '';
    document.getElementById('vd-result').innerHTML = '';
}

// 11. Telecom dBm <-> Milliwatts Converter
function convertDbm() {
    const dbmInput = document.getElementById('rf-dbm');
    const mwInput = document.getElementById('rf-mw');
    const resultBox = document.getElementById('dbm-result');

    const dbm = parseFloat(dbmInput.value);
    const mw = parseFloat(mwInput.value);

    const hasDbm = !isNaN(dbm);
    const hasMw = !isNaN(mw);

    if ((hasDbm && hasMw) || (!hasDbm && !hasMw)) {
        resultBox.innerHTML = "<span class='error'>Enter ONLY ONE value (either dBm or mW).</span>";
        return;
    }

    if (hasDbm) {
        const calcMw = Math.pow(10, dbm / 10);
        const calcWatts = calcMw / 1000;
        mwInput.value = calcMw.toFixed(4);
        resultBox.innerHTML = `<strong>${dbm} dBm</strong> = <strong>${calcMw.toFixed(4)} mW</strong> (${calcWatts.toFixed(6)} W)`;
    } else if (hasMw) {
        if (mw <= 0) {
            resultBox.innerHTML = "<span class='error'>Milliwatts must be greater than zero.</span>";
            return;
        }
        const calcDbm = 10 * Math.log10(mw);
        dbmInput.value = calcDbm.toFixed(2);
        resultBox.innerHTML = `<strong>${mw} mW</strong> = <strong>${calcDbm.toFixed(2)} dBm</strong>`;
    }
}

function clearDbm() {
    document.getElementById('rf-dbm').value = '';
    document.getElementById('rf-mw').value = '';
    document.getElementById('dbm-result').innerHTML = '';
}

// 12. Press 'Enter' Key to Trigger Calculations Automatically
document.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
        const calcBox = event.target.closest('.calc-box');
        if (calcBox) {
            const primaryBtn = calcBox.querySelector('.calc-actions .btn:first-child');
            if (primaryBtn) primaryBtn.click();
        }
    }
});

// 13. Automatic Floating 'Back to Top' Button on All Pages
(function initBackToTop() {
    const topBtn = document.createElement('button');
    topBtn.id = 'backToTop';
    topBtn.innerHTML = '↑';
    topBtn.title = 'Back to Top';
    document.body.appendChild(topBtn);

    window.addEventListener('scroll', () => {
        if (window.scrollY > 250) {
            topBtn.style.display = 'flex';
        } else {
            topBtn.style.display = 'none';
        }
    });

    topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();
