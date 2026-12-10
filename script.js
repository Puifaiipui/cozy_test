/* ========================================================================= */
/* [SECTION 1: CONFIG ข้อมูลที่ต้องแก้] แก้รหัส คำถาม เพลง และจดหมายตรงนี้  */
/* ========================================================================= */
const CONFIG = {
    // 1) รหัสผ่านเข้าหน้าแรก (4 หลัก)
    passcode: "0506",

    // 2) รูปโพลารอยด์ 4 ใบ: กำหนด order ที่ถูกต้อง (1 ถึง 4) เพื่อเรียงไทม์ไลน์
    //    เมื่อจะใส่รูปจริง ให้เพิ่ม field imgSrc: "assets/photo1.jpg" แล้วนำไปใช้ใน renderPolaroids()
    polaroids: [
        { id: "p1", correctOrder: 1, label: "รูปที่ 1 (เจอกันครั้งแรก)", secret: "เลขรหัส 1 คือ: 7" },
        { id: "p2", correctOrder: 2, label: "รูปที่ 2 (ไปเที่ยวด้วยกัน)", secret: "จำวันนั้นได้เลย!" },
        { id: "p3", correctOrder: 3, label: "รูปที่ 3 (โมเมนต์ฮาๆ)", secret: "ยิ้มกว้างมากเลยนะ" },
        { id: "p4", correctOrder: 4, label: "รูปที่ 4 (ล่าสุด)", secret: "รักนะคนเก่ง" },
    ],
    codeDigit1: "7",

    // 3) คำถามความทรงจำข้อที่ 2 และคำตอบที่ยอมรับได้
    memoryKeywords: ["ชาบู", "คาเฟ่", "หมูกระทะ", "ปิ้งย่าง"],
    codeDigit2: "9",

    // 4) รายการแผ่นเสียง 3 เพลง (ใส่ไฟล์ .mp3 จริงใน audioSrc ได้เลย)
    tracks: [
        {
            id: "t1",
            tag: "แทร็ก 01",
            title: "เพลงที่นึกถึงเธอเวลาเหงา",
            artist: "Our OST",
            audioSrc: "",
        },
        {
            id: "t2",
            tag: "แทร็ก 02",
            title: "เพลงฟีลกู๊ดตอนอยู่ด้วยกัน",
            artist: "Sweet Vibe",
            audioSrc: "",
        },
        {
            id: "t3",
            tag: "แทร็ก 03",
            title: "เพลงแทนความรู้สึกดีๆ",
            artist: "Forever Mix",
            audioSrc: "",
        },
    ],

    // 5) วันที่เริ่มต้นนับ Live Counter (ปี-เดือน-วัน เวลา)
    startDateIso: "2025-05-06T00:00:00",

    // 6) ข้อความจดหมายหน้าสุดท้าย
    letterTitle: "ถึงคนพิเศษของเรา ✨",
    letterBody: [
        "ขอบคุณที่เข้ามาเป็นความสบายใจและรอยยิ้มในแต่ละวันนะ",
        "ทุกโมเมนต์ที่ได้คุย ได้หัวเราะ หรือได้แชร์เรื่องเล็กๆ น้อยๆ ด้วยกัน ล้วนเป็นความทรงจำที่มีค่ามากๆ เลย",
        "ขอให้ต่อจากนี้มีแต่เรื่องดีๆ ความสุข และรอยยิ้มที่กว้างขึ้นในทุกๆ วันนะ",
    ].join("\n\n"),

    // 7) ข้อความล้อเล่นเวลาปุ่ม "ขอคิดดูก่อน" วิ่งหนี
    runawayTexts: [
        "ขอคิดดูก่อน",
        "กดไม่โดนหรอก~",
        "หนีแล้วนะ!",
        "กดปุ่มสีชมพูข้างๆ สิ",
        "ยอมรับเถอะน่า 😉",
    ],
};

/* ========================================================================= */
/* [SECTION 2: STATE สถานะปัจจุบันของเกม]                                   */
/* ========================================================================= */
const state = {
    enteredPin: "",
    unlockedStage2: false,
    polaroidOrder: [],
    selectedPolaroidIdx: null,
    timelineSolved: false,
    memorySolved: false,
    envelopeUnlocked: false,
    runawayCount: 0,
    heartCount: 0,
};

/* ========================================================================= */
/* [SECTION 3: การสลับหน้า (Stage Navigation)]                              */
/* ========================================================================= */
function goToStage(stageId) {
    document.querySelectorAll(".stage-card").forEach((card) => {
        card.classList.toggle("active", card.id === stageId);
    });
    document.querySelectorAll(".step-pill").forEach((pill) => {
        pill.classList.toggle("active", pill.dataset.target === stageId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".step-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
        if (!pill.disabled) goToStage(pill.dataset.target);
    });
});

