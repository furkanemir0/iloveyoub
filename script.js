const heart = document.getElementById("heart");
const centerName = document.querySelector(".center-name");

const translations = [
    "Seni seviyorum",
    "I love you",
    "Je t'aime",
    "Ti amo",
    "Te amo",
    "Ich liebe dich",
    "愛してる",
    "사랑해",
    "Я тебя люблю",
    "Eu te amo",
    "أحبك",
    "Σ' αγαπώ",
    "Ik hou van jou",
    "Kocham cię",
    "Szeretlek",
    "Te iubesc",
    "Jeg elsker dig",
    "Mahal kita",
    "Volim te",
    "Aishiteru",
    "Miluji tě",
    "Jag älskar dig",
    "Rakastan sinua",
    "Jeg elsker deg",
    "Σ' αγαπώ πολύ",
    "Aloha au ia 'oe",
    "Me encantas",
    "T'estimo",
    "Maite zaitut",
    "Eu amo-te",
    "Wo ai ni",
    "我爱你",
    "我愛你",
    "Main tumse pyaar karta hoon",
    "Ami tomay bhalobashi",
    "Naku penda",
    "Ke a go rata",
    "Mo ni fe re",
    "Aroha nui",
    "S'agapo",
    "Te quiero",
    "Ljubim te",
    "Volim te puno",
    "Es tevi mīlu",
    "Aš tave myliu",
    "Ma armastan sind",
    "Kōhai",
    "Mīlu tevi",
    "Ti vogliu beni",
    "Te estimo",
    "T'amo",
    "Ngiyakuthanda",
    "Ek is lief vir jou",
    "Te dua",
    "Të dua",
    "Mən səni sevirəm",
    "Me qoyvar",
    "Siyakuthanda",
    "Ndinokuda",
    "Ina son ki",
    "Ina son ka",
    "Ayor b'aa",
    "Ti amu",
    "Waan ku jeclahay",
    "Minä rakastan sinua",
    "Hau'oli",
    "Kimi ga suki",
    "Te vrei",
    "Lub koj",
    "Saranghae",
    "Anh yêu em",
    "Em yêu anh",
    "Chăn rak khun",
    "Saya cinta kamu",
    "Aku cinta kamu",
    "Mahal na mahal kita",
    "I lab yu",
    "Ngam hoi ney",
    "Ta'm'a",
    "Dou rim",
    "Te amo mucho",
    "Je t'adore",
    "Ti voglio bene",
    "Ich hab dich lieb",
    "Moja miłość",
    "Te quiero mucho",
    "Mwen renmen ou",
    "Ke a rata"
];

const dustyPinkPalette = [
    "#f8d2e0",
    "#f3bfd3",
    "#ecabc4",
    "#e498b6",
    "#dca7bd"
];

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

let resizeTimeout;
let nameTimeout;

function heartPoint(t) {
    return {
        x: 16 * Math.pow(Math.sin(t), 3),
        y: -(
            13 * Math.cos(t)
            - 5 * Math.cos(2 * t)
            - 2 * Math.cos(3 * t)
            - Math.cos(4 * t)
        )
    };
}

function sampleHeartBoundary(size) {
    const center = size / 2;
    const factor = size / 37;
    const boundary = [];
    const steps = 2400;

    for (let i = 0; i < steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const p = heartPoint(t);
        boundary.push({
            x: center + p.x * factor,
            y: center + p.y * factor
        });
    }

    return boundary;
}

function getHorizontalSpansAtY(boundary, y, tolerance) {
    const xs = [];

    for (let i = 0; i < boundary.length; i++) {
        const a = boundary[i];
        const b = boundary[(i + 1) % boundary.length];

        if ((a.y <= y && b.y >= y) || (b.y <= y && a.y >= y)) {
            if (Math.abs(b.y - a.y) < 1e-6) {
                xs.push(a.x, b.x);
            } else {
                const ratio = (y - a.y) / (b.y - a.y);
                xs.push(a.x + (b.x - a.x) * ratio);
            }
        }
    }

    xs.sort((m, n) => m - n);

    const spans = [];
    for (let i = 0; i + 1 < xs.length; i += 2) {
        const start = xs[i] + tolerance;
        const end = xs[i + 1] - tolerance;
        if (end - start > 10) {
            spans.push([start, end]);
        }
    }

    return spans;
}

