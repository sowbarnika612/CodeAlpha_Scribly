
// =====================================
// SCRIBLY AI MODELS
// =====================================

let digitModel = null;
let letterSession = null;

// =====================================
// CANVAS ELEMENTS
// =====================================

const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");

const placeholder = document.getElementById("canvasPlaceholder");
const prediction = document.getElementById("prediction");
const confidence = document.getElementById("confidence");
const resultMessage = document.getElementById("resultMessage");

const predictBtn = document.getElementById("predictBtn");
const historyList = document.getElementById("historyList");

const recognitionMode = document.getElementById("recognitionMode");

// =====================================
// LOAD DIGIT MODEL
// =====================================

async function loadDigitModel() {
    try {
        console.log("Loading Scribly digit model...");

        digitModel = await tf.loadLayersModel("./model/model.json");

        console.log("Scribly digit model loaded successfully!");

    } catch (error) {
        console.error("Digit model loading failed:", error);

        resultMessage.textContent =
            "Unable to load the digit recognition model.";
    }
}

// =====================================
// LOAD ALPHABET MODEL
// =====================================

async function loadLetterModel() {
    try {
        console.log("Loading Scribly alphabet model...");

        letterSession = await ort.InferenceSession.create(
            "./letter-model/model.onnx"
        );

        console.log("Scribly alphabet model loaded successfully!");

        console.log("Alphabet input:", letterSession.inputNames);
        console.log("Alphabet output:", letterSession.outputNames);

    } catch (error) {
        console.error("Alphabet model loading failed:", error);

        resultMessage.textContent =
            "Unable to load the alphabet model. Check the letter-model folder.";
    }
}

// Load both models
loadDigitModel();
loadLetterModel();

// =====================================
// DRAWING VARIABLES
// =====================================

let drawing = false;
let hasDrawing = false;
let currentColor = "#222222";

ctx.lineWidth = 16;
ctx.lineCap = "round";
ctx.lineJoin = "round";
ctx.strokeStyle = currentColor;

// =====================================
// PEN COLOUR PALETTE
// =====================================

const colorOptions = document.querySelectorAll(".color-option");
const selectedColorName = document.getElementById("selectedColorName");

const colorNames = {
    "#222222": "Black",
    "#702F42": "Burgundy",
    "#D47C91": "Rose Pink",
    "#8056B5": "Purple",
    "#315CB8": "Royal Blue",
    "#168C91": "Teal",
    "#43845A": "Green",
    "#E58A42": "Orange"
};

colorOptions.forEach((option) => {

    option.addEventListener("click", () => {

        colorOptions.forEach(btn =>
            btn.classList.remove("active")
        );

        option.classList.add("active");

        currentColor = option.dataset.color;

        ctx.strokeStyle = currentColor;

        if (selectedColorName) {
            selectedColorName.textContent =
                colorNames[currentColor] || "Custom";
        }
    });

});

// =====================================
// CANVAS DRAWING
// =====================================

function getPosition(event) {

    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
}

canvas.addEventListener("pointerdown", (event) => {

    drawing = true;
    hasDrawing = true;

    placeholder.style.display = "none";

    const pos = getPosition(event);

    ctx.fillStyle = currentColor;

    ctx.beginPath();

    ctx.arc(
        pos.x,
        pos.y,
        ctx.lineWidth / 2,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.beginPath();

    ctx.moveTo(pos.x, pos.y);

    canvas.setPointerCapture(event.pointerId);

});

canvas.addEventListener("pointermove", (event) => {

    if (!drawing) return;

    const pos = getPosition(event);

    ctx.strokeStyle = currentColor;

    ctx.lineTo(pos.x, pos.y);

    ctx.stroke();

});

function stopDrawing() {
    drawing = false;
    ctx.closePath();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

// =====================================
// CLEAR CANVAS
// =====================================

function clearCanvas() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    hasDrawing = false;
    drawing = false;

    placeholder.style.display = "block";

    prediction.textContent = "?";

    confidence.textContent = "Waiting for input";

    resultMessage.innerHTML =
        "<span>💡</span> Your prediction will appear here.";
}

document.getElementById("clearBtn")
    .addEventListener("click", clearCanvas);

document.getElementById("resetBtn")
    .addEventListener("click", clearCanvas);

// =====================================
// IMAGE UPLOAD
// =====================================

document.getElementById("imageUpload")
    .addEventListener("change", (event) => {

        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            alert("Please select a valid image file.");

            event.target.value = "";

            return;
        }

        const image = new Image();
        const reader = new FileReader();

        reader.onload = (e) => {

            image.onload = () => {

                clearCanvas();

                const scale = Math.min(
                    canvas.width / image.width,
                    canvas.height / image.height
                );

                const width = image.width * scale;
                const height = image.height * scale;

                ctx.drawImage(
                    image,
                    (canvas.width - width) / 2,
                    (canvas.height - height) / 2,
                    width,
                    height
                );

                hasDrawing = true;

                placeholder.style.display = "none";
            };

            image.onerror = () => {
                alert("Unable to load this image.");
            };

            image.src = e.target.result;
        };

        reader.readAsDataURL(file);

        event.target.value = "";
    });