document.querySelectorAll(".prev-btn").forEach((btn) => {
    btn.addEventListener("click", () => goToStage(btn.dataset.prev));
});

/* ========================================================================= */
/* [SECTION 4: ลอจิกหน้า 1 - แป้นรหัสผ่านหน้าแรก]                            */
/* ========================================================================= */
const passcodeDisplay = document.getElementById("passcode-display");
const passcodeFeedback = document.getElementById("passcode-feedback");

function updatePasscodeDisplay() {
    const padded = state.enteredPin.padEnd(4, "_").split("").join(" ");
    passcodeDisplay.textContent = padded;
}

document.querySelectorAll(".key-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        const key = btn.dataset.key;
        passcodeFeedback.textContent = "";
        passcodeFeedback.classList.remove("ok");

        if (key === "clear") {
            state.enteredPin = state.enteredPin.slice(0, -1);
            updatePasscodeDisplay();
            return;
        }

        if (key === "ok") {
            verifyPasscode();
            return;
        }

        if (state.enteredPin.length < 4) {
            state.enteredPin += key;
            updatePasscodeDisplay();
            if (state.enteredPin.length === 4) {
                verifyPasscode();
            }
        }
    });
});

function verifyPasscode() {
    if (state.enteredPin === CONFIG.passcode) {
        passcodeFeedback.textContent = "รหัสถูกต้อง! กำลังเปิดสมุด...";
        passcodeFeedback.classList.add("ok");
        state.unlockedStage2 = true;
        document.querySelector('[data-target="stage-2"]').disabled = false;
        setTimeout(() => goToStage("stage-2"), 450);
    } else {
        passcodeFeedback.textContent = "รหัสยังไม่ตรงนะ ลองนึกดูอีกที";
        passcodeDisplay.classList.add("shake");
        setTimeout(() => {
            passcodeDisplay.classList.remove("shake");
            state.enteredPin = "";
            updatePasscodeDisplay();
        }, 360);
    }
}

/* ========================================================================= */
/* [SECTION 5: ลอจิกหน้า 2 - เรียงรูปโพลารอยด์ + ตอบคำถาม + แกะซองจดหมาย]   */
/* ========================================================================= */
const polaroidGrid = document.getElementById("polaroid-grid");
const timelineStatus = document.getElementById("timeline-status");
const codeDigit1El = document.getElementById("code-digit-1");

function initPolaroids() {
    // สลับลำดับเริ่มต้นให้ไม่เรียงกัน (ถ้าสุ่มแล้วบังเอิญเรียงถูกให้สลับอีกรอบ)
    let shuffled = [...CONFIG.polaroids].sort(() => Math.random() - 0.5);
    if (shuffled.every((item, i) => item.correctOrder === i + 1)) {
        shuffled = [...CONFIG.polaroids].reverse();
    }
    state.polaroidOrder = shuffled;
    state.selectedPolaroidIdx = null;
    state.timelineSolved = false;
    renderPolaroids();
}

function renderPolaroids() {
    polaroidGrid.innerHTML = "";
    state.polaroidOrder.forEach((item, idx) => {
        const card = document.createElement("div");
        card.className = "polaroid-card";
        if (state.selectedPolaroidIdx === idx) card.classList.add("selected");

        // กรอบรูปเปล่า (PHOTO PLACEHOLDER) พร้อมให้เปลี่ยนเป็น <img> ได้ง่าย
        card.innerHTML = `
      <div class="photo-slot">
        <span class="slot-title">${item.label}</span>
        <span class="slot-hint">กรอบรูปเปล่า #${idx + 1}</span>
      </div>
      <div class="polaroid-caption">ลำดับที่ ${idx + 1}</div>
      <div class="polaroid-secret">${state.timelineSolved ? item.secret : ""}</div>
    `;

        card.addEventListener("click", () => handlePolaroidClick(idx));
        polaroidGrid.appendChild(card);
    });
}

function handlePolaroidClick(idx) {
    if (state.timelineSolved) return;

    if (state.selectedPolaroidIdx === null) {
        state.selectedPolaroidIdx = idx;
        renderPolaroids();
        return;
    }

    if (state.selectedPolaroidIdx === idx) {
        state.selectedPolaroidIdx = null;
        renderPolaroids();
        return;
    }

    // สลับตำแหน่งรูป 2 ใบที่เลือก
    const a = state.selectedPolaroidIdx;
    const b = idx;
    [state.polaroidOrder[a], state.polaroidOrder[b]] = [
        state.polaroidOrder[b],
        state.polaroidOrder[a],
    ];
    state.selectedPolaroidIdx = null;
    checkTimelineSolved();
    renderPolaroids();
}

