/**
 * Rasel Trader AI - Core JavaScript Logic
 * Merged & Optimized Version
 */

const CONFIG = {
    API_KEY: "AIzaSyD7SdvJtSA89xCXH-XnaYpfERDDRz2ZOcs",
    ENDPOINT: "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"
};

// State Variables
let isVoiceEnabled = true;
let countdownInterval;

// DOM Elements
const elements = {
    fileInput: document.getElementById('fileInput'),
    dropZone: document.getElementById('dropZone'),
    previewArea: document.getElementById('previewArea'),
    uploadPrompt: document.getElementById('uploadPrompt'),
    imagePreview: document.getElementById('imagePreview'),
    idleState: document.getElementById('idleState'),
    resultState: document.getElementById('resultState'),
    predictDirection: document.getElementById('predictDirection'),
    predictProb: document.getElementById('predictProb'),
    valTF: document.getElementById('valTF'),
    valStrength: document.getElementById('valStrength'),
    valReasoning: document.getElementById('valReasoning'),
    valVoiceScript: document.getElementById('valVoiceScript'),
    countdown: document.getElementById('countdown'),
    signalCard: document.getElementById('signalCard'),
    voiceBtn: document.getElementById('voiceBtn'),
    voiceIcon: document.getElementById('voiceIcon')
};

// Initialize Icons
lucide.createIcons();

// --- Event Listeners ---

elements.dropZone.addEventListener('click', () => elements.fileInput.click());

elements.fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => startMarketAnalysis(event.target.result);
        reader.readAsDataURL(file);
    }
});

elements.voiceBtn.addEventListener('click', () => {
    isVoiceEnabled = !isVoiceEnabled;
    elements.voiceIcon.setAttribute('data-lucide', isVoiceEnabled ? 'volume-2' : 'volume-x');
    lucide.createIcons();
});

document.getElementById('resetBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    location.reload();
});

// --- Core Functions ---

async function startMarketAnalysis(base64Image) {
    // UI Update
    elements.uploadPrompt.classList.add('hidden');
    elements.previewArea.classList.remove('hidden');
    elements.imagePreview.src = base64Image;
    elements.idleState.innerHTML = `<p class="anim-pulse">RASEL TRADER AI IS ANALYZING...</p>`;

    const prompt = `
        Analyze this chart. Top response header: "Rasel Trader".
        Detect: Timeframe, Trend, Patterns, S/R.
        Predict Next Candle: Direction (BULLISH/BEARISH), Strength, Probability %.
        Voice Script: Professional male analyst tone in natural Bengali.
        
        OUTPUT ONLY JSON:
        {
            "direction": "BULLISH or BEARISH",
            "probability": number,
            "timeframe": "string",
            "strength": "Weak/Moderate/Strong",
            "reasoning": "technical explanation",
            "voiceScript": "Bengali analyst script"
        }
    `;

    try {
        const response = await fetch(`${CONFIG.ENDPOINT}?key=${CONFIG.API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        { text: prompt },
                        { inline_data: { mime_type: "image/jpeg", data: base64Image.split(',')[1] } }
                    ]
                }]
            })
        });

        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text;
        const result = JSON.parse(responseText.replace(/```json|```/g, ""));
        
        renderResults(result);

    } catch (error) {
        console.error("Analysis Failed:", error);
        alert("Server Timeout. Please check VPN (Use USA/Singapore) and try again.");
        location.reload();
    }
}

function renderResults(data) {
    elements.idleState.classList.add('hidden');
    elements.resultState.classList.remove('hidden');

    const isBullish = data.direction === 'BULLISH';
    
    // Update Text
    elements.predictDirection.innerText = data.direction;
    elements.predictDirection.style.color = isBullish ? '#00ff9d' : '#ff2e63';
    elements.signalCard.style.borderLeftColor = isBullish ? '#00ff9d' : '#ff2e63';
    
    elements.predictProb.innerText = `${data.probability}%`;
    elements.valTF.innerText = data.timeframe;
    elements.valStrength.innerText = data.strength;
    elements.valReasoning.innerText = data.reasoning;
    elements.valVoiceScript.innerText = data.voiceScript;

    // Confetti and Voice
    if (data.probability >= 80) {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.8 },
            colors: isBullish ? ['#00ff9d', '#00e0ff'] : ['#ff2e63', '#fbbf24']
        });
    }

    playVoice(data.voiceScript);
    startTimer(60);
}

function playVoice(text) {
    if (!isVoiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(text);
    msg.lang = 'bn-BD';
    msg.rate = 0.9;
    window.speechSynthesis.speak(msg);
}

function startTimer(duration) {
    let timer = duration;
    clearInterval(countdownInterval);
    countdownInterval = setInterval(() => {
        elements.countdown.innerText = `${timer}s`;
        if (--timer < 0) clearInterval(countdownInterval);
    }, 1000);
}