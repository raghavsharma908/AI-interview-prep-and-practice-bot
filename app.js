// ==============================================================================
// 1. GLOBALS & CONSTANTS
// ==============================================================================

// App-wide state
const STATE = {
    sessions: [],
    activeSession: null,
    timer: {
        seconds: 0,
        intervalId: null,
        isPaused: false,
        targetLimit: 120 // seconds
    },
    recognition: {
        instance: null,
        isRecording: false
    },
    apiSettings: {
        key: '',
        enabled: false
    },
    activeView: 'dashboard',
    charts: {
        scoreTrend: null,
        roleDist: null
    }
};

// SVG Progress Ring Circumference (r=60 => C = 2 * PI * 60 = 376.99)
const RING_CIRCUMFERENCE = 376.99;

// ==============================================================================
// 2. DETAILED STATIC QUESTION BANK
// ==============================================================================
const QUESTION_BANK = {
    "software-engineer": {
        "behavioral": [
            {
                question: "Tell me about a time you had a technical disagreement with a team member. How did you approach it and reach a resolution?",
                tip: "Use the STAR method (Situation, Task, Action, Result). Focus on objective analysis, communication, collaboration, and the final positive impact on the project.",
                modelAnswer: "A model answer should detail: \n- **Situation**: The context of the conflict (e.g., choice of database, framework, or architectural approach).\n- **Task**: The shared objective you were trying to achieve despite the disagreement.\n- **Action**: Actively listening to their perspective, evaluating options via concrete benchmarks/criteria (e.g., latency, maintainability), and organizing a structured debate or consensus.\n- **Result**: How the decision was implemented, the performance metrics achieved, and how the team dynamic was strengthened."
            },
            {
                question: "Describe a challenging bug or technical issue you encountered. How did you diagnose, debug, and ultimately resolve it?",
                tip: "Focus on your systematic debugging approach. Highlight diagnostic tools (profilers, debuggers, logs) and preventive measures (writing regression tests, refactoring) you took afterwards.",
                modelAnswer: "A model answer should detail: \n- **Diagnosis**: How you isolated the root cause (e.g., memory leak, race condition) rather than just treating symptoms.\n- **Tools used**: APMs, stack traces, heap dumps, or logging levels.\n- **Fix & Prevention**: How the bug was solved and what guardrails were added (e.g., linting, CI/CD checks, unit tests) to ensure it never happens again."
            },
            {
                question: "Tell me about a time you had to deliver a feature under a tight deadline. What trade-offs did you make, and how did you communicate them?",
                tip: "Discuss engineering prioritization. Focus on core MVP requirements, technical debt categorization, and proactive stakeholder communication.",
                modelAnswer: "A model answer should detail: \n- **Prioritization**: Separating critical functional requirements from secondary features.\n- **Trade-offs**: Deciding on simplified algorithms, mock endpoints, or deferred optimizations, while maintaining security and testing standard.\n- **Communication**: Engaging product managers and tech leads early with impact reports and scheduling a plan to pay down technical debt post-launch."
            }
        ],
        "technical": [
            {
                question: "Explain the difference between SQL and NoSQL databases. In what scenarios would you choose one over the other?",
                tip: "Compare schemas, scalability, transactions (ACID vs. BASE), and structural types. Use real-world examples for each database class.",
                modelAnswer: "Key concepts to include:\n1. **SQL (Relational)**: Structured schemas, strict normalization, ACID transactional compliance, vertical scaling. Best for transactional data (e.g., banking system, orders).\n2. **NoSQL (Non-Relational)**: Dynamic schema (document, key-value, column-family, graph), horizontal scaling (sharding), eventual consistency. Best for unstructured data, high write throughput, and rapid iterations (e.g., catalog feed, chat logs)."
            },
            {
                question: "Explain what the Event Loop is in JavaScript and how it handles asynchronous operations.",
                tip: "Define Call Stack, Web APIs, Callback Queue (Task Queue), Microtask Queue, and the execution order. Clarify the single-threaded nature of JS.",
                modelAnswer: "Key concepts to include:\n1. **Single Thread**: JavaScript executes code sequentially on a single call stack.\n2. **Web APIs/Node APIs**: Asynchronous tasks (like fetch, timers) are handed off to browser threads.\n3. **Queues**: Completed callbacks wait in the Callback Queue or Microtask Queue (Promises receive priority here).\n4. **Event Loop**: Monitors the Call Stack. When it is empty, it pushes tasks from the Microtask Queue first, then the Task Queue, onto the stack for execution."
            },
            {
                question: "What are memory leaks, how do they occur in garbage-collected languages (like Java, Python, or JS), and how do you prevent them?",
                tip: "Explain that garbage collectors free memory that is no longer reachable. Discuss how lingering references prevent this release.",
                modelAnswer: "Key concepts to include:\n1. **Mechanism**: Lingering references in code prevent the GC from reclaiming objects.\n2. **Common causes**: Global variables, uncleared interval timers, dangling event listeners, closed scopes (closures), or detached DOM trees.\n3. **Prevention**: Use 'use strict', remove event listeners in cleanup/destructor functions, clear intervals, and utilize WeakMap/WeakSet when appropriate."
            }
        ],
        "system-design": [
            {
                question: "Design a URL Shortening service like Bitly. How would you handle high write/read traffic, and how would you generate unique aliases?",
                tip: "Outline the system requirements (scale, latency), database schema, alias generation algorithm (hashing vs. auto-increment counter with Base62), caching layer, and load balancer.",
                modelAnswer: "Key components to present:\n1. **Scale**: Estimate writes/reads (e.g., 100M writes/month, 10B reads/month). Choose base62 encoding (6-7 characters).\n2. **Hashing/Unique key generation**: Key Generation Service (KGS) or pre-allocated ranges to prevent collisions.\n3. **Caching**: Cache popular redirect links using Redis (LRU eviction policy) to handle read-heavy traffic (80/20 rule).\n4. **Database**: Use a NoSQL key-value store (e.g., Cassandra) for easy horizontal partitioning on hash keys."
            },
            {
                question: "Design a real-time collaborative editing application (like Google Docs). How do you resolve conflicts when multiple users edit concurrently?",
                tip: "Discuss synchronization mechanisms. Compare Operational Transformation (OT) with Conflict-free Replicated Data Types (CRDTs). Explain web sockets.",
                modelAnswer: "Key components to present:\n1. **Client-Server communication**: WebSockets or Server-Sent Events (SSE) for low-latency bidirectional messaging.\n2. **Conflict Resolution**: \n   - *Operational Transformation (OT)*: Centralized server transforms operation offsets based on context (used by Google Docs).\n   - *CRDTs*: Mathematical state convergence without centralized authority (used by Figma/Atom).\n3. **Scalability**: Document partitioning, memory-based Redis Pub/Sub backplane, and document snapshotting."
            }
        ]
    },
    "product-manager": {
        "behavioral": [
            {
                question: "Describe a product or feature you launched that failed. What criteria did you use to define failure, and what were your key takeaways?",
                tip: "Demonstrate humility, analytical objectivity, and a growth mindset. Discuss product-market fit, user feedback loops, and metrics analysis.",
                modelAnswer: "A model answer should detail:\n- **Hypothesis**: The initial user problem and success metric (e.g., adoption rate, retention).\n- **Failure Analysis**: Why it fell short (e.g., lack of discovery, technical complexity, shifting market priorities).\n- **Takeaway**: How you pivoted, how team priorities changed, and what adjustments were implemented in subsequent development cycles."
            },
            {
                question: "How do you resolve prioritization conflicts when engineering demands (e.g., technical debt) clash with business/product features?",
                tip: "Detail prioritization frameworks (RICE, Kano, Cost of Delay). Emphasize collaborative evaluation, capacity allocation, and long-term tech health value.",
                modelAnswer: "A model answer should detail:\n- **Shared Context**: Aligning engineers and business stakeholders on both short-term value and long-term development speed.\n- **Framework application**: Using RICE score or ROI calculations (e.g., fixing a database issue will save $50k/month in server costs vs. building a feature that gains $30k).\n- **Capacity allocation**: Introducing a regular budget (e.g., 20% of engineering bandwidth allocated strictly to tech debt and refactoring)."
            }
        ],
        "technical": [
            {
                question: "Explain the SSL/TLS Handshake in simple terms, as if you were explaining it to a non-technical stakeholder.",
                tip: "Use analogies (like a digital handshake, locked boxes, or sealed letters) to explain identity verification, encryption keys, and secure tunnels.",
                modelAnswer: "Key concepts to cover:\n1. **Greeting**: The browser says 'Hello' to the server and asks for identification.\n2. **Verification (Certificate)**: The server shares its digital passport (certificate) to prove it is who it claims to be.\n3. **Key Exchange**: The browser and server securely agree on a private combination lock key (symmetric key) that only they will know.\n4. **Encryption**: All future letters sent between them are locked in boxes that can only be opened with that unique combination key."
            },
            {
                question: "What is API rate limiting, why is it critical for public web services, and what business/technical strategies are used to implement it?",
                tip: "Explain server overload protection, DDoS defense, monetization models (freemium tiers), and algorithms like Token Bucket or Leaky Bucket.",
                modelAnswer: "Key concepts to cover:\n1. **Purpose**: Prevents server crashes (Denial of Service), protects against scraping, and facilitates API monetization (e.g., 100 free requests/hour, paid unlimited).\n2. **Implementation**: HTTP 429 'Too Many Requests' headers, API gateways, Redis caching for rate tracking.\n3. **Algorithms**: Token Bucket (allows bursts of traffic), Leaky Bucket (smooths out flow over time), Fixed Window counters."
            }
        ],
        "system-design": [
            {
                question: "How would you design the search recommendations page of an e-commerce platform to maximize click-through rate (CTR)?",
                tip: "Discuss user search inputs, search history tracking, inventory categorization, recommendation engines (collaborative filtering vs. content-based), and AB testing.",
                modelAnswer: "Key dimensions to address:\n1. **Data Collection**: Logging search queries, search clicks, purchase histories, and real-time viewing logs.\n2. **Recommendation Engine**: Utilizing collaborative filtering ('Users who searched X also bought Y') and content-based recommendation (attributes matching client queries).\n3. **Feedback Loops**: Monitoring CTR in real-time, feeding clicked recommendations back to the ML scoring algorithm, and conducting multi-variant A/B tests."
            }
        ]
    },
    "data-scientist": {
        "behavioral": [
            {
                question: "Tell me about a time you had to explain a highly complex ML model's results to non-technical business leaders. How did you structure your presentation?",
                tip: "Emphasize translation of statistical concepts (precision, recall, AUC-ROC) into tangible business metrics (revenue, customer retention, risk mitigation).",
                modelAnswer: "A model answer should detail:\n- **Audience**: Identifying the target group's primary drivers (e.g., sales growth vs. operational savings).\n- **Translation**: Replacing mathematical terminology with business outcomes (e.g., 'A 90% precision rate means we will only disturb 10% of good users with fraud alerts').\n- **Visualizations**: Relying on simple, high-impact visuals (bar charts, ROI models) instead of regression formulas."
            }
        ],
        "technical": [
            {
                question: "Explain the difference between L1 (Lasso) and L2 (Ridge) regularization. When would you prefer one over the other?",
                tip: "Discuss cost function modifications, geometric intuition, sparsity, feature selection, and handling multicollinearity.",
                modelAnswer: "Key concepts to include:\n1. **Lasso (L1)**: Adds absolute value of coefficients to the loss. Forces some coefficients to exactly zero, performing automatic feature selection. Best when you have a large number of features and suspect only a few are relevant.\n2. **Ridge (L2)**: Adds squared value of coefficients to the loss. Shrinks coefficients towards zero, but never makes them exactly zero. Best when most features are useful, or when multicollinearity exists."
            },
            {
                question: "What is the Bias-Variance tradeoff? Explain how it relates to underfitting and overfitting.",
                tip: "Define bias (error from erroneous assumptions) and variance (error from sensitivity to small fluctuations in training data). Explain how to balance them.",
                modelAnswer: "Key concepts to include:\n1. **Bias**: High bias causes underfitting (model is too simple, misses patterns; high training & test error).\n2. **Variance**: High variance causes overfitting (model is too complex, learns noise; low training error, high test error).\n3. **Tradeoff**: As model complexity increases, bias decreases but variance increases. The goal is to find the sweet spot that minimizes total error."
            }
        ],
        "system-design": [
            {
                question: "Design an end-to-end model monitoring and retraining pipeline for a real-time credit card fraud detection system.",
                tip: "Detail data collection, feature store lookup, model serving (latency requirements), concept drift detection (PSI, KS test), logging, and retraining triggers.",
                modelAnswer: "Key pipeline components:\n1. **Real-time Serving**: Low-latency model endpoint querying an in-memory feature store (e.g., Redis/Feast) to fetch recent transaction aggregates.\n2. **Logging**: Storing inference outputs, features, and true labels (when confirmed by bank/chargeback reports).\n3. **Drift Detection**: Automated schedules checking for data drift (changes in input distributions) and concept drift (changes in target relationship).\n4. **Retraining Loop**: Triggering automated training runs, executing shadow deployments, and running A/B validation tests before promoting models to production."
            }
        ]
    },
    "ux-designer": {
        "behavioral": [
            {
                question: "Describe a project where you had to adjust your ideal design because of severe engineering constraints. How did you negotiate the trade-offs?",
                tip: "Focus on design collaboration, modular layouts, usability testing of simpler solutions, and iterative enhancements.",
                modelAnswer: "A model answer should detail:\n- **Constraint**: The limitation (e.g., custom animation libraries not supported, database latency limits dynamic updates).\n- **Collaboration**: Meeting with developers to understand what was feasible in the code.\n- **Design Revision**: Simplifying the layout or using standard components without compromising core user accessibility.\n- **Outcome**: A successful launch with positive usability metrics, followed by a roadmap for iterative enhancements."
            }
        ],
        "technical": [
            {
                question: "What is the difference between a UI Kit, Style Guide, and Design System? When is it appropriate to build a full Design System?",
                tip: "Compare static design files, code implementation components, written documentation rules, and scaling business requirements.",
                modelAnswer: "Key components to highlight:\n1. **Style Guide**: Static documentation outlining colors, fonts, and assets.\n2. **UI Kit**: A collection of pre-designed buttons, inputs, and components in design files (Figma, Sketch).\n3. **Design System**: A single source of truth containing both design tokens and live code components, governed by design principles and documentation.\n4. **When to build**: When coordinating multiple product teams, aiming for cross-platform visual consistency, or seeking to speed up development velocity."
            }
        ],
        "system-design": [
            {
                question: "Design the user onboarding and initial configuration workflow for a complex, data-heavy enterprise dashboard.",
                tip: "Address user profiling, interactive walk-throughs, progressive disclosure, empty state handling, and metric validation.",
                modelAnswer: "Key onboarding phases:\n1. **Profile setup**: A brief questionnaire to customize metrics categories based on role.\n2. **Progressive Disclosure**: Hiding complex advanced settings initially; displaying a simple primary setup flow.\n3. **Interactive Guided Tours**: Context-specific tooltips (using standard patterns) rather than long static walkthroughs.\n4. **Empty State optimization**: Providing sample dashboards or dummy data templates so the UI is immediately understandable."
            }
        ]
    }
};