function checkTimelineSolved() {
    const isCorrect = state.polaroidOrder.every(
        (item, idx) => item.correctOrder === idx + 1
    );
    if (isCorrect) {
        state.timelineSolved = true;
        timelineStatus.textContent = "สถานะ: เรียงลำดับถูกต้องแล้ว!";
        codeDigit1El.textContent = `รหัส 1: ${CONFIG.codeDigit1}`;
        spawnHearts(8);
    }
}

// ตรวจคำถามความทรงจำข้อที่ 2
const memoryInput = document.getElementById("memory-answer-input");
const checkMemoryBtn = document.getElementById("check-memory-btn");
const memoryFeedback = document.getElementById("memory-feedback");
const memoryStatus = document.getElementById("memory-status");
const codeDigit2El = document.getElementById("code-digit-2");

checkMemoryBtn.addEventListener("click", () => {
    const raw = memoryInput.value.trim().toLowerCase();
    if (!raw) {
        memoryFeedback.textContent = "ลองพิมพ์คำตอบก่อนนะ";
        memoryFeedback.classList.remove("ok");
        return;
    }

    const matched = CONFIG.memoryKeywords.some((kw) =>
        raw.includes(kw.toLowerCase())
    );

    if (matched) {
        state.memorySolved = true;
        memoryFeedback.textContent = "ถูกต้อง! ได้รหัสตัวที่ 2 แล้ว";
        memoryFeedback.classList.add("ok");
        memoryStatus.textContent = "สถานะ: ตอบถูกแล้ว";
        codeDigit2El.textContent = `รหัส 2: ${CONFIG.codeDigit2}`;
    } else {
        memoryFeedback.textContent = "ยังไม่ใช่คำนี้ ลองนึกอีกทีสิ";
        memoryFeedback.classList.remove("ok");
    }
});

// ปลดล็อกซองจดหมายด้วยรหัส 2 หลัก
const envCode1 = document.getElementById("env-code-1");
const envCode2 = document.getElementById("env-code-2");
const unlockEnvelopeBtn = document.getElementById("unlock-envelope-btn");
const envelopeFeedback = document.getElementById("envelope-feedback");
const toStage3Btn = document.getElementById("to-stage-3-btn");

unlockEnvelopeBtn.addEventListener("click", () => {
    const d1 = envCode1.value.trim();
    const d2 = envCode2.value.trim();

    if (d1 === CONFIG.codeDigit1 && d2 === CONFIG.codeDigit2) {
        state.envelopeUnlocked = true;
        envelopeFeedback.textContent = "แกะซองสำเร็จ! กดปุ่มไปหน้าแผ่นเสียงได้เลย";
        envelopeFeedback.classList.add("ok");
        toStage3Btn.disabled = false;
        document.querySelector('[data-target="stage-3"]').disabled = false;
        spawnHearts(10);
    } else {
        envelopeFeedback.textContent = "รหัส 2 หลักยังไม่ตรง ลองดูที่เหรียญรหัส 1 และรหัส 2";
        envelopeFeedback.classList.remove("ok");
    }
});

toStage3Btn.addEventListener("click", () => goToStage("stage-3"));

/* ========================================================================= */
/* [SECTION 6: ลอจิกหน้า 3 - เครื่องเล่นแผ่นเสียง & Live Counter]            */
/* ========================================================================= */
const trackListEl = document.getElementById("track-list");
const vinylDisc = document.getElementById("vinyl-disc");
const nowPlayingText = document.getElementById("now-playing-text");
const audioPlayer = document.getElementById("audio-player");

function renderTracks() {
    trackListEl.innerHTML = "";
    CONFIG.tracks.forEach((track) => {
        const btn = document.createElement("button");
        btn.className = "track-item";
        btn.dataset.trackId = track.id;
        btn.innerHTML = `
      <span><strong>${track.tag}</strong> — ${track.title}</span>
      <span>▶ เล่น</span>
    `;
        btn.addEventListener("click", () => selectTrack(track, btn));
        trackListEl.appendChild(btn);
    });
}

function selectTrack(track, clickedBtn) {
    document.querySelectorAll(".track-item").forEach((el) => {
        el.classList.remove("active");
        el.querySelector("span:last-child").textContent = "▶ เล่น";
    });

    clickedBtn.classList.add("active");
    clickedBtn.querySelector("span:last-child").textContent = "♪ กำลังเล่น";
    nowPlayingText.textContent = `กำลังเล่น: ${track.title} (${track.artist})`;
    vinylDisc.classList.add("spinning");

    // หากใส่ไฟล์เสียงจริงใน CONFIG.tracks ให้เล่นไฟล์นั้นทันที
    if (track.audioSrc) {
        audioPlayer.src = track.audioSrc;
        audioPlayer.play().catch(() => { });
    }
}