// =====================================
// COMMON IMAGE PREPROCESSING
// =====================================

function getCharacterBounds(threshold) {

    const sourceCanvas = document.createElement("canvas");

    sourceCanvas.width = canvas.width;
    sourceCanvas.height = canvas.height;

    const sourceCtx = sourceCanvas.getContext("2d");

    sourceCtx.fillStyle = "#FFFFFF";

    sourceCtx.fillRect(
        0,
        0,
        sourceCanvas.width,
        sourceCanvas.height
    );

    sourceCtx.drawImage(canvas, 0, 0);

    const imageData = sourceCtx.getImageData(
        0,
        0,
        sourceCanvas.width,
        sourceCanvas.height
    );

    const pixels = imageData.data;

    let minX = sourceCanvas.width;
    let minY = sourceCanvas.height;

    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < sourceCanvas.height; y++) {

        for (let x = 0; x < sourceCanvas.width; x++) {

            const index =
                (y * sourceCanvas.width + x) * 4;

            const gray =
                0.299 * pixels[index] +
                0.587 * pixels[index + 1] +
                0.114 * pixels[index + 2];

            if (gray < threshold) {

                minX = Math.min(minX, x);
                minY = Math.min(minY, y);

                maxX = Math.max(maxX, x);
                maxY = Math.max(maxY, y);
            }
        }
    }

    if (maxX === -1) {
        throw new Error("No visible character found.");
    }

    return {
        sourceCanvas,
        minX,
        minY,
        charWidth: maxX - minX + 1,
        charHeight: maxY - minY + 1
    };
}

// =====================================
// DIGIT IMAGE PREPROCESSING
// =====================================

function preprocessCanvas() {

    const bounds = getCharacterBounds(250);

    const {
        sourceCanvas,
        minX,
        minY,
        charWidth,
        charHeight
    } = bounds;

    const resizedCanvas = document.createElement("canvas");

    resizedCanvas.width = 28;
    resizedCanvas.height = 28;

    const resizedCtx = resizedCanvas.getContext("2d");

    resizedCtx.fillStyle = "#FFFFFF";

    resizedCtx.fillRect(0, 0, 28, 28);

    const scale = Math.min(
        20 / charWidth,
        20 / charHeight
    );

    const newWidth = charWidth * scale;
    const newHeight = charHeight * scale;

    const offsetX = (28 - newWidth) / 2;
    const offsetY = (28 - newHeight) / 2;

    resizedCtx.drawImage(
        sourceCanvas,
        minX,
        minY,
        charWidth,
        charHeight,
        offsetX,
        offsetY,
        newWidth,
        newHeight
    );

    const resizedData = resizedCtx.getImageData(
        0,
        0,
        28,
        28
    );

    const inputPixels = new Float32Array(28 * 28);

    for (let i = 0; i < inputPixels.length; i++) {

        const index = i * 4;

        const gray =
            0.299 * resizedData.data[index] +
            0.587 * resizedData.data[index + 1] +
            0.114 * resizedData.data[index + 2];

        inputPixels[i] =
            Math.min(255, (255 - gray) * 1.7) / 255;
    }

    return inputPixels;
}

// =====================================
// ALPHABET IMAGE PREPROCESSING
// =====================================

function preprocessLetterCanvas() {

    const bounds = getCharacterBounds(240);

    const {
        sourceCanvas,
        minX,
        minY,
        charWidth,
        charHeight
    } = bounds;

    const resizedCanvas = document.createElement("canvas");

    resizedCanvas.width = 28;
    resizedCanvas.height = 28;

    const resizedCtx = resizedCanvas.getContext("2d");

    resizedCtx.fillStyle = "#FFFFFF";

    resizedCtx.fillRect(0, 0, 28, 28);

    const scale = Math.min(
        20 / charWidth,
        20 / charHeight
    );

    const newWidth = charWidth * scale;
    const newHeight = charHeight * scale;

    const offsetX = (28 - newWidth) / 2;
    const offsetY = (28 - newHeight) / 2;

    resizedCtx.drawImage(
        sourceCanvas,
        minX,
        minY,
        charWidth,
        charHeight,
        offsetX,
        offsetY,
        newWidth,
        newHeight
    );

    const resizedData = resizedCtx.getImageData(
        0,
        0,
        28,
        28
    );

    const inputPixels = new Float32Array(28 * 28);

    for (let i = 0; i < inputPixels.length; i++) {

        const index = i * 4;

        const gray =
            0.299 * resizedData.data[index] +
            0.587 * resizedData.data[index + 1] +
            0.114 * resizedData.data[index + 2];

        inputPixels[i] = (255 - gray) / 255;
    }

    return inputPixels;
}