// Generic/Fallback questions for custom roles
const GENERIC_QUESTIONS = {
    "behavioral": [
        {
            question: "Tell me about a major project you contributed to in your capacity. What were the objectives, your specific actions, and the final business impact?",
            tip: "Structure using STAR. Quantify your achievements (e.g., saved time, increased revenue, boosted user engagement).",
            modelAnswer: "An effective answer highlights: \n- **Role definition**: Aligning your responsibilities with the project goals.\n- **Problem solving**: Challenges encountered and methods used to overcome them.\n- **Key metrics**: Numerical outcomes showing the success of your implementation."
        },
        {
            question: "Describe a time when you had to work closely with cross-functional stakeholders who had conflicting goals. How did you build alignment?",
            tip: "Demonstrate communication skills, negotiation frameworks, empathy mapping, and prioritizing collective deliverables.",
            modelAnswer: "An effective answer highlights: \n- **Stakeholder analysis**: Understanding the conflicting viewpoints and concerns.\n- **Facilitation**: Arranging workshops or collaborative alignment sessions.\n- **Resolution**: Developing key compromises or choosing metrics that satisfied both parties."
        }
    ],
    "technical": [
        {
            question: "What are the core technical standards, protocols, or methodologies that define your field? Explain one core concept in detail.",
            tip: "Be authoritative on industry standards. Walk through a specific technical workflow and its trade-offs.",
            modelAnswer: "An effective answer highlights: \n- **Terminology**: Correct usage of industry vocabulary.\n- **Architecture**: Explaining how the concept fits within broader workflows.\n- **Practical Trade-offs**: Discussing costs, performance, or maintenance drawbacks."
        }
    ],
    "system-design": [
        {
            question: "Describe how you would design, structure, or architect the workflow and infrastructure for a key project in your specialty.",
            tip: "Discuss scaling bottlenecks, load balancing, data integrity, error handling, and reliability.",
            modelAnswer: "An effective answer highlights: \n- **High-level architecture**: Flow charts or logical separation of layers.\n- **Critical pathways**: Explaining bottleneck locations and replication strategies.\n- **Monitoring**: Outlining testing and reliability frameworks."
        }
    ]
};

