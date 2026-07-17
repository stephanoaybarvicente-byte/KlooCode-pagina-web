import { courseCatalog, categoryOptions, getCourseById, getTopicContent, getTopicGroups } from './data.js';
import { getLevelCompletionPercent, getLevelLabel, isLevelUnlocked } from './learning-utils.js';
import { authenticateUser, clearCurrentUser, getCurrentUser, registerUser, updateStoredUser } from './storage.js';

export class App {
  constructor() {
    this.state = {
      authMode: 'login',
      currentView: 'home',
      selectedCourse: null,
      selectedCategory: null,
      selectedTopic: null,
      selectedExerciseIndex: null,
      user: null,
      menuOpen: false,
      lastQuizResult: null,
      lastExerciseResult: null,
      topicSearch: '',
      themeReady: false
    };
    this.elements = {};
    this.init();
  }

  init() {
    this.elements.authView = document.getElementById('auth-view');
    this.elements.dashboardView = document.getElementById('dashboard-view');
    this.elements.authForm = document.getElementById('auth-form');
    this.elements.registerFields = document.getElementById('register-fields');
    this.elements.authSwitch = document.getElementById('auth-switch');
    this.elements.pageTitle = document.getElementById('page-title');
    this.elements.mainContent = document.getElementById('main-content');
    this.elements.profileToggle = document.getElementById('profile-toggle');
    this.elements.profileDropdown = document.getElementById('profile-dropdown');
    this.elements.profileAvatar = document.getElementById('profile-avatar');
    this.elements.profileName = document.getElementById('profile-name');
    this.elements.sidebarNav = document.getElementById('sidebar-nav');
    this.elements.loader = document.getElementById('page-loader');
    this.elements.notifications = document.getElementById('notifications');

    this.bindEvents();
    const savedUser = getCurrentUser();
    if (savedUser) {
      this.state.user = savedUser;
      this.applyTheme(savedUser.theme || 'light');
      this.showDashboard();
    } else {
      this.showAuth();
    }
  }

  bindEvents() {
    this.elements.authSwitch.addEventListener('click', this.handleAuthSwitch);
    this.elements.authForm.addEventListener('submit', this.handleAuthSubmit);
    this.elements.sidebarNav.addEventListener('click', this.handleSidebarNav);
    this.elements.profileToggle.addEventListener('click', this.toggleProfileMenu);
    this.elements.profileDropdown.addEventListener('click', this.handleProfileAction);
    this.elements.mainContent.addEventListener('click', this.handleMainClick);
    this.elements.mainContent.addEventListener('submit', this.handleMainSubmit);
    this.elements.mainContent.addEventListener('input', this.handleMainInput);
    document.addEventListener('click', this.handleDocumentClick);
  }

  handleAuthSwitch = (event) => {
    const btn = event.target.closest('[data-mode]');
    if (!btn) return;
    this.state.authMode = btn.dataset.mode;
    this.renderAuthView();
  };

  handleAuthSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(this.elements.authForm);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '').trim();

    if (this.state.authMode === 'register') {
      const firstName = String(formData.get('firstName') || '').trim();
      const lastName = String(formData.get('lastName') || '').trim();
      if (!firstName || !lastName || !email || !password) {
        this.showToast('Completa todos los campos para registrarte.', 'warning');
        return;
      }

      const result = registerUser({ firstName, lastName, email, password });
      if (!result.ok) {
        this.showToast(result.message, 'warning');
        return;
      }

      this.state.user = result.user;
      this.applyTheme(this.state.user.theme || 'light');
      this.showToast(`Cuenta creada para ${result.user.visibleName}.`, 'success');
      this.showDashboard();
      return;
    }

    if (!email || !password) {
      this.showToast('Ingresa correo y contraseña.', 'warning');
      return;
    }

    const result = authenticateUser(email, password);
    if (!result.ok) {
      this.showToast(result.message, 'warning');
      return;
    }

    this.state.user = result.user;
    this.applyTheme(this.state.user.theme || 'light');
    this.showToast(`¡Bienvenido de nuevo, ${this.state.user.visibleName}!`, 'success');
    this.showDashboard();
  };

  handleSidebarNav = (event) => {
    const button = event.target.closest('[data-nav]');
    if (!button) return;
    const nav = button.dataset.nav;
    if (nav === 'logout') {
      this.logout();
      return;
    }
    this.state.currentView = nav;
    this.state.selectedTopic = null;
    this.state.lastQuizResult = null;
    this.state.lastExerciseResult = null;
    this.render();
  };

  handleProfileAction = (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    switch (action) {
      case 'profile':
        this.state.currentView = 'profile';
        break;
      case 'change-photo':
        this.promptProfilePhoto();
        break;
      case 'change-name':
        this.promptVisibleName();
        break;
      case 'change-password':
        this.promptPassword();
        break;
      case 'logout':
        this.logout();
        return;
      default:
        break;
    }
    this.elements.profileDropdown.classList.add('hidden');
    this.state.menuOpen = false;
    this.render();
  };

  handleMainClick = (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;

    switch (action) {
      case 'start-course':
        this.state.selectedCourse = button.dataset.course;
        this.state.currentView = 'courses';
        this.state.selectedCategory = null;
        this.state.selectedTopic = null;
        this.state.selectedExerciseIndex = null;
        this.state.lastQuizResult = null;
        this.state.lastExerciseResult = null;
        this.render();
        break;
      case 'choose-category':
        this.state.selectedCategory = button.dataset.category ? button.dataset.category : null;
        this.state.selectedTopic = null;
        this.state.selectedExerciseIndex = null;
        this.state.lastQuizResult = null;
        this.state.lastExerciseResult = null;
        this.render();
        break;
      case 'select-topic':
        this.state.selectedTopic = button.dataset.topic;
        this.state.currentView = 'topic';
        this.state.selectedExerciseIndex = null;
        this.state.lastQuizResult = null;
        this.state.lastExerciseResult = null;
        this.render();
        break;
      case 'back-to-courses':
        this.state.selectedTopic = null;
        this.state.selectedExerciseIndex = null;
        this.state.lastQuizResult = null;
        this.state.lastExerciseResult = null;
        this.state.currentView = 'courses';
        this.render();
        break;
      case 'back-to-home':
        this.state.selectedCourse = null;
        this.state.selectedCategory = null;
        this.state.selectedTopic = null;
        this.state.selectedExerciseIndex = null;
        this.state.currentView = 'home';
        this.render();
        break;
      case 'mark-video':
        this.markVideoSeen();
        break;
      case 'mark-topic-complete':
        this.markTopicComplete();
        break;
      case 'toggle-theme':
        this.toggleTheme();
        break;
      default:
        break;
    }
  };

  handleMainInput = (event) => {
    if (event.target.id !== 'topic-search') return;
    this.state.topicSearch = event.target.value.trim().toLowerCase();
    this.render();
  };

  handleMainSubmit = (event) => {
    const quizForm = event.target.closest('form[data-quiz-form]');
    if (quizForm) {
      event.preventDefault();
      const formData = new FormData(quizForm);
      const topic = quizForm.dataset.topic;
      const courseId = quizForm.dataset.course;
      const content = getTopicContent(courseId, this.state.selectedCategory, topic);
      let correct = 0;
      const results = [];
      content.quiz.forEach((item, index) => {
        const answer = Number(formData.get(`question-${index}`));
        const isCorrect = answer === item.answer;
        if (isCorrect) correct += 1;
        const userAnswerText = item.options[answer] || 'No seleccionada';
        const correctAnswerText = item.correctOptionText || item.options[item.answer] || 'No disponible';
        results.push({
          question: item.question,
          userAnswer: userAnswerText,
          correctAnswer: correctAnswerText,
          isCorrect
        });
      });

      const incorrect = content.quiz.length - correct;
      this.state.lastQuizResult = {
        correct,
        incorrect,
        total: content.quiz.length,
        feedback: correct >= 3 ? 'Buen trabajo. Tu comprensión es sólida.' : 'Sigue practicando y revisa la teoría para reforzar tus respuestas.',
        results
      };
      this.markQuizCompleted(courseId, this.state.selectedCategory, topic, correct);
      this.render();
      return;
    }

    const exerciseForm = event.target.closest('form[data-exercise-form]');
    if (exerciseForm) {
      event.preventDefault();
      const topic = exerciseForm.dataset.topic;
      const courseId = exerciseForm.dataset.course;
      const content = getTopicContent(courseId, this.state.selectedCategory, topic);
      const exercise = content.exercises[this.state.selectedExerciseIndex ?? 0];
      const answer = String(new FormData(exerciseForm).get('exercise-answer') || '').trim();
      const normalizedAnswer = answer.toLowerCase().replace(/\s+/g, ' ');
      const normalizedExpected = exercise.expectedAnswer.toLowerCase().replace(/\s+/g, ' ');
      const isCorrect = normalizedAnswer === normalizedExpected;

      this.state.lastExerciseResult = {
        isCorrect,
        answer,
        fullSolution: exercise.fullSolution,
        explanation: exercise.explanation,
        feedback: isCorrect ? exercise.feedback : 'Revisa la lógica y compárala con la solución completa para entender el error.'
      };
      this.markExerciseComplete();
      this.render();
    }
  };

  handleDocumentClick = (event) => {
    if (!event.target.closest('.profile-menu')) {
      this.elements.profileDropdown.classList.add('hidden');
      this.state.menuOpen = false;
    }
  };

  render() {
    if (!this.state.user) {
      this.showAuth();
      return;
    }

    this.updateStatus();

    if (this.state.currentView === 'home') {
      this.elements.pageTitle.textContent = 'Inicio';
      this.elements.mainContent.innerHTML = this.renderHomePage();
    } else if (this.state.currentView === 'courses') {
      this.elements.pageTitle.textContent = this.state.selectedCourse ? getCourseById(this.state.selectedCourse).name : 'Cursos';
      this.elements.mainContent.innerHTML = this.renderCoursesPage();
    } else if (this.state.currentView === 'progress') {
      this.elements.pageTitle.textContent = 'Mi progreso';
      this.elements.mainContent.innerHTML = this.renderProgressPage();
    } else if (this.state.currentView === 'profile') {
      this.elements.pageTitle.textContent = 'Perfil';
      this.elements.mainContent.innerHTML = this.renderProfilePage();
    } else if (this.state.currentView === 'settings') {
      this.elements.pageTitle.textContent = 'Configuración';
      this.elements.mainContent.innerHTML = this.renderSettingsPage();
    } else if (this.state.currentView === 'topic') {
      this.elements.pageTitle.textContent = this.state.selectedTopic || 'Tema';
      this.elements.mainContent.innerHTML = this.renderTopicPage();
    }
    // Ensure any profile images inside rendered content use the current profile photo
    this.syncProfileImages();
  }

  syncProfileImages() {
    try {
      const src = this.state.user ? (this.state.user.profilePhoto || 'images/default-avatar-custom.svg') : 'images/default-avatar-custom.svg';
      const els = this.elements.mainContent.querySelectorAll('.summary-card img');
      els.forEach((img) => { if (img) img.src = src; });
    } catch (e) {
      // noop
    }
  }

  showAuth() {
    this.elements.authView.classList.remove('hidden');
    this.elements.dashboardView.classList.add('hidden');
    this.renderAuthView();
  }

  showDashboard() {
    this.elements.authView.classList.add('hidden');
    this.elements.dashboardView.classList.remove('hidden');
    this.updateStatus();
    this.render();
  }

  toggleProfileMenu = () => {
    this.state.menuOpen = !this.state.menuOpen;
    this.elements.profileDropdown.classList.toggle('hidden', !this.state.menuOpen);
  };

  renderAuthView() {
    const registerVisible = this.state.authMode === 'register';
    this.elements.registerFields.classList.toggle('hidden', !registerVisible);
    const buttons = this.elements.authSwitch.querySelectorAll('.auth-switch__btn');
    buttons.forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === this.state.authMode));
    const submitLabel = this.state.authMode === 'register' ? 'Crear cuenta' : 'Entrar';
    this.elements.authForm.querySelector('button[type="submit"]').textContent = submitLabel;
  }

  updateStatus() {
    if (!this.state.user) return;
    this.elements.profileAvatar.src = this.state.user.profilePhoto || 'images/default-avatar-custom.svg';
    this.elements.profileName.textContent = this.state.user.visibleName || this.state.user.fullName || this.state.user.username;
    document.body.dataset.theme = this.state.user.theme || 'light';
    document.documentElement.style.setProperty('--bg', this.state.user.theme === 'dark' ? '#0f172a' : '#f5f7ff');
    const navButtons = this.elements.sidebarNav.querySelectorAll('.nav-item');
    navButtons.forEach((button) => button.classList.toggle('active', button.dataset.nav === this.state.currentView));
  }

  renderHomePage() {
    const welcomeName = this.state.user.visibleName || this.state.user.fullName || this.state.user.username;
    return `
      <section class="hero-banner">
        <div>
          <h2>¡Bienvenid@, ${welcomeName}!</h2>
          <p>Explora rutas de aprendizaje claras para Java, JavaScript y Python. Cada tema incluye teoría ampliada, video, cuestionario y ejercicios prácticos adaptados a ese concepto.</p>
        </div>
        <div class="hero-badge">✨ Progreso personalizado</div>
      </section>
      <section>
        <h3 class="section-title">Cursos destacados</h3>
        <p class="section-subtitle">Elige un lenguaje y comienza tu ruta de estudio.</p>
        <div class="grid grid--courses">
          ${courseCatalog.map((course) => `
            <article class="card course-card">
              <img class="course-image course-image--${course.id}" src="${course.image}" alt="Curso de ${course.name}" loading="lazy" />
              <h4>${course.name}</h4>
              <p>${course.description}</p>
              <div class="badge-row">
                <span class="chip">${this.getCourseProgress(course.id)}% completado</span>
              </div>
              <button class="btn btn--primary" data-action="start-course" data-course="${course.id}">Comenzar</button>
            </article>
          `).join('')}
        </div>
      </section>
    `;
  }

  renderCoursesPage() {
    const selectedCourse = this.state.selectedCourse ? getCourseById(this.state.selectedCourse) : null;
    if (!selectedCourse) {
      return `
        <section>
          <h3 class="section-title">Elige un curso</h3>
          <p class="section-subtitle">Selecciona un lenguaje para ver sus rutas de aprendizaje.</p>
          <div class="grid grid--courses">
            ${courseCatalog.map((course) => `
                <article class="card course-card">
                  <img class="course-image course-image--${course.id}" src="${course.image}" alt="${course.name}" loading="lazy" />
                <h4>${course.name}</h4>
                <p>${course.description}</p>
                <button class="btn btn--primary" data-action="start-course" data-course="${course.id}">Explorar</button>
              </article>
            `).join('')}
          </div>
        </section>
      `;
    }

    const selectedCategory = this.state.selectedCategory || null;
    const categoryCards = Object.entries(categoryOptions).map(([key, value]) => `
      <article class="card option-card">
        <div>
          <h4>${value.title}</h4>
          <p>${value.description}</p>
        </div>
        <button class="btn btn--secondary" data-action="choose-category" data-category="${key}">Elegir ruta</button>
      </article>
    `).join('');

    if (!selectedCategory) {
      return `
        <section>
          <button class="btn btn--secondary" data-action="back-to-home">← Volver</button>
          <h3 class="section-title">${selectedCourse.name}</h3>
          <p class="section-subtitle">¿Qué te gustaría estudiar hoy?</p>
          <div class="option-grid">${categoryCards}</div>
        </section>
      `;
    }

    const completedTopics = this.state.user?.progress?.courses?.[selectedCourse.id]?.completedTopics || [];
    const topicGroups = getTopicGroups(selectedCourse.id, selectedCategory);
    const progressByLevel = topicGroups.map((group) => getLevelCompletionPercent(group.topics, completedTopics));

    const filteredGroups = topicGroups.map((group, index) => ({
      ...group,
      topics: group.topics.filter((topic) => {
        if (!this.state.topicSearch) return true;
        return topic.name.toLowerCase().includes(this.state.topicSearch);
      }),
      unlocked: isLevelUnlocked(index, progressByLevel.slice(0, index)),
      progress: progressByLevel[index]
    }));

    return `
      <section>
        <div class="topic-list-controls">
          <button class="btn btn--secondary" data-action="choose-category" data-category="">← Volver</button>
          <input type="search" placeholder="Buscar tema..." id="topic-search" value="${this.state.topicSearch}" />
        </div>
        <h3 class="section-title">${categoryOptions[selectedCategory].title}</h3>
        <p class="section-subtitle">Temas organizados por niveles en ${selectedCourse.name}. El siguiente nivel se desbloquea cuando el anterior alcanza el 60%.</p>
        ${filteredGroups.map((group) => `
          <section class="level-section">
            <div class="level-section__header">
              <div>
                <h4>${group.levelLabel}</h4>
                <p>${group.progress}% completado</p>
              </div>
              <span class="chip ${group.unlocked ? '' : 'chip--locked'}">${group.unlocked ? 'Disponible' : 'Bloqueado'}</span>
            </div>
            <div class="grid grid--topics">
              ${group.topics.map((topic) => `
                <article class="card topic-card ${group.unlocked ? '' : 'topic-card--locked'}">
                  <h4>${topic.name}</h4>
                  <div class="topic-status">${this.getTopicStatus(selectedCourse.id, selectedCategory, topic.name)}</div>
                  <button class="btn btn--accent" data-action="select-topic" data-topic="${topic.name}" ${group.unlocked ? '' : 'disabled'}>
                    ${group.unlocked ? 'Ver tema' : 'Completa el nivel anterior'}
                  </button>
                </article>
              `).join('')}
            </div>
          </section>
        `).join('')}
      </section>
    `;
  }

  renderProgressPage() {
    const progressCards = courseCatalog.map((course) => {
      const progressValue = this.getCourseProgress(course.id);
      return `
        <div class="progress-item">
          <strong>${course.name}</strong>
          <div>${progressValue}% completado</div>
          <div class="progress-bar"><span style="width:${progressValue}%;"></span></div>
        </div>
      `;
    }).join('');

    const stats = this.getGeneralStats();
    return `
      <section>
        <h3 class="section-title">Mi progreso</h3>
        <p class="section-subtitle">Tu avance se guarda automáticamente en cada sesión.</p>
        <div class="stats-grid">
          <div class="stat-card"><strong>${stats.coursesStarted}</strong><span>Cursos iniciados</span></div>
          <div class="stat-card"><strong>${stats.topicsCompleted}</strong><span>Temas completados</span></div>
          <div class="stat-card"><strong>${stats.videosSeen}</strong><span>Videos vistos</span></div>
          <div class="stat-card"><strong>${stats.quizzesCompleted}</strong><span>Cuestionarios hechos</span></div>
        </div>
        <div class="progress-list">${progressCards}</div>
      </section>
    `;
  }

  renderProfilePage() {
    return `
      <section class="profile-summary">
        <div class="summary-card">
          <img src="${this.state.user.profilePhoto || 'images/default-avatar-custom.svg'}" alt="Foto de perfil" />
          <h3>${this.state.user.visibleName || this.state.user.fullName}</h3>
          <p>@${this.state.user.username}</p>
        </div>
        <div class="summary-card">
          <h4>Resumen</h4>
          <ul>
            <li>Usuario desde ${new Date(this.state.user.createdAt).toLocaleDateString('es-PE')}</li>
            <li>Temas completados: ${this.getGeneralStats().topicsCompleted}</li>
            <li>Videos vistos: ${this.getGeneralStats().videosSeen}</li>
            <li>Modo actual: ${this.state.user.theme === 'dark' ? 'Oscuro' : 'Claro'}</li>
          </ul>
        </div>
      </section>
    `;
  }

  renderSettingsPage() {
    return `
      <section class="settings-list">
        <div class="setting-card">
          <h4>Modo visual</h4>
          <p>Elige entre claro u oscuro para adaptarte al entorno de estudio.</p>
          <button class="btn btn--secondary" data-action="toggle-theme">Cambiar tema</button>
        </div>
        <div class="setting-card">
          <h4>Preferencias</h4>
          <p>El progreso se guarda automáticamente en tu navegador para que regreses cuando quieras.</p>
        </div>
      </section>
    `;
  }

  renderTopicPage() {
    const courseId = this.state.selectedCourse;
    const category = this.state.selectedCategory;
    const topic = this.state.selectedTopic;
    if (!courseId || !category || !topic) {
      return '<div class="content-card">Selecciona un tema para ver su contenido.</div>';
    }
    const content = getTopicContent(courseId, category, topic);
    const currentExerciseIndex = this.state.selectedExerciseIndex ?? Math.floor(Math.random() * content.exercises.length);
    if (this.state.selectedExerciseIndex === null) {
      this.state.selectedExerciseIndex = currentExerciseIndex;
    }
    const exercise = content.exercises[currentExerciseIndex];

    return `
      <section>
        <button class="btn btn--secondary" data-action="back-to-courses">← Volver a temas</button>
        <div class="content-card" style="margin-top: 12px;">
          <div class="badge-row" style="margin-bottom: 12px;">
            <span class="chip">${getLevelLabel(content.level)}</span>
            <span class="chip">${categoryOptions[category].title}</span>
          </div>
          <h3>${content.topic}</h3>
          <div class="theory-list">
            ${content.theory.sections.map((section) => {
              if (section.type === 'list') {
                return `
                  <div class="theory-section">
                    <h4>${section.title}</h4>
                    <ul>
                      ${section.items.map((item) => `<li>${item}</li>`).join('')}
                    </ul>
                  </div>
                `;
              }
              if (section.type === 'callout') {
                return `
                  <div class="theory-section theory-section--callout">
                    <h4>${section.title}</h4>
                    <p>${section.content}</p>
                  </div>
                `;
              }
              if (section.type === 'example') {
                return `
                  <div class="theory-section">
                    <h4>${section.title}</h4>
                    <p>${section.content}</p>
                    <pre class="code-block">${section.code}</pre>
                  </div>
                `;
              }
              return `
                <div class="theory-section">
                  <h4>${section.title}</h4>
                  <p>${section.content}</p>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div class="option-grid" style="margin-top: 16px;">
          <article class="option-card">
            <div>
              <h4>Teoría ampliada</h4>
              <p>Comprende los conceptos esenciales con ejemplos, errores comunes y buenas prácticas.</p>
            </div>
            <button class="btn btn--secondary" data-action="mark-topic-complete">Marcar tema como completado</button>
          </article>
          <article class="option-card">
            <div>
              <h4>Ver video</h4>
              <p>Explora una explicación visual relacionada con el tema.</p>
            </div>
            <button class="btn btn--accent" data-action="mark-video">Marcar como visto</button>
            <iframe class="video-frame" src="${content.videoUrl}" title="Video de ${topic}" allowfullscreen></iframe>
          </article>
          <article class="option-card">
            <div>
              <h4>Resolver cuestionario</h4>
              <p>Responde exactamente cinco preguntas para validar tu comprensión.</p>
            </div>
            <form data-quiz-form data-course="${courseId}" data-category="${category}" data-topic="${topic}">
              <div class="quiz-list">
                ${content.quiz.map((item, index) => `
                  <div class="quiz-item">
                    <strong>${index + 1}. ${item.question}</strong>
                    ${item.options.map((option, optionIndex) => `
                      <label>
                        <input type="radio" name="question-${index}" value="${optionIndex}" required />
                        <span>${option}</span>
                      </label>
                    `).join('')}
                  </div>
                `).join('')}
              </div>
              <button class="btn btn--primary" style="margin-top: 12px;" type="submit">Enviar respuestas</button>
            </form>
            ${this.state.lastQuizResult ? `
              <div class="result-box" style="margin-top: 12px;">
                <strong>Puntaje: ${this.state.lastQuizResult.correct}/${this.state.lastQuizResult.total}</strong>
                <p>Correctas: ${this.state.lastQuizResult.correct}</p>
                <p>Incorrectas: ${this.state.lastQuizResult.incorrect}</p>
                <p>${this.state.lastQuizResult.feedback}</p>
                <hr style="margin: 12px 0;" />
                <strong>Respuestas:</strong>
                ${this.state.lastQuizResult.results.map((result, idx) => `
                  <div style="margin-top: 16px; padding: 12px; border-left: 5px solid ${result.isCorrect ? '#22c55e' : '#ef4444'}; background: ${result.isCorrect ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)'};border-radius: 4px;">
                    <p style="margin: 0 0 8px 0;"><strong>Respuesta ${idx + 1}:</strong></p>
                    <p style="margin: 4px 0; font-size: 0.95em;">${result.question}</p>
                    <hr style="margin: 8px 0; border: none; border-top: 1px solid #ddd;" />
                    <p style="margin: 8px 0; color: ${result.isCorrect ? '#22c55e' : '#ef4444'}; font-weight: bold;">${result.isCorrect ? 'Respuesta Correcta' : 'Respuesta Incorrecta'}</p>
                    <p style="margin: 6px 0;"><strong>Tu respuesta:</strong> ${result.userAnswer}</p>
                    <p style="margin: 6px 0;"><strong>Respuesta correcta:</strong> ${result.correctAnswer}</p>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </article>
          <article class="option-card">
            <div>
              <h4>Ejercicio práctico</h4>
              <p>Completa únicamente una parte del código ya preparado. El programa muestra el contexto y tú debes rellenar el fragmento faltante.</p>
            </div>
            <h5>${exercise.title}</h5>
            <p>${exercise.prompt}</p>
            <pre class="code-block">${exercise.starterCode}</pre>
            <form data-exercise-form data-course="${courseId}" data-topic="${topic}">
              <textarea name="exercise-answer" rows="4" class="exercise-input" placeholder="Escribe tu respuesta aquí..."></textarea>
              <button class="btn btn--accent" style="margin-top: 8px;" type="submit">Comprobar respuesta</button>
            </form>
            ${this.state.lastExerciseResult ? `
              <div class="result-box" style="margin-top: 12px;">
                <strong>${this.state.lastExerciseResult.isCorrect ? '✅ Respuesta correcta' : '⚠️ Respuesta incorrecta'}</strong>
                <p><strong>Solución completa:</strong></p>
                <pre class="code-block">${this.state.lastExerciseResult.fullSolution}</pre>
                <p><strong>Explicación:</strong> ${this.state.lastExerciseResult.explanation}</p>
                <p><strong>Retroalimentación:</strong> ${this.state.lastExerciseResult.feedback}</p>
              </div>
            ` : ''}
          </article>
        </div>
      </section>
    `;
  }

  markVideoSeen() {
    const courseId = this.state.selectedCourse;
    const category = this.state.selectedCategory;
    const topic = this.state.selectedTopic;
    if (!courseId || !category || !topic) return;
    const courseProgress = this.getCourseProgressEntry(courseId);
    if (!courseProgress.videosSeen.includes(topic)) {
      courseProgress.videosSeen.push(topic);
      this.persistUser();
    }
    this.showToast('Video marcado como visto.', 'success');
    this.render();
  }

  markExerciseComplete() {
    const courseId = this.state.selectedCourse;
    const category = this.state.selectedCategory;
    const topic = this.state.selectedTopic;
    if (!courseId || !category || !topic) return;
    const courseProgress = this.getCourseProgressEntry(courseId);
    if (!courseProgress.exercisesCompleted.includes(topic)) {
      courseProgress.exercisesCompleted.push(topic);
      this.persistUser();
    }
    this.showToast('Ejercicio comprobado.', 'success');
    this.render();
  }

  markQuizCompleted(courseId, category, topic, score) {
    const courseProgress = this.getCourseProgressEntry(courseId);
    if (!courseProgress.quizzesCompleted.includes(topic)) {
      courseProgress.quizzesCompleted.push(topic);
    }
    courseProgress.scores.push({ topic, score });
    this.persistUser();
    this.showToast('Cuestionario enviado correctamente.', 'success');
  }

  markTopicComplete() {
    const courseId = this.state.selectedCourse;
    const category = this.state.selectedCategory;
    const topic = this.state.selectedTopic;
    if (!courseId || !category || !topic) return;
    const courseProgress = this.getCourseProgressEntry(courseId);
    if (!courseProgress.completedTopics.includes(topic)) {
      courseProgress.completedTopics.push(topic);
      this.persistUser();
    }
    this.showToast('Tema marcado como completado.', 'success');
    this.render();
  }

  persistUser() {
    if (!this.state.user) return;
    this.state.user = updateStoredUser(this.state.user);
  }

  getCourseProgressEntry(courseId) {
    if (!this.state.user) return null;
    if (!this.state.user.progress?.courses?.[courseId]) {
      this.state.user.progress = {
        ...this.state.user.progress,
        courses: {
          ...this.state.user.progress?.courses,
          [courseId]: { started: true, completedTopics: [], videosSeen: [], quizzesCompleted: [], exercisesCompleted: [], scores: [] }
        }
      };
    }
    const entry = this.state.user.progress.courses[courseId];
    entry.started = true;
    return entry;
  }

  getCourseProgress(courseId) {
    const entry = this.state.user?.progress?.courses?.[courseId];
    if (!entry) return 0;
    const totalTopics = 38;
    const completed = (entry.completedTopics?.length || 0) + (entry.videosSeen?.length || 0) + (entry.quizzesCompleted?.length || 0) + (entry.exercisesCompleted?.length || 0);
    const percent = Math.round((completed / (totalTopics * 4)) * 100);
    return Math.min(percent, 100);
  }

  getTopicStatus(courseId, category, topic) {
    const entry = this.state.user?.progress?.courses?.[courseId];
    if (!entry) return 'Pendiente';
    return entry.completedTopics?.includes(topic) || entry.videosSeen?.includes(topic) || entry.quizzesCompleted?.includes(topic) || entry.exercisesCompleted?.includes(topic)
      ? 'Listo'
      : 'Pendiente';
  }

  getGeneralStats() {
    if (!this.state.user) return { coursesStarted: 0, topicsCompleted: 0, videosSeen: 0, quizzesCompleted: 0 };
    const courses = Object.values(this.state.user.progress?.courses || {});
    const coursesStarted = courses.filter((course) => course.started).length;
    const topicsCompleted = courses.reduce((acc, course) => acc + (course.completedTopics?.length || 0), 0);
    const videosSeen = courses.reduce((acc, course) => acc + (course.videosSeen?.length || 0), 0);
    const quizzesCompleted = courses.reduce((acc, course) => acc + (course.quizzesCompleted?.length || 0), 0);
    return { coursesStarted, topicsCompleted, videosSeen, quizzesCompleted };
  }

  promptProfilePhoto() {
    const useUrl = window.confirm('¿Deseas pegar la URL de la imagen? Cancelar = subir desde tu equipo.');
    if (useUrl) {
      const value = window.prompt('Ingresa la URL de tu nueva foto de perfil:');
      if (!value) return;
      this.state.user.profilePhoto = value.trim();
      this.persistUser();
      this.showToast('Foto de perfil actualizada.', 'success');
      this.render();
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';

    const processFile = (file) => {
      this.resizeAndCompressImage(file, 300, 200 * 1024).then((dataUrl) => {
        this.state.user.profilePhoto = dataUrl;
        this.persistUser();
        this.showToast('Foto de perfil actualizada.', 'success');
        this.render();
      }).catch((err) => {
        console.warn('Image processing failed', err);
        this.showToast('No se pudo procesar la imagen. Prueba con otra.', 'warning');
      });
    };

    input.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      processFile(file);
    });
    document.body.appendChild(input);
    input.click();
    setTimeout(() => input.remove(), 2000);
  }

  resizeAndCompressImage(file, maxDim = 300, maxBytes = 200 * 1024) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
            const width = Math.round(img.width * ratio);
            const height = Math.round(img.height * ratio);
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);

            // Try JPEG compression at decreasing quality levels
            const tryCompress = (quality) => canvas.toDataURL('image/jpeg', quality);

            let dataUrl = tryCompress(0.92);
            const estimateSize = (d) => Math.ceil((d.length - d.indexOf(',') - 1) * 3 / 4);
            let size = estimateSize(dataUrl);

            const qualities = [0.92, 0.85, 0.75, 0.6, 0.5];
            let i = 0;
            while (size > maxBytes && i < qualities.length) {
              dataUrl = tryCompress(qualities[i]);
              size = estimateSize(dataUrl);
              i += 1;
            }

            if (size > maxBytes) {
              // as fallback, reduce dimensions further
              const smallCanvas = document.createElement('canvas');
              const factor = 0.7;
              smallCanvas.width = Math.max(32, Math.round(width * factor));
              smallCanvas.height = Math.max(32, Math.round(height * factor));
              const sctx = smallCanvas.getContext('2d');
              sctx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
              dataUrl = smallCanvas.toDataURL('image/jpeg', 0.6);
              size = estimateSize(dataUrl);
            }

            if (size > maxBytes) return reject(new Error('Resulting image too large'));
            return resolve(dataUrl);
          } catch (err) {
            return reject(err);
          }
        };
        img.onerror = () => reject(new Error('Invalid image file'));
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  promptVisibleName() {
    const value = window.prompt('Escribe el nombre visible que quieres mostrar:');
    if (!value) return;
    this.state.user.visibleName = value.trim();
    this.persistUser();
    this.showToast('Nombre visible actualizado.', 'success');
    this.render();
  }

  promptPassword() {
    const value = window.prompt('Escribe tu nueva contraseña:');
    if (!value) return;
    this.state.user.password = value.trim();
    this.persistUser();
    this.showToast('Contraseña actualizada.', 'success');
  }

  toggleTheme() {
    const nextTheme = this.state.user.theme === 'dark' ? 'light' : 'dark';
    this.state.user.theme = nextTheme;
    this.applyTheme(nextTheme);
    this.persistUser();
    this.showToast(`Modo ${nextTheme === 'dark' ? 'oscuro' : 'claro'} activado.`, 'info');
    this.render();
  }

  applyTheme(theme) {
    document.body.dataset.theme = theme;
    if (this.state.user) this.state.user.theme = theme;
  }

  logout() {
    clearCurrentUser();
    this.state.user = null;
    this.state.currentView = 'home';
    this.state.selectedCourse = null;
    this.state.selectedCategory = null;
    this.state.selectedTopic = null;
    this.state.selectedExerciseIndex = null;
    this.state.lastQuizResult = null;
    this.state.lastExerciseResult = null;
    this.showAuth();
    this.showToast('Sesión cerrada correctamente.', 'info');
  }

  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    this.elements.notifications.appendChild(toast);
    window.setTimeout(() => toast.remove(), 2400);
  }
}
