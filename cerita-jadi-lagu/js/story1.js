
let generatedLyrics = "";
let generatedSunoPrompt = "";

// ======================================
// GENERATE LIRIK LAGU
// ======================================

async function generateSong() {

    const cerita = document.getElementById("story").value.trim();
    const result = document.getElementById("result");

    if (!cerita) {
        alert("Silakan isi cerita terlebih dahulu.");
        return;
    }

    result.innerHTML =
        `<div class="loading">🎵 Sedang membuat lagu...</div>`;

    try {

        const response = await fetch(
            "https://cerita-jadi-lagu.rudycdb.workers.dev",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    cerita: cerita
                })
            }
        );

        const data = await response.json();

        if (!response.ok || data.error) {

            result.innerHTML =
                `<div class="error">${escapeHTML(data.error || "Terjadi kesalahan.")}</div>`;

            return;
        }

        // Membuat prompt Suno
        const sunoPrompt = buildSunoPrompt(data);

        generatedSunoPrompt = sunoPrompt.prompt;

        // Menggabungkan seluruh bagian lirik
        generatedLyrics = buildCompleteLyrics(data);

        // Menampilkan hasil
        result.innerHTML = `

            <div class="song-container">

                <div class="song-header">

                    <h1>${escapeHTML(data.judul)}</h1>

                    <div class="badges">

                        <span class="badge">
                            ${escapeHTML(data.mood)}
                        </span>

                        <span class="badge">
                            ${escapeHTML(data.genre)}
                        </span>

                        <span class="badge">
                            ${escapeHTML(data.tempo)}
                        </span>

                    </div>

                </div>

                <!-- TOMBOL SALIN SELURUH LIRIK -->

                <div class="copy-lyrics-area">

                    <button
                        type="button"
                        class="copy-lyrics-button"
                        onclick="copyLyrics()">

                        📋 Salin Seluruh Lirik

                    </button>

                    <p>
                        Salin judul dan seluruh bagian lirik
                        sekaligus tanpa Caption Facebook
                        dan Prompt Suno.
                    </p>

                </div>

                ${section("Verse 1", data.verse1)}

                ${section("Pre-Chorus", data.prechorus)}

                ${section("Chorus", data.chorus)}

                ${section("Verse 2", data.verse2)}

                ${section("Bridge", data.bridge)}

                ${section("Chorus Hook", data.hook)}

                ${section("Outro", data.outro)}

                ${section("Caption Facebook", data.caption)}

                <!-- SUNO AI PROMPT -->

                <div class="card suno-card">

                    <h3>🎼 Suno AI Music Prompt</h3>

                    <div class="suno-info">

                        <p>
                            <strong>Genre:</strong>
                            ${escapeHTML(sunoPrompt.genre)}
                        </p>

                        <p>
                            <strong>Mood:</strong>
                            ${escapeHTML(sunoPrompt.mood)}
                        </p>

                        <p>
                            <strong>Musical Key:</strong>
                            ${escapeHTML(sunoPrompt.key)}
                        </p>

                        <p>
                            <strong>Recommended BPM:</strong>
                            ${sunoPrompt.bpm} BPM
                        </p>

                    </div>

                    <div
                        class="card-content suno-prompt"
                        id="sunoPromptText">
                        ${escapeHTML(sunoPrompt.prompt)}
                    </div>

                    <button
                        type="button"
                        class="copy-suno-button"
                        onclick="copySunoPrompt()">

                        📋 Salin Prompt Suno

                    </button>

                </div>

            </div>

        `;

    } catch (error) {

        result.innerHTML =
            `<div class="error">${escapeHTML(error.message)}</div>`;

    }
}


// ======================================
// MEMBUAT TEKS SELURUH LIRIK
// ======================================

function buildCompleteLyrics(data) {

    const parts = [
        ["Verse 1", data.verse1],
        ["Pre-Chorus", data.prechorus],
        ["Chorus", data.chorus],
        ["Verse 2", data.verse2],
        ["Bridge", data.bridge],
        ["Chorus Hook", data.hook],
        ["Outro", data.outro]
    ];

    let lyrics = `${data.judul || "Tanpa Judul"}\n\n`;

    parts.forEach(([title, content]) => {

        if (content && String(content).trim()) {

            lyrics += `[${title}]\n`;
            lyrics += `${String(content).trim()}\n\n`;

        }

    });

    return lyrics.trim();
}


// ======================================
// TOMBOL SALIN SELURUH LIRIK
// ======================================

async function copyLyrics() {

    if (!generatedLyrics) {
        alert("Belum ada lirik yang dapat disalin.");
        return;
    }

    await copyToClipboard(
        generatedLyrics,
        "Seluruh lirik berhasil disalin!"
    );
}


// ======================================
// TOMBOL SALIN PROMPT SUNO
// ======================================