// ==============================================================================
// 3. PERSISTENCE & LOCAL STORAGE HELPERS
// ==============================================================================

function loadSessionsFromStorage() {
    try {
        const stored = localStorage.getItem('elevate_sessions');
        if (stored) {
            STATE.sessions = JSON.parse(stored);
        } else {
            STATE.sessions = [];
        }
    } catch (e) {
        console.error("Failed to load sessions from LocalStorage:", e);
        STATE.sessions = [];
    }
}

function saveSessionsToStorage() {
    try {
        localStorage.setItem('elevate_sessions', JSON.stringify(STATE.sessions));
    } catch (e) {
        console.error("Failed to save sessions to LocalStorage:", e);
    }
}

function loadApiSettings() {
    try {
        const key = localStorage.getItem('elevate_api_key') || '';
        const enabled = localStorage.getItem('elevate_api_enabled') === 'true';
        STATE.apiSettings = { key, enabled };
    } catch (e) {
        STATE.apiSettings = { key: '', enabled: false };
    }
}

function saveApiSettings(key, enabled) {
    try {
        localStorage.setItem('elevate_api_key', key);
        localStorage.setItem('elevate_api_enabled', enabled ? 'true' : 'false');
        STATE.apiSettings = { key, enabled };
    } catch (e) {
        console.error("Failed to save API settings:", e);
    }
}

// ==============================================================================
// 4. SPA VIEW ROUTER
// ==============================================================================

function switchView(viewName) {
    // Prevent switching away from active practice session without confirmation
    if (STATE.activeSession && viewName !== 'practice') {
        const confirmQuit = confirm("A practice session is currently running. Switch views and quit the session?");
        if (!confirmQuit) return;
        quitActiveSession();
    }

    STATE.activeView = viewName;
    
    // Toggle active class in nav
    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.getAttribute('data-view') === viewName) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Toggle views
    document.querySelectorAll('.view-container').forEach(view => {
        if (view.id === `view-${viewName}`) {
            view.classList.add('active');
        } else {
            view.classList.remove('active');
        }
    });

    // Update Header title
    const titles = {
        'dashboard': 'Dashboard Overview',
        'practice': 'Practice Hub',
        'history': 'Session History Logs',
        'settings': 'Application Settings'
    };
    document.getElementById('page-current-title').textContent = titles[viewName] || 'Elevate';

    // View specific hooks
    if (viewName === 'dashboard') {
        renderDashboardStats();
        updateDashboardCharts();
    } else if (viewName === 'history') {
        renderHistoryList();
    } else if (viewName === 'settings') {
        populateSettingsInputs();
    }

    // Auto-scroll main window back to top
    document.querySelector('main').scrollTop = 0;
}

// ==============================================================================
// 5. PRACTICE TIMER LOGIC
// ==============================================================================

function startTimer(targetSeconds = 120) {
    clearInterval(STATE.timer.intervalId);
    STATE.timer.seconds = 0;
    STATE.timer.isPaused = false;
    STATE.timer.targetLimit = targetSeconds;
    
    updateTimerDisplay();

    STATE.timer.intervalId = setInterval(() => {
        if (!STATE.timer.isPaused) {
            STATE.timer.seconds++;
            updateTimerDisplay();
        }
    }, 1000);
}

function pauseTimer() {
    STATE.timer.isPaused = !STATE.timer.isPaused;
    const pauseIcon = document.getElementById('timer-pause-icon');
    if (STATE.timer.isPaused) {
        pauseIcon.setAttribute('data-lucide', 'play');
    } else {
        pauseIcon.setAttribute('data-lucide', 'pause');
    }
    lucide.createIcons();
}

function resetTimer() {
    STATE.timer.seconds = 0;
    updateTimerDisplay();
}

function stopTimer() {
    clearInterval(STATE.timer.intervalId);
    STATE.timer.intervalId = null;
}