// ตัวนับเวลาเรียลไทม์ (Live Counter)
const liveCounterEl = document.getElementById("live-counter");

function updateLiveCounter() {
    const start = new Date(CONFIG.startDateIso).getTime();
    const now = Date.now();
    const diff = Math.max(0, now - start);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    liveCounterEl.textContent = `${days} วัน ${hours} ชม. ${minutes} นาที ${seconds} วินาที`;
}

setInterval(updateLiveCounter, 1000);
updateLiveCounter();

document.getElementById("to-stage-4-btn").addEventListener("click", () => {
    document.querySelector('[data-target="stage-4"]').disabled = false;
    goToStage("stage-4");
});

/* ========================================================================= */
/* [SECTION 7: ลอจิกหน้า 4 - จดหมาย ปุ่มวิ่งหนี กล่องตอบกลับ และหัวใจลอย]   */
/* ========================================================================= */
document.getElementById("letter-title").textContent = CONFIG.letterTitle;
document.getElementById("letter-body").textContent = CONFIG.letterBody;

const proposalArena = document.getElementById("proposal-arena");
const yesBtn = document.getElementById("yes-btn");
const runawayBtn = document.getElementById("runaway-btn");
const proposalResult = document.getElementById("proposal-result");

function moveRunawayButton() {
    const arenaRect = proposalArena.getBoundingClientRect();
    const btnRect = runawayBtn.getBoundingClientRect();

    const maxX = Math.max(10, arenaRect.width - btnRect.width - 24);
    const maxY = Math.max(10, arenaRect.height - btnRect.height - 24);

    const nextX = Math.floor(Math.random() * maxX);
    const nextY = Math.floor(Math.random() * maxY);

    runawayBtn.style.position = "absolute";
    runawayBtn.style.left = `${nextX}px`;
    runawayBtn.style.top = `${nextY}px`;

    state.runawayCount += 1;
    runawayBtn.textContent =
        CONFIG.runawayTexts[state.runawayCount % CONFIG.runawayTexts.length];
}

runawayBtn.addEventListener("mouseenter", moveRunawayButton);
runawayBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    moveRunawayButton();
});

yesBtn.addEventListener("click", () => {
    proposalResult.textContent = "เย้! ขอบคุณนะ อยู่ด้วยกันไปนานๆ เลย 💖";
    runawayBtn.style.display = "none";
    spawnHearts(18);
});

// ส่งหัวใจรัวๆ และฟอร์มข้อความตอบกลับ
const sendHeartBtn = document.getElementById("send-heart-btn");
const heartCountLabel = document.getElementById("heart-count-label");
const floatingHeartsLayer = document.getElementById("floating-hearts-layer");

function spawnHearts(count = 6) {
    const emojis = ["💖", "💕", "✨", "🌸", "🫶"];
    for (let i = 0; i < count; i += 1) {
        const span = document.createElement("span");
        span.className = "floating-heart";
        span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        span.style.left = `${Math.random() * 92 + 4}%`;
        span.style.animationDuration = `${1.8 + Math.random() * 1.1}s`;
        floatingHeartsLayer.appendChild(span);
        setTimeout(() => span.remove(), 3000);
    }
}

sendHeartBtn.addEventListener("click", () => {
    state.heartCount += 1;
    heartCountLabel.textContent = `ส่งไปแล้ว ${state.heartCount} ดวง`;
    spawnHearts(6);
});

const replyForm = document.getElementById("reply-form");
const replyMessage = document.getElementById("reply-message");
const replyFeedback = document.getElementById("reply-feedback");

replyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = replyMessage.value.trim();
    if (!msg) return;

    // จุดเชื่อมต่อส่งข้อความเข้าอีเมล/Discord Webhook จริงในอนาคต (เช่น fetch(WEBHOOK_URL, ...))
    replyFeedback.textContent = `บันทึกข้อความ "${msg}" เรียบร้อยแล้ว!`;
    replyFeedback.classList.add("ok");
    replyMessage.value = "";
    spawnHearts(10);
});

// รีเซ็ตเล่นใหม่
document.getElementById("restart-btn").addEventListener("click", () => {
    window.location.reload();
});

/* ========================================================================= */
/* [SECTION 8: เริ่มต้นทำงานเมื่อโหลดหน้าเว็บ]                               */
/* ========================================================================= */
updatePasscodeDisplay();
initPolaroids();
renderTracks();
