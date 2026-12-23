
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");

const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");

const message = document.getElementById("message");
const statusText = document.getElementById("status");
const charCount = document.getElementById("charCount");

const PLACEHOLDER = "Your translation will appear here...";

// Character Counter
inputText.addEventListener("input", () => {
    charCount.textContent =
        `${inputText.value.length} / 5000 characters`;
});

// Translation Function
async function translateText() {

    const text = inputText.value.trim();

    if (!text) {
        message.textContent = "Please enter some text first!";
        return;
    }

    if (sourceLang.value === targetLang.value) {
        message.textContent =
            "Please select two different languages!";
        return;
    }

    translateBtn.disabled = true;
    translateBtn.textContent = "Translating...";
    message.textContent = "";
    statusText.textContent = "Please wait...";

    try {

        const langPair =
            `${sourceLang.value}|${targetLang.value}`;

        const params = new URLSearchParams({
            q: text,
            langpair: langPair
        });

        const url =
            `https://api.mymemory.translated.net/get?${params}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Translation service connection failed.");
        }

        const data = await response.json();

        if (Number(data.responseStatus) !== 200) {
            throw new Error(
                data.responseDetails || "Translation failed."
            );
        }

        const translatedText =
            data.responseData?.translatedText;

        if (!translatedText) {
            throw new Error("No translated text received.");
        }

        outputText.textContent = translatedText;

        statusText.textContent = "Translation Completed";
        message.textContent = "Translation Successful!";

    } catch (error) {

        outputText.textContent = "Translation unavailable.";
        statusText.textContent = "Failed";

        message.textContent =
            error.message + " Please try again.";

        console.error(error);

    } finally {

        translateBtn.disabled = false;
        translateBtn.textContent = "Translate Now →";

    }
}

// Translate Button
translateBtn.addEventListener("click", translateText);

// Swap Languages
swapBtn.addEventListener("click", () => {

    const temp = sourceLang.value;

    sourceLang.value = targetLang.value;
    targetLang.value = temp;

    const oldInput = inputText.value;
    const oldOutput = outputText.textContent;

    if (
        oldOutput !== PLACEHOLDER &&
        oldOutput !== "Translation unavailable."
    ) {
        inputText.value = oldOutput;
        outputText.textContent = oldInput || PLACEHOLDER;
    }

    charCount.textContent =
        `${inputText.value.length} / 5000 characters`;

    message.textContent = "Languages swapped!";
});

// Clear Button
clearBtn.addEventListener("click", () => {

    inputText.value = "";
    outputText.textContent = PLACEHOLDER;

    charCount.textContent = "0 / 5000 characters";

    message.textContent = "";
    statusText.textContent = "Ready to translate";

    window.speechSynthesis?.cancel();
});

// Copy Button
copyBtn.addEventListener("click", async () => {

    const text = outputText.textContent;

    if (
        !text ||
        text === PLACEHOLDER ||
        text === "Translation unavailable."
    ) {
        message.textContent = "Nothing to copy!";
        return;
    }

    try {

        await navigator.clipboard.writeText(text);

        message.textContent =
            "Translation copied successfully!";

    } catch (error) {

        message.textContent =
            "Copy failed. Please copy manually.";

    }
});

// Text To Speech
speakBtn.addEventListener("click", () => {

    const text = outputText.textContent;

    if (
        !text ||
        text === PLACEHOLDER ||
        text === "Translation unavailable."
    ) {
        message.textContent = "No text available to speak!";
        return;
    }

    if (!("speechSynthesis" in window)) {
        message.textContent =
            "Speech is not supported by this browser.";
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = targetLang.value;
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);

});