function updateTimerDisplay() {
    const min = String(Math.floor(STATE.timer.seconds / 60)).padStart(2, '0');
    const sec = String(STATE.timer.seconds % 60).padStart(2, '0');
    const formatted = `${min}:${sec}`;
    
    // Update textual values
    document.getElementById('timer-display').textContent = formatted;
    document.getElementById('active-timer-top').textContent = formatted;

    // Update SVG circle offset
    const progressRing = document.getElementById('timer-progress-ring');
    if (progressRing) {
        const pct = Math.min(STATE.timer.seconds / STATE.timer.targetLimit, 1.0);
        // Calculate offset (377 to 0)
        const offset = RING_CIRCUMFERENCE - (pct * RING_CIRCUMFERENCE);
        progressRing.style.strokeDashoffset = offset;

        // Visual alerts based on completion percentage
        if (pct < 0.75) {
            progressRing.style.stroke = 'var(--color-primary)';
        } else if (pct >= 0.75 && pct < 1.0) {
            progressRing.style.stroke = 'var(--color-warning)';
        } else {
            progressRing.style.stroke = 'var(--color-danger)';
        }
    }
}

// ==============================================================================
// 6. SPEECH RECOGNITION (DICTATION)
// ==============================================================================

function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        // Hide/Disable dictation UI if browser does not support Web Speech API
        const voiceBtn = document.getElementById('btn-dictate-voice');
        if (voiceBtn) {
            voiceBtn.style.opacity = '0.5';
            voiceBtn.title = 'Voice dictation is only supported on Chrome, Edge, and Safari.';
            voiceBtn.disabled = true;
            document.getElementById('voice-btn-text').textContent = 'Voice Unsupported';
        }
        return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    
    rec.onstart = () => {
        STATE.recognition.isRecording = true;
        const voiceBtn = document.getElementById('btn-dictate-voice');
        voiceBtn.classList.add('recording');
        document.getElementById('voice-btn-text').textContent = 'Listening (Click to Stop)';
    };

    rec.onend = () => {
        STATE.recognition.isRecording = false;
        const voiceBtn = document.getElementById('btn-dictate-voice');
        voiceBtn.classList.remove('recording');
        document.getElementById('voice-btn-text').textContent = 'Dictate Answer';
    };

    rec.onerror = (e) => {
        console.error("Speech Recognition Error:", e);
        rec.stop();
    };

    rec.onresult = (event) => {
        const textarea = document.getElementById('user-answer-textarea');
        let finalTrans = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTrans += event.results[i][0].transcript + ' ';
            }
        }
        if (finalTrans) {
            // Append result to textarea
            const curVal = textarea.value;
            textarea.value = curVal + (curVal.endsWith(' ') || curVal === '' ? '' : ' ') + finalTrans;
            // Trigger input changes to update char count
            updateCharCounter();
        }
    };

    STATE.recognition.instance = rec;
}

function toggleDictation() {
    if (!STATE.recognition.instance) {
        alert("Voice recognition is not supported or initialized in this browser.");
        return;
    }

    if (STATE.recognition.isRecording) {
        STATE.recognition.instance.stop();
    } else {
        // Set selected language from Settings view dropdown
        const langDropdown = document.getElementById('settings-voice-lang');
        STATE.recognition.instance.lang = langDropdown ? langDropdown.value : 'en-US';
        STATE.recognition.instance.start();
    }
}

function updateCharCounter() {
    const val = document.getElementById('user-answer-textarea').value;
    document.getElementById('char-counter-text').textContent = `${val.length} characters`;
}

// ==============================================================================
// 7. ANALYTICS & CHART.JS MODULE
// ==============================================================================

function renderDashboardStats() {
    const totalSessions = STATE.sessions.length;
    let totalQuestions = 0;
    let sumRating = 0;
    let timeSeconds = 0;

    STATE.sessions.forEach(sess => {
        totalQuestions += sess.questions.length;
        sumRating += sess.avgRating;
        timeSeconds += sess.timeSpentSeconds;
    });

    const avgRating = totalSessions > 0 ? (sumRating / totalSessions).toFixed(1) : '0.0';
    const totalMin = Math.round(timeSeconds / 60);

    // Update UI numbers
    document.getElementById('stat-total-sessions').textContent = totalSessions;
    document.getElementById('stat-avg-rating').textContent = avgRating;
    document.getElementById('stat-total-questions').textContent = totalQuestions;
    document.getElementById('stat-total-time').textContent = `${totalMin}m`;

    // Recalculate strengths & weaknesses lists
    recomputeInsights();
}

function initDashboardCharts() {
    // 1. Score Trend Chart
    const ctxTrend = document.getElementById('scoreTrendChart').getContext('2d');
    STATE.charts.scoreTrend = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Readiness Rating',
                data: [],
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                borderWidth: 3,
                fill: true,
                tension: 0.3,
                pointBackgroundColor: '#a855f7',
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    min: 1,
                    max: 5,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#9ca3af', stepSize: 1 }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#9ca3af' }
                }
            }
        }
    });

    // 2. Role Distribution Chart
    const ctxRole = document.getElementById('roleDistributionChart').getContext('2d');
    STATE.charts.roleDist = new Chart(ctxRole, {
        type: 'bar',
        data: {
            labels: ['Behavioral', 'Technical', 'System Design'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: ['#6366f1', '#a855f7', '#06b6d4'],
                borderWidth: 0,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#9ca3af', precision: 0 }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#9ca3af' }
                }
            }
        }
    });
}

function updateDashboardCharts() {
    if (!STATE.charts.scoreTrend || !STATE.charts.roleDist) return;

    // Line Chart Update: last 10 sessions chronologically
    const lastTen = STATE.sessions.slice(-10).sort((a, b) => a.timestamp - b.timestamp);
    const trendLabels = lastTen.map((s, idx) => `Session #${idx + 1}`);
    const trendData = lastTen.map(s => s.avgRating);

    STATE.charts.scoreTrend.data.labels = trendLabels;
    STATE.charts.scoreTrend.data.datasets[0].data = trendData;
    STATE.charts.scoreTrend.update();

    // Bar Chart Update: count categories practiced
    let catCounts = { 'behavioral': 0, 'technical': 0, 'system-design': 0 };
    STATE.sessions.forEach(sess => {
        // Accumulate styles
        sess.questions.forEach(q => {
            const style = q.category.toLowerCase().replace(' ', '-');
            if (catCounts[style] !== undefined) {
                catCounts[style]++;
            }
        });
    });

    STATE.charts.roleDist.data.datasets[0].data = [
        catCounts['behavioral'],
        catCounts['technical'],
        catCounts['system-design']
    ];
    STATE.charts.roleDist.update();
}