// =====================================
// RECOGNITION HISTORY - LOCAL STORAGE
// =====================================

const HISTORY_KEY = "scriblyRecognitionHistory";
const MAX_HISTORY = 50;

let recognitionHistory = [];

function loadHistory() {

    try {

        const savedHistory =
            localStorage.getItem(HISTORY_KEY);

        recognitionHistory = savedHistory
            ? JSON.parse(savedHistory)
            : [];

        if (!Array.isArray(recognitionHistory)) {
            recognitionHistory = [];
        }

    } catch (error) {

        console.error("Unable to load history:", error);

        recognitionHistory = [];
    }

    renderHistory();
}

function saveHistory() {

    try {

        localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(recognitionHistory)
        );

    } catch (error) {

        console.error("Unable to save history:", error);

        resultMessage.textContent =
            "Prediction completed, but history could not be saved.";
    }
}

function renderHistory() {

    historyList.innerHTML = "";

    if (recognitionHistory.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-history";

        emptyMessage.textContent =
            "Your recognized characters will appear here.";

        historyList.appendChild(emptyMessage);

        return;
    }

    recognitionHistory.forEach((item) => {

        const historyItem = document.createElement("div");

        historyItem.className = "history-entry";

        const character = document.createElement("span");

        character.className = "history-digit";

        character.textContent =
            item.character ?? item.digit ?? "?";

        const details = document.createElement("div");

        details.className = "history-details";

        const confidenceText = document.createElement("span");

        confidenceText.className = "history-confidence";

        confidenceText.textContent =
            item.confidence + "% confidence";

        const timeText = document.createElement("span");

        timeText.className = "history-time";

        const date = new Date(item.timestamp);

        timeText.textContent = isNaN(date.getTime())
            ? "Date unavailable"
            : date.toLocaleString();

        details.appendChild(confidenceText);
        details.appendChild(timeText);

        historyItem.appendChild(character);
        historyItem.appendChild(details);

        historyList.appendChild(historyItem);
    });
}

function addToHistory(character, confidenceValue) {

    const newEntry = {
        character: character,
        confidence: confidenceValue,
        timestamp: new Date().toISOString()
    };

    recognitionHistory.unshift(newEntry);

    recognitionHistory =
        recognitionHistory.slice(0, MAX_HISTORY);

    saveHistory();

    renderHistory();
}

loadHistory();

// =====================================
// DIGIT MODEL PREDICTION
// =====================================

// Returns a result without updating the UI or history.

async function getDigitPrediction() {

    if (!digitModel) {
        throw new Error("Digit model is still loading.");
    }

    const inputPixels = preprocessCanvas();

    let inputTensor;
    let outputTensor;

    try {

        inputTensor = tf.tensor4d(
            inputPixels,
            [1, 28, 28, 1]
        );

        outputTensor = digitModel.predict(inputTensor);

        const probabilities = await outputTensor.data();

        let bestDigit = 0;
        let bestProbability = probabilities[0];

        for (let i = 1; i < probabilities.length; i++) {

            if (probabilities[i] > bestProbability) {

                bestProbability = probabilities[i];
                bestDigit = i;
            }
        }

        return {
            character: String(bestDigit),
            confidence: bestProbability,
            type: "digit"
        };

    } finally {

        if (inputTensor) inputTensor.dispose();

        if (outputTensor) outputTensor.dispose();
    }
}

// =====================================
// ALPHABET MODEL PREDICTION
// =====================================

// Returns the best uppercase letter.

async function getLetterPrediction() {

    if (!letterSession) {
        throw new Error("Alphabet model is still loading.");
    }

    const inputPixels = preprocessLetterCanvas();

    const inputTensor = new ort.Tensor(
        "float32",
        inputPixels,
        [1, 28, 28, 1]
    );

    const inputName = letterSession.inputNames[0];
    const outputName = letterSession.outputNames[0];

    const results = await letterSession.run({

        [inputName]: inputTensor

    });

    const probabilities = results[outputName].data;

    if (probabilities.length < 36) {
        throw new Error("Unexpected alphabet model output.");
    }

    // Uppercase letters occupy output indices 10 to 35.

    let bestLetterIndex = 0;
    let bestProbability = probabilities[10];

    for (let i = 1; i < 26; i++) {

        const currentProbability =
            probabilities[10 + i];

        if (currentProbability > bestProbability) {

            bestProbability = currentProbability;
            bestLetterIndex = i;
        }
    }

    const bestLetter =
        String.fromCharCode(65 + bestLetterIndex);

    return {
        character: bestLetter,
        confidence: bestProbability,
        type: "letter"
    };
}