async function copySunoPrompt() {

    if (!generatedSunoPrompt) {
        alert("Prompt Suno belum tersedia.");
        return;
    }

    await copyToClipboard(
        generatedSunoPrompt,
        "Prompt Suno berhasil disalin!"
    );
}


// ======================================
// FUNGSI COPY CLIPBOARD
// ======================================

async function copyToClipboard(text, successMessage) {

    try {

        if (navigator.clipboard && window.isSecureContext) {

            await navigator.clipboard.writeText(text);

        } else {

            const textarea = document.createElement("textarea");

            textarea.value = text;

            textarea.style.position = "fixed";
            textarea.style.opacity = "0";

            document.body.appendChild(textarea);

            textarea.select();

            const success = document.execCommand("copy");

            document.body.removeChild(textarea);

            if (!success) {
                throw new Error("Clipboard tidak tersedia.");
            }

        }

        alert(successMessage);

    } catch (error) {

        alert("Gagal menyalin teks. Silakan coba kembali.");

        console.error(error);

    }
}


// ======================================
// MENENTUKAN KEY DAN BPM
// ======================================

function buildSunoPrompt(data) {

    const genre = String(data.genre || "Pop").toLowerCase();

    const mood = String(data.mood || "Romantic").toLowerCase();

    const genreSettings = [

        {
            match: ["ballad", "slow pop", "pop ballad"],
            bpm: 74,
            description: "Emotional Pop Ballad"
        },

        {
            match: ["acoustic", "folk"],
            bpm: 88,
            description: "Acoustic Pop"
        },

        {
            match: ["pop rock", "rock"],
            bpm: 112,
            description: "Melodic Pop Rock"
        },

        {
            match: ["r&b", "rnb", "soul"],
            bpm: 82,
            description: "Contemporary R&B"
        },

        {
            match: ["dangdut"],
            bpm: 105,
            description: "Modern Dangdut"
        },

        {
            match: ["indie"],
            bpm: 96,
            description: "Indie Pop"
        },

        {
            match: ["worship", "religious", "religi", "nasheed"],
            bpm: 76,
            description: "Emotional Worship"
        },

        {
            match: ["jazz"],
            bpm: 90,
            description: "Smooth Jazz"
        },

        {
            match: ["electronic", "edm", "dance"],
            bpm: 120,
            description: "Melodic Electronic Pop"
        },

        {
            match: ["pop"],
            bpm: 96,
            description: "Modern Indonesian Pop"
        }

    ];

    let selectedGenre = genreSettings.find(item =>
        item.match.some(word => genre.includes(word))
    );

    if (!selectedGenre) {

        selectedGenre = {
            bpm: 90,
            description: "Modern Melodic Pop"
        };

    }

    // Menentukan tangga nada berdasarkan mood

    let musicalKey = "G Major";

    if (
        [
            "sad", "sadness", "melancholic", "melancholy",
            "heartbroken", "lonely", "grief", "sedih",
            "kecewa", "patah hati", "kehilangan"
        ].some(word => mood.includes(word))
    ) {

        musicalKey = "E Minor";

    }

    else if (
        [
            "romantic", "love", "warm", "tender",
            "hopeful", "happy", "joyful", "bahagia",
            "cinta", "rindu"
        ].some(word => mood.includes(word))
    ) {

        musicalKey = "G Major";

    }

    else if (
        [
            "dark", "dramatic", "intense",
            "emotional", "deep", "tragic"
        ].some(word => mood.includes(word))
    ) {

        musicalKey = "D Minor";

    }

    // Membuat prompt bahasa Inggris untuk Suno

    const prompt = `
${selectedGenre.description}, Indonesian emotional storytelling song,
${data.mood || "romantic"} atmosphere,
Musical Key: ${musicalKey},
Tempo: ${selectedGenre.bpm} BPM.

Expressive and heartfelt vocal performance,
beautiful melodic progression,
emotionally powerful chorus,
memorable and catchy hook,
natural vocal dynamics,
professional studio-quality production.

Use warm piano, acoustic guitar, soft strings,
subtle atmospheric pads and tasteful percussion
according to the selected genre.

Build emotional intensity gradually,
with a strong and memorable final chorus.

Clear Indonesian pronunciation,
smooth vocal phrasing,
balanced instrumentation,
polished modern arrangement.

Original composition, suitable for a professional
Indonesian music release.
    `.trim();

    return {

        genre: selectedGenre.description,

        mood: data.mood || "Romantic",

        key: musicalKey,

        bpm: selectedGenre.bpm,

        prompt: prompt

    };

}


// ======================================
// MENAMPILKAN BAGIAN LIRIK
// ======================================

function section(title, content) {

    return `

        <div class="card">

            <h3>${escapeHTML(title)}</h3>

            <div class="card-content">
                ${escapeHTML(content || "").replace(/\n/g, "<br>")}
            </div>

        </div>

    `;

}


// ======================================
// MENGAMANKAN TEKS HTML
// ======================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[char]);

}