function recomputeInsights() {
    const strengthsUl = document.getElementById('strengths-list');
    const weaknessesUl = document.getElementById('weaknesses-list');

    // Aggregate rating arrays per aspect
    let aspectScores = { structure: [], depth: [], clarity: [] };
    STATE.sessions.forEach(sess => {
        sess.questions.forEach(q => {
            if (q.ratings) {
                if (q.ratings.structure) aspectScores.structure.push(q.ratings.structure);
                if (q.ratings.depth) aspectScores.depth.push(q.ratings.depth);
                if (q.ratings.clarity) aspectScores.clarity.push(q.ratings.clarity);
            }
        });
    });

    const avg = arr => arr.length > 0 ? arr.reduce((a,b) => a+b, 0) / arr.length : null;
    const scores = {
        'Structure (STAR method)': avg(aspectScores.structure),
        'Technical Depth': avg(aspectScores.depth),
        'Communication Clarity': avg(aspectScores.clarity)
    };

    // Filter into strengths (>= 3.8) and weaknesses (< 3.8)
    let strengths = [];
    let weaknesses = [];

    Object.keys(scores).forEach(name => {
        const val = scores[name];
        if (val !== null) {
            if (val >= 3.8) {
                strengths.push(`${name} (${val.toFixed(1)}/5.0)`);
            } else {
                weaknesses.push(`${name} (${val.toFixed(1)}/5.0)`);
            }
        }
    });

    // Populate UI
    if (STATE.sessions.length === 0) {
        strengthsUl.innerHTML = `<li class="sw-item strength"><i data-lucide="check-circle-2"></i><span>No assessment data yet. Start a practice session to generate insights.</span></li>`;
        weaknessesUl.innerHTML = `<li class="sw-item weakness"><i data-lucide="alert-circle"></i><span>Practice additional sessions to outline specific skills needing refinement.</span></li>`;
    } else {
        // Strengths Render
        if (strengths.length === 0) {
            strengthsUl.innerHTML = `<li class="sw-item strength"><i data-lucide="check-circle-2"></i><span>Keep practicing to build consistent strong rating thresholds.</span></li>`;
        } else {
            strengthsUl.innerHTML = strengths.map(st => `
                <li class="sw-item strength">
                    <i data-lucide="check-circle-2"></i>
                    <span><strong>Strong:</strong> ${st}</span>
                </li>
            `).join('');
        }

        // Weaknesses Render
        if (weaknesses.length === 0) {
            weaknessesUl.innerHTML = `<li class="sw-item strength" style="background-color:rgba(16,185,129,0.06);">
                <i data-lucide="sparkles" style="color:var(--color-success);"></i>
                <span>Amazing! All your metric categories are meeting target standards (>=3.8).</span>
            </li>`;
        } else {
            weaknessesUl.innerHTML = weaknesses.map(wk => `
                <li class="sw-item weakness">
                    <i data-lucide="alert-circle"></i>
                    <span><strong>Target:</strong> Improve ${wk}</span>
                </li>
            `).join('');
        }
    }
    lucide.createIcons();
}

// ==============================================================================
// 8. PRACTICE WORKFLOW MANAGEMENT (ACTIVE PRACTICE)
// ==============================================================================

// Pre-launch Role selection binders
function initSetupScreenEventHandlers() {
    // Grid item clicking
    const roleOptions = document.querySelectorAll('.role-option');
    roleOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            roleOptions.forEach(item => item.classList.remove('selected'));
            opt.classList.add('selected');
            
            // Toggle custom role visibility
            const customGroup = document.getElementById('custom-role-input-group');
            if (opt.getAttribute('data-role') === 'custom') {
                customGroup.style.display = 'flex';
                document.getElementById('custom-role-field').focus();
            } else {
                customGroup.style.display = 'none';
            }
        });
    });

    // Difficulty buttons click
    const diffBtns = document.querySelectorAll('#difficulty-btn-group .btn-selector');
    diffBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            diffBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });

    // Style buttons click
    const styleBtns = document.querySelectorAll('#style-btn-group .btn-selector');
    styleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            styleBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });

    // Question count slider label sync
    const slider = document.getElementById('question-count-slider');
    const labelVal = document.getElementById('question-count-val');
    slider.addEventListener('input', () => {
        labelVal.textContent = slider.value;
    });

    // Start practice launcher
    document.getElementById('btn-start-practice').addEventListener('click', launchPracticeSession);
}

async function launchPracticeSession() {
    const selectedRoleOpt = document.querySelector('.role-option.selected');
    const roleId = selectedRoleOpt.getAttribute('data-role');
    let roleName = selectedRoleOpt.querySelector('.role-name').textContent;
    
    if (roleId === 'custom') {
        const customVal = document.getElementById('custom-role-field').value.trim();
        if (!customVal) {
            alert("Please input a custom role name.");
            return;
        }
        roleName = customVal;
    }

    const difficulty = document.querySelector('#difficulty-btn-group .btn-selector.selected').getAttribute('data-difficulty');
    const style = document.querySelector('#style-btn-group .btn-selector.selected').getAttribute('data-style');
    const count = parseInt(document.getElementById('question-count-slider').value);

    // Setup active session schema
    STATE.activeSession = {
        role: roleName,
        roleId: roleId,
        difficulty: difficulty,
        style: style,
        questions: [],
        currentIndex: 0,
        timeSpentSeconds: 0,
        answers: [],
        sessionStartTime: Date.now()
    };

    // Show visual loading
    const startBtn = document.getElementById('btn-start-practice');
    const originalText = startBtn.innerHTML;
    startBtn.disabled = true;
    startBtn.innerHTML = `<i data-lucide="loader-2" class="animate-spin"></i> <span>Generating Interview...</span>`;
    lucide.createIcons();

    try {
        if (STATE.apiSettings.enabled && STATE.apiSettings.key) {
            // Live Gemini API Question Generation
            STATE.activeSession.questions = await generateQuestionsFromGemini(roleName, difficulty, style, count);
        } else {
            // Static local bank extraction
            STATE.activeSession.questions = fetchLocalQuestions(roleId, style, count);
        }
        
        // Advance layout to active practice
        document.getElementById('practice-setup-screen').style.display = 'none';
        document.getElementById('practice-active-screen').classList.add('active');
        
        loadQuestionIndex(0);
    } catch (e) {
        alert("Failed to initialize practice: " + e.message);
        console.error(e);
    } finally {
        startBtn.disabled = false;
        startBtn.innerHTML = originalText;
        lucide.createIcons();
    }
}

function fetchLocalQuestions(roleId, style, count) {
    let collection = [];
    
    // Fetch from static banks
    if (QUESTION_BANK[roleId] && QUESTION_BANK[roleId][style]) {
        collection = [...QUESTION_BANK[roleId][style]];
    } else {
        // Fallback to generic structures matching style
        collection = [...GENERIC_QUESTIONS[style]];
    }

    // Shuffle array to ensure randomness
    collection.sort(() => 0.5 - Math.random());
    
    // Take slice
    let finalSelection = collection.slice(0, count);

    // If still empty or less, pad it with generic ones
    while (finalSelection.length < count) {
        const fallbacks = GENERIC_QUESTIONS[style] || GENERIC_QUESTIONS['behavioral'];
        const item = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        finalSelection.push(JSON.parse(JSON.stringify(item))); // Deep copy
    }

    return finalSelection;
}

// ------------------- LIVE GEMINI FETCH CALLS -------------------

