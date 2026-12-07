# ✍️ Scribly – AI Handwriting Recognition

### Intelligence in Every Stroke.

Scribly is an AI-powered handwritten character recognition web application that identifies handwritten digits (0–9) and uppercase alphabets (A–Z). It combines deep learning models, image preprocessing and a user-friendly interface to convert handwritten input into digital predictions.

---

## 🌟 Features

- **Handwritten Digit Recognition:** Recognizes digits from 0 to 9 using a trained CNN model.
- **Alphabet Recognition:** Identifies uppercase English alphabets using an EMNIST-based model.
- **Automatic Recognition:** Supports both digit and alphabet recognition modes.
- **Interactive Drawing Canvas:** Allows users to write characters directly on the canvas.
- **Multiple Pen Colours:** Provides different colour options for handwriting.
- **Image Upload:** Allows users to upload handwritten images for recognition.
- **Confidence Score:** Displays the model's prediction confidence.
- **Recognition History:** Stores previous predictions with timestamps.
- **Persistent Storage:** Maintains recognition history using browser Local Storage.
- **Responsive Interface:** Provides an elegant and accessible user experience.

---

## 🧠 AI & Machine Learning

Scribly integrates two trained recognition models:

### 1. Digit Recognition
- Uses a Convolutional Neural Network (CNN).
- Trained on the MNIST handwritten digit dataset.
- Model format: TensorFlow.js Layers Model.
- Input dimensions: 28 × 28 grayscale image.
- Output: One of 10 digit classes.

### 2. Alphabet Recognition
- Uses an EMNIST-based trained CNN model.
- Supports uppercase English alphabets.
- Model format: ONNX.
- Input dimensions: 28 × 28 grayscale image.
- Output: Character prediction from the model's supported classes.

### Recognition Workflow

1. User draws a character or uploads an image.
2. Image preprocessing crops and resizes the input.
3. The appropriate trained AI model processes the image.
4. The model predicts the most likely character.
5. Scribly displays the prediction and confidence score.
6. The result is saved in recognition history.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| TensorFlow.js | Digit recognition model |
| ONNX Runtime Web | Alphabet recognition model |
| CNN | Handwritten character classification |
| MNIST | Digit recognition dataset |
| EMNIST | Alphabet recognition dataset |
| Local Storage | Saving recognition history |

---

## 📁 Project Structure

```text
Scribly/
│
├── index.html
├── style.css
├── script.js
│
├── model/
│   ├── model.json
│   ├── group1-shard1of1
│   ├── group2-shard1of1
│   ├── group3-shard1of1
│   └── group4-shard1of1
│
└── letter-model/
    └── model.onnx
```

---

## 🚀 Getting Started

### Prerequisites

- Visual Studio Code
- Live Server extension
- Internet connection for loading the required CDN libraries

### Installation

**1. Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**2. Open the project folder**

```bash
cd Scribly
```

**3. Open the project in Visual Studio Code**

```bash
code .
```

**4. Check the model files**

Ensure that the `model` and `letter-model` folders are present with their required files.

**5. Run the application**

- Open `index.html` in VS Code.
- Right-click the file.
- Select **Open with Live Server**.

The Scribly application will open in your browser.

---

## 🎨 User Interface

Scribly features an elegant Burgundy and Rose Gold theme with:

- Playfair Display headings.
- DM Sans body typography.
- Interactive drawing workspace.
- Clean prediction result panel.
- Recognition history section.

---

## 🔮 Future Enhancements

- Full handwritten word and sentence recognition.
- Improved recognition accuracy for different handwriting styles.
- Support for lowercase alphabets.
- Multilingual handwriting recognition.
- Exporting recognition history.
- Mobile and tablet optimizations.

---

## 👩‍💻 Project Information

**Project Name:** Scribly – AI Handwriting Recognition

**Domain:** Artificial Intelligence and Machine Learning

**Development Type:** Web Application

**Core Concepts:** Deep Learning, CNN, Image Processing and Character Classification

---

## ❤️ Acknowledgements

- MNIST dataset for handwritten digit recognition.
- EMNIST dataset for handwritten character recognition.
- TensorFlow.js for browser-based machine learning.
- ONNX Runtime Web for browser-based model inference.

---

### ✨ Scribly
**Write. Recognize. Explore AI.**

*Intelligence in Every Stroke.*
