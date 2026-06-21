/* TAI Madrid Prep - Core Application Logic */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 1. STATE VARIABLES
    // -------------------------------------------------------------------------
    let currentQuestions = [];
    let userAnswers = {}; // Maps question ID -> selected option ('A', 'B', 'C')
    let doubtFlags = new Set(); // Set of question IDs marked as doubt
    let currentQuestionIndex = 0;
    
    let timerInterval = null;
    let timeLimitSeconds = 0;
    let timeRemainingSeconds = 0;
    let timeStartTimestamp = null;
    let activeExamData = null; // Store metadata of active exam

    // Practical cases description text mapping
    const PRACTICAL_CASES = {
        "2024_practico": {
            title: "Caso Práctico 2024 - Registro Electrónico",
            text: `El registro electrónico es el canal electrónico del Registro General del Ayuntamiento que facilita la presentación electrónica de escritos, solicitudes y comunicaciones relativas a los trámites municipales. Su uso es alternativo a la presentación en Oficinas Municipales de Registro.

El Ayuntamiento en cuestión quiere llevar a cabo el desarrollo de un nuevo Registro Electrónico que permita la presentación de documentación, así como cualquier otra operación, como puede ser el intercambio de información con otros registros, el acceso a la solicitud presentada, documentación y justificante o recibo de la anotación.

Se procede, a continuación, a llevar a cabo una serie de cuestiones prácticas del futuro sistema de Registro Electrónico del Ayuntamiento de Madrid.`
        },
        "2023_practico": {
            title: "Caso Práctico 2023 - Control de Absentismo Escolar",
            text: `Un Ayuntamiento quiere desarrollar un sistema para controlar la gestión de los centros educativos municipales, las clases y las asistencias de los alumnos, especialmente para la detección del absentismo escolar. El absentismo escolar en menores de edad escolar obligatoria es un área crítica que requiere monitorización constante.

Se dispone de una base de datos con las tablas Alumnos (id, nombre, apellidos, id_curso), Cursos (id, nombre_curso) y Faltas_Asistencia (id, id_alumno, fecha, justificada, observaciones).

A continuación, se plantean cuestiones sobre el desarrollo del sistema de base de datos, consultas SQL, políticas de sistemas operativos (GNU/Linux y Windows) y resolución de incidencias en puestos de usuario.`
        },
        "interna_practico": {
            title: "Caso Práctico Promoción Interna - Directorio Activo y Sistemas",
            text: `Se plantea la resolución de un supuesto práctico enfocado en la administración de un entorno de red corporativo bajo Directorio Activo (Active Directory) y políticas de grupo (GPO), configuración de sistemas de almacenamiento, resolución de incidencias remotas en sistemas de escritorio de los usuarios del Ayuntamiento, y administración de copias de seguridad de servidores físicos y virtuales.`
        }
    };

    // Syllabus references mapping (estimated topic names)
    const SYLLABUS_TOPICS = {
        1: "Constitución Española I: Estructura, derechos y deberes",
        2: "Constitución Española II: Organización territorial y local",
        3: "Ayuntamiento de Madrid: Áreas de Gobierno",
        4: "Ayuntamiento de Madrid: Organización de Distritos",
        5: "Personal del Ayuntamiento: EBEP y Régimen Disciplinario",
        6: "Procedimiento Administrativo I: Ciudadanos y Transparencia",
        7: "Procedimiento Administrativo II: Fases y Recursos",
        8: "Haciendas Locales: Recursos, Tasas e Impuestos",
        9: "Prevención de Riesgos Laborales y Representación del Personal",
        10: "Políticas de Igualdad y Plan de Igualdad del Ayuntamiento",
        11: "Informática Básica y Arquitectura de Ordenadores",
        12: "Periféricos: Impresión, Almacenamiento y Conectividad",
        13: "Estructuras de Datos, Ficheros y Algoritmos",
        14: "Sistemas Operativos: Windows, Unix/Linux y Móviles",
        15: "SGBD: Relacional, NoSQL y Administración",
        16: "Modelo Conceptual de Datos: Entidades y DFDs",
        17: "Diseño Físico/Lógico de Bases de Datos y Normalización",
        18: "Lenguajes de Programación: Operadores y Bucles",
        19: "SQL Estándar ANSI, Triggers y Procedimientos Almacenados",
        20: "Diseño y Programación Orientada a Objetos y UML",
        21: "Arquitectura Java EE: Elementos y Herramientas",
        22: "Arquitectura Cliente/Servidor, Multicapas y Servicios Web",
        23: "Desarrollo Web Front-End (HTML, XML, JS) y Servidor",
        24: "Desarrollo Móvil: Frameworks Híbridos y Nativos",
        25: "Accesibilidad, Usabilidad y Seguridad en el Desarrollo",
        26: "Sistemas de Almacenamiento, Backup y Recuperación",
        27: "Administración del SO de Servidor y Software de Base",
        28: "Virtualización de Sistemas y Puestos de Trabajo",
        29: "Soporte al Puesto del Usuario y Resolución de Incidencias",
        30: "Administración de Redes Locales y Monitorización",
        31: "Computación Distribuida y Cloud Computing (IaaS, PaaS, SaaS)",
        32: "Seguridad Informática: Amenazas, Criptografía y Firma",
        33: "Comunicaciones: Medios de Transmisión y Conmutación",
        34: "Modelos TCP/IP y OSI: Protocolos e Interconexión",
        35: "Internet: Arquitectura y Protocolos (HTTP, HTTPS, SSL)",
        36: "Seguridad Perimetral, VPNs y Puesto Remoto Seguro",
        37: "Redes Locales: Topologías, Acceso e Interconexión",
        38: "Sistema de Radiocomunicación TETRA",
        39: "Esquema Nacional de Seguridad (ENS) y de Interoperabilidad (ENI)",
        40: "Herramientas de Colaboración y Videoconferencia"
    };

    // -------------------------------------------------------------------------
    // 2. SPA ROUTING
    // -------------------------------------------------------------------------
    const sections = document.querySelectorAll('.app-section');
    const navLinks = document.querySelectorAll('.nav-link');
    const sidebar = document.getElementById('sidebar');
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const closeSidebarBtn = document.getElementById('close-sidebar-btn');

    function navigateToSection(targetHash) {
        let sectionName = targetHash.replace('#', '');
        if (!sectionName) sectionName = 'dashboard';

        // Sidebar Navigation links highlight
        navLinks.forEach(link => {
            if (link.getAttribute('data-section') === sectionName) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Hide all sections and show target
        sections.forEach(sec => {
            if (sec.id === `${sectionName}-section`) {
                sec.classList.add('active');
            } else {
                sec.classList.remove('active');
            }
        });

        // Specific actions on view load
        if (sectionName === 'dashboard') {
            renderDashboard();
        } else if (sectionName === 'teoria') {
            setupTeoriaForm();
        } else if (sectionName === 'practica') {
            renderPracticalExams();
        } else if (sectionName === 'study') {
            renderStudyTemario();
        }

        // Close mobile sidebar if open
        sidebar.classList.remove('open');
    }



    // Mobile Sidebar controls
    menuToggleBtn.addEventListener('click', () => {
        sidebar.classList.add('open');
    });

    closeSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('open');
    });

    // Dark mode toggle
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    
    // Sync theme on initial load
    if (darkModeToggle.checked) {
        document.documentElement.classList.remove('light-mode');
    } else {
        document.documentElement.classList.add('light-mode');
    }

    darkModeToggle.addEventListener('change', () => {
        if (darkModeToggle.checked) {
            document.documentElement.classList.remove('light-mode');
        } else {
            document.documentElement.classList.add('light-mode');
        }
    });

    // -------------------------------------------------------------------------
    // 3. STATS & HISTORY PERSISTENCE (LocalStorage)
    // -------------------------------------------------------------------------
    function getHistory() {
        const data = localStorage.getItem('tai_prep_history');
        return data ? JSON.parse(data) : [];
    }

    function saveHistory(historyList) {
        localStorage.setItem('tai_prep_history', JSON.stringify(historyList));
    }

    function addAttemptToHistory(attempt) {
        const history = getHistory();
        history.unshift(attempt); // Add to the top
        saveHistory(history);
    }

    // -------------------------------------------------------------------------
    // 4. DASHBOARD RENDERER
    // -------------------------------------------------------------------------
    const statsTotalTests = document.getElementById('stats-total-tests');
    const statsAvgScore = document.getElementById('stats-avg-score');
    const statsSuccessRate = document.getElementById('stats-success-rate');
    const statsStudyTime = document.getElementById('stats-study-time');
    const historyTableBody = document.getElementById('history-table-body');
    const clearHistoryBtn = document.getElementById('clear-history-btn');

    function renderDashboard() {
        const history = getHistory();
        statsTotalTests.textContent = history.length;

        if (history.length === 0) {
            statsAvgScore.textContent = "0.00";
            statsSuccessRate.textContent = "0%";
            statsStudyTime.textContent = "0m";
            historyTableBody.innerHTML = `<tr><td colspan="6" class="no-data">No has realizado ningún test todavía. ¡Empieza hoy mismo!</td></tr>`;
            
            document.getElementById('g1-perc').textContent = "0%";
            document.getElementById('g1-bar').style.width = "0%";
            document.getElementById('g2-perc').textContent = "0%";
            document.getElementById('g2-bar').style.width = "0%";
            return;
        }

        // Calculate Global statistics
        let sumScores = 0;
        let totalCorrect = 0;
        let totalAnswered = 0;
        let totalTimeSeconds = 0;

        let g1Correct = 0;
        let g1Answered = 0;
        let g2Correct = 0;
        let g2Answered = 0;

        history.forEach(attempt => {
            sumScores += parseFloat(attempt.score);
            totalCorrect += attempt.correct;
            totalAnswered += (attempt.correct + attempt.incorrect);
            
            // Parse time spent (MM:SS) to seconds
            const parts = attempt.timeSpent.split(':');
            if (parts.length === 2) {
                totalTimeSeconds += parseInt(parts[0]) * 60 + parseInt(parts[1]);
            }

            // Categorize by question groups for progress bars
            if (attempt.questionsData) {
                attempt.questionsData.forEach(q => {
                    if (q.userAnswer !== undefined && q.userAnswer !== null) {
                        const isCorrect = (q.userAnswer === q.answer);
                        if (q.group === 1) {
                            g1Answered++;
                            if (isCorrect) g1Correct++;
                        } else {
                            g2Answered++;
                            if (isCorrect) g2Correct++;
                        }
                    }
                });
            }
        });

        const avgScore = sumScores / history.length;
        const successRate = totalAnswered > 0 ? (totalCorrect / totalAnswered) * 100 : 0;
        const totalMinutes = Math.round(totalTimeSeconds / 60);

        statsAvgScore.textContent = avgScore.toFixed(2);
        statsSuccessRate.textContent = `${Math.round(successRate)}%`;
        statsStudyTime.textContent = `${totalMinutes}m`;

        // Render Group breakdown
        const g1PercVal = g1Answered > 0 ? Math.round((g1Correct / g1Answered) * 100) : 0;
        const g2PercVal = g2Answered > 0 ? Math.round((g2Correct / g2Answered) * 100) : 0;

        document.getElementById('g1-perc').textContent = `${g1PercVal}%`;
        document.getElementById('g1-bar').style.width = `${g1PercVal}%`;
        document.getElementById('g2-perc').textContent = `${g2PercVal}%`;
        document.getElementById('g2-bar').style.width = `${g2PercVal}%`;

        // Render History Table (Last 10 attempts)
        let rowsHtml = "";
        history.slice(0, 10).forEach((attempt, idx) => {
            const isPass = parseFloat(attempt.score) >= 5.0;
            const badgeClass = isPass ? "badge-green" : "badge-red";
            const badgeText = isPass ? "APROBADO" : "SUSPENSO";
            
            rowsHtml += `
                <tr>
                    <td>${attempt.date}</td>
                    <td>
                        <strong>${attempt.title}</strong>
                        <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">
                            ${attempt.total} preguntas
                        </div>
                    </td>
                    <td>
                        <span class="text-green"><i class="fa-solid fa-circle-check"></i> ${attempt.correct}</span> / 
                        <span class="text-red"><i class="fa-solid fa-circle-xmark"></i> ${attempt.incorrect}</span>
                    </td>
                    <td><strong>${parseFloat(attempt.score).toFixed(2)}</strong> / 10</td>
                    <td><span class="badge ${badgeClass}">${badgeText}</span></td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="viewPastAttempt(${idx})">
                            <i class="fa-solid fa-eye"></i> Revisar
                        </button>
                    </td>
                </tr>
            `;
        });
        historyTableBody.innerHTML = rowsHtml;
    }

    clearHistoryBtn.addEventListener('click', () => {
        if (confirm("¿Estás seguro de que quieres borrar todo tu historial de intentos? Esta acción no se puede deshacer.")) {
            localStorage.removeItem('tai_prep_history');
            renderDashboard();
        }
    });

    // Make viewPastAttempt global so it can be called from onclick attribute
    window.viewPastAttempt = function(idx) {
        const history = getHistory();
        const attempt = history[idx];
        if (attempt) {
            renderReviewScreen(attempt);
        }
    };

    // -------------------------------------------------------------------------
    // 5. TEORÍA CONFIGURATION
    // -------------------------------------------------------------------------
    const customTeoriaForm = document.getElementById('custom-teoria-form');
    const teoriaYearsGrid = document.getElementById('teoria-years-grid');
    const startOfficialTeoriaBtn = document.getElementById('start-official-teoria-btn');

    function setupTeoriaForm() {
        // Collect distinct sources/years from database
        const sources = {};
        window.QUESTIONS_DATABASE.forEach(q => {
            if (q.type === 'teoria') {
                sources[q.source] = q.sourceName;
            }
        });

        let checkboxHtml = "";
        Object.keys(sources).forEach(src => {
            checkboxHtml += `
                <label class="checkbox-label">
                    <input type="checkbox" name="teoria-year-src" value="${src}" checked>
                    <span style="font-size: 13px;">${sources[src]}</span>
                </label>
            `;
        });
        teoriaYearsGrid.innerHTML = checkboxHtml;
    }

    // Start official mock test
    startOfficialTeoriaBtn.addEventListener('click', () => {
        // Official mock: 90 random theoretical questions from Grupo I and Grupo II, 90 minutes
        const filterFunc = q => q.type === 'teoria' && (q.source.startsWith('2024') || q.source.startsWith('2023'));
        let pool = window.QUESTIONS_DATABASE.filter(filterFunc);
        
        if (pool.length === 0) pool = window.QUESTIONS_DATABASE.filter(q => q.type === 'teoria');
        
        const selectedQuestions = shuffleArray(pool).slice(0, 90);
        
        startExamSession(selectedQuestions, "Simulacro Teórico Oficial", 90 * 60, "teoria", "simulacro_oficial");
    });

    // Custom test generation
    customTeoriaForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const numQs = parseInt(document.getElementById('teoria-num-questions').value);
        const group1Checked = document.getElementById('teoria-group1').checked;
        const group2Checked = document.getElementById('teoria-group2').checked;
        const isTimed = document.getElementById('teoria-timed').checked;
        
        const selectedYearElements = document.querySelectorAll('input[name="teoria-year-src"]:checked');
        const selectedYears = Array.from(selectedYearElements).map(el => el.value);

        if (!group1Checked && !group2Checked) {
            alert("Debes seleccionar al menos un Grupo del Temario.");
            return;
        }
        if (selectedYears.length === 0) {
            alert("Debes seleccionar al menos una Convocatoria de origen.");
            return;
        }

        // Filter the database
        const filtered = window.QUESTIONS_DATABASE.filter(q => {
            if (q.type !== 'teoria') return false;
            if (!selectedYears.includes(q.source)) return false;
            if (q.group === 1 && !group1Checked) return false;
            if (q.group === 2 && !group2Checked) return false;
            return true;
        });

        if (filtered.length === 0) {
            alert("No hay preguntas disponibles con los filtros seleccionados.");
            return;
        }

        const selectedQs = shuffleArray(filtered).slice(0, numQs);
        const timeLimit = isTimed ? selectedQs.length * 60 : 0;

        startExamSession(selectedQs, "Test Teórico Personalizado", timeLimit, "teoria", "custom_teoria");
    });

    // Helper: Shuffle Array
    function shuffleArray(array) {
        const newArr = [...array];
        for (let i = newArr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
        }
        return newArr;
    }

    // -------------------------------------------------------------------------
    // 6. PRÁCTICA CONFIGURATION
    // -------------------------------------------------------------------------
    const practicalExamsContainer = document.getElementById('practical-exams-container');

    function renderPracticalExams() {
        const practicalSources = {
            "2024_practico": { title: "Caso Práctico 2024 - Registro Electrónico", desc: "Desarrollo y administración del nuevo Registro Electrónico del Ayuntamiento de Madrid.", q_count: 30, year: "2024" },
            "2023_practico": { title: "Caso Práctico 2023 - Control de Absentismo Escolar", desc: "Bases de datos, consultas SQL, políticas de SO GNU/Linux y Windows 10.", q_count: 30, year: "2023" },
            "interna_practico": { title: "Caso Práctico Promoción Interna - Directorio Activo", desc: "Active Directory, políticas de grupo (GPO), almacenamiento y copias de seguridad.", q_count: 16, year: "2023 (Promo Interna)" }
        };

        let cardsHtml = "";
        Object.keys(practicalSources).forEach(src => {
            const examInfo = practicalSources[src];
            cardsHtml += `
                <div class="practical-card">
                    <div class="setup-icon" style="background-color: var(--secondary-accent-light); color: var(--secondary-accent-hover);">
                        <i class="fa-solid fa-code"></i>
                    </div>
                    <div class="practical-info-main">
                        <h3>${examInfo.title}</h3>
                        <p class="practical-desc">${examInfo.desc}</p>
                        <div class="practical-meta">
                            <span><i class="fa-solid fa-list-ol"></i> ${examInfo.q_count} preguntas</span>
                            <span><i class="fa-solid fa-stopwatch"></i> 60 minutos</span>
                            <span><i class="fa-solid fa-calendar"></i> Convocatoria ${examInfo.year}</span>
                        </div>
                    </div>
                    <div>
                        <button class="btn btn-accent" onclick="startPracticalExam('${src}')">
                            <i class="fa-solid fa-play"></i> Iniciar Caso
                        </button>
                    </div>
                </div>
            `;
        });
        practicalExamsContainer.innerHTML = cardsHtml;
    }

    // Make startPracticalExam global
    window.startPracticalExam = function(sourceId) {
        const pool = window.QUESTIONS_DATABASE.filter(q => q.source === sourceId);
        if (pool.length === 0) {
            alert("Error al cargar las preguntas del caso práctico.");
            return;
        }
        
        // Sort numerically
        const sortedQs = [...pool].sort((a, b) => a.number - b.number);
        const caseTitle = PRACTICAL_CASES[sourceId]?.title || "Caso Práctico";
        
        startExamSession(sortedQs, caseTitle, 60 * 60, "practica", sourceId);
    };

    // -------------------------------------------------------------------------
    // 7. STUDY MODE (TEMARIO DE REFERENCIA)
    // -------------------------------------------------------------------------
    const g1StudyList = document.getElementById('g1-study-list');
    const g2StudyList = document.getElementById('g2-study-list');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const temarioPanes = document.querySelectorAll('.temario-pane');

    // Tab switcher
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            temarioPanes.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(`${tabId}-pane`).classList.add('active');
        });
    });

    function renderStudyTemario() {
        // Count questions per topic
        const topicCounts = {};
        for (let i = 1; i <= 40; i++) {
            topicCounts[i] = 0;
        }

        window.QUESTIONS_DATABASE.forEach(q => {
            // Estimate topic based on keywords in question
            const topicNum = estimateTopicNumber(q.question, q.group, q.number);
            topicCounts[topicNum]++;
        });

        // Group I: Temas 1-10
        let g1Html = "";
        for (let i = 1; i <= 10; i++) {
            g1Html += `
                <div class="study-row">
                    <div class="study-num">${i}</div>
                    <div class="study-desc">${SYLLABUS_TOPICS[i]}</div>
                    <div class="study-q-count">${topicCounts[i]} preguntas</div>
                    <button class="btn btn-secondary btn-sm" onclick="startTopicPractice(${i})">
                        <i class="fa-solid fa-graduation-cap"></i> Practicar
                    </button>
                </div>
            `;
        }
        g1StudyList.innerHTML = g1Html;

        // Group II: Temas 11-40
        let g2Html = "";
        for (let i = 11; i <= 40; i++) {
            g2Html += `
                <div class="study-row">
                    <div class="study-num">${i}</div>
                    <div class="study-desc">${SYLLABUS_TOPICS[i]}</div>
                    <div class="study-q-count">${topicCounts[i]} preguntas</div>
                    <button class="btn btn-secondary btn-sm" onclick="startTopicPractice(${i})">
                        <i class="fa-solid fa-graduation-cap"></i> Practicar
                    </button>
                </div>
            `;
        }
        g2StudyList.innerHTML = g2Html;
    }

    // Heuristic topic estimation
    function estimateTopicNumber(questionText, group, qNum) {
        const qLower = questionText.lower ? questionText.toLowerCase() : String(questionText).toLowerCase();
        
        if (group === 1) {
            if (qLower.includes("constitución") || qLower.includes("derecho de asociación") || qLower.includes("derechos fundamentales")) {
                if (qLower.includes("organización territorial") || qLower.includes("comunidad autónoma") || qLower.includes("local")) {
                    return 2;
                }
                return 1;
            }
            if (qLower.includes("reglamento orgánico") || qLower.includes("áreas de gobierno")) {
                if (qLower.includes("distrito") || qLower.includes("concejal-presidente")) {
                    return 4;
                }
                return 3;
            }
            if (qLower.includes("personal") || qLower.includes("ebep") || qLower.includes("empleado público") || qLower.includes("disciplinario")) {
                return 5;
            }
            if (qLower.includes("procedimiento administrativo") || qLower.includes("ley 39/2015")) {
                if (qLower.includes("transparencia") || qLower.includes("acceso a la información")) {
                    return 6;
                }
                return 7;
            }
            if (qLower.includes("haciendas locales") || qLower.includes("tasas") || qLower.includes("impuestos") || qLower.includes("presupuesto")) {
                return 8;
            }
            if (qLower.includes("prevención de riesgos") || qLower.includes("riesgos laborales") || qLower.includes("salud")) {
                return 9;
            }
            if (qLower.includes("igualdad") || qLower.includes("discriminación") || qLower.includes("trans") || qLower.includes("lgtbi")) {
                return 10;
            }
            // Fallback for Group I
            return (qNum % 10) + 1;
        } else {
            // Group II topics 11 to 40
            if (qLower.includes("procesador") || qLower.includes("memoria ram") || qLower.includes("arquitectura") || qLower.includes("cpu")) return 11;
            if (qLower.includes("periférico") || qLower.includes("impres") || qLower.includes("almacenamiento") || qLower.includes("visualización")) return 12;
            if (qLower.includes("algoritmo") || qLower.includes("fichero") || qLower.includes("estructura de datos") || qLower.includes("pila") || qLower.includes("cola")) return 13;
            if (qLower.includes("sistema operativo") || qLower.includes("windows") || qLower.includes("linux") || qLower.includes("unix") || qLower.includes("android") || qLower.includes("ios")) return 14;
            if (qLower.includes("relacional") || qLower.includes("nosql") || qLower.includes("sgbd") || qLower.includes("administrador de base de datos")) return 15;
            if (qLower.includes("conceptual") || qLower.includes("entidad") || qLower.includes("relación") || qLower.includes("diagrama de flujo")) return 16;
            if (qLower.includes("normalización") || qLower.includes("forma normal") || qLower.includes("diseño lógico")) return 17;
            if (qLower.includes("bucle") || qLower.includes("función") || qLower.includes("recursividad") || qLower.includes("parámetro") || qLower.includes("variable")) return 18;
            if (qLower.includes("sql") || qLower.includes("select") || qLower.includes("trigger") || qLower.includes("vista") || qLower.includes("procedure")) return 19;
            if (qLower.includes("objeto") || qLower.includes("herencia") || qLower.includes("polimorfismo") || qLower.includes("patrón de diseño") || qLower.includes("uml")) return 20;
            if (qLower.includes("java") || qLower.includes("java ee") || qLower.includes("servlet") || qLower.includes("jsp")) return 21;
            if (qLower.includes("cliente/servidor") || qLower.includes("soap") || qLower.includes("rest") || qLower.includes("servicios web")) return 22;
            if (qLower.includes("html") || qLower.includes("css") || qLower.includes("xml") || qLower.includes("javascript") || qLower.includes("navegador")) return 23;
            if (qLower.includes("dispositivos móviles") || qLower.includes("frameworks") || qLower.includes("híbrido") || qLower.includes("nativo")) return 24;
            if (qLower.includes("accesibilidad") || qLower.includes("usabilidad") || qLower.includes("wcag") || qLower.includes("seguridad en el desarrollo")) return 25;
            if (qLower.includes("backup") || qLower.includes("copias de seguridad") || qLower.includes("recuperación") || qLower.includes("virtuales")) return 26;
            if (qLower.includes("actualización") || qLower.includes("parche") || qLower.includes("mantenimiento")) return 27;
            if (qLower.includes("virtualización") || qLower.includes("hypervisor") || qLower.includes("vmware") || qLower.includes("hyper-v")) return 28;
            if (qLower.includes("control remoto") || qLower.includes("incidencias") || qLower.includes("helpdesk")) return 29;
            if (qLower.includes("red de área local") || qLower.includes("usuario") || qLower.includes("tráfico")) return 30;
            if (qLower.includes("cloud") || qLower.includes("iaas") || qLower.includes("paas") || qLower.includes("saas") || qLower.includes("nube")) return 31;
            if (qLower.includes("seguridad lógica") || qLower.includes("cripto") || qLower.includes("firma digital") || qLower.includes("certificado")) return 32;
            if (qLower.includes("conmutación") || qLower.includes("medio de transmisión") || qLower.includes("difusión") || qLower.includes("terminal")) return 33;
            if (qLower.includes("tcp/ip") || qLower.includes("modelo osi") || qLower.includes("capa") || qLower.includes("ip") || qLower.includes("udp")) return 34;
            if (qLower.includes("http") || qLower.includes("ssl") || qLower.includes("tls") || qLower.includes("dns")) return 35;
            if (qLower.includes("vpn") || qLower.includes("seguridad perimetral") || qLower.includes("cortafuegos") || qLower.includes("firewall")) return 36;
            if (qLower.includes("topología") || qLower.includes("router") || qLower.includes("switch") || qLower.includes("hub")) return 37;
            if (qLower.includes("tetra") || qLower.includes("radiocomunicación")) return 38;
            if (qLower.includes("ens") || qLower.includes("esquema nacional") || qLower.includes("interoperabilidad")) return 39;
            if (qLower.includes("videoconferencia") || qLower.includes("videollamada") || qLower.includes("sala")) return 40;
            
            // Fallback for Group II
            return 11 + (qNum % 30);
        }
    }

    // Make startTopicPractice global
    window.startTopicPractice = function(topicNumber) {
        const group = topicNumber <= 10 ? 1 : 2;
        const filtered = window.QUESTIONS_DATABASE.filter(q => {
            const estimated = estimateTopicNumber(q.question, q.group, q.number);
            return estimated === topicNumber;
        });

        if (filtered.length === 0) {
            alert("No hay preguntas en la base de datos para este tema específico.");
            return;
        }

        const selected = shuffleArray(filtered).slice(0, 10);
        const title = `Práctica: ${SYLLABUS_TOPICS[topicNumber]}`;
        
        startExamSession(selected, title, 0, "teoria", `tema_${topicNumber}`);
    };

    // -------------------------------------------------------------------------
    // 8. ACTIVE EXAM SESSION LOGIC
    // -------------------------------------------------------------------------
    const activeExamSection = document.getElementById('exam-active-section');
    const loadingOverlay = document.getElementById('loading-overlay');
    
    const activeExamTitle = document.getElementById('active-exam-title');
    const activeExamTypeBadge = document.getElementById('active-exam-type-badge');
    const examTimer = document.getElementById('exam-timer');
    const finishExamTopBtn = document.getElementById('finish-exam-top-btn');
    
    const examCaseCard = document.getElementById('exam-case-card');
    const examCaseText = document.getElementById('exam-case-text');
    const toggleCaseBtn = document.getElementById('toggle-case-btn');
    
    const currentQIndexDisplay = document.getElementById('current-question-index-display');
    const totalQuestionsDisplay = document.getElementById('total-questions-display');
    const questionSourceText = document.getElementById('question-source-text');
    const questionBodyText = document.getElementById('question-body-text');
    
    const optABtn = document.getElementById('opt-a-btn');
    const optBBtn = document.getElementById('opt-b-btn');
    const optCBtn = document.getElementById('opt-c-btn');
    const optAText = document.getElementById('opt-a-text');
    const optBText = document.getElementById('opt-b-text');
    const optCText = document.getElementById('opt-c-text');
    
    const prevQuestionBtn = document.getElementById('prev-question-btn');
    const flagDoubtBtn = document.getElementById('flag-doubt-btn');
    const nextQuestionBtn = document.getElementById('next-question-btn');
    const clearSelectionBtn = document.getElementById('clear-selection-btn');
    const questionsNavGrid = document.getElementById('questions-nav-grid');

    function startExamSession(questions, title, timeLimitSecs, type, sourceId) {
        // Toggle view
        loadingOverlay.style.display = "flex";
        
        setTimeout(() => {
            currentQuestions = questions;
            userAnswers = {};
            doubtFlags.clear();
            currentQuestionIndex = 0;
            activeExamData = {
                title: title,
                timeLimit: timeLimitSecs,
                type: type,
                sourceId: sourceId
            };
            
            // Set header labels
            activeExamTitle.textContent = title;
            activeExamTypeBadge.textContent = type === "teoria" ? "Teoría" : "Práctica";
            activeExamTypeBadge.style.backgroundColor = type === "teoria" ? "var(--accent)" : "#0d9488";
            
            totalQuestionsDisplay.textContent = questions.length;
            
            // Show case study details if practical
            if (type === "practica" && PRACTICAL_CASES[sourceId]) {
                examCaseCard.style.display = "block";
                examCaseText.textContent = PRACTICAL_CASES[sourceId].text;
                toggleCaseBtn.textContent = "Ocultar Caso";
            } else {
                examCaseCard.style.display = "none";
            }

            // Setup timer
            clearInterval(timerInterval);
            timeLimitSeconds = timeLimitSecs;
            timeRemainingSeconds = timeLimitSecs;
            timeStartTimestamp = Date.now();
            
            if (timeLimitSeconds > 0) {
                examTimer.style.display = "block";
                updateTimerDisplay();
                timerInterval = setInterval(updateTimer, 1000);
            } else {
                examTimer.style.display = "none";
            }
            
            // Render question grid sidebar
            renderQuestionsGrid();
            
            // Render first question
            renderQuestion(0);
            
            loadingOverlay.style.display = "none";
            window.location.hash = "#exam-active";
        }, 300);
    }

    // Toggle Case Text view button
    toggleCaseBtn.addEventListener('click', () => {
        if (examCaseText.style.display === "none") {
            examCaseText.style.display = "block";
            toggleCaseBtn.textContent = "Ocultar Caso";
        } else {
            examCaseText.style.display = "none";
            toggleCaseBtn.textContent = "Mostrar Caso";
        }
    });

    // Render Question Sidebar Navigation Grid
    function renderQuestionsGrid() {
        let gridHtml = "";
        currentQuestions.forEach((q, idx) => {
            gridHtml += `
                <button class="grid-btn" id="grid-q-${idx}" onclick="jumpToQuestion(${idx})">
                    ${idx + 1}
                </button>
            `;
        });
        questionsNavGrid.innerHTML = gridHtml;
    }

    // Make jumpToQuestion global
    window.jumpToQuestion = function(idx) {
        renderQuestion(idx);
    };

    function renderQuestion(idx) {
        // Save current question index
        currentQuestionIndex = idx;
        currentQIndexDisplay.textContent = idx + 1;
        
        const q = currentQuestions[idx];
        
        // Display source name
        questionSourceText.textContent = q.sourceName || q.source;
        
        // Display Question Body (supporting simple preformatted code blocks)
        questionBodyText.textContent = q.question;
        
        // Display options text (handling formatting for code)
        formatOptionText(optAText, q.options.a);
        formatOptionText(optBText, q.options.b);
        formatOptionText(optCText, q.options.c);

        // Highlight active sidebar grid item
        const gridButtons = questionsNavGrid.querySelectorAll('.grid-btn');
        gridButtons.forEach((btn, bIdx) => {
            btn.classList.remove('current');
            
            // Check state
            const qId = currentQuestions[bIdx].id;
            if (userAnswers[qId] !== undefined) {
                btn.classList.add('answered');
            } else {
                btn.classList.remove('answered');
            }
            
            if (doubtFlags.has(qId)) {
                btn.classList.add('doubt');
            } else {
                btn.classList.remove('doubt');
            }
            
            if (bIdx === idx) {
                btn.classList.add('current');
            }
        });

        // Highlight selected option
        const selected = userAnswers[q.id];
        optABtn.classList.remove('selected');
        optBBtn.classList.remove('selected');
        optCBtn.classList.remove('selected');
        
        if (selected === 'A') optABtn.classList.add('selected');
        if (selected === 'B') optBBtn.classList.add('selected');
        if (selected === 'C') optCBtn.classList.add('selected');

        // Toggle doubt flag button active state
        if (doubtFlags.has(q.id)) {
            flagDoubtBtn.classList.add('btn-primary');
            flagDoubtBtn.classList.remove('btn-outline');
            flagDoubtBtn.innerHTML = `<i class="fa-solid fa-flag"></i> Quitar Duda`;
        } else {
            flagDoubtBtn.classList.remove('btn-primary');
            flagDoubtBtn.classList.add('btn-outline');
            flagDoubtBtn.innerHTML = `<i class="fa-regular fa-flag"></i> Marcar Duda`;
        }
    }

    function formatOptionText(element, text) {
        if (text.includes("CREATE VIEW") || text.includes("CREATE PROCEDURE") || text.includes("CREATE PROC") || text.includes("SELECT")) {
            // Render as code block
            element.innerHTML = `<pre>${text}</pre>`;
        } else {
            element.textContent = text;
        }
    }

    // Option selectors
    [optABtn, optBBtn, optCBtn].forEach(btn => {
        btn.addEventListener('click', () => {
            const letter = btn.getAttribute('data-option');
            const q = currentQuestions[currentQuestionIndex];
            
            userAnswers[q.id] = letter;
            
            // Toggle highlight
            optABtn.classList.remove('selected');
            optBBtn.classList.remove('selected');
            optCBtn.classList.remove('selected');
            btn.classList.add('selected');
            
            // Auto update sidebar
            const gridBtn = document.getElementById(`grid-q-${currentQuestionIndex}`);
            if (gridBtn) gridBtn.classList.add('answered');
        });
    });

    // Navigation buttons
    prevQuestionBtn.addEventListener('click', () => {
        if (currentQuestionIndex > 0) {
            renderQuestion(currentQuestionIndex - 1);
        }
    });

    nextQuestionBtn.addEventListener('click', () => {
        if (currentQuestionIndex < currentQuestions.length - 1) {
            renderQuestion(currentQuestionIndex + 1);
        }
    });

    // Clear selection
    clearSelectionBtn.addEventListener('click', () => {
        const q = currentQuestions[currentQuestionIndex];
        delete userAnswers[q.id];
        
        optABtn.classList.remove('selected');
        optBBtn.classList.remove('selected');
        optCBtn.classList.remove('selected');
        
        const gridBtn = document.getElementById(`grid-q-${currentQuestionIndex}`);
        if (gridBtn) gridBtn.classList.remove('answered');
    });

    // Flag as doubt
    flagDoubtBtn.addEventListener('click', () => {
        const q = currentQuestions[currentQuestionIndex];
        const gridBtn = document.getElementById(`grid-q-${currentQuestionIndex}`);
        
        if (doubtFlags.has(q.id)) {
            doubtFlags.delete(q.id);
            flagDoubtBtn.classList.remove('btn-primary');
            flagDoubtBtn.classList.add('btn-outline');
            flagDoubtBtn.innerHTML = `<i class="fa-regular fa-flag"></i> Marcar Duda`;
            if (gridBtn) gridBtn.classList.remove('doubt');
        } else {
            doubtFlags.add(q.id);
            flagDoubtBtn.classList.add('btn-primary');
            flagDoubtBtn.classList.remove('btn-outline');
            flagDoubtBtn.innerHTML = `<i class="fa-solid fa-flag"></i> Quitar Duda`;
            if (gridBtn) gridBtn.classList.add('doubt');
        }
    });

    // Timer updater
    function updateTimer() {
        timeRemainingSeconds--;
        updateTimerDisplay();
        
        if (timeRemainingSeconds <= 0) {
            clearInterval(timerInterval);
            alert("¡Se ha agotado el tiempo del examen!");
            finishExam();
        }
    }

    function updateTimerDisplay() {
        const minutes = Math.floor(timeRemainingSeconds / 60);
        const seconds = timeRemainingSeconds % 60;
        const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        examTimer.textContent = formatted;
        
        // Under 5 minutes warning
        if (timeRemainingSeconds < 300) {
            examTimer.classList.add('timer-alert');
        } else {
            examTimer.classList.remove('timer-alert');
        }
    }

    // Finish exam actions
    finishExamTopBtn.addEventListener('click', () => {
        // Check if there are unanswered questions
        const total = currentQuestions.length;
        const answered = Object.keys(userAnswers).length;
        const unanswered = total - answered;

        let confirmMsg = "¿Estás seguro de que quieres finalizar y entregar el examen?";
        if (unanswered > 0) {
            confirmMsg = `Tienes ${unanswered} preguntas sin responder de ${total}. ${confirmMsg}`;
        }

        if (confirm(confirmMsg)) {
            finishExam();
        }
    });

    function finishExam() {
        clearInterval(timerInterval);
        
        const timeSpentSeconds = activeExamData.timeLimit > 0 
            ? activeExamData.timeLimit - timeRemainingSeconds 
            : Math.round((Date.now() - timeStartTimestamp) / 1000);
            
        const minTime = Math.floor(timeSpentSeconds / 60);
        const secTime = timeSpentSeconds % 60;
        const formattedTimeSpent = `${String(minTime).padStart(2, '0')}:${String(secTime).padStart(2, '0')}`;

        // GRADE THE EXAM
        let correct = 0;
        let incorrect = 0;
        let blank = 0;
        let annulledCount = 0;

        const questionsData = currentQuestions.map(q => {
            const userAns = userAnswers[q.id] || null;
            const isCorrect = userAns === q.answer;
            const isIncorrect = userAns !== null && userAns !== q.answer;
            
            if (q.annulled) {
                annulledCount++;
            } else if (userAns === null) {
                blank++;
            } else if (isCorrect) {
                correct++;
            } else if (isIncorrect) {
                incorrect++;
            }

            return {
                id: q.id,
                question: q.question,
                options: q.options,
                answer: q.answer,
                annulled: q.annulled,
                group: q.group,
                sourceName: q.sourceName,
                userAnswer: userAns
            };
        });

        const validQuestions = currentQuestions.length - annulledCount;
        
        // SCORING EQUATION: (Correct - Incorrect/3) * (10 / Valid)
        let score = 0;
        if (validQuestions > 0) {
            score = ((correct - (incorrect / 3)) / validQuestions) * 10;
            if (score < 0) score = 0;
        }
        
        // Final attempt object
        const attempt = {
            date: new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }),
            title: activeExamData.title,
            score: score.toFixed(2),
            correct: correct,
            incorrect: incorrect,
            blank: blank,
            total: validQuestions,
            timeSpent: formattedTimeSpent,
            questionsData: questionsData
        };

        // Save
        addAttemptToHistory(attempt);
        
        // Show review
        renderReviewScreen(attempt);
    }

    // -------------------------------------------------------------------------
    // 9. REVIEW SCREEN RENDERER
    // -------------------------------------------------------------------------
    const reviewScoreVal = document.getElementById('review-score-val');
    const reviewScoreCircle = document.getElementById('review-score-circle');
    const reviewPassStatus = document.getElementById('review-pass-status');
    const reviewCorrectCount = document.getElementById('review-correct-count');
    const reviewIncorrectCount = document.getElementById('review-incorrect-count');
    const reviewBlankCount = document.getElementById('review-blank-count');
    const reviewTimeSpent = document.getElementById('review-time-spent');
    const reviewG1Bar = document.getElementById('review-g1-bar');
    const reviewG1Text = document.getElementById('review-g1-text');
    const reviewG2Bar = document.getElementById('review-g2-bar');
    const reviewG2Text = document.getElementById('review-g2-text');
    const reviewQuestionsContainer = document.getElementById('review-questions-container');
    const retryIncorrectBtn = document.getElementById('retry-incorrect-btn');

    let currentReviewAttempt = null;

    function renderReviewScreen(attempt) {
        currentReviewAttempt = attempt;
        window.location.hash = "#review";

        const score = parseFloat(attempt.score);
        reviewScoreVal.textContent = score.toFixed(2);
        
        const isPass = score >= 5.0;
        
        // Highlight Circle
        reviewScoreCircle.className = "score-circle";
        reviewScoreCircle.classList.add(isPass ? "circle-pass" : "circle-fail");
        
        reviewPassStatus.className = "score-status";
        reviewPassStatus.classList.add(isPass ? "pass" : "fail");
        reviewPassStatus.textContent = isPass ? "APROBADO" : "SUSPENSO";

        // Count totals
        reviewCorrectCount.textContent = attempt.correct;
        reviewIncorrectCount.textContent = attempt.incorrect;
        reviewBlankCount.textContent = attempt.blank;
        reviewTimeSpent.textContent = attempt.timeSpent;

        // Group performances
        let g1Correct = 0, g1Total = 0;
        let g2Correct = 0, g2Total = 0;

        attempt.questionsData.forEach(q => {
            if (q.annulled) return;
            const isCorrect = q.userAnswer === q.answer;
            if (q.group === 1) {
                g1Total++;
                if (isCorrect) g1Correct++;
            } else {
                g2Total++;
                if (isCorrect) g2Correct++;
            }
        });

        const g1Perc = g1Total > 0 ? Math.round((g1Correct / g1Total) * 100) : 0;
        const g2Perc = g2Total > 0 ? Math.round((g2Correct / g2Total) * 100) : 0;

        reviewG1Bar.style.width = `${g1Perc}%`;
        reviewG1Text.textContent = `${g1Perc}% (${g1Correct}/${g1Total})`;
        reviewG2Bar.style.width = `${g2Perc}%`;
        reviewG2Text.textContent = `${g2Perc}% (${g2Correct}/${g2Total})`;

        // Check if there are incorrect/blank questions to enable retry button
        const canRetry = (attempt.incorrect + attempt.blank) > 0;
        if (canRetry) {
            retryIncorrectBtn.style.display = "inline-flex";
        } else {
            retryIncorrectBtn.style.display = "none";
        }

        // Render full question correction cards
        renderReviewDetails("all");
    }

    // Filter Buttons in Review Detail
    const filterButtons = document.querySelectorAll('.filter-review-buttons button');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterType = btn.getAttribute('data-filter');
            renderReviewDetails(filterType);
        });
    });

    function renderReviewDetails(filterType) {
        if (!currentReviewAttempt) return;

        let cardsHtml = "";
        currentReviewAttempt.questionsData.forEach((q, idx) => {
            const userAns = q.userAnswer;
            const correctAns = q.answer;
            const isCorrect = userAns === correctAns;
            const isBlank = userAns === null;
            const isIncorrect = !isBlank && !isCorrect;
            
            // Filter logic
            if (filterType === "correct" && (!isCorrect || q.annulled)) return;
            if (filterType === "incorrect" && (!isIncorrect || q.annulled)) return;
            if (filterType === "blank" && (!isBlank || q.annulled)) return;

            let cardClass = "";
            let statusText = "";
            let statusIcon = "";
            
            if (q.annulled) {
                cardClass = "annulled-q";
                statusText = "Pregunta Anulada";
                statusIcon = '<i class="fa-solid fa-ban text-yellow"></i>';
            } else if (isBlank) {
                cardClass = "blank-q";
                statusText = "No Contestada";
                statusIcon = '<i class="fa-regular fa-circle-question text-grey"></i>';
            } else if (isCorrect) {
                cardClass = "correct-q";
                statusText = "Correcta";
                statusIcon = '<i class="fa-solid fa-circle-check text-green"></i>';
            } else {
                cardClass = "incorrect-q";
                statusText = "Incorrecta";
                statusIcon = '<i class="fa-solid fa-circle-xmark text-red"></i>';
            }

            // Options CSS rendering
            const getOptClass = (letter) => {
                if (q.annulled) return "";
                if (letter === correctAns) return "correct-ans";
                if (letter === userAns && isIncorrect) return "selected-wrong";
                return "";
            };

            const getIconBadge = (letter) => {
                if (q.annulled) return "";
                if (letter === correctAns) return '<i class="fa-solid fa-check text-green"></i>';
                if (letter === userAns && isIncorrect) return '<i class="fa-solid fa-xmark text-red"></i>';
                return "";
            };

            const groupBadge = q.group === 1 ? '<span class="badge badge-blue">Grupo I</span>' : '<span class="badge badge-teal">Grupo II</span>';
            const sourceBadge = `<span class="badge badge-grey">${q.sourceName}</span>`;

            // Estimated topic explanation
            const topicNum = estimateTopicNumber(q.question, q.group, idx + 1);
            const topicDesc = SYLLABUS_TOPICS[topicNum];

            cardsHtml += `
                <div class="review-q-card ${cardClass}">
                    <div class="review-q-meta">
                        <span>Pregunta ${idx + 1} (${sourceBadge} ${groupBadge})</span>
                        <span class="review-q-status-badge">${statusIcon} ${statusText}</span>
                    </div>
                    <div class="review-q-text">${q.question}</div>
                    
                    <div class="review-options-list">
                        <div class="review-opt-item ${getOptClass('A')}">
                            <span class="review-opt-letter">A</span>
                            <div class="review-opt-text">${q.options.a.includes('SELECT') || q.options.a.includes('CREATE') ? `<pre>${q.options.a}</pre>` : q.options.a}</div>
                            <div style="margin-left: auto;">${getIconBadge('A')}</div>
                        </div>
                        <div class="review-opt-item ${getOptClass('B')}">
                            <span class="review-opt-letter">B</span>
                            <div class="review-opt-text">${q.options.b.includes('SELECT') || q.options.b.includes('CREATE') ? `<pre>${q.options.b}</pre>` : q.options.b}</div>
                            <div style="margin-left: auto;">${getIconBadge('B')}</div>
                        </div>
                        <div class="review-opt-item ${getOptClass('C')}">
                            <span class="review-opt-letter">C</span>
                            <div class="review-opt-text">${q.options.c.includes('SELECT') || q.options.c.includes('CREATE') ? `<pre>${q.options.c}</pre>` : q.options.c}</div>
                            <div style="margin-left: auto;">${getIconBadge('C')}</div>
                        </div>
                    </div>
                    
                    <div class="review-q-reference">
                        <i class="fa-solid fa-book-open"></i>
                        <span><strong>Referencia Temario:</strong> Tema ${topicNum} - ${topicDesc}</span>
                    </div>
                </div>
            `;
        });
        reviewQuestionsContainer.innerHTML = cardsHtml;
    }

    // Retry incorrect/blank questions
    retryIncorrectBtn.addEventListener('click', () => {
        if (!currentReviewAttempt) return;

        const failedQsData = currentReviewAttempt.questionsData.filter(q => {
            if (q.annulled) return false;
            return q.userAnswer === null || q.userAnswer !== q.answer;
        });

        if (failedQsData.length === 0) {
            alert("No hay preguntas falladas ni en blanco para reintentar.");
            return;
        }

        // Map back to original question objects
        const retryQs = failedQsData.map(q => {
            return {
                id: q.id,
                source: q.id.split('_q')[0],
                sourceName: q.sourceName,
                type: q.id.includes('practico') ? 'practica' : 'teoria',
                number: parseInt(q.id.split('_q')[1]),
                question: q.question,
                options: q.options,
                answer: q.answer,
                annulled: q.annulled,
                group: q.group
            };
        });

        // Shuffle
        const shuffledRetry = shuffleArray(retryQs);
        const title = `Reintento: ${currentReviewAttempt.title}`;
        
        startExamSession(shuffledRetry, title, 0, retryQs[0].type, "retry_session");
    });

    // Hash change listener
    window.addEventListener('hashchange', () => {
        navigateToSection(window.location.hash);
    });

    // Initial page load navigation
    navigateToSection(window.location.hash);
});