async function generateQuestionsFromGemini(role, difficulty, style, count) {
    const prompt = `You are a professional HR interviewer. Generate ${count} interview questions for a candidate preparing for a ${difficulty}-level "${role}" position.
The questions must strictly focus on the "${style}" interview style.
For behavioral, provide scenario-based STAR questions. For technical, focus on domain concept principles. For system design, target high-scale system structures.

You must respond ONLY with a raw JSON array matching this format (no markdown code fences, no extra text, just the raw valid array):
[
  {
    "question": "The question text here",
    "tip": "A quick tip on what framework or key concepts to cover in the answer.",
    "modelAnswer": "A detailed model answer containing the ideal response structure and checklist requirements."
  }
]`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${STATE.apiSettings.key}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    responseMimeType: 'application/json'
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API Error: Status ${response.status}`);
        }

        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text.trim();
        const parsed = JSON.parse(responseText);
        
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
        } else {
            throw new Error("Invalid array shape returned from model");
        }
    } catch (err) {
        console.warn("Gemini generation failed, falling back to static questions.", err);
        return fetchLocalQuestions(role.toLowerCase().replace(' ', '-'), style, count);
    }
}

// Perform active answer evaluation
async function evaluateAnswerWithGemini(question, userAnswer, role, difficulty, style) {
    const prompt = `You are an expert technical interviewer evaluating a user's answer.
    
    Role: ${role} (${difficulty}-level)
    Style: ${style}
    
    Question: ${question}
    User's Answer: ${userAnswer}
    
    Evaluate the response and provide:
    1. Rating scores out of 5 (1=poor, 5=excellent) for:
       - Structure & Flow (STAR framework coherence for behavioral, clear layering for design)
       - Technical Depth & Core Concepts (accuracy, depth, syntax/principles covered)
       - Communication & Clarity (conciseness, vocabulary)
    2. A short bulleted feedback list covering Strengths and Areas of Improvement.
    3. An optimized, top-tier model answer for the user to compare against.
    
    Return your evaluation strictly in JSON format matching this schema:
    {
      "structureScore": 3,
      "depthScore": 4,
      "clarityScore": 4,
      "overallScore": 3.7,
      "feedback": "Concise personalized feedback bullet points.",
      "modelAnswer": "Comprehensive reference model response."
    }`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${STATE.apiSettings.key}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    responseMimeType: 'application/json'
                }
            })
        });

        if (!response.ok) throw new Error("API call failed");

        const data = await response.json();
        const text = data.candidates[0].content.parts[0].text.trim();
        return JSON.parse(text);
    } catch (e) {
        console.warn("Evaluation via Gemini failed. Falling back to local static template.", e);
        return null;
    }
}

// ---------------------------------------------------------------

function loadQuestionIndex(index) {
    if (!STATE.activeSession || index >= STATE.activeSession.questions.length) return;

    STATE.activeSession.currentIndex = index;

    // Update session header text
    document.getElementById('active-progress-text').textContent = `Question ${index + 1} of ${STATE.activeSession.questions.length}`;
    
    // Load badges
    document.getElementById('active-role-badge').textContent = STATE.activeSession.role;
    document.getElementById('active-diff-badge').textContent = STATE.activeSession.difficulty;
    
    // Load text
    const activeQ = STATE.activeSession.questions[index];
    document.getElementById('active-question-text').textContent = activeQ.question;
    document.getElementById('active-question-tip').textContent = activeQ.tip || 'Structure your answer clearly, outlining constraints and objectives.';

    // Setup style/category label
    const stylesMap = {
        'behavioral': 'Behavioral (STAR method)',
        'technical': 'Technical Concept',
        'system-design': 'System Design Structure'
    };
    document.getElementById('active-category-label').textContent = stylesMap[STATE.activeSession.style] || 'Practice Question';

    // Clear textarea
    const textarea = document.getElementById('user-answer-textarea');
    textarea.value = '';
    updateCharCounter();

    // Trigger timer setup
    const durationLimits = {
        'behavioral': 120, // 2 mins
        'technical': 180, // 3 mins
        'system-design': 300 // 5 mins
    };
    const targetSeconds = durationLimits[STATE.activeSession.style] || 120;
    startTimer(targetSeconds);
}

async function submitAnswerForReview() {
    if (!STATE.activeSession) return;

    const userAnswer = document.getElementById('user-answer-textarea').value.trim();
    if (!userAnswer) {
        const proceed = confirm("You have not entered an answer. Do you want to submit an empty response?");
        if (!proceed) return;
    }

    // Stop recording if running
    if (STATE.recognition.isRecording && STATE.recognition.instance) {
        STATE.recognition.instance.stop();
    }

    // Stop timer
    stopTimer();
    const timeTaken = STATE.timer.seconds;
    STATE.activeSession.timeSpentSeconds += timeTaken;

    const curIndex = STATE.activeSession.currentIndex;
    const activeQ = STATE.activeSession.questions[curIndex];

    // Show loading assessment view
    document.getElementById('practice-active-screen').classList.remove('active');
    document.getElementById('practice-evaluation-screen').classList.add('active');
    document.getElementById('eval-progress-text').textContent = `Question ${curIndex + 1} of ${STATE.activeSession.questions.length}`;

    // Populate comparison screen
    document.getElementById('eval-user-answer-display').textContent = userAnswer || "(No answer was provided)";
    
    const modelDisplay = document.getElementById('eval-model-answer-display');
    modelDisplay.innerHTML = `<i data-lucide="loader-2" class="animate-spin" style="margin-right: 8px; vertical-align: middle;"></i> Analyzing and compiling review metrics...`;
    lucide.createIcons();

    let autoScores = null;

    if (STATE.apiSettings.enabled && STATE.apiSettings.key && userAnswer) {
        // Query model for evaluation
        autoScores = await evaluateAnswerWithGemini(
            activeQ.question, 
            userAnswer, 
            STATE.activeSession.role, 
            STATE.activeSession.difficulty, 
            STATE.activeSession.style
        );
    }

    if (autoScores) {
        // Pre-fill sliders from AI grading
        document.getElementById('slider-structure').value = autoScores.structureScore || 3;
        document.getElementById('slider-depth').value = autoScores.depthScore || 3;
        document.getElementById('slider-clarity').value = autoScores.clarityScore || 3;
        
        // Print AI review
        modelDisplay.innerHTML = `
            <div style="background-color: rgba(99,102,241,0.06); padding:10px; border-radius: var(--radius-sm); border:1px solid rgba(99,102,241,0.15); margin-bottom: 12px; font-size:13px;">
                <strong><i data-lucide="sparkles" style="width:14px; height:14px; display:inline-block; vertical-align:middle; margin-right:4px; color:var(--color-primary);"></i> AI Evaluation Summary:</strong><br>
                ${autoScores.feedback}
            </div>
            <strong>Model Reference Answer:</strong><br>
            <p>${autoScores.modelAnswer.replace(/\n/g, '<br>')}</p>
        `;
        
        // Setup default star state based on overall AI score
        updateStarWidget(autoScores.overallScore || 3);
    } else {
        // Static local feedback
        document.getElementById('slider-structure').value = 3;
        document.getElementById('slider-depth').value = 3;
        document.getElementById('slider-clarity').value = 3;

        // Print static models
        modelDisplay.innerHTML = `
            <strong>Core Assessment Criteria:</strong>
            <p>Compare your answer with the recommended points below. Score yourself based on depth, organization, and communication.</p>
            <br>
            <strong>Reference Key Points:</strong>
            <p>${activeQ.modelAnswer.replace(/\n/g, '<br>')}</p>
        `;
        
        // Default star state
        updateStarWidget(3);
    }

    // Sync numeric displays for ratings
    updateSliderLabelSync();
    lucide.createIcons();

    // Cache details in temporary session structure
    STATE.activeSession.answers[curIndex] = {
        question: activeQ.question,
        userAnswer: userAnswer,
        category: document.getElementById('active-category-label').textContent,
        timeTaken: timeTaken,
        modelAnswer: autoScores ? autoScores.modelAnswer : activeQ.modelAnswer,
        feedback: autoScores ? autoScores.feedback : null
    };

    // Change button text if last question
    const nextBtnText = document.getElementById('btn-next-text');
    if (curIndex === STATE.activeSession.questions.length - 1) {
        nextBtnText.textContent = "Finish & Save Session";
    } else {
        nextBtnText.textContent = "Next Question";
    }
}

function updateSliderLabelSync() {
    const structVal = document.getElementById('slider-structure').value;
    const depthVal = document.getElementById('slider-depth').value;
    const clarityVal = document.getElementById('slider-clarity').value;

    document.getElementById('val-rating-structure').textContent = `${structVal}/5`;
    document.getElementById('val-rating-depth').textContent = `${depthVal}/5`;
    document.getElementById('val-rating-clarity').textContent = `${clarityVal}/5`;
}

function updateStarWidget(score) {
    const stars = document.querySelectorAll('#stars-container-row .star-btn');
    const rounded = Math.round(score);
    
    stars.forEach(s => {
        const idx = parseInt(s.getAttribute('data-index'));
        if (idx <= rounded) {
            s.classList.add('active');
        } else {
            s.classList.remove('active');
        }
    });

    document.getElementById('star-score-text').textContent = `${parseFloat(score).toFixed(1)} / 5.0`;
}

function recordEvaluationsAndAdvance() {
    if (!STATE.activeSession) return;

    const curIndex = STATE.activeSession.currentIndex;
    
    // Compile values from user inputs
    const structureVal = parseInt(document.getElementById('slider-structure').value);
    const depthVal = parseInt(document.getElementById('slider-depth').value);
    const clarityVal = parseInt(document.getElementById('slider-clarity').value);
    const overallVal = parseFloat(document.getElementById('star-score-text').textContent.split('/')[0].trim());

    // Save final rating to active answer list
    STATE.activeSession.answers[curIndex].ratings = {
        structure: structureVal,
        depth: depthVal,
        clarity: clarityVal,
        overall: overallVal
    };

    // Advance index
    if (curIndex < STATE.activeSession.questions.length - 1) {
        // Move to next question
        document.getElementById('practice-evaluation-screen').classList.remove('active');
        document.getElementById('practice-active-screen').classList.add('active');
        loadQuestionIndex(curIndex + 1);
    } else {
        // Complete practice session, save, and exit
        saveAndFinalizeSession();
    }
}

function saveAndFinalizeSession() {
    if (!STATE.activeSession) return;

    // Calculate session averages
    let totalRatings = 0;
    STATE.activeSession.answers.forEach(ans => {
        totalRatings += ans.ratings.overall;
    });
    const avgRating = totalRatings / STATE.activeSession.answers.length;

    // Save to permanent sessions history
    const finalSessionObj = {
        id: 'sess_' + Date.now(),
        role: STATE.activeSession.role,
        roleId: STATE.activeSession.roleId,
        difficulty: STATE.activeSession.difficulty,
        style: STATE.activeSession.style,
        timestamp: STATE.activeSession.sessionStartTime,
        avgRating: parseFloat(avgRating.toFixed(1)),
        timeSpentSeconds: STATE.activeSession.timeSpentSeconds,
        questions: STATE.activeSession.answers.map(ans => ({
            question: ans.question,
            answer: ans.userAnswer,
            category: ans.category,
            ratings: ans.ratings,
            timeTaken: ans.timeTaken,
            modelAnswer: ans.modelAnswer,
            feedback: ans.feedback
        }))
    };

    STATE.sessions.push(finalSessionObj);
    saveSessionsToStorage();

    // Clean up active session
    STATE.activeSession = null;

    // Reset views
    document.getElementById('practice-evaluation-screen').classList.remove('active');
    document.getElementById('practice-setup-screen').style.display = 'block';

    // Route to history or dashboard to see metrics
    switchView('dashboard');
}

function quitActiveSession() {
    stopTimer();
    // Reset active session structures
    STATE.activeSession = null;
    document.getElementById('practice-active-screen').classList.remove('active');
    document.getElementById('practice-evaluation-screen').classList.remove('active');
    document.getElementById('practice-setup-screen').style.display = 'block';
}

// Bind star rating widget clicks
function bindStarRatingClicks() {
    const stars = document.querySelectorAll('#stars-container-row .star-btn');
    stars.forEach(s => {
        s.addEventListener('click', () => {
            const idx = parseInt(s.getAttribute('data-index'));
            updateStarWidget(idx);
        });
    });

    // Slider inputs sync event
    ['slider-structure', 'slider-depth', 'slider-clarity'].forEach(id => {
        document.getElementById(id).addEventListener('input', () => {
            updateSliderLabelSync();
            
            // Auto update overall star widget to the average of the 3 sliders
            const s = parseInt(document.getElementById('slider-structure').value);
            const d = parseInt(document.getElementById('slider-depth').value);
            const c = parseInt(document.getElementById('slider-clarity').value);
            const avg = (s + d + c) / 3;
            updateStarWidget(avg);
        });
    });
}

// ==============================================================================
// 9. HISTORY LOG VIEW RENDERING
// ==============================================================================

function renderHistoryList() {
    const listContainer = document.getElementById('history-logs-list');
    const logsCountLabel = document.getElementById('history-sessions-count');

    // Remove old logs
    listContainer.innerHTML = '';
    
    // Sort chronological (recent first)
    const sorted = [...STATE.sessions].sort((a,b) => b.timestamp - a.timestamp);
    logsCountLabel.textContent = `${sorted.length} saved practice sessions available.`;

    if (sorted.length === 0) {
        listContainer.innerHTML = `
            <div class="empty-state">
                <i data-lucide="archive-x"></i>
                <h3 style="font-size: 18px; font-weight: 700; color: var(--color-text-high);">No Practice Sessions Logged</h3>
                <p style="font-size: 14px; max-width: 400px; margin: 0 auto;">Your evaluated sessions will appear here automatically. Head over to the Practice Hub to launch your first session.</p>
                <button class="btn-action primary" id="btn-history-empty-action" style="padding: 10px 20px; font-size: 14px;">Go to Practice Hub</button>
            </div>
        `;
        const emptyBtn = document.getElementById('btn-history-empty-action');
        if (emptyBtn) {
            emptyBtn.addEventListener('click', () => switchView('practice'));
        }
        lucide.createIcons();
        return;
    }

    sorted.forEach(sess => {
        const dateStr = new Date(sess.timestamp).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const durationMin = Math.round(sess.timeSpentSeconds / 60) || 1;

        const card = document.createElement('div');
        card.className = 'glass-card history-card glow-primary';
        card.id = `history-card-${sess.id}`;
        
        // Assemble sub-items (Questions list) inside expandable panel
        const qItemsHtml = sess.questions.map((q, idx) => `
            <div class="hist-q-item">
                <div class="hist-q-text">Q${idx + 1}: ${q.question}</div>
                <div style="font-size: 12px; margin-bottom: 6px;">
                    <span style="color: var(--color-primary); font-weight:600;">Ratings:</span> 
                    Structure: ${q.ratings.structure}/5 | Depth: ${q.ratings.depth}/5 | Clarity: ${q.ratings.clarity}/5 | 
                    <strong>Overall: ${q.ratings.overall.toFixed(1)}/5</strong>
                    <span style="color: var(--color-text-low); margin-left: 8px;">Time: ${Math.round(q.timeTaken / 60)}m ${q.timeTaken % 60}s</span>
                </div>
                ${q.feedback ? `
                <div style="background-color: rgba(99,102,241,0.06); padding: 8px; border-radius:4px; border: 1px solid rgba(99,102,241,0.1); margin-bottom: 6px; font-size:12px;">
                    <strong>AI Feedback:</strong> ${q.feedback}
                </div>` : ''}
                <div class="hist-q-ans"><strong>Your Answer:</strong> ${q.answer ? q.answer : '*(No text provided)*'}</div>
                <div style="font-size: 12px; color: var(--color-text-low); margin-top: 6px; line-height: 1.4;">
                    <strong>Reference Solution:</strong><br>${q.modelAnswer}
                </div>
            </div>
        `).join('<div style="height: 12px;"></div>');

        card.innerHTML = `
            <div class="history-header">
                <span class="history-title">${sess.role} <span class="badge primary" style="font-size:9px; vertical-align:middle; margin-left:8px;">${sess.difficulty}</span></span>
                <span class="history-date">${dateStr}</span>
            </div>
            <div class="history-stats">
                <div>Category: <span class="history-stat-val" style="text-transform: capitalize;">${sess.style}</span></div>
                <div>Questions: <span class="history-stat-val">${sess.questions.length}</span></div>
                <div>Time Spent: <span class="history-stat-val">${durationMin} min</span></div>
                <div>Readiness Score: <span class="history-stat-val" style="color: #fbbf24;">★ ${sess.avgRating.toFixed(1)}</span></div>
            </div>
            
            <div class="history-details" id="details-${sess.id}">
                ${qItemsHtml}
            </div>

            <div class="history-actions">
                <button class="btn-link" id="toggle-details-btn-${sess.id}">Show Full Transcript</button>
                <button class="btn-delete-session" id="delete-session-btn-${sess.id}">Delete Record</button>
            </div>
        `;

        listContainer.appendChild(card);

        // Bind toggle expand
        document.getElementById(`toggle-details-btn-${sess.id}`).addEventListener('click', () => {
            const panel = document.getElementById(`details-${sess.id}`);
            const btn = document.getElementById(`toggle-details-btn-${sess.id}`);
            if (panel.classList.contains('active')) {
                panel.classList.remove('active');
                btn.textContent = 'Show Full Transcript';
            } else {
                panel.classList.add('active');
                btn.textContent = 'Hide Transcript';
            }
        });

        // Bind delete action
        document.getElementById(`delete-session-btn-${sess.id}`).addEventListener('click', () => {
            if (confirm("Are you sure you want to delete this session from your history logs?")) {
                deleteSessionById(sess.id);
            }
        });
    });
    lucide.createIcons();
}

function deleteSessionById(sessId) {
    STATE.sessions = STATE.sessions.filter(s => s.id !== sessId);
    saveSessionsToStorage();
    renderHistoryList();
}

function clearAllHistoryLogs() {
    if (confirm("CRITICAL WARNING: This will delete ALL logged practice history permanently. Are you sure you want to proceed?")) {
        STATE.sessions = [];
        saveSessionsToStorage();
        renderHistoryList();
    }
}

// ==============================================================================
// 10. SETTINGS CORE & CONFIGURATION
// ==============================================================================

function populateSettingsInputs() {
    const keyInput = document.getElementById('settings-api-key-input');
    const toggle = document.getElementById('settings-api-toggle');

    if (keyInput) keyInput.value = STATE.apiSettings.key;
    if (toggle) toggle.checked = STATE.apiSettings.enabled;
}

function handleSaveSettings() {
    const key = document.getElementById('settings-api-key-input').value.trim();
    const enabled = document.getElementById('settings-api-toggle').checked;

    saveApiSettings(key, enabled);
    alert("Core configuration saved successfully.");
}

function exportDataToBackup() {
    try {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(STATE.sessions, null, 2));
        const dlAnchor = document.createElement('a');
        dlAnchor.setAttribute("href", dataStr);
        dlAnchor.setAttribute("download", `elevate_backup_${Date.now()}.json`);
        document.body.appendChild(dlAnchor);
        dlAnchor.click();
        dlAnchor.remove();
    } catch (e) {
        alert("Failed to export backup data: " + e.message);
    }
}

function executeFactoryReset() {
    if (confirm("FACTORY RESET WARNING:\nThis will reset ALL application data, clear API Keys, and wipe local storage logs. This is irreversible! Proceed?")) {
        localStorage.clear();
        STATE.sessions = [];
        STATE.apiSettings = { key: '', enabled: false };
        switchView('dashboard');
        alert("Factory reset complete.");
    }
}

// ==============================================================================
// 11. INITIALIZATION & SETUP
// ==============================================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Load data from LocalStorage
    loadSessionsFromStorage();
    loadApiSettings();

    // 2. Init Dashboard Charts
    initDashboardCharts();
    renderDashboardStats();
    updateDashboardCharts();

    // 3. Set page default view titles
    switchView('dashboard');

    // 4. Bind NAV views click listeners
    document.querySelectorAll('.nav-links .nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewName = item.getAttribute('data-view');
            switchView(viewName);
        });
    });

    // Mobile sidebar toggle handler
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }

    // Pro upgrade button fake click handler
    document.getElementById('pro-badge-btn').addEventListener('click', () => {
        alert("Thank you! You already have full access to all Premium features, including speech dictation and unlimited Local Database Storage!");
    });

    // 5. Bind Practice Launcher elements
    initSetupScreenEventHandlers();

    // 6. Bind Answering screen elements
    document.getElementById('user-answer-textarea').addEventListener('input', updateCharCounter);
    document.getElementById('btn-submit-answer').addEventListener('click', submitAnswerForReview);
    document.getElementById('btn-quit-session').addEventListener('click', () => {
        if (confirm("Are you sure you want to quit the active interview? Your progress for this session will be lost.")) {
            quitActiveSession();
        }
    });

    // Timer controls
    document.getElementById('btn-timer-pause').addEventListener('click', pauseTimer);
    document.getElementById('btn-timer-reset').addEventListener('click', resetTimer);

    // Voice dictation triggers
    initSpeechRecognition();
    document.getElementById('btn-dictate-voice').addEventListener('click', toggleDictation);

    // 7. Bind Evaluation elements
    bindStarRatingClicks();
    document.getElementById('btn-next-question').addEventListener('click', recordEvaluationsAndAdvance);

    // 8. Bind History elements
    document.getElementById('btn-clear-history-all').addEventListener('click', clearAllHistoryLogs);

    // 9. Bind Settings elements
    document.getElementById('btn-save-api-key').addEventListener('click', handleSaveSettings);
    document.getElementById('btn-export-data').addEventListener('click', exportDataToBackup);
    document.getElementById('btn-reset-data').addEventListener('click', executeFactoryReset);

    // 10. Load vector SVGs in view
    lucide.createIcons();
});
