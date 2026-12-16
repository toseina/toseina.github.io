let questions = { cpp: [], html: [] };
let questionsLoaded = false;
let lessonsData = { cpp: [], html: [] };
let lessonsLoaded = false;

async function loadQuestions() {
    if (questionsLoaded) return true;

    try {
        const response = await fetch("./questions.json");
        if (!response.ok) {
            throw new Error("nu s-a putut incarca questions.json");
        }
        questions = await response.json();
        questionsLoaded = true;
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

async function loadLessons() {
    if (lessonsLoaded) return true;

    try {
        const response = await fetch("./lessons.json");
        if (!response.ok) {
            throw new Error("nu s-a putut incarca lessons.json");
        }
        lessonsData = await response.json();
        lessonsLoaded = true;
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

window.addEventListener("DOMContentLoaded", () => {
    loadQuestions();
    loadLessons();
});

let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let selectedAnswer = false;
let currentDisplayedAnswers = [];
let currentCategory = "";

function toggleMenu() {
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.querySelector(".menu-toggle");

    const isOpen = sidebar.classList.toggle("active");
    if (menuToggle) {
        menuToggle.classList.toggle("is-hidden", isOpen);
    }
}

function closeMenuOnMobile() {
    if (window.innerWidth <= 768) {
        const sidebar = document.getElementById("sidebar");
        const menuToggle = document.querySelector(".menu-toggle");

        sidebar.classList.remove("active");
        if (menuToggle) {
            menuToggle.classList.remove("is-hidden");
        }
    }
}

function formatContent(text) {
    text = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    text = text.replace(/```(?:cpp|html)?\n([\s\S]*?)```/g, (match, code) => {
        return `<pre class="code-block"><code>${code.trim()}</code></pre>`;
    });

    text = text.replace(/`([^`]+)`/g, "<code>$1</code>");

    text = text.replace(/\n/g, "<br>");

    return text;
}

function showSection(sectionId) {
    ["home", "quiz", "lessons", "result"].forEach((id) => {
        document.getElementById(id).style.display = id === sectionId ? "block" : "none";
    });
}

function showLessons(category) {
    showSection("lessons");

    const isCpp = category === "cpp";

    document.getElementById("lessons-title").innerText =
        isCpp ? "lectii C++" : "lectii HTML";

    const contentDiv = document.getElementById("lessons-content");
    const items = lessonsData[category] || [];

    if (items.length === 0) {
        contentDiv.innerHTML = "<p>nu exista lectii momentan.</p>";
        return;
    }

    contentDiv.innerHTML = items.map(mod => `
        <section class="lesson-card">
            <h3>${mod.module}</h3>

            <div class="topics-list">
                ${(mod.topics || []).map((topic, i) => `
                    <details class="topic-dropdown">
                        <summary>
                            <span>${topic.title}</span>
                            <span class="arrow">⌄</span>
                        </summary>

                        <div class="topic-content">
                            ${formatContent(topic.content)}
                        </div>
                    </details>
                `).join("")}
            </div>
        </section>
    `).join("");
}

function startQuiz(category) {
    currentCategory = category;

    currentQuestions = [...questions[category]]
        .sort(() => Math.random() - 0.5)
        .slice(0, 10);

    currentIndex = 0;
    score = 0;

    document.getElementById("home").style.display = "none";
    document.getElementById("result").style.display = "none";
    document.getElementById("quiz").style.display = "block";

    document.getElementById("category").innerText =
        category === "cpp" ? "limbajul C++" : "limbajul HTML";

    showQuestion();
}

function showQuestion() {
    selectedAnswer = false;
    document.getElementById("next").disabled = true;

    const q = currentQuestions[currentIndex];

    document.getElementById("progress").innerText =
        "intrebarea " + (currentIndex + 1) + " din 10";

    document.getElementById("question").innerText = q.q;

    const answersDiv = document.getElementById("answers");
    answersDiv.innerHTML = "";

    currentDisplayedAnswers = q.a.map((answer, index) => ({
        text: answer,
        correct: index === q.correct
    }));

    for (let i = currentDisplayedAnswers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [currentDisplayedAnswers[i], currentDisplayedAnswers[j]] =
        [currentDisplayedAnswers[j], currentDisplayedAnswers[i]];
    }

    currentDisplayedAnswers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.innerText = answer.text;
        button.className = "answer";

        button.onclick = function() {
            selectAnswer(index, button);
        };

        answersDiv.appendChild(button);
    });
}

function selectAnswer(index, button) {
    if (selectedAnswer) return;
    selectedAnswer = true;

    if (currentDisplayedAnswers[index].correct) {
        score++;
    }

    const buttons = document.querySelectorAll(".answer");

    buttons.forEach((btn, i) => {
        btn.disabled = true;

        if (currentDisplayedAnswers[i].correct) {
            btn.style.backgroundColor = "#8bd49b";
        } else if (i === index) {
            btn.style.backgroundColor = "#ed9999";
        }
    });

    document.getElementById("next").disabled = false;
}

function nextQuestion() {
    currentIndex++;

    if (currentIndex < currentQuestions.length) {
        showQuestion();
    } else {
        showResult();
    }
}

function showResult() {
    document.getElementById("quiz").style.display = "none";
    document.getElementById("result").style.display = "block";

    document.getElementById("score").innerText =
        "ai obtinut " + score + " din 10 puncte!";

    document.getElementById("message").innerText =
        (score >= 9 ? "excelent! felicitari!" :
        score >= 7 ? "foarte bine!" :
        score >= 5 ? "ai trecut testul! mai exerseaza!" :
        "mai trebuie sa inveti. nu renunta!");
}

function restartQuiz() {
    startQuiz(currentCategory);
}

function goHome() {
    document.getElementById("result").style.display = "none";
    document.getElementById("home").style.display = "block";
}