// =====================================
// DISPLAY PREDICTION
// =====================================

function displayPrediction(result, message) {

    const confidenceValue =
        (result.confidence * 100).toFixed(1);

    prediction.textContent = result.character;

    confidence.textContent =
        confidenceValue + "% confidence";

    resultMessage.innerHTML =
        "<span>✨</span> " + message;

    addToHistory(result.character, confidenceValue);

    console.log("Predicted character:", result.character);
    console.log("Model used:", result.type);
    console.log("Confidence:", confidenceValue + "%");
}

// =====================================
// DIGIT RECOGNITION
// =====================================

async function predictDigit() {

    if (!hasDrawing) {
        alert("Please draw or upload a character first!");
        return;
    }

    prediction.textContent = "...";

    confidence.textContent = "Analysing your handwriting";

    resultMessage.textContent =
        "Scribly AI is analysing your digit...";

    try {

        const result = await getDigitPrediction();

        displayPrediction(
            result,
            "Scribly recognised your handwritten digit!"
        );

    } catch (error) {

        console.error("Digit prediction error:", error);

        prediction.textContent = "?";

        confidence.textContent = "Recognition failed";

        resultMessage.textContent =
            error.message || "Unable to recognise this digit.";
    }
}

// =====================================
// ALPHABET RECOGNITION
// =====================================

async function predictLetter() {

    if (!hasDrawing) {
        alert("Please draw or upload a character first!");
        return;
    }

    prediction.textContent = "...";

    confidence.textContent = "Analysing your handwriting";

    resultMessage.textContent =
        "Scribly AI is analysing your alphabet...";

    try {

        const result = await getLetterPrediction();

        displayPrediction(
            result,
            "Scribly recognised your handwritten letter!"
        );

    } catch (error) {

        console.error("Alphabet prediction error:", error);

        prediction.textContent = "?";

        confidence.textContent = "Recognition failed";

        resultMessage.textContent =
            error.message || "Unable to recognise this letter.";
    }
}

// =====================================
// AUTOMATIC RECOGNITION - BOTH MODE
// =====================================

async function predictBoth() {

    if (!hasDrawing) {
        alert("Please draw or upload a character first!");
        return;
    }

    if (!digitModel || !letterSession) {

        alert(
            "Both AI models must finish loading before using Both mode. Please wait!"
        );

        return;
    }

    prediction.textContent = "...";

    confidence.textContent = "Comparing both AI models";

    resultMessage.textContent =
        "Scribly is checking whether your character is a digit or a letter...";

    try {

        // Run both models on the same drawing.

        const [digitResult, letterResult] = await Promise.all([

            getDigitPrediction(),

            getLetterPrediction()

        ]);

        console.log("Digit model result:", digitResult);

        console.log("Alphabet model result:", letterResult);

        // Compare the two highest probabilities.

        let finalResult;

        if (digitResult.confidence >= letterResult.confidence) {

            finalResult = digitResult;

        } else {

            finalResult = letterResult;
        }

        console.log("Final automatic prediction:", finalResult);

        displayPrediction(
            finalResult,
            "Scribly automatically selected the most confident model!"
        );

    } catch (error) {

        console.error("Both mode prediction error:", error);

        prediction.textContent = "?";

        confidence.textContent = "Recognition failed";

        resultMessage.textContent =
            error.message || "Unable to recognise this character.";
    }
}

// =====================================
// MAIN PREDICTION BUTTON
// =====================================

async function predictCharacter() {

    if (predictBtn.disabled) return;

    predictBtn.disabled = true;

    try {

        const selectedMode = recognitionMode
            ? recognitionMode.value.toLowerCase().trim()
            : "digits";

        console.log("Selected recognition mode:", selectedMode);

        if (selectedMode === "letters") {

            await predictLetter();

        } else if (selectedMode === "both") {

            await predictBoth();

        } else {

            await predictDigit();
        }

    } finally {

        predictBtn.disabled = false;
    }
}

predictBtn.addEventListener("click", predictCharacter);

// =====================================
// CLEAR SAVED HISTORY
// =====================================

document.getElementById("clearHistory")
    .addEventListener("click", () => {

        recognitionHistory = [];

        localStorage.removeItem(HISTORY_KEY);

        renderHistory();
    });