function getTextWidth(text, fontSize) {
    ctx.font = `600 ${fontSize}px "Cormorant Garamond"`;
    return ctx.measureText(text).width;
}

function createHeart() {
    clearTimeout(nameTimeout);
    heart.innerHTML = "";
    centerName.classList.remove("show");

    const size = heart.clientWidth;
    if (!size) return;

    const fontSize = Math.max(8, Math.min(12, size / 46));
    const rowStep = fontSize * 1.18;
    const wordGap = fontSize * 0.45;
    const boundary = sampleHeartBoundary(size);

    const minY = Math.min(...boundary.map(p => p.y)) + fontSize * 0.45;
    const maxY = Math.max(...boundary.map(p => p.y)) - fontSize * 0.45;

    const rows = [];
    let wordIndex = 0;
    let rowIndex = 0;

    for (let y = maxY; y >= minY; y -= rowStep) {
        const spans = getHorizontalSpansAtY(boundary, y, fontSize * 0.18);
        const rowElements = [];

        spans.forEach(([startX, endX]) => {
            const availableWidth = endX - startX;
            if (availableWidth <= 10) return;

            const candidates = [];
            let usedWidth = 0;

            // Önce sıradaki ifadeyi dene; sığmazsa kalan genişliğe uyan en yakın ifadeyi bul
            let guard = 0;
            while (usedWidth < availableWidth && guard < 120) {
                guard++;
                let text = translations[wordIndex % translations.length];
                let textWidth = getTextWidth(text, fontSize);
                let nextWidth = candidates.length === 0 ? textWidth : usedWidth + wordGap + textWidth;

                if (nextWidth > availableWidth) {
                    const remaining = availableWidth - (candidates.length === 0 ? 0 : usedWidth + wordGap);
                    const fallback = translations.find(t => getTextWidth(t, fontSize) <= remaining);
                    if (!fallback) break;
                    text = fallback;
                    textWidth = getTextWidth(text, fontSize);
                    nextWidth = (candidates.length === 0 ? 0 : usedWidth + wordGap) + textWidth;
                }

                candidates.push({ text, width: textWidth, index: wordIndex });
                usedWidth = nextWidth;
                wordIndex++;
            }

            if (candidates.length === 0) return;

            // Boşlukları kelimeler arasına yaymak yerine aralığı minimumda tutup satırı ortala
            const totalContentWidth = usedWidth;
            const startOffset = startX + Math.max(0, (availableWidth - totalContentWidth) / 2);

            let cursorX = startOffset;
            candidates.forEach((item) => {
                const centerX = cursorX + item.width / 2;

                const element = document.createElement("span");
                element.className = "love-word";
                element.textContent = item.text;
                element.style.fontSize = `${fontSize}px`;
                element.style.left = `${centerX}px`;
                element.style.top = `${y}px`;
                element.style.transform = "translate(-50%, -50%)";
                element.style.color =
                    dustyPinkPalette[(rowIndex + item.index) % dustyPinkPalette.length];

                rowElements.push(element);
                cursorX += item.width + wordGap;
            });
        });

        if (rowElements.length > 0) {
            rows.push(rowElements);
            rowIndex++;
        }
    }

    const rowDelayStep = 0.075;
    const animDurationSeconds = 0.55;

    rows.forEach((rowElements, rIdx) => {
        const delay = rIdx * rowDelayStep;
        rowElements.forEach((element) => {
            element.style.animationDelay = `${delay}s`;
            heart.appendChild(element);
        });
    });

    const totalWaitMs =
        (rows.length * rowDelayStep + animDurationSeconds + 0.35) * 1000;

    nameTimeout = setTimeout(() => {
        centerName.classList.add("show");
    }, totalWaitMs);
}

async function initialize() {
    await document.fonts.ready;
    createHeart();
}

initialize();

const observer = new ResizeObserver(() => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        createHeart();
    }, 300);
});

observer.observe(heart);