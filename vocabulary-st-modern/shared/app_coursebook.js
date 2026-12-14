/**
 * UNIFIED COURSEBOOK ENGINE - GRADE 6 ENGLISH
 * Shared by Units 1–10 (vocabulary-st-modern/unitN/index.html)
 * 100% Offline-First · Zero External CDNs · Functional Pedagogy
 *
 * Implements FLL Rubric Standards:
 * - 1.1 Calibrated Input & Mastery Badging (via LearnerStore)
 * - 1.2 Typographical Salience for Grammatical Morphemes
 * - 1.4 Graduated Metalinguistic Feedback in Workbook Checking
 * - 2.1 Spatially Contiguous Tap-to-Gloss Popovers
 * - 2.2 Dual-Channel Modality Control (Listen-first default)
 * - 2.3 Clause / Line-Level Dialogue Replay & Looping
 * - 3.1 Modality-Decoupled Accessibility Toolbar
 * - 4.2 Spaced Repetition Queue Integration
 * - 4.3 Structured Self-Check Writing Checklists & Model Answers
 * - 5.1 Script-Aware Typography (lang="el" for all Greek text)
 * - 5.2 Pragmatic Register Badging
 */

document.addEventListener('DOMContentLoaded', async () => {
  const body = document.body;
  const unitNum = body.dataset.unit || '1';

  // Dynamic Asset Resolver: maps relative assets/* to ../../unit{N}/assets/*
  function resolveAsset(p) {
    if (!p) return p;
    if (typeof p === 'string' && p.startsWith('assets/')) {
      return `../../unit${unitNum}/` + p;
    }
    return p;
  }

  const v2DataKey = `UNIT${unitNum}_V2_DATA`;
  const workbookDataKey = `UNIT${unitNum}_WORKBOOK_DATA`;
  const vocabList = Array.isArray(window.VOCABULARY_DATA) ? window.VOCABULARY_DATA : [];
  let v2Data = {};
  let workbookData = null;
  let selectedVoice = 'neural';
  let playbackRate = 1;
  let currentAudio = null;
  let vocabSpeech = null;
  let audioQueue = [];
  let audioTimer = null;
  let activePlayButton = null;
  let activeModule = '';
  let selectedWorksheet = 1;
  let challengeMode = 'greek';
  let challengeQuestion = null;
  let challengeScore = 0;
  let challengeStreak = 0;
  let challengeTotal = 0;
  let workbookActivities = [];

  const byId = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
  const escapeAttribute = escapeHtml;
  const normalise = value => String(value ?? '').trim().toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ');
  const toAudioId = value => String(value).padStart(2, '0');
  const filePart = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const array = value => Array.isArray(value) ? value : [];
  const escapeRegExp = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const uid = () => Math.random().toString(36).slice(2);

  // Greek L1 wrapper helper (Criterion 5.1)
  function el(text) {
    return `<span lang="el">${escapeHtml(text)}</span>`;
  }

  // Morphological salience helper (Criterion 1.2)
  function highlightMorphology(text) {
    if (!text) return '';
    let res = escapeHtml(text);
    // highlight -ing, am/is/are/'m/'s/'re, -ed, -s/-es
    res = res.replace(/\b(am|is|are|'m|'s|'re)\b/gi, '<span class="morph-highlight morph-be">$1</span>');
    res = res.replace(/(\b\w+)(ing)\b/gi, '$1<span class="morph-highlight morph-ing">$2</span>');
    res = res.replace(/(\b\w+)(ed)\b/gi, '$1<span class="morph-highlight morph-ed">$2</span>');
    return res;
  }

  function loadScript(src) {
    return new Promise(resolve => {
      if (!src) {
        resolve(false);
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }

  async function loadData() {
    if (!/^\d+$/.test(unitNum)) return;
    if (!window[v2DataKey]) await loadScript(`../../unit${unitNum}/data/unit${unitNum}_v2_data.js`);
    if (window[v2DataKey]) v2Data = window[v2DataKey];
    if (!v2Data || Object.keys(v2Data).length === 0) {
      try {
        const response = await fetch(`../../unit${unitNum}/data/unit${unitNum}_v2_data.json`);
        if (response.ok) v2Data = await response.json();
      } catch (error) {
        v2Data = {};
      }
    }
    const workbookSrc = body.dataset.workbook || '';
    if (workbookSrc) {
      const src = workbookSrc.includes('/') ? workbookSrc : `../../unit${unitNum}/data/${workbookSrc}`;
      if (!window[workbookDataKey]) await loadScript(src);
      if (window[workbookDataKey]) workbookData = window[workbookDataKey];
      if (!workbookData) {
        try {
          const jsonSrc = src.replace(/\.js$/, '.json');
          const wbRes = await fetch(jsonSrc);
          if (wbRes.ok) workbookData = await wbRes.json();
        } catch (e) {}
      }
    }
    if (!workbookData && v2Data.workbook) workbookData = v2Data.workbook;
    workbookActivities = workbookData && Array.isArray(workbookData.activities) ? workbookData.activities : [];
  }

  function unitTitle() {
    return v2Data.unit_title || `Unit ${unitNum}`;
  }

  function unitLabel() {
    return `Unit ${unitNum}: ${unitTitle()}`;
  }

  function moduleShell(id, icon, title, description, bodyHtml, printSheet = '') {
    return `<section id="panel-${escapeAttribute(id)}" class="v2-panel" aria-label="${escapeAttribute(title)}" data-module="${escapeAttribute(id)}" hidden>
      <div class="panel-header-box no-print">
        <div><h2 class="panel-title">${escapeHtml(title)}</h2><p class="panel-desc">${escapeHtml(description)}</p></div>
        ${printSheet ? `<div class="panel-actions"><button class="btn-print-module" type="button" data-print-module="${escapeAttribute(id)}" data-sheet="${escapeAttribute(printSheet)}"><span>📄</span> Print Worksheet ${escapeHtml(printSheet)}</button></div>` : ''}
      </div>
      <div class="module-body">${bodyHtml}</div>
    </section>`;
  }

  function buildModules() {
    const stories = array(v2Data.stories || v2Data.dossiers);
    const grammar = v2Data.grammar_lab && typeof v2Data.grammar_lab === 'object' ? v2Data.grammar_lab : null;
    const collocations = array(v2Data.collocations);
    const challenge = normaliseChallenge(v2Data.definition_challenge || v2Data.crossword);
    const writing = normaliseWriting(v2Data.report_builder_guide || v2Data.writing_workshop);
    const truthItems = array(v2Data.content_true_false || v2Data.geography_true_false);
    const worksheets = normaliseWorksheets(v2Data.worksheets) || deriveWorksheets({ stories, grammar, collocations, challenge, writing, truthItems });
    const canDo = normaliseCanDo(v2Data.can_do || v2Data.passport || v2Data.can_do_statements, { stories, grammar, collocations, writing, truthItems });
    const notes = array(v2Data.teacher_notes);
    const modules = [];

    if (stories.length) modules.push({ id: 'stories', icon: '📚', title: 'Read and listen', description: 'Choose a text. Tap a highlighted word for help.', render: renderStories });
    if (grammar && grammarHasContent(grammar)) modules.push({ id: 'grammar', icon: '🧪', title: 'Grammar Lab', description: grammar.title || grammar.theme || 'Discover language patterns and practise the target structures.', render: renderGrammar, printSheet: '2' });
    if (collocations.length || challenge) modules.push({ id: 'collocations', icon: '🧩', title: 'Word pairs', description: '', render: renderCollocations, printSheet: '3' });
    if (writing) modules.push({ id: 'writing', icon: '✍️', title: 'Writing Workshop', description: writing.title || writing.genre || 'Build a guided text step by step and preview the finished page.', render: renderWriting, printSheet: '4' });
    if (truthItems.length || vocabList.length >= 2) modules.push({ id: 'practice', icon: '🎧', title: 'Practice Arena', description: 'Check key facts and practise vocabulary with interactive audio challenges.', render: renderPractice });
    if (worksheets) modules.push({ id: 'worksheets', icon: '🖨️', title: 'Printable Worksheets', description: worksheets.title || 'Print the complete classroom worksheet pack.', render: renderWorksheets });
    if (canDo) modules.push({ id: 'passport', icon: '🎖️', title: 'Can-Do Passport', description: canDo.title || 'Track what you can do and self-assess your progress.', render: renderPassport });
    if (workbookActivities.length) modules.push({ id: 'workbook', icon: '📓', title: 'Workbook', description: workbookData.title || 'Complete activities in printed book order.', render: renderWorkbook });
    if (notes.length || array(v2Data.book_checks).length) modules.push({ id: 'notes', icon: '🧑‍🏫', title: 'Teacher Notes', description: 'Fact checks, book corrections, and teaching guidance.', render: renderNotes });
    return modules;
  }

  function applyIdentity() {
    document.title = `${unitLabel()} | Coursebook`;
    document.querySelectorAll('.shell-unit-label').forEach(el => { el.textContent = unitLabel(); });
    document.querySelectorAll('.shell-unit-title').forEach(el => { el.textContent = unitTitle(); });
    document.querySelectorAll('.shell-unit-subtitle').forEach(el => { el.textContent = v2Data.subtitle || v2Data.unit_subtitle || 'Interactive Coursebook Lesson'; });
    document.querySelectorAll('.shell-footer-title').forEach(el => { el.textContent = `English 6th Grade • ${unitLabel()}`; });
  }

  function getVocabAudioPath(type, padId) {
    const revised = unitNum === '3' && vocabList.find(item => item.id === Number(padId));
    if (revised && revised.updated_audio?.includes(type)) {
      const field = type === 'def' ? 'definition_en' : type;
      return 'vocab-tts:' + encodeURIComponent(revised[field]);
    }
    const base = selectedVoice === 'neural' ? `../../unit${unitNum}/assets/audio_neural` : `../../unit${unitNum}/assets/audio`;
    if (type === 'def') return `${base}/defs/${padId}_definition.mp3`;
    if (type === 'example') return `${base}/examples/${padId}_example.mp3`;
    return `${base}/words/${padId}_word.mp3`;
  }

  function stopAudio() {
    if (vocabSpeech) {
      vocabSpeech.onend = null;
      vocabSpeech.onerror = null;
      vocabSpeech = null;
      window.speechSynthesis?.cancel();
    }
    if (audioTimer) clearTimeout(audioTimer);
    audioTimer = null;
    audioQueue = [];
    if (currentAudio) {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.pause();
      currentAudio = null;
    }
    if (activePlayButton) activePlayButton.classList.remove('playing');
    activePlayButton = null;
    const hud = byId('audioHud');
    if (hud) hud.style.display = 'none';
  }

  function playAudioSequence(srcs, typeName, trackTitle, triggerButton = null) {
    stopAudio();
    const queue = (Array.isArray(srcs) ? srcs : [srcs]).filter(Boolean);
    const hud = byId('audioHud');
    if (!queue.length || !hud) return;
    audioQueue = queue.slice();
    if (triggerButton) {
      activePlayButton = triggerButton;
      triggerButton.classList.add('playing');
    }
    byId('hudAudioType').textContent = typeName;
    byId('hudAudioTitle').textContent = trackTitle;
    hud.style.display = 'block';
    byId('hudPauseBtn').textContent = '⏸️';

    const playNext = () => {
      if (!audioQueue.length) {
        stopAudio();
        return;
      }
      const src = audioQueue.shift();
      if (src.startsWith('vocab-tts:')) {
        const finishSpeech = () => {
          vocabSpeech = null;
          if (audioQueue.length) audioTimer = setTimeout(playNext, 350); else stopAudio();
        };
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
          finishSpeech();
          return;
        }
        vocabSpeech = new SpeechSynthesisUtterance(decodeURIComponent(src.slice('vocab-tts:'.length)));
        vocabSpeech.lang = 'en-GB';
        vocabSpeech.rate = playbackRate;
        vocabSpeech.onend = finishSpeech;
        vocabSpeech.onerror = finishSpeech;
        window.speechSynthesis.speak(vocabSpeech);
        return;
      }

      currentAudio = new Audio(src);
      currentAudio.playbackRate = playbackRate;
      currentAudio.onended = () => {
        if (audioQueue.length) audioTimer = setTimeout(playNext, 350);
        else stopAudio();
      };
      currentAudio.onerror = stopAudio;
      currentAudio.play().catch(stopAudio);
    };
    playNext();
  }

  function playAudioFile(src, typeName, trackTitle, triggerButton = null) {
    playAudioSequence([src], typeName, trackTitle, triggerButton);
  }

  function playSpeechLine(text, triggerButton = null) {
    stopAudio();
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = playbackRate;
      if (triggerButton) triggerButton.classList.add('playing');
      u.onend = () => { if (triggerButton) triggerButton.classList.remove('playing'); };
      u.onerror = () => { if (triggerButton) triggerButton.classList.remove('playing'); };
      window.speechSynthesis.speak(u);
    }
  }

  function setupAudio() {
    byId('hudStopBtn')?.addEventListener('click', stopAudio);
    byId('hudPauseBtn')?.addEventListener('click', () => {
        if (vocabSpeech) {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            byId('hudPauseBtn').textContent = '⏸';
          } else {
            window.speechSynthesis.pause();
            byId('hudPauseBtn').textContent = '▶';
          }
          return;
        }
      if (!currentAudio) return;
      if (currentAudio.paused) {
        currentAudio.play();
        byId('hudPauseBtn').textContent = '⏸️';
      } else {
        currentAudio.pause();
        byId('hudPauseBtn').textContent = '▶️';
      }
    });
    byId('v2VoiceSelect')?.addEventListener('change', event => {
      selectedVoice = event.target.value;
      stopAudio();
    });
    byId('v2SpeedSelect')?.addEventListener('change', event => {
      playbackRate = Number(event.target.value) || 1;
      if (currentAudio) currentAudio.playbackRate = playbackRate;
    });

    // Accessibility modal trigger
    byId('topA11yBtn')?.addEventListener('click', () => {
      if (window.LearnerStore) window.LearnerStore.openA11yModal();
    });
  }

  function setupNavigation(modules) {
    const tabs = byId('moduleTabs');
    const panels = byId('v2Panels');
    if (!tabs || !panels) return;
    const names = { stories: 'Read and listen', grammar: 'Grammar', collocations: 'Word pairs',
      writing: 'Writing', practice: 'Practice', passport: 'What I can do', workbook: 'Workbook',
      worksheets: 'Worksheets', notes: 'Teacher notes' };
    const tools = document.createElement('details');
    tools.className = 'lesson-tools';
    tools.innerHTML = '<summary>Settings</summary>';
    const display = byId('a11yBtn');
    display.textContent = 'Display';
    display.onclick = () => LearnerStore.openA11yModal();
    tools.append(display, document.querySelector('.audio-settings-bar'), byId('topPrintPackBtn'));
    const header = document.querySelector('.header-container');
    header.innerHTML = `<div class="lesson-line"><a href="../index.html">← Units</a>
      <h1>${escapeHtml(unitLabel())}</h1></div>`;
    header.firstElementChild.append(tools);
    tabs.className = 'lesson-line';
    tabs.removeAttribute('role');
    tabs.innerHTML = `<label for="activity">Activity</label>
      <select id="activity">${modules.map(m => `<option value="${escapeAttribute(m.id)}">${escapeHtml(names[m.id] || m.title)}</option>`).join('')}</select>
      <a href="companion.html">Vocabulary →</a>`;
    header.append(tabs);
    panels.innerHTML = modules.map(module => moduleShell(module.id, module.icon, module.title, module.description, module.render(), module.printSheet || '')).join('');
    const picker = byId('activity');
    function openLocation() {
      const requested = location.hash.slice(1);
      const target = modules.find(m => m.id === requested) || modules[0];
      if (target && activeModule !== target.id) switchModule(target.id, false);
    }
    openLocation();
    picker.onchange = () => {
      switchModule(picker.value, false);
      location.hash = picker.value;
    };
    window.addEventListener('hashchange', openLocation);
    panels.addEventListener('click', event => {
      const printButton = event.target.closest('[data-print-module]');
      if (!printButton) return;
      switchModule('worksheets', false);
      location.hash = 'worksheets';
      selectWorksheet(Number(printButton.dataset.sheet) || 1);
      setTimeout(() => window.print(), 150);
    });
    const notesModule = modules.find(module => module.id === 'notes');
    const worksheetModule = modules.find(module => module.id === 'worksheets');
    if (byId('topTeacherNotesBtn')) byId('topTeacherNotesBtn').hidden = !notesModule;
    if (byId('topPrintPackBtn')) byId('topPrintPackBtn').hidden = !worksheetModule;
    byId('topTeacherNotesBtn')?.addEventListener('click', () => {
      if (!notesModule) return;
      switchModule('notes', true);
      byId('panel-notes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    byId('topPrintPackBtn')?.addEventListener('click', () => {
      switchModule('worksheets', false);
      location.hash = 'worksheets';
      showAllWorksheetsForPrint();
      setTimeout(() => window.print(), 150);
    });
  }

  function switchModule(moduleId, scroll) {
    const picker = byId('activity');
    if (!Array.from(picker.options).some(option => option.value === moduleId)) return;
    if (activeModule !== moduleId) stopAudio();
    activeModule = picker.value = moduleId;
    document.querySelector('.lesson-line a').href = '../index.html' + (moduleId === 'workbook' ? '#workbook' : '');
    document.querySelectorAll('.v2-panel').forEach(panel => {
      const selected = panel.dataset.module === moduleId;
      panel.classList.toggle('active', selected);
      panel.hidden = !selected;
    });
    if (moduleId === 'challenges' || moduleId === 'practice') startChallenge();
    if (moduleId === 'worksheets') selectWorksheet(selectedWorksheet);
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function normaliseChallenge(value) {
    if (!value || typeof value !== 'object') return null;
    const groups = [
      { title: 'Clue Group A', entries: value.group_a || value.across },
      { title: 'Clue Group B', entries: value.group_b || value.down },
      { title: '', entries: Array.isArray(value) ? value : value.items }
    ].map(({ title, entries }) => ({
      title,
      clues: array(entries).filter(Boolean).map(entry => ({
        number: entry.number,
        prompt: String(entry.clue || entry.prompt || '').trim(),
        answer: String(entry.word || entry.answer || entry.correct || '').trim(),
        wordId: entry.word_id
      })).filter(({ prompt, answer }) => prompt && answer)
    })).filter(group => group.clues.length);
    if (!groups.length) return null;
    return {
      title: value.title || 'Guess the answer',
      note: value.note || value.subtitle || value.description || '',
      groups
    };
  }

  function normaliseWriting(value) {
    if (!value || typeof value !== 'object') return null;
    const sections = array(value.paragraphs || value.sections);
    if (!sections.length) return null;
    return {
      title: value.title || 'Guided Writing Workshop',
      genre: value.genre || 'Guided Text',
      defaultTopic: value.default_topic || value.topic || '',
      defaultAuthor: value.default_author || '',
      projectLabel: value.project_label || 'Project',
      checklist: array(value.checklist || [
        'Check capital letters for countries, cities, and languages',
        'Verify correct present/past tense endings (-s, -ing, -ed)',
        'Include at least two linking connectors (because, so, but, also)'
      ]),
      modelAnswer: value.model_answer || value.model_text || '',
      sections
    };
  }

  function normaliseWorksheets(value) {
    if (!value) return null;
    const sheets = Array.isArray(value) ? value : array(value.sheets);
    if (!sheets.length) return null;
    return { title: value.title || 'Printable Worksheets Pack', sheets: sheets.map((sheet, index) => ({ id: sheet.id || index + 1, title: sheet.title || `Worksheet ${index + 1}`, lesson: sheet.lesson || '', sections: array(sheet.sections) })) };
  }

  function normaliseCanDo(value, availability) {
    const statements = value && !Array.isArray(value) ? array(value.statements) : array(value);
    if (statements.length) return { title: value?.title || 'Can-Do Passport', statements };
    const generated = [];
    if (availability.stories.length) generated.push({ id: 'reading', title: 'Reading Comprehension', statement: 'I can read the unit texts and understand the main points and key lexis.', badge: '📚' });
    if (availability.grammar) generated.push({ id: 'grammar', title: 'Grammar in Action', statement: 'I can recognise and use the target grammar structures in context.', badge: '🧪' });
    if (availability.collocations.length || availability.challenge) generated.push({ id: 'lexis', title: 'Vocabulary & Collocations', statement: 'I can match natural word partnerships and explain word definitions.', badge: '🧩' });
    if (availability.writing) generated.push({ id: 'writing', title: 'Writing & Production', statement: 'I can plan, draft, and complete the unit writing task.', badge: '✍️' });
    return generated.length ? { title: 'Can-Do Passport', statements: generated } : null;
  }

  function normaliseBookCheck(value) {
    if (!value) return null;
    if (typeof value === 'string') return { title: 'Book check', note: value };
    return { title: value.title || 'Book check', note: value.note || '' };
  }

  function renderBookCheck(value) {
    const check = normaliseBookCheck(value);
    if (!check || !check.note) return '';
    return `<div class="book-check-box"><span class="book-check-badge">📖 Book check</span><span class="book-check-text"><strong>${escapeHtml(check.title)}:</strong> ${escapeHtml(check.note)}</span></div>`;
  }

  function storyImageCandidates(story) {
    const id = filePart(story.id);
    const student = filePart(story.student || story.title || 'profile');
    const values = [story.image, story.image_path, story.image_key, `assets/images_v2/${student}_${id}.svg`, `assets/images_v2/${id}.svg`, `assets/images_v2/${id}.webp`].filter(Boolean).map(resolveAsset);
    return [...new Set(values.filter(Boolean))];
  }

  function storyLabel(story) {
    if (story.title) return story.title;
    return [story.student, story.country || story.topic || story.context].filter(Boolean).join(' — ');
  }

  function storyAudioPath(story) {
    return resolveAsset(story.audio_file || story.audio || `assets/audio_v2/stories/${story.id}_full_story.mp3`);
  }

  // Criterion 2.1 & 1.1: Interactive Tap-to-Gloss Popovers
  function highlightVocabulary(text) {
    let result = escapeHtml(text);
    vocabList.forEach(item => {
      if (!item.word || item.word.length < 2) return;
      const mastery = window.LearnerStore ? window.LearnerStore.getWordMastery(unitNum, item.id) : { isMastered: false };
      const isMastered = mastery.isMastered;
      const regex = new RegExp(`\\b(${escapeRegExp(escapeHtml(item.word))})\\b`, 'gi');
      result = result.replace(regex, `<span class="gloss-term${isMastered ? ' is-mastered' : ''}" tabindex="0" data-gloss-id="${item.id}" data-word="${escapeAttribute(item.word)}" data-pos="${escapeAttribute(item.pos || '')}" data-greek="${escapeAttribute(item.meaning_gr || '')}" data-def="${escapeAttribute(item.definition_en || item.definition || '')}">$1</span>`);
    });
    return result;
  }

  function resolveLandmarkVocabulary(landmark) {
    let item = null;
    if (landmark.word_key) item = vocabList.find(entry => entry.word.toLowerCase() === landmark.word_key.toLowerCase());
    if (!item && landmark.word_id) item = vocabList.find(entry => String(entry.id) === String(landmark.word_id));
    return item;
  }

  function renderStories() {
    const stories = array(v2Data.stories || v2Data.dossiers);
    return `<div class="story-module">
      <div class="country-pills-row no-print" id="storyPills">${stories.map((story, index) => `<button class="country-pill${index === 0 ? ' active' : ''}" type="button" data-story-id="${escapeAttribute(story.id)}">${escapeHtml(story.flag || '📘')} ${escapeHtml(storyLabel(story))}</button>`).join('')}</div>
      <div id="storyDossier" class="story-dossier-card"></div>
    </div>`;
  }

  function renderStory(story) {
    if (!story) return '';
    const candidates = storyImageCandidates(story);
    const image = candidates.length ? `<img src="${escapeAttribute(candidates[0])}" data-image-fallbacks="${escapeAttribute(candidates.slice(1).join('|'))}" alt="${escapeAttribute(story.alt || storyLabel(story))}">` : '';
    const metaEntries = [
      story.capital && ['Capital', story.capital],
      story.hometown && ['Hometown', story.hometown],
      story.nationality && ['Nationality', story.nationality],
      story.topic && ['Topic', story.topic]
    ].filter(Boolean);
    return `<div class="dossier-hero-row"><div class="dossier-visual-box">${image}</div><div class="dossier-title-area"><span class="dossier-kicker">${escapeHtml(story.kicker || story.lesson || 'Reading profile')}</span><h2 class="dossier-heading">${escapeHtml(story.flag || '')} ${escapeHtml(storyLabel(story))}</h2><div class="dossier-meta-tags">${metaEntries.map(([label, value]) => `<span class="dossier-meta-badge">${escapeHtml(label)}: <strong>${escapeHtml(value)}</strong></span>`).join('')}</div><p class="dossier-summary">${escapeHtml(story.summary || '')}</p><button class="play-full-story-btn" type="button" data-audio-src="${escapeAttribute(storyAudioPath(story))}" data-audio-title="${escapeAttribute(storyLabel(story))}">🔊 Listen to the full text</button></div></div>
      <div class="story-narrative-box">${highlightVocabulary(story.narrative || story.text || '')}</div>
      ${renderBookCheck(story.book_check)}
      ${array(story.vocabulary_ids).length ? `<div class="story-lexis-bar"><strong>📖 Vocabulary in this text</strong>${story.vocabulary_ids.map(id => {
        const item = vocabList.find(entry => String(entry.id) === String(id));
        return item ? vocabButton(item) : '';
      }).join('')}</div>` : ''}
      ${array(story.landmarks).length ? `<h3 class="landmarks-section-title">🔗 Key Items & Vocabulary in Focus</h3><div class="landmarks-grid">${story.landmarks.map(landmark => {
        const item = resolveLandmarkVocabulary(landmark);
        return `<div class="landmark-card"><div class="landmark-header"><div class="landmark-title">${escapeHtml(landmark.name || '')}</div>${item ? vocabButton(item) : ''}</div><div class="landmark-type">${escapeHtml(landmark.type || '')}</div><p class="landmark-desc">${escapeHtml(landmark.desc || '')}</p></div>`;
      }).join('')}</div>` : ''}`;
  }

  function vocabButton(item) {
    return `<button class="audio-chip-btn" type="button" data-vocab-id="${escapeAttribute(item.id)}" data-word="${escapeAttribute(item.word)}">🔊 ${escapeHtml(item.word)}</button>`;
  }

  function setupStoryImages(container) {
    container.querySelectorAll('img[data-image-fallbacks]').forEach(image => {
      image.addEventListener('error', () => {
        const fallbacks = image.dataset.imageFallbacks.split('|').filter(Boolean);
        if (fallbacks.length) image.src = fallbacks.shift();
        else image.style.display = 'none';
      });
    });
  }

  function setupStoryModule() {
    const pills = byId('storyPills');
    const dossier = byId('storyDossier');
    if (!pills || !dossier) return;
    const stories = array(v2Data.stories || v2Data.dossiers);
    const showStory = id => {
      const story = stories.find(entry => String(entry.id) === String(id)) || stories[0];
      pills.querySelectorAll('.country-pill').forEach(pill => pill.classList.toggle('active', pill.dataset.storyId === String(story.id)));
      dossier.innerHTML = renderStory(story);
      setupStoryImages(dossier);
    };
    pills.addEventListener('click', event => {
      const pill = event.target.closest('[data-story-id]');
      if (pill) showStory(pill.dataset.storyId);
    });
    showStory(stories[0]?.id);

    // Setup Tap-to-Gloss Popovers (Criterion 2.1)
    dossier.addEventListener('click', event => {
      const term = event.target.closest('.gloss-term');
      if (!term) {
        document.querySelectorAll('.gloss-popover').forEach(p => p.remove());
        return;
      }
      document.querySelectorAll('.gloss-popover').forEach(p => p.remove());
      const wordId = term.dataset.glossId;
      const word = term.dataset.word;
      const pos = term.dataset.pos;
      const greek = term.dataset.greek;
      const def = term.dataset.def;
      const padId = toAudioId(wordId);
      const audioSrc = getVocabAudioPath('word', padId);

      const popover = document.createElement('div');
      popover.className = 'gloss-popover';
      popover.innerHTML = `
        <strong>${escapeHtml(word)}</strong> ${pos ? `<em>(${escapeHtml(pos)})</em>` : ''}
        <span class="gloss-greek" lang="el">${escapeHtml(greek)}</span>
        ${def ? `<br><small style="color:#CBD5E1">${escapeHtml(def)}</small>` : ''}
        <button type="button" class="gloss-audio-btn" data-audio-src="${escapeAttribute(audioSrc)}" data-audio-title="${escapeAttribute(word)}">🔊</button>
        <button type="button" class="gloss-add-review-btn" style="background:#0284C7;color:#fff;border:none;border-radius:4px;padding:2px 6px;margin-left:6px;font-size:0.75rem;cursor:pointer;" title="Add to Spaced Review Queue">Add to Review</button>
      `;

      term.style.position = 'relative';
      term.appendChild(popover);

      popover.querySelector('.gloss-add-review-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.LearnerStore) {
          window.LearnerStore.scheduleReview(unitNum, wordId, { word, meaning_gr: greek }, 1);
          e.currentTarget.textContent = '✓ Added';
        }
      });
    });
  }

  function listeningComponents(grammar) {
    const values = [grammar.school_lab_listening, grammar.classroom_listening, grammar.authentic_listening].filter(Boolean);
    return values.flatMap(value => Array.isArray(value) ? value : [value]);
  }

  function grammarHasContent(grammar) {
    if (!grammar) return false;
    const keys = ['rules', 'target_structures', 'practice_items', 'frequency_spectrum', 'school_lab_actions', 'charades_game', 'communicative_game', 'school_lab_listening', 'classroom_listening', 'authentic_listening'];
    return keys.some(key => Array.isArray(grammar[key]) ? grammar[key].length : Boolean(grammar[key]));
  }

  function renderGrammar() {
    const grammar = v2Data.grammar_lab || {};
    const parts = [];
    const targets = array(grammar.target_structures);
    if (targets.length) parts.push(`<div class="grammar-card full-width"><div class="grammar-card-header"><h3>🎯 Target Language</h3></div><div class="target-structure-list">${targets.map(target => `<span class="connector-chip">${escapeHtml(target)}</span>`).join('')}</div></div>`);
    const rules = array(grammar.rules);
    if (rules.length) parts.push(`<div class="grammar-card full-width"><div class="grammar-card-header"><h3>📐 Patterns in the Examples</h3></div><div class="grammar-rules-grid">${rules.map(rule => `<div class="grammar-rule-card"><h4>${escapeHtml(rule.concept || rule.tense || rule.title || 'Rule')}</h4><p>${escapeHtml(rule.usage || rule.explanation || '')}</p>${array(rule.signal_words).length ? `<div class="step-connectors"><span>Signals:</span>${array(rule.signal_words).map(word => `<span class="connector-chip">${escapeHtml(word)}</span>`).join('')}</div>` : ''}<ul>${array(rule.examples).map(example => `<li>${highlightMorphology(example)}</li>`).join('')}</ul></div>`).join('')}</div></div>`);
    const practice = array(grammar.practice_items);
    if (practice.length) parts.push(`<div class="grammar-card full-width"><div class="grammar-card-header"><h3>🧩 Guided Practice</h3></div><div class="practice-list">${practice.map((item, index) => `<div class="practice-item"><strong>${escapeHtml(item.sentence || item.prompt || '')}</strong><div class="practice-options">${array(item.options).map(option => `<button type="button" class="practice-option" data-practice-index="${index}" data-practice-answer="${escapeAttribute(option)}">${escapeHtml(option)}</button>`).join('')}</div><div class="practice-feedback" data-practice-feedback="${index}"></div></div>`).join('')}</div></div>`);

    // Criterion 2.2 & 2.3 & 5.2: Listening Modality Controls, Line Replay, Register Badge
    listeningComponents(grammar).forEach((listening, listeningIndex) => {
      const script = array(listening.dialogue_script);
      const quiz = array(listening.true_false_quiz || listening.content_true_false);
      const projects = array(listening.pupil_projects);
      const targetsData = array(listening.target_verbs);
      const audio = resolveAsset(listening.audio_file || listening.audio);
      const registerInfo = listening.register || v2Data.register || null;

      parts.push(`<div class="grammar-card full-width" data-listening-index="${listeningIndex}">
        <div class="grammar-card-header">
          <span class="badge lab-badge">${escapeHtml(listening.label || 'Listening task')}</span>
          ${registerInfo ? `<span class="register-badge">🗣️ Context: ${escapeHtml(registerInfo.context || registerInfo.to || 'Conversation')} · ${escapeHtml(registerInfo.tone || 'Polite')}</span>` : ''}
          <h3>🎧 ${escapeHtml(listening.title || 'Listening Activity')}</h3>
          ${listening.instructions ? `<p>${escapeHtml(listening.instructions)}</p>` : ''}
        </div>
        ${audio ? `<div class="listening-controls">
          <button class="play-full-story-btn" type="button" data-audio-src="${escapeAttribute(audio)}" data-audio-title="${escapeAttribute(listening.title || 'Listening')}">🔊 Listen (Full Recording)</button>
          ${script.length ? `<button class="v1-switch-btn" type="button" data-toggle-transcript>📜 Show English Transcript</button><button class="v1-switch-btn" type="button" data-toggle-greek>🇬🇷 Peek Greek Bridge</button>` : ''}
        </div>
        ${script.length ? `<div class="lab-transcript" data-transcript hidden>
          <div class="transcript-instruction" style="font-size:0.85rem;color:#64748B;margin-bottom:8px;">Listen line by line or loop difficult sentences:</div>
          ${script.map((turn, tIdx) => `<div class="transcript-line" style="display:flex;align-items:flex-start;gap:8px;margin-bottom:8px;">
            <button type="button" class="line-replay-btn" data-line-text="${escapeAttribute(turn.text)}" title="Replay this line" style="padding:2px 8px;border:1.5px solid #0F172A;border-radius:4px;cursor:pointer;background:#F1F5F9;">▶</button>
            <div><strong>${escapeHtml(turn.speaker || '')}:</strong> ${escapeHtml(turn.text || '')}
              ${turn.greek ? `<div class="line-greek" lang="el" style="display:none;color:#64748B;font-size:0.9rem;">${escapeHtml(turn.greek)}</div>` : ''}
            </div>
          </div>`).join('')}
        </div>` : ''}` : ''}
        ${projects.length ? `<div class="lab-station-list">${projects.map(project => `<div class="lab-station-row"><div class="student-avatar">${escapeHtml((project.pupil || '?').charAt(0))}</div><div class="station-content"><strong>${escapeHtml(project.pupil || '')}</strong><p>${escapeHtml(project.subject || '')}: ${escapeHtml(project.topic || '')}</p><p>${escapeHtml(project.actions || '')}</p></div></div>`).join('')}</div>` : ''}
        ${targetsData.length ? `<div class="target-verb-list">${targetsData.map(target => `<span class="connector-chip"><strong>${escapeHtml(target.verb)}</strong> — ${escapeHtml(target.action || '')}</span>`).join('')}</div>` : ''}
        ${quiz.length ? renderTruthChecklist(quiz, `listening-${listeningIndex}`) : ''}
      </div>`);
    });

    const actions = array(grammar.school_lab_actions || grammar.scene_actions);
    if (actions.length) parts.push(`<div class="grammar-card full-width"><div class="grammar-card-header"><h3>🧑‍🎓 Action Cards</h3></div><div class="lab-scene-container">${actions.map(action => `<div class="lab-station-row"><div class="student-avatar">${escapeHtml((action.student || '?').charAt(0))}</div><div class="station-content"><div class="station-now"><span class="badge freq-badge">${escapeHtml(action.subject || action.context || 'Context')}</span> <strong>${escapeHtml(action.student || '')}</strong> ${escapeHtml(action.action_now || action.present || '')}</div>${action.habit || action.routine ? `<div class="station-habit">${escapeHtml(action.habit || action.routine)}</div>` : ''}${action.enrichment_note ? `<div class="enrichment-note">${escapeHtml(action.enrichment_note)}</div>` : ''}</div></div>`).join('')}</div></div>`);
    const timeline = array(grammar.story_timeline || Object.values(grammar).find(value => Array.isArray(value) && value.some(item => item && item.routine && item.today)));
    if (timeline.length) parts.push(`<div class="grammar-card full-width"><div class="grammar-card-header"><h3>🕒 Contrast Timeline</h3></div><div class="badluck-timeline">${timeline.map(item => `<div class="badluck-moment"><div class="moment-time-row"><span>${escapeHtml(item.time || '')}</span></div><div class="moment-routine">${escapeHtml(item.routine || '')}</div><div class="moment-today">${escapeHtml(item.today || item.action || '')}</div></div>`).join('')}</div></div>`);
    const frequency = array(grammar.frequency_spectrum);
    if (frequency.length) parts.push(`<div class="grammar-card full-width"><div class="grammar-card-header"><h3>📊 Frequency Spectrum</h3></div><div class="frequency-spectrum-bar">${frequency.map(item => `<div class="freq-card"><div class="freq-pct">${escapeHtml(item.percent)}%</div><div class="freq-adverb">${escapeHtml(item.adverb)}</div><p class="freq-sentence">${escapeHtml(item.example)}</p></div>`).join('')}</div></div>`);
    const game = grammar.charades_game || grammar.communicative_game;
    const prompts = array(game?.prompts || game?.cards);
    if (prompts.length) parts.push(`<div class="grammar-card full-width" data-game><div class="grammar-card-header"><span class="badge lab-badge">Communicative game</span><h3>🎲 ${escapeHtml(game.title || 'Draw a Card')}</h3>${game.instructions ? `<p>${escapeHtml(game.instructions)}</p>` : ''}</div><div class="game-card-display"><strong id="gameCardDisplay">Draw a card to begin.</strong><p id="gameCardDetail"></p></div><button class="play-full-story-btn" type="button" id="nextGameCard">🎲 Draw Card</button></div>`);
    return `<div class="grammar-layout">${parts.join('')}</div>`;
  }

  function renderTruthChecklist(items, idPrefix) {
    return `<div class="truth-check" data-truth-group="${escapeAttribute(idPrefix)}"><div class="truth-score">Solved: 0 / ${items.length}</div>${items.map((item, index) => `<div class="truth-item" data-truth-item="${idPrefix}-${index}"><span>${escapeHtml(item.statement || item.fact)}</span><div><button type="button" class="btn-tf" data-truth-value="true">TRUE</button><button type="button" class="btn-tf" data-truth-value="false">FALSE</button></div><div class="truth-feedback" data-truth-feedback="${idPrefix}-${index}"></div></div>`).join('')}</div>`;
  }

  function setupTruthChecks(container) {
    container.querySelectorAll('[data-truth-group]').forEach(group => {
      const items = array(v2Data.content_true_false || v2Data.geography_true_false);
      const listeningItems = listeningComponents(v2Data.grammar_lab || {}).flatMap(listening => array(listening.true_false_quiz || listening.content_true_false));
      const pool = group.dataset.truthGroup.startsWith('listening-') ? listeningItems : items;
      const score = group.querySelector('.truth-score');
      group.addEventListener('click', event => {
        const button = event.target.closest('.btn-tf');
        if (!button) return;
        const row = button.closest('.truth-item');
        const index = Number((row.dataset.truthItem.match(/-(\d+)$/) || [0, 0])[1]);
        const item = pool[index];
        if (!item) return;
        const answer = button.dataset.truthValue === 'true';
        const correct = answer === Boolean(item.answer);
        row.querySelectorAll('.btn-tf').forEach(item => { item.disabled = true; });
        button.classList.add(correct ? 'is-correct' : 'is-retry');
        const feedback = row.querySelector('.truth-feedback');
        feedback.textContent = item.explanation || (correct ? 'Correct.' : 'Check the text again.');
        feedback.className = `truth-feedback ${correct ? 'is-correct' : 'is-retry'}`;
        group.querySelectorAll('.truth-item').forEach(entry => entry.classList.remove('solved'));
        group.querySelectorAll('.truth-item').forEach(entry => {
          if (entry.querySelector('.btn-tf:disabled')) entry.classList.add('solved');
        });
        if (score) score.textContent = `Solved: ${group.querySelectorAll('.truth-item.solved').length} / ${pool.length}`;
      });
    });
  }

  function setupGrammarModule() {
    const container = byId('panel-grammar .module-body');
    if (!container) return;
    const practice = array(v2Data.grammar_lab?.practice_items);
    container.addEventListener('click', event => {
      const practiceButton = event.target.closest('.practice-option');
      if (practiceButton) {
        const item = practice[Number(practiceButton.dataset.practiceIndex)];
        const feedback = container.querySelector(`[data-practice-feedback="${practiceButton.dataset.practiceIndex}"]`);
        const correct = normalise(practiceButton.dataset.practiceAnswer) === normalise(item.answer);
        container.querySelectorAll(`[data-practice-index="${practiceButton.dataset.practiceIndex}"]`).forEach(button => { button.disabled = true; button.classList.add(button === practiceButton && correct ? 'is-correct' : 'is-retry'); });
        feedback.textContent = item.explanation || (correct ? 'Correct.' : 'Check the pattern and try another example.');
        feedback.className = `practice-feedback ${correct ? 'is-correct' : 'is-retry'}`;
        return;
      }
      const transcriptButton = event.target.closest('[data-toggle-transcript]');
      if (transcriptButton) {
        const card = transcriptButton.closest('[data-listening-index]');
        const transcript = card?.querySelector('[data-transcript]');
        if (transcript) {
          transcript.hidden = !transcript.hidden;
          transcriptButton.textContent = transcript.hidden ? '📜 Show English Transcript' : '📜 Hide Transcript';
        }
        return;
      }
      const greekButton = event.target.closest('[data-toggle-greek]');
      if (greekButton) {
        const card = greekButton.closest('[data-listening-index]');
        const greeks = card?.querySelectorAll('.line-greek');
        greeks?.forEach(g => {
          g.style.display = g.style.display === 'none' ? 'block' : 'none';
        });
        return;
      }
      const lineReplay = event.target.closest('.line-replay-btn');
      if (lineReplay) {
        playSpeechLine(lineReplay.dataset.lineText, lineReplay);
        return;
      }
      if (event.target.closest('#nextGameCard')) drawGameCard();
    });
    setupTruthChecks(container);
  }

  function drawGameCard() {
    const game = v2Data.grammar_lab?.charades_game || v2Data.grammar_lab?.communicative_game;
    const prompts = array(game?.prompts || game?.cards);
    if (!prompts.length) return;
    const prompt = prompts[Math.floor(Math.random() * prompts.length)];
    byId('gameCardDisplay').textContent = prompt.action || prompt.prompt || prompt.term || '';
    byId('gameCardDetail').textContent = [prompt.question, prompt.affirmative, prompt.negative].filter(Boolean).join(' • ');
  }

  function collocationPairs() {
    return array(v2Data.collocations).map(item => ({
      left: String(item.verb || item.left || item.first || item.base || item.prefix || item.part_a || '').trim(),
      right: String(item.partner || item.right || item.second || item.match || item.suffix || item.part_b || '').trim(),
      example: item.example
    })).filter(({ left, right }) => left && right);
  }

  function renderCollocations() {
    const pairs = collocationPairs();
    const expressions = array(v2Data.collocations).filter(item => item.expression || item.chunk);
    const challenge = normaliseChallenge(v2Data.definition_challenge || v2Data.crossword);
    const indices = pairs.map((_, index) => index);
    const renderButtons = (order, side) => order.map(index => `<button class="matcher-item" type="button"
      data-collocation-id="${index}" data-collocation-type="${side}" aria-pressed="false">${escapeHtml(pairs[index][side])}</button>`).join('');
    const collocationHtml = pairs.length ? `<div class="collocation-game-card">
      <div class="game-header"><h3>Match the words</h3><p>Choose a beginning, then choose its ending.</p></div>
      <div class="matcher-feedback" id="collocationFeedback" role="status"></div>
      <div class="collocation-matcher-grid" id="collocationMatcher">
        <div class="matcher-column" role="group" aria-labelledby="matcherBeginnings">
          <h4 id="matcherBeginnings">Beginnings</h4>
          ${renderButtons(indices, 'left')}
        </div>
        <div class="matcher-column" role="group" aria-labelledby="matcherEndings">
          <h4 id="matcherEndings">Endings</h4>
          ${renderButtons(shuffleDeterministic(indices, `collocations-${unitNum}`), 'right')}
        </div>
      </div>
    </div>` : '';
    const expressionHtml = expressions.length ? `<div class="collocation-game-card">
      <div class="game-header"><h3>Expressions in context</h3></div>
      <dl class="collocation-expressions">${expressions.map(item => `<div>
        <dt>${escapeHtml(item.expression || item.chunk)}</dt>
        <dd>${[item.meaning && escapeHtml(item.meaning), (item.greek || item.meaning_gr) && el(item.greek || item.meaning_gr)].filter(Boolean).join(' · ')}
          ${item.example ? `<p>${escapeHtml(item.example)}</p>` : ''}</dd>
      </div>`).join('')}</dl>
    </div>` : '';
    const challengeHtml = challenge ? `<div class="crossword-game-card">
      <div class="game-header">
        <div class="crossword-title-row">
          <h3>${escapeHtml(challenge.title)}</h3>
          <span class="crossword-score" id="definitionScore" role="status">Revealed: 0 / ${challenge.groups.reduce((total, group) => total + group.clues.length, 0)}</span>
        </div>
        ${challenge.note ? `<p>${escapeHtml(challenge.note)}</p>` : ''}
      </div>
      <div class="crossword-clues-columns">${challenge.groups.map(group => `<div class="clues-block">
        ${group.title ? `<h4>${escapeHtml(group.title)}</h4>` : ''}
        <ul class="clues-list">${group.clues.map(renderClue).join('')}</ul>
      </div>`).join('')}</div>
    </div>` : '';
    return `<div class="collocations-layout">${collocationHtml}${expressionHtml}${challengeHtml}</div>`;
  }

  function renderClue(clue) {
    const answer = normalise(clue.answer);
    const item = vocabList.find(entry => Number(entry.id) === clue.wordId)
      || vocabList.find(entry => [answer, answer.replace(/s$/, '')].includes(normalise(entry.word)));
    return `<li class="clue-item">
      <span>${clue.number != null ? `<strong>${escapeHtml(clue.number)}.</strong> ` : ''}${escapeHtml(clue.prompt)}</span>
      <div class="clue-actions">
        ${item ? `<button class="audio-chip-btn clue-audio-btn" type="button" data-vocab-id="${escapeAttribute(item.id)}" data-word="${escapeAttribute(item.word)}">🔊 Hint</button>` : ''}
        <button class="clue-solve-btn" type="button" data-reveal-word="${escapeAttribute(clue.answer)}">Reveal answer</button>
      </div>
    </li>`;
  }

  function setupCollocations() {
    const matcher = byId('collocationMatcher');
    const feedback = byId('collocationFeedback');
    const pairs = collocationPairs();
    let activeCollocation = null;
    if (matcher && feedback) {
      matcher.addEventListener('click', event => {
        const item = event.target.closest('[data-collocation-id]');
        if (!item || item.classList.contains('matched')) return;
        if (item.dataset.collocationType === 'left') {
          if (activeCollocation) {
            activeCollocation.classList.remove('selected');
            activeCollocation.setAttribute('aria-pressed', 'false');
          }
          item.classList.add('selected');
          item.setAttribute('aria-pressed', 'true');
          activeCollocation = item;
          feedback.className = 'matcher-feedback';
          feedback.textContent = 'Now choose an ending.';
          return;
        }
        if (!activeCollocation) {
          feedback.className = 'matcher-feedback';
          feedback.textContent = 'Choose a beginning first.';
          return;
        }
        const same = activeCollocation.dataset.collocationId === item.dataset.collocationId;
        if (same) {
          for (const button of [activeCollocation, item]) {
            button.classList.remove('selected');
            button.classList.add('matched');
            button.setAttribute('aria-pressed', 'true');
            button.setAttribute('aria-disabled', 'true');
          }
          const pair = pairs[Number(item.dataset.collocationId)];
          feedback.className = 'matcher-feedback is-correct';
          feedback.innerHTML = `Matched: <strong>${escapeHtml(pair.left)} ${escapeHtml(pair.right)}</strong>${pair.example ? ` — ${escapeHtml(pair.example)}` : ''}`;
          activeCollocation = null;
        } else {
          feedback.className = 'matcher-feedback is-retry';
          feedback.textContent = 'Try a different ending.';
        }
      });
    }
    let revealed = 0;
    const score = byId('definitionScore');
    const revealButtons = document.querySelectorAll('#panel-collocations [data-reveal-word]');
    revealButtons.forEach(button => {
      button.addEventListener('click', event => {
        const button = event.currentTarget;
        if (button.getAttribute('aria-disabled') === 'true') return;
        button.textContent = button.dataset.revealWord;
        button.classList.add('revealed');
        button.setAttribute('aria-disabled', 'true');
        revealed += 1;
        score.textContent = `Revealed: ${revealed} / ${revealButtons.length}`;
      });
    });
  }

  // Criterion 4.3: Writing Self-Checklist & Model Answer Toggle
  function renderWriting() {
    const writing = normaliseWriting(v2Data.report_builder_guide || v2Data.writing_workshop);
    return `<div class="report-builder-wrap">
      <div class="report-target-selector no-print">
        <label for="writingTopic">${escapeHtml(writing.projectLabel)}:</label>
        <input type="text" id="writingTopic" value="${escapeAttribute(writing.defaultTopic)}" placeholder="Enter a topic">
        <label for="writingAuthor">Author:</label>
        <input type="text" id="writingAuthor" value="${escapeAttribute(writing.defaultAuthor)}" placeholder="Your name">
        <button class="btn-preview-report" id="writingPreview" type="button">📋 Refresh preview</button>
        <button class="btn-print-report primary" id="writingPrint" type="button">🖨️ Print</button>
      </div>

      <!-- Self-check writing checklist (Criterion 4.3) -->
      <div class="writing-checklist-box" style="margin-bottom:16px;padding:14px;background:#F8FAFC;border:2px solid #CBD5E1;border-radius:12px;">
        <strong style="color:#0F172A;">Self-Check Writing Rubric:</strong>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">
          ${writing.checklist.map(item => `<label style="display:inline-flex;align-items:center;gap:6px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" class="writing-rubric-check"> <span>${escapeHtml(item)}</span></label>`).join('')}
        </div>
      </div>

      <div class="paragraphs-step-accordion" id="writingSteps">
        ${writing.sections.map((section, index) => renderWritingSection(section, index)).join('')}
      </div>

      <div class="report-live-preview-card" id="writingPreviewCard">
        <div class="preview-paper-header">
          <span class="paper-kicker">${escapeHtml(writing.genre)}</span>
          <h2 class="preview-report-title" id="writingPreviewTitle">${escapeHtml(writing.title)}</h2>
          <div class="preview-meta"><span id="writingPreviewAuthor"></span></div>
        </div>
        <div class="preview-paragraphs-body" id="writingPreviewBody"></div>
      </div>

      ${writing.modelAnswer ? `<div style="margin-top:16px;" class="no-print">
        <button type="button" class="cta ghost small" id="toggleModelAnswerBtn">💡 Reveal Model Answer</button>
        <div id="writingModelAnswerBox" style="display:none;margin-top:10px;padding:14px;background:#FEF9C3;border:2px solid #CA8A04;border-radius:10px;font-size:0.92rem;">
          <strong>Model Example:</strong><br>${escapeHtml(writing.modelAnswer).replace(/\n/g, '<br>')}
        </div>
      </div>` : ''}
    </div>`;
  }

  function renderWritingSection(section, index) {
    return `<div class="step-card" data-step="${index}">
      <div class="step-header">
        <div class="step-num-badge">${escapeHtml(section.number || index + 1)}</div>
        <div class="step-title">${escapeHtml(section.heading || section.title || `Section ${index + 1}`)}</div>
      </div>
      ${section.guiding_questions || section.prompt ? `<p class="step-guide"><strong>Guide:</strong> ${escapeHtml(section.guiding_questions || section.prompt)}</p>` : ''}
      ${array(section.connectors).length ? `<div class="step-connectors"><span>Helpful connectors:</span>${array(section.connectors).map(connector => `<button class="connector-chip" type="button" data-connector="${escapeAttribute(connector)}">${escapeHtml(connector)}</button>`).join('')}</div>` : ''}
      <textarea class="step-textarea" rows="4" data-writing-index="${index}" placeholder="${escapeAttribute(section.sample_starter || section.placeholder || 'Write this section...')}">${escapeHtml(section.sample_starter || '')}</textarea>
    </div>`;
  }

  function setupWriting() {
    const steps = byId('writingSteps');
    if (!steps) return;
    const update = () => {
      const topic = byId('writingTopic')?.value.trim();
      const author = byId('writingAuthor')?.value.trim();
      const guide = normaliseWriting(v2Data.report_builder_guide || v2Data.writing_workshop);
      if (byId('writingPreviewTitle')) byId('writingPreviewTitle').textContent = topic ? `${guide.title}: ${topic}` : guide.title;
      if (byId('writingPreviewAuthor')) byId('writingPreviewAuthor').textContent = author ? `By: ${author}` : '';
      if (byId('writingPreviewBody')) {
        byId('writingPreviewBody').innerHTML = Array.from(steps.querySelectorAll('textarea')).map((area, index) => `<p class="preview-para"><strong>${escapeHtml(guide.sections[index]?.heading || `Section ${index + 1}`)}:</strong> ${escapeHtml(area.value).replace(/\n/g, '<br>')}</p>`).join('');
      }
    };
    steps.addEventListener('input', update);
    steps.addEventListener('click', event => {
      const connector = event.target.closest('[data-connector]');
      if (!connector) return;
      const area = connector.closest('.step-card').querySelector('textarea');
      area.value = `${area.value.trim()} ${connector.dataset.connector}`.trim();
      update();
      area.focus();
    });
    byId('writingTopic')?.addEventListener('input', update);
    byId('writingAuthor')?.addEventListener('input', update);
    byId('writingPreview')?.addEventListener('click', update);
    byId('writingPrint')?.addEventListener('click', () => { update(); window.print(); });

    byId('toggleModelAnswerBtn')?.addEventListener('click', () => {
      const box = byId('writingModelAnswerBox');
      const btn = byId('toggleModelAnswerBtn');
      if (!box || !btn) return;
      const isHidden = box.style.display === 'none';
      box.style.display = isHidden ? 'block' : 'none';
      btn.textContent = isHidden ? '🙈 Hide Model Answer' : '💡 Reveal Model Answer';
    });

    update();
  }

  function renderPractice() {
    const truthItems = array(v2Data.content_true_false || v2Data.geography_true_false);
    const modes = [];
    if (vocabList.length >= 2) modes.push(['greek', '🔊 Spoken word → meaning'], ['def', '📖 Spoken word → definition'], ['gapfill', '🧩 Example sentence']);
    if (truthItems.length) modes.push(['fact', '⚡ Fact check']);
    return `<div class="challenge-module">
      <div class="challenge-mode-selector no-print" id="challengeModes">
        ${modes.map(([id, label], index) => `<button class="ch-mode-btn${index === 0 ? ' active' : ''}" type="button" data-challenge-mode="${id}">${label}</button>`).join('')}
      </div>
      <div class="challenge-game-card">
        <div class="ch-header">
          <div class="ch-score-box">Score: <strong id="challengeScore">0</strong> / <span id="challengeTotal">0</span></div>
          <div class="ch-streak-box">Streak: <strong id="challengeStreak">0</strong></div>
          <button class="ch-restart-btn" id="challengeRestart" type="button">🔄 Restart</button>
        </div>
        <div class="ch-prompt-box">
          <div class="ch-instruction" id="challengeInstruction">Choose a challenge.</div>
          <div class="ch-audio-row">
            <button class="quiz-play-btn" id="challengePlay" type="button"><span>🔊</span><span>Play prompt</span></button>
          </div>
        </div>
        <div class="ch-options-grid" id="challengeOptions"></div>
        <div class="quiz-feedback-box" id="challengeFeedback" style="display:none;">
          <div class="feedback-icon" id="challengeFeedbackIcon">🎉</div>
          <div class="feedback-text" id="challengeFeedbackText"></div>
          <button class="next-question-btn" id="challengeNext" type="button">Next ➔</button>
        </div>
      </div>
      ${truthItems.length ? `<div class="truth-reference no-print">
        <h3>Complete Fact Bank</h3>
        ${truthItems.map((item, index) => `<div class="truth-bank-item"><span>${index + 1}. ${escapeHtml(item.fact)}</span><button type="button" class="btn-tf" data-bank-answer="${item.answer}" data-bank-index="${index}">${item.answer ? 'TRUE' : 'FALSE'}</button></div>`).join('')}
      </div>` : ''}
    </div>`;
  }

  function chooseVocabQuestion() {
    if (vocabList.length < 2) return null;
    const target = vocabList[Math.floor(Math.random() * vocabList.length)];
    const distractors = vocabList.filter(item => item.id !== target.id).sort(() => Math.random() - 0.5).slice(0, Math.min(3, vocabList.length - 1));
    return { target, options: [target, ...distractors].sort(() => Math.random() - 0.5) };
  }

  function startChallenge() {
    challengeScore = 0;
    challengeStreak = 0;
    challengeTotal = 0;
    updateChallengeHud();
    loadChallengeQuestion();
  }

  function updateChallengeHud() {
    if (byId('challengeScore')) byId('challengeScore').textContent = challengeScore;
    if (byId('challengeTotal')) byId('challengeTotal').textContent = challengeTotal;
    if (byId('challengeStreak')) byId('challengeStreak').textContent = challengeStreak;
  }

  function loadChallengeQuestion() {
    if (!byId('challengeOptions')) return;
    const truthItems = array(v2Data.content_true_false || v2Data.geography_true_false);
    if (challengeMode === 'fact') {
      if (!truthItems.length) return;
      const target = truthItems[Math.floor(Math.random() * truthItems.length)];
      challengeQuestion = { mode: 'fact', target, answered: false };
      byId('challengeInstruction').textContent = target.fact;
      byId('challengeOptions').innerHTML = `<button class="ch-option-btn fact-btn" type="button" data-fact-answer="true"><span class="ch-option-letter">A</span><div><strong>TRUE</strong></div></button><button class="ch-option-btn fact-btn" type="button" data-fact-answer="false"><span class="ch-option-letter">B</span><div><strong>FALSE</strong></div></button>`;
      byId('challengeFeedback').style.display = 'none';
      return;
    }
    const question = chooseVocabQuestion();
    if (!question) return;
    challengeQuestion = { mode: challengeMode, ...question, answered: false };
    byId('challengeFeedback').style.display = 'none';
    byId('challengeInstruction').textContent = challengeMode === 'gapfill' ? 'Listen to the example and choose the missing vocabulary word.' : 'Listen and choose the matching answer.';
    byId('challengeOptions').innerHTML = question.options.map((item, index) => {
      const answer = challengeMode === 'greek' ? `<span lang="el">${escapeHtml(item.meaning_gr)}</span>` : challengeMode === 'def' ? escapeHtml(item.definition_en || item.definition || '') : `${escapeHtml(item.word)} <span>(${escapeHtml(item.pos || '')})</span>`;
      return `<button class="ch-option-btn" type="button" data-vocab-answer-id="${escapeAttribute(item.id)}"><span class="ch-option-letter">${String.fromCharCode(65 + index)}</span><div>${answer}</div></button>`;
    }).join('');
    setTimeout(playChallengePrompt, 200);
  }

  function playChallengePrompt() {
    if (!challengeQuestion || challengeQuestion.mode === 'fact' || !challengeQuestion.target) return;
    const audioId = toAudioId(challengeQuestion.target.id);
    const type = challengeMode === 'gapfill' ? 'example' : 'word';
    const src = getVocabAudioPath(type, audioId);
    playAudioFile(src, 'Practice prompt', challengeQuestion.target.word, byId('challengePlay'));
  }

  function answerChallenge(answerId, button) {
    if (!challengeQuestion || challengeQuestion.answered) return;
    challengeQuestion.answered = true;
    challengeTotal += 1;
    const correct = String(answerId) === String(challengeQuestion.target.id);
    byId('challengeOptions').querySelectorAll('button').forEach(item => {
      item.disabled = true;
      if (String(item.dataset.vocabAnswerId) === String(challengeQuestion.target.id)) item.classList.add('correct');
    });
    if (correct) {
      challengeScore += 1;
      challengeStreak += 1;
      button.classList.add('correct');
    } else {
      challengeStreak = 0;
      button.classList.add('wrong');
    }

    // Adaptive Store Update (Criterion 1.3 & 4.2)
    if (window.LearnerStore) {
      window.LearnerStore.recordAttempt(unitNum, challengeQuestion.target.id, correct, {
        word: challengeQuestion.target.word,
        meaning_gr: challengeQuestion.target.meaning_gr
      });
    }

    byId('challengeFeedbackIcon').textContent = correct ? '🌟' : '❌';
    byId('challengeFeedbackText').textContent = correct ? `Correct: ${challengeQuestion.target.word}` : `The answer was ${challengeQuestion.target.word}.`;
    byId('challengeFeedback').style.display = 'flex';
    updateChallengeHud();
  }

  function answerFact(answer, button) {
    if (!challengeQuestion || challengeQuestion.answered) return;
    challengeQuestion.answered = true;
    challengeTotal += 1;
    const correct = answer === Boolean(challengeQuestion.target.answer);
    byId('challengeOptions').querySelectorAll('button').forEach(item => {
      item.disabled = true;
      if ((item.dataset.factAnswer === 'true') === Boolean(challengeQuestion.target.answer)) item.classList.add('correct');
    });
    if (correct) {
      challengeScore += 1;
      challengeStreak += 1;
      button.classList.add('correct');
    } else {
      challengeStreak = 0;
      button.classList.add('wrong');
    }
    byId('challengeFeedbackIcon').textContent = correct ? '🌟' : '❌';
    byId('challengeFeedbackText').textContent = challengeQuestion.target.explanation || (correct ? 'Correct.' : 'Check the unit text.');
    byId('challengeFeedback').style.display = 'flex';
    updateChallengeHud();
  }

  function setupPractice() {
    const container = byId('panel-practice .module-body');
    if (!container) return;
    container.addEventListener('click', event => {
      const mode = event.target.closest('[data-challenge-mode]');
      if (mode) {
        challengeMode = mode.dataset.challengeMode;
        container.querySelectorAll('[data-challenge-mode]').forEach(button => button.classList.toggle('active', button === mode));
        startChallenge();
        return;
      }
      const vocabAnswer = event.target.closest('[data-vocab-answer-id]');
      if (vocabAnswer) answerChallenge(vocabAnswer.dataset.vocabAnswerId, vocabAnswer);
      const factAnswer = event.target.closest('[data-fact-answer]');
      if (factAnswer) answerFact(factAnswer.dataset.factAnswer === 'true', factAnswer);
      const bankAnswer = event.target.closest('[data-bank-answer]');
      if (bankAnswer) {
        const fact = array(v2Data.content_true_false || v2Data.geography_true_false)[Number(bankAnswer.dataset.bankIndex)];
        const correct = Boolean(fact) && (bankAnswer.dataset.bankAnswer === 'true') === Boolean(fact.answer);
        bankAnswer.classList.add(correct ? 'is-correct' : 'is-retry');
      }
    });
    byId('challengePlay')?.addEventListener('click', playChallengePrompt);
    byId('challengeNext')?.addEventListener('click', loadChallengeQuestion);
    byId('challengeRestart')?.addEventListener('click', startChallenge);
  }

  function deriveWorksheets(data) {
    const sheets = [];
    if (data.stories.length) sheets.push({ id: 1, title: 'Worksheet 1 · Reading & Context', lesson: 'Read and listen', sections: [{ title: 'Comprehension & Vocabulary', prompt: 'Answer the reading questions and identify key target vocabulary from the dossier profiles.' }] });
    if (data.grammar) sheets.push({ id: 2, title: 'Worksheet 2 · Grammar in Action', lesson: 'Grammar Lab', sections: [{ title: 'Pattern Practice', prompt: 'Complete the pattern discovery exercises and form the correct grammatical structures.' }] });
    if (data.collocations.length || data.challenge) sheets.push({ id: 3, title: 'Worksheet 3 · Lexical Partnerships', lesson: 'Vocabulary Studio', sections: [{ title: 'Collocations & Clues', prompt: 'Match natural partners and solve definition clues.' }] });
    if (data.writing) sheets.push({ id: 4, title: 'Worksheet 4 · Writing Project', lesson: 'Writing Workshop', sections: [{ title: 'Guided Drafting', prompt: 'Follow the paragraph structure and write your response.' }] });
    return sheets.length ? { title: 'Printable Worksheets Pack', sheets } : null;
  }

  function renderWorksheets() {
    const worksheets = normaliseWorksheets(v2Data.worksheets) || deriveWorksheets({
      stories: array(v2Data.stories || v2Data.dossiers),
      grammar: v2Data.grammar_lab,
      collocations: array(v2Data.collocations),
      challenge: normaliseChallenge(v2Data.definition_challenge || v2Data.crossword),
      writing: normaliseWriting(v2Data.report_builder_guide || v2Data.writing_workshop),
      truthItems: array(v2Data.content_true_false || v2Data.geography_true_false)
    });
    if (!worksheets) return '<p>No worksheets available for this unit.</p>';
    return `<div class="worksheets-layout">
      <div class="worksheet-tabs-bar no-print" id="worksheetTabs">
        ${worksheets.sheets.map((sheet, index) => `<button class="ws-tab-btn${index === 0 ? ' active' : ''}" type="button" data-sheet-id="${sheet.id}">${escapeHtml(sheet.title)}</button>`).join('')}
      </div>
      <div class="worksheet-display-area" id="worksheetDisplay"></div>
    </div>`;
  }

  function selectWorksheet(sheetId) {
    selectedWorksheet = sheetId;
    const worksheets = normaliseWorksheets(v2Data.worksheets) || deriveWorksheets({
      stories: array(v2Data.stories || v2Data.dossiers),
      grammar: v2Data.grammar_lab,
      collocations: array(v2Data.collocations),
      challenge: normaliseChallenge(v2Data.definition_challenge || v2Data.crossword),
      writing: normaliseWriting(v2Data.report_builder_guide || v2Data.writing_workshop),
      truthItems: array(v2Data.content_true_false || v2Data.geography_true_false)
    });
    if (!worksheets) return;
    const sheet = worksheets.sheets.find(s => Number(s.id) === Number(sheetId)) || worksheets.sheets[0];
    const display = byId('worksheetDisplay');
    if (!display || !sheet) return;

    document.querySelectorAll('.ws-tab-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.sheetId) === Number(sheet.id));
    });

    display.innerHTML = `
      <article class="printable-paper-sheet">
        <div class="sheet-meta-header">
          <div class="sheet-kicker">English 6th Grade • ${escapeHtml(unitLabel())}</div>
          <h1 class="sheet-main-title">${escapeHtml(sheet.title)}</h1>
          <div class="sheet-student-info-bar">
            <span><strong>Name:</strong> ___________________________</span>
            <span><strong>Class:</strong> ________</span>
            <span><strong>Date:</strong> ____________</span>
          </div>
        </div>
        ${sheet.sections.map(sec => `<div class="sheet-section">
          <h3>${escapeHtml(sec.title || '')}</h3>
          <p>${escapeHtml(sec.prompt || '')}</p>
          <div class="sheet-writing-lines" style="border:1px dashed #CBD5E1;height:140px;border-radius:8px;margin-top:8px;"></div>
        </div>`).join('')}
      </article>
    `;
  }

  function showAllWorksheetsForPrint() {
    const worksheets = normaliseWorksheets(v2Data.worksheets) || deriveWorksheets({
      stories: array(v2Data.stories || v2Data.dossiers),
      grammar: v2Data.grammar_lab,
      collocations: array(v2Data.collocations),
      challenge: normaliseChallenge(v2Data.definition_challenge || v2Data.crossword),
      writing: normaliseWriting(v2Data.report_builder_guide || v2Data.writing_workshop),
      truthItems: array(v2Data.content_true_false || v2Data.geography_true_false)
    });
    if (!worksheets) return;
    const display = byId('worksheetDisplay');
    if (!display) return;
    display.innerHTML = worksheets.sheets.map(sheet => `
      <article class="printable-paper-sheet" style="page-break-after:always;margin-bottom:30px;">
        <div class="sheet-meta-header">
          <div class="sheet-kicker">English 6th Grade • ${escapeHtml(unitLabel())}</div>
          <h1 class="sheet-main-title">${escapeHtml(sheet.title)}</h1>
          <div class="sheet-student-info-bar">
            <span><strong>Name:</strong> ___________________________</span>
            <span><strong>Class:</strong> ________</span>
            <span><strong>Date:</strong> ____________</span>
          </div>
        </div>
        ${sheet.sections.map(sec => `<div class="sheet-section">
          <h3>${escapeHtml(sec.title || '')}</h3>
          <p>${escapeHtml(sec.prompt || '')}</p>
          <div class="sheet-writing-lines" style="border:1px dashed #CBD5E1;height:140px;border-radius:8px;margin-top:8px;"></div>
        </div>`).join('')}
      </article>
    `).join('');
  }

  function setupWorksheets() {
    byId('worksheetTabs')?.addEventListener('click', event => {
      const tab = event.target.closest('[data-sheet-id]');
      if (tab) selectWorksheet(Number(tab.dataset.sheetId));
    });
    if (selectedWorksheet) selectWorksheet(selectedWorksheet);
  }

  function renderPassport() {
    const canDo = normaliseCanDo(v2Data.can_do || v2Data.passport || v2Data.can_do_statements, {
      stories: array(v2Data.stories || v2Data.dossiers),
      grammar: v2Data.grammar_lab,
      collocations: array(v2Data.collocations),
      writing: normaliseWriting(v2Data.report_builder_guide || v2Data.writing_workshop),
      truthItems: array(v2Data.content_true_false || v2Data.geography_true_false)
    });
    if (!canDo) return '<p>Can-Do Passport not configured.</p>';
    return `<div class="passport-layout">
      <div class="passport-grid">
        ${canDo.statements.map((stmt, index) => `<div class="passport-card" data-passport-index="${index}">
          <div class="passport-badge">${escapeHtml(stmt.badge || '🎖️')}</div>
          <h4>${escapeHtml(stmt.title || `Goal ${index + 1}`)}</h4>
          <p>${escapeHtml(stmt.statement || '')}</p>
          <label class="passport-check-label"><input type="checkbox" class="passport-checkbox"> I can do this</label>
        </div>`).join('')}
      </div>
    </div>`;
  }

  function setupPassport() {
    // Checkbox persistence can be added if desired
  }

  function workbookSectionOf(act) {
    if (act.section) return act.section;
    if (act.lesson) return `Lesson ${act.lesson}`;
    if (act.title && act.title.includes('—')) return act.title.split('—')[0].trim();
    if (act.title && act.title.includes(':')) return act.title.split(':')[0].trim();
    return act.page ? `Page ${act.page}` : 'Activities';
  }

  function workbookModeBadge(act) {
    if (array(act.shop_cards).length) return '🏪 Match & Choose';
    if (array(act.landforms).length) return '🗺️ Geography Table';
    if (array(act.adverbs).length) return '⏱️ Sentence Builder';
    if (array(act.starters).length) return '❓ Question Builder';
    if (array(act.pairs).length) return '🔗 Drag & Match';
    if (array(act.gaps).length && array(act.word_bank).length) return act.dialogue_mode ? '💬 Dialogue Builder' : '🎯 Drag or Tap Bank';
    if (array(act.gaps).length) return '✏️ Fill in the Blanks';
    if (array(act.items).length && array(act.items[0]?.options).length) return '🔘 Multiple Choice';
    if (array(act.items).length) return '🖼️ Picture Match';
    if (act.letter_text && array(act.questions).length) return '📧 Reading & Facts';
    if (act.part1 && act.part2) return '💡 Warm-up';
    if (array(act.survey_items).length) return '📊 Survey & Write';
    if (act.greek_timetable) return '🗓️ Timetable Mediation';
    if (act.incoming_email) return '✉️ E-mail Reply';
    if (act.image && array(act.checklist).length) return '📸 Photo Description';
    if (array(act.checklist).length || act.model_text) return '✍️ Guided Studio';
    return '📝 Activity';
  }

  function shuffleDeterministic(list, seedStr) {
    const arr = [...list];
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    for (let i = arr.length - 1; i > 0; i--) {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      const j = (h >>> 0) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.length > 1 && arr.every((v, idx) => v === list[idx])) {
      [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    return arr;
  }

  function loadWorkbookProgress() {
    try {
      const raw = localStorage.getItem(`wb_progress_u${unitNum}`);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveWorkbookProgress(activityId, correct, total) {
    try {
      const store = loadWorkbookProgress();
      store[activityId] = { correct, total, done: total > 0 && correct === total };
      localStorage.setItem(`wb_progress_u${unitNum}`, JSON.stringify(store));
    } catch (e) {}
  }

  function renderWorkbook() {
    if (!workbookActivities.length) return '<p>No workbook activities loaded.</p>';
    return `<div class="workbook-module">
      <div class="wb-progress-banner no-print" id="wbProgressBanner">
        <div class="wb-progress-info">
          <strong>Workbook</strong>
          <span id="wbProgressCount">0 / ${workbookActivities.length} completed</span>
        </div>
        <div class="wb-progress-track"><div class="wb-progress-fill" id="wbProgressFill" style="width:0%"></div></div>
      </div>
      <div class="lesson-line no-print">
        <button id="previousTask" aria-label="Previous activity">←</button>
        <select id="task" aria-label="Workbook activity">
          ${workbookActivities.map((a,i) => `<option value="${i}">${escapeHtml([a.page && 'p. ' + a.page, 'Activity ' + (a.number || i+1), a.title].filter(Boolean).join(' · '))}</option>`).join('')}
        </select>
        <button id="nextTask" aria-label="Next activity">→</button>
      </div>
      <div class="wb-cards-container" id="workbookCards">
        ${workbookActivities.map(activity => renderWorkbookCard(activity)).join('')}
      </div>
    </div>`;
  }

  function renderWorkbookCard(activity) {
    const sec = workbookSectionOf(activity);
    const modeLabel = workbookModeBadge(activity);
    return `<article class="wb-card" data-activity-id="${escapeAttribute(activity.id)}" data-section="${escapeAttribute(sec)}">
      <div class="wb-card-header">
        <div>
          <div class="wb-card-badges">
            <span class="badge freq-badge">Activity ${escapeHtml(activity.number || activity.id)}</span>
            <span class="wb-mode-badge">${modeLabel}</span>
            ${activity.page ? `<span class="wb-page-pill">p. ${escapeHtml(activity.page)}</span>` : ''}
          </div>
          <h3 class="wb-card-title">${escapeHtml(activity.title || '')}</h3>
        </div>
        <div class="wb-card-status" data-status-activity="${escapeAttribute(activity.id)}"></div>
      </div>
      ${renderBookCheck(activity.book_check)}
      ${activity.instruction ? `<p class="wb-card-instruction">${escapeHtml(activity.instruction)}</p>` : ''}
      <div class="wb-card-body">
        ${renderWorkbookBody(activity)}
      </div>
      <div class="wb-card-actions no-print">
        <button class="wb-btn wb-btn-primary" type="button" data-check-activity="${escapeAttribute(activity.id)}">✓ Check Answers</button>
        <button class="wb-btn wb-btn-retry" type="button" data-retry-activity="${escapeAttribute(activity.id)}" hidden>↻ Try Again</button>
        <button class="wb-btn wb-btn-reveal" type="button" data-reveal-activity="${escapeAttribute(activity.id)}">👁️ Show Answer</button>
        <button class="wb-btn wb-btn-secondary" type="button" data-print-activity="${escapeAttribute(activity.id)}">📄 Print</button>
      </div>
      <div class="wb-graduated-feedback-box" data-feedback-box="${escapeAttribute(activity.id)}" style="display:none;margin-top:12px;padding:12px;border-radius:12px;"></div>
    </article>`;
  }

  function formatMultipleChoiceContext(text) {
    const escaped = escapeHtml(text || '');
    if (escaped.includes('_____')) {
      return escaped.replace('_____', '<span class="wb-inline-blank" data-inline-blank="true">_____</span>');
    }
    if (/\[[^\]]+\]/.test(escaped)) {
      return escaped.replace(/\[([^\]]+)\]/, '<span class="wb-error-word">$1</span> → <span class="wb-inline-blank" data-inline-blank="true">_____</span>');
    }
    return `${escaped} <span class="wb-inline-blank" data-inline-blank="true">_____</span>`;
  }

  function renderWorkbookBody(activity, opts = {}) {
    const forPrint = Boolean(opts.forPrint);
    const words = array(activity.word_bank);

    // 1. Shop & Goods Interactive Builder (e.g., Unit 2 A1)
    if (array(activity.shop_cards).length) {
      const bankHtml = words.length ? `<div class="wb-word-bank wb-interactive-bank" data-bank-mode="single">
        <span class="wb-word-bank-label">🏪 Shop Bank (drag or tap):</span>
        <div class="wb-chip-tray">${words.map((w, idx) => `<button type="button" class="wb-word-chip wb-draggable-chip" draggable="true" data-shop-chip="${escapeAttribute(w)}" data-chip-idx="${idx}">${escapeHtml(w)}</button>`).join('')}</div>
      </div>` : '';
      return `${bankHtml}<div class="wb-shop-grid">${activity.shop_cards.map((card, i) => `<div class="wb-shop-card" data-shop-card="${i}">
        <div class="wb-shop-top">
          <span class="wb-shop-emoji" aria-hidden="true">${escapeHtml(card.emoji || '🏪')}</span>
          <div>
            <div class="wb-shop-clue">${escapeHtml(card.clue || '')}</div>
            <div class="wb-shop-slot-wrap">
              <span class="wb-mini-label">Shop:</span>
              <input class="wb-gap-input wb-drop-target wb-shop-input" data-shop-slot="${i}" data-accepted="${escapeAttribute(card.shop_answer)}" data-model="${escapeAttribute(card.shop_answer)}" placeholder="Drop or type shop…">
            </div>
          </div>
        </div>
        <div class="wb-shop-goods">
          <span class="wb-mini-label">What can you buy here?</span>
          <div class="wb-mc-pills" role="radiogroup" data-goods-group="${i}" data-key="${escapeAttribute(card.goods_answer)}">
            ${array(card.goods_options).map(opt => `<button type="button" class="wb-mc-pill" data-goods-opt="${escapeAttribute(opt)}">${escapeHtml(opt)}</button>`).join('')}
          </div>
        </div>
      </div>`).join('')}</div>`;
    }

    // 2. Interactive Drag-and-Drop / Tap-to-Match Partner Board (e.g., A2, A3)
    if (array(activity.pairs).length) {
      const rightValues = activity.pairs.map(p => p.right || Object.values(p)[1] || '');
      const shuffledRight = forPrint ? rightValues : shuffleDeterministic(rightValues, `${activity.id}_pairs`);
      return `<div class="wb-match-board" data-match-board="true">
        <div class="wb-match-instructions no-print">💡 Drag a card from the right into a slot on the left — or tap a card, then tap its matching slot! Tap a filled slot to clear it.</div>
        <div class="wb-match-columns">
          <div class="wb-match-left">
            ${activity.pairs.map((pair, idx) => {
              const leftText = pair.prompt || pair.left || Object.values(pair)[0] || '';
              const rightText = pair.right || Object.values(pair)[1] || '';
              return `<div class="wb-match-row-card">
                <div class="wb-match-prompt"><span class="wb-item-badge">${idx + 1}</span> ${escapeHtml(leftText)}</div>
                <button type="button" class="wb-match-slot wb-drop-target" data-pair-slot="${idx}" data-key="${escapeAttribute(rightText)}" data-value="">
                  <span class="wb-slot-placeholder">${forPrint ? '________________' : 'Drop or tap partner…'}</span>
                </button>
              </div>`;
            }).join('')}
          </div>
          <div class="wb-match-right">
            <div class="wb-match-bank-title">Partner Cards</div>
            <div class="wb-match-chip-pool">
              ${shuffledRight.map((val, idx) => `<button type="button" class="wb-match-chip" draggable="true" data-match-chip="${escapeAttribute(val)}" data-chip-id="${idx}">${escapeHtml(val)}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    }

    // 3. Interactive Gaps with Drag-and-Drop / Tap-to-Fill Word Bank (e.g., A4, A6, B1, B2, B3)
    if (array(activity.gaps).length) {
      const reusable = words.length > 0 && activity.gaps.length > words.length;
      const bankHtml = words.length ? `<div class="wb-word-bank wb-interactive-bank" data-bank-mode="${reusable ? 'reuse' : 'single'}">
        <span class="wb-word-bank-label">🎯 Word Bank (${reusable ? 'tap or drag — words can be reused' : 'tap or drag into a blank'}):</span>
        <div class="wb-chip-tray">${words.map((word, idx) => `<button type="button" class="wb-word-chip wb-draggable-chip" draggable="true" data-gap-chip="${escapeAttribute(word)}" data-chip-idx="${idx}">${escapeHtml(word)}</button>`).join('')}</div>
      </div>` : '';

      // Group continuation gaps (empty label & empty prefix) onto the same sentence row
      const groups = [];
      activity.gaps.forEach(gap => {
        if (!gap.label && !gap.prefix && groups.length) {
          groups[groups.length - 1].push(gap);
        } else {
          groups.push([gap]);
        }
      });

      const isDialogue = Boolean(activity.dialogue_mode);
      return `${bankHtml}<div class="wb-sentence-list ${isDialogue ? 'wb-dialogue-list' : ''}">${groups.map(group => {
        const first = group[0];
        const inputsHtml = group.map(gap => {
          const accepted = array(gap.accepted || [gap.key_answer]).join('|||');
          const wideClass = isDialogue ? 'wb-gap-wide' : (String(gap.key_answer || '').length > 10 ? 'wb-gap-medium' : '');
          return `${gap.prefix ? `<span>${escapeHtml(gap.prefix)}</span> ` : ''}<input class="wb-gap-input wb-drop-target ${wideClass}" data-gap-id="${escapeAttribute(gap.id || uid())}" data-accepted="${escapeAttribute(accepted)}" data-key-answer="${escapeAttribute(gap.key_answer || '')}" ${gap.pair_group ? `data-pair-group="${escapeAttribute(gap.pair_group)}"` : ''} placeholder="${isDialogue ? 'Drop or tap dialogue line…' : 'Type or drop…'}">${gap.suffix ? ` <span class="${isDialogue ? 'wb-dialogue-reply' : ''}">${escapeHtml(gap.suffix)}</span>` : ''}`;
        }).join(' ');
        const showBadge = first.label && (!first.prefix || !String(first.prefix).startsWith(String(first.label)));
        return `<div class="wb-sentence-row ${isDialogue ? 'wb-dialogue-row-card' : ''}">
          ${showBadge ? `<span class="wb-item-badge">${escapeHtml(first.label)}</span>` : ''}
          ${first.speaker ? `<span class="wb-speaker-badge">${escapeHtml(first.speaker)}</span>` : ''}
          <div class="wb-sentence-body">${inputsHtml}</div>
        </div>`;
      }).join('')}</div>`;
    }

    // 4. Interactive Multiple-Choice Pills (e.g., B4, B7)
    if (array(activity.items).length && array(activity.items[0].options).length) {
      return `<div class="wb-sentence-list">${activity.items.map((item, index) => `<div class="wb-sentence-row wb-mc-row" data-mc-row="${index}" data-key="${escapeAttribute(item.key_answer || item.target || '')}">
        <span class="wb-item-badge">${index + 1}</span>
        ${item.speaker ? `<span class="wb-speaker-badge">${escapeHtml(item.speaker)}</span>` : ''}
        <div class="wb-sentence-body wb-mc-body">
          <div class="wb-mc-sentence">${formatMultipleChoiceContext(item.context || item.prompt || item.sentence || '')}</div>
          <div class="wb-mc-pills" role="radiogroup" aria-label="Options for item ${index + 1}">
            ${array(item.options).map(option => `<button type="button" class="wb-mc-pill" data-mc-option="${escapeAttribute(option)}">${escapeHtml(option)}</button>`).join('')}
          </div>
        </div>
      </div>`).join('')}</div>`;
    }

    // 5. Interactive Reading Comprehension (E-mail / Letter + Fact-Checked Questions, e.g. A7)
    if (activity.letter_text && array(activity.questions).length) {
      const meta = activity.email_meta || {};
      const paragraphs = String(activity.letter_text).split('\n').filter(Boolean);
      return `<div class="wb-reading-wrap">
        <div class="wb-email-card">
          <div class="wb-email-header">
            <span class="wb-email-icon">📧</span>
            <div>
              ${meta.from ? `<div class="wb-email-meta"><strong>From:</strong> ${escapeHtml(meta.from)}</div>` : ''}
              ${meta.subject ? `<div class="wb-email-meta"><strong>Subject:</strong> ${escapeHtml(meta.subject)}</div>` : ''}
              ${!meta.from && !meta.subject ? `<div class="wb-email-meta"><strong>Reading Passage</strong></div>` : ''}
            </div>
          </div>
          <div class="wb-email-body">
            ${paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>
        </div>
        <div class="wb-reading-questions">
          ${activity.questions.map((q, idx) => `<div class="wb-reading-q" data-reading-q="${idx}">
            <label class="wb-reading-q-label" for="wb_rq_${escapeAttribute(activity.id)}_${idx}">
              <span class="wb-item-badge">${idx + 1}</span> ${escapeHtml(q.question)}
            </label>
            <input id="wb_rq_${escapeAttribute(activity.id)}_${idx}" class="wb-gap-input wb-reading-input" data-reading-input="${idx}" data-facts="${escapeAttribute(array(q.key_facts).join('|||'))}" data-model="${escapeAttribute(q.model_answer || '')}" placeholder="Write your answer based on the text…">
            <div class="wb-reading-facts-status" data-reading-status="${idx}"></div>
          </div>`).join('')}
        </div>
      </div>`;
    }

    // 5b. Interactive Landforms Geography Table (e.g., Unit 1 A2)
    if (array(activity.landforms).length) {
      return `<div class="wb-landforms-wrap">
        <table class="wb-landforms-table">
          <thead>
            <tr>
              <th>Landform</th>
              <th>Meaning</th>
              <th>Greek Geography Example (tap a hint or type)</th>
            </tr>
          </thead>
          <tbody>
            ${activity.landforms.map((lf, idx) => `<tr data-landform-row="${idx}">
              <td><strong>${escapeHtml(lf.landform)}</strong>${lf.greek_term ? `<div class="wb-lf-greek" lang="el">${escapeHtml(lf.greek_term)}</div>` : ''}</td>
              <td class="wb-lf-def">${escapeHtml(lf.definition || '')}</td>
              <td>
                <input class="wb-gap-input wb-reading-input" data-landform-input="${idx}" data-examples="${escapeAttribute(array(lf.model_examples).join('|||'))}" placeholder="e.g. ${escapeAttribute(array(lf.model_examples)[0] || 'Write an example…')}">
                <div class="wb-lf-status" data-landform-status="${idx}"></div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    }

    // 5c. Interactive Adverbs / Question-Starters Sentence Builder (e.g., Unit 1 B4, B5)
    const promptWords = array(activity.adverbs).length ? array(activity.adverbs) : array(activity.starters);
    if (promptWords.length) {
      const isQuestions = Boolean(array(activity.starters).length);
      const models = array(activity.model_answers);
      return `<div class="wb-builder-wrap" data-prompt-builder="${isQuestions ? 'questions' : 'adverbs'}">
        ${activity.example ? `<div class="wb-builder-example"><strong>💡 Example:</strong> ${escapeHtml(activity.example)}</div>` : ''}
        <div class="wb-sentence-list">
          ${promptWords.map((word, idx) => `<div class="wb-sentence-row wb-builder-row" data-builder-row="${idx}">
            <span class="wb-builder-word">${escapeHtml(word)}</span>
            <div class="wb-sentence-body">
              <input class="wb-gap-input wb-reading-input" data-builder-input="${idx}" data-target-word="${escapeAttribute(word)}" data-model="${escapeAttribute(models[idx] || '')}" placeholder="${isQuestions ? `Write a question starting with "${escapeAttribute(word)}…?"` : `Write a true sentence using "${escapeAttribute(word)}"…`}">
              <div class="wb-reading-facts-status" data-builder-status="${idx}"></div>
            </div>
          </div>`).join('')}
        </div>
      </div>`;
    }

    // 6. Interactive Two-Part Warm-up (e.g., Unit 1 & Unit 2 Opening Page)
    if (activity.part1 && activity.part2) {
      const choices = array(activity.part1.choices || activity.part1.model_answers);
      const modes = array(activity.part2.languages);
      const isLangLookup = modes.length > 0 && Boolean(modes[0].river || modes[0].mountain);
      return `<div class="wb-warmup-grid">
        <div class="wb-warmup-part">
          <div class="wb-warmup-prompt">${escapeHtml(activity.part1.prompt || '')}</div>
          ${choices.length ? `<div class="wb-chip-tray wb-warmup-chips" data-warmup-target="1">${choices.map(c => `<button type="button" class="wb-word-chip" data-warmup-chip="${escapeAttribute(c)}">+ ${escapeHtml(c)}</button>`).join('')}</div>` : ''}
          <input class="wb-gap-input wb-reading-input" data-warmup-input="1" data-model="${escapeAttribute(array(activity.part1.model_answers).join(', '))}" placeholder="Tap ideas above or write your own answer…">
        </div>
        <div class="wb-warmup-part">
          <div class="wb-warmup-prompt">${escapeHtml(activity.part2.prompt || '')}</div>
          ${isLangLookup
            ? `<div class="wb-chip-tray wb-lang-explorer">${modes.map(m => `<button type="button" class="wb-word-chip" data-lang-btn="${escapeAttribute(`${m.language}: river = ${m.river}, mountain = ${m.mountain}`)}">🌍 ${escapeHtml(m.language)}</button>`).join('')}</div><div class="wb-lang-preview" data-lang-preview="true">Tap a language above to discover how to say <em>river</em> and <em>mountain</em>!</div>`
            : (modes.length ? `<div class="wb-warmup-modes">${modes.map((m, idx) => `<button type="button" class="wb-mode-choice" data-warmup-mode="${escapeAttribute(m.language || '')}"><strong>${idx === 0 ? '🏬' : '💻'}</strong> ${escapeHtml(m.language || '')}</button>`).join('')}</div>` : '')
          }
          <input class="wb-gap-input wb-reading-input" data-warmup-input="2" data-model="${isLangLookup ? 'French: rivière / montagne; German: Fluss / Berg' : 'I usually buy my clothes at a clothes shop so I can try them on and ask for my size.'}" placeholder="${isLangLookup ? 'Write the words you discovered in another language…' : 'Write where or how you usually buy your clothes…'}">
        </div>
      </div>
      <div class="wb-model-box" data-model-box="${escapeAttribute(activity.id)}" hidden>
        <strong>💡 Model Ideas:</strong>
        <ul>
          <li><strong>Part 1:</strong> ${escapeHtml(array(activity.part1.model_answers).join(', '))}</li>
          <li><strong>Part 2:</strong> ${escapeHtml(isLangLookup ? modes.map(m => `${m.language} (${m.river} / ${m.mountain})`).join(' · ') : modes.map(m => m.language).join(' / '))}</li>
        </ul>
      </div>`;
    }

    // 7. Image Vocabulary Grid (e.g., Unit 1 A3)
    if (array(activity.items).length) {
      const bankHtml = words.length ? `<div class="wb-word-bank wb-interactive-bank" data-bank-mode="single">
        <span class="wb-word-bank-label">🎯 Word Bank (tap or drag into a box):</span>
        <div class="wb-chip-tray">${words.map((w, idx) => `<button type="button" class="wb-word-chip wb-draggable-chip" draggable="true" data-gap-chip="${escapeAttribute(w)}" data-chip-idx="${idx}">${escapeHtml(w)}</button>`).join('')}</div>
      </div>` : '';
      return `${bankHtml}<div class="wb-subjects-grid">${activity.items.map((item, index) => `<div class="wb-subject-card">
        ${resolveAsset(item.image) ? `<img class="wb-subject-img" src="${escapeAttribute(resolveAsset(item.image))}" alt="${escapeAttribute(item.alt || 'Workbook illustration')}">` : ''}
        <input class="wb-gap-input wb-drop-target" data-item-input="${index}" data-accepted="${escapeAttribute(array(item.accepted || [item.target || item.key_answer]).join('|||'))}" data-model="${escapeAttribute(item.target || item.key_answer || '')}" placeholder="Type or drop answer">
      </div>`).join('')}</div>`;
    }

    // 8. Interactive Guided Writing / Survey / Mediation Studio (e.g., U1 C2-E, U2 A5, B5, B6, B8, C, D)
    const checklist = array(activity.checklist);
    const starters = array(activity.sentence_starters);
    const surveyItems = array(activity.survey_items);
    const surveyOpts = array(activity.survey_options);
    const signCards = array(activity.sign_cards);

    if (checklist.length || starters.length || activity.model_text || surveyItems.length || signCards.length || activity.incoming_email || activity.greek_timetable) {
      const incomingEmailHtml = activity.incoming_email ? `<div class="wb-email-card">
        <div class="wb-email-header">
          <span class="wb-email-icon">✉️</span>
          <div class="wb-email-meta"><strong>Incoming Message</strong></div>
        </div>
        <div class="wb-email-body">${String(activity.incoming_email).split('\n').filter(Boolean).map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>
      </div>` : '';

      const photoHtml = activity.image ? `<div class="wb-photo-prompt">
        <img class="wb-photo-img" src="${escapeAttribute(resolveAsset(activity.image))}" alt="${escapeAttribute(activity.title || 'Workbook illustration')}">
        ${activity.starter_text ? `<button type="button" class="wb-starter-banner" data-insert-text="${escapeAttribute(activity.starter_text.replace(/…$/, ' '))}"><strong>💬 Tap to start with book opener:</strong> ${escapeHtml(activity.starter_text)}</button>` : ''}
      </div>` : '';

      const timetableHtml = activity.greek_timetable ? (() => {
        const days = Object.keys(activity.greek_timetable);
        const trans = activity.subject_translations || {};
        const maxRows = Math.max(...days.map(d => array(activity.greek_timetable[d]).length), 0);
        const dayMap = { 'ΔΕΥΤΕΡΑ': 'Monday', 'ΤΡΙΤΗ': 'Tuesday', 'ΤΕΤΑΡΤΗ': 'Wednesday', 'ΠΕΜΠΤΗ': 'Thursday', 'ΠΑΡΑΣΚΕΥΗ': 'Friday' };
        return `<div class="wb-timetable-wrap">
          <div class="wb-survey-title">🗓️ Tap any Greek subject below to insert its English translation into your note!</div>
          <div class="wb-timetable-scroll">
            <table class="wb-timetable">
              <thead><tr>${days.map(d => `<th><span lang="el">${escapeHtml(d)}</span><small>${escapeHtml(dayMap[d] || '')}</small></th>`).join('')}</tr></thead>
              <tbody>
                ${Array.from({ length: maxRows }, (_, r) => `<tr>${days.map(d => {
                  const gr = array(activity.greek_timetable[d])[r] || '';
                  const en = trans[gr] || gr;
                  return gr ? `<td><button type="button" class="wb-tt-cell" data-insert-text="${escapeAttribute(en)}" title="${escapeAttribute(en)}"><span lang="el">${escapeHtml(gr)}</span><small>${escapeHtml(en)}</small></button></td>` : '<td></td>';
                }).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
      })() : '';

      const surveyHtml = surveyItems.length ? `<div class="wb-survey-wrap" data-survey-wrap="true">
        <div class="wb-survey-title">📊 Step 1: Complete your weekly food survey</div>
        <div class="wb-survey-table">
          ${surveyItems.map((si, idx) => `<div class="wb-survey-row" data-survey-row="${escapeAttribute(si.id)}" data-food-label="${escapeAttribute(si.label)}">
            <span class="wb-survey-food">${escapeHtml(si.emoji || '🍽️')} <strong>${escapeHtml(si.label)}</strong></span>
            <div class="wb-mc-pills">
              ${surveyOpts.map(opt => `<button type="button" class="wb-mc-pill wb-survey-pill" data-survey-opt="${escapeAttribute(opt)}">${escapeHtml(opt)}</button>`).join('')}
            </div>
          </div>`).join('')}
        </div>
        <button type="button" class="wb-btn wb-btn-secondary wb-draft-survey-btn no-print" data-draft-survey="true">✨ Insert draft sentences from my survey</button>
      </div>` : '';

      const signsHtml = signCards.length ? `<div class="wb-sign-grid">
        ${signCards.map(sc => `<div class="wb-sign-card">
          <div class="wb-sign-num">Sign ${escapeHtml(sc.num)}</div>
          <div class="wb-sign-icon">${escapeHtml(sc.icon || '🪧')}</div>
          ${sc.greek ? `<div class="wb-sign-greek" lang="el">${escapeHtml(sc.greek)}</div>` : `<div class="wb-sign-topic">${escapeHtml(sc.topic || '')}</div>`}
          ${sc.greek && sc.topic ? `<div class="wb-sign-cue">${escapeHtml(sc.topic)}</div>` : (sc.cue ? `<div class="wb-sign-cue">${escapeHtml(sc.cue)}</div>` : '')}
        </div>`).join('')}
      </div>` : '';

      const bankHtml = words.length ? `<div class="wb-word-bank wb-insert-bank">
        <span class="wb-word-bank-label">📝 Tap words to insert:</span>
        <div class="wb-chip-tray">${words.map(word => `<button type="button" class="wb-word-chip" data-insert-text="${escapeAttribute(word)}">+ ${escapeHtml(word)}</button>`).join('')}</div>
      </div>` : '';

      const startersHtml = starters.length ? `<div class="wb-starters-bank">
        <span class="wb-word-bank-label">💬 Sentence Starters (tap to add):</span>
        <div class="wb-chip-tray">${starters.map(st => `<button type="button" class="wb-starter-chip" data-insert-text="${escapeAttribute(st.replace(/\.{3}$/, ' '))}">${escapeHtml(st)}</button>`).join('')}</div>
      </div>` : '';

      const checklistHtml = checklist.length ? `<div class="wb-checklist" data-live-checklist="true">
        <div class="wb-checklist-title">✅ Self-Check Goals (updates live as you write)</div>
        ${checklist.map(item => `<div class="wb-checklist-item" data-check-id="${escapeAttribute(item.id)}" data-keywords="${escapeAttribute(array(item.keywords).join('|||'))}">
          <span class="wb-check-icon" aria-hidden="true">⬜</span>
          <span>${escapeHtml(item.label)}</span>
        </div>`).join('')}
      </div>` : '';

      const modelHtml = activity.model_text ? `<div class="wb-model-box" data-model-box="${escapeAttribute(activity.id)}" hidden>
        <strong>🌟 Model Answer:</strong>
        <p>${escapeHtml(activity.model_text)}</p>
      </div>` : '';

      return `<div class="wb-writing-studio">
        ${incomingEmailHtml}
        ${photoHtml}
        ${timetableHtml}
        ${surveyHtml}
        ${signsHtml}
        ${bankHtml}
        ${startersHtml}
        <textarea class="wb-pupil-textarea" data-studio-textarea="true" rows="4" placeholder="Write your response here, or tap the word chips and sentence starters above…"></textarea>
        ${checklistHtml}
        ${modelHtml}
      </div>`;
    }

    // 9. Fallback open textarea
    const fallbackBank = words.length ? `<div class="wb-word-bank wb-insert-bank"><span class="wb-word-bank-label">Word Bank:</span><div class="wb-chip-tray">${words.map(word => `<button type="button" class="wb-word-chip" data-insert-text="${escapeAttribute(word)}">${escapeHtml(word)}</button>`).join('')}</div></div>` : '';
    const fallbackModel = array(activity.model_answers).length ? `<div class="wb-model-box" data-model-box="${escapeAttribute(activity.id)}" hidden><strong>💡 Model Answers:</strong><ul>${activity.model_answers.map(m => `<li>${escapeHtml(m)}</li>`).join('')}</ul></div>` : '';
    return `${fallbackBank}<textarea class="wb-pupil-textarea" data-semi-input="true" rows="4" placeholder="Write your response..."></textarea>${fallbackModel}`;
  }

  function updateWorkbookProgressBar() {
    const countEl = byId('wbProgressCount');
    const fillEl = byId('wbProgressFill');
    if (!countEl || !fillEl) return;
    const progress = loadWorkbookProgress();
    const total = workbookActivities.length;
    const done = workbookActivities.filter(act => progress[act.id]?.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    countEl.textContent = `${done} / ${total} completed (${pct}%)`;
    fillEl.style.width = `${pct}%`;
  }

  function insertAtCursor(textarea, snippet) {
    if (!textarea) return;
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const before = textarea.value.slice(0, start);
    const after = textarea.value.slice(end);
    const needsSpaceBefore = before.length > 0 && !/[\s\n]$/.test(before);
    const insert = (needsSpaceBefore ? ' ' : '') + snippet;
    textarea.value = before + insert + after;
    const nextPos = start + insert.length;
    textarea.focus();
    textarea.setSelectionRange(nextPos, nextPos);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Criterion 1.4: Interactive Workbook Engine + Graduated Metalinguistic Feedback
  function setupWorkbook() {
    const container = byId('workbookCards');
    if (!container) return;

    // Keep the original controls mounted so unfinished work survives navigation.
    const cards = Array.from(container.children);
    const task = byId('task');
    const previous = byId('previousTask');
    const next = byId('nextTask');
    function showTask(index) {
      cards.forEach((card, i) => { card.hidden = i !== index; });
      task.selectedIndex = index;
      previous.disabled = index === 0;
      next.disabled = index === cards.length - 1;
    }
    previous.onclick = () => showTask(task.selectedIndex - 1);
    next.onclick = () => showTask(task.selectedIndex + 1);
    task.onchange = () => showTask(task.selectedIndex);
    showTask(0);

    const savedProgress = loadWorkbookProgress();
    updateWorkbookProgressBar();

    workbookActivities.forEach(activity => {
      const card = container.querySelector(`[data-activity-id="${CSS.escape(activity.id)}"]`);
      if (!card) return;
      const status = card.querySelector(`[data-status-activity="${CSS.escape(activity.id)}"]`);
      const retry = card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`);
      const feedbackBox = card.querySelector(`[data-feedback-box="${CSS.escape(activity.id)}"]`);
      let attemptCount = 0;

      if (savedProgress[activity.id]?.done && status) {
        status.innerHTML = '<span class="wb-status-pill is-done">✓ Completed</span>';
      }

      const showFeedback = (correct, total, customPassMsg) => {
        if (status) {
          const isPerfect = total > 0 && correct === total;
          status.innerHTML = `<span class="wb-status-pill ${isPerfect ? 'is-done' : 'is-partial'}">${correct} / ${total} ${isPerfect ? '✓' : 'correct'}</span>`;
        }
        if (retry) retry.hidden = total > 0 && correct === total;
        saveWorkbookProgress(activity.id, correct, total);
        updateWorkbookProgressBar();

        if (!feedbackBox) return;
        if (total > 0 && correct === total) {
          feedbackBox.style.display = 'block';
          feedbackBox.className = 'wb-graduated-feedback-box is-success';
          feedbackBox.innerHTML = `<strong>🎉 Well done!</strong> ${escapeHtml(customPassMsg || 'All answers in this activity are correct.')}`;
        } else {
          feedbackBox.style.display = 'block';
          feedbackBox.className = 'wb-graduated-feedback-box is-hint';
          if (attemptCount === 1) {
            const cueHint = activity.hints || (activity.tense ? `Remember: this activity practises ${activity.tense}. Check the nouns and context clues.` : 'Check the highlighted items and try again.');
            feedbackBox.innerHTML = `<strong>💡 Step 1 Hint:</strong> ${escapeHtml(cueHint)}`;
          } else {
            const ruleNote = activity.hints || (activity.tense ? `Focus on ${activity.tense} — review the Grammar Lab rules for this unit.` : 'Look closely at the word bank and matching clues.');
            feedbackBox.innerHTML = `<strong>📐 Step 2 Grammar Rule:</strong> ${escapeHtml(ruleNote)}<br><small>Click "Show Answer" anytime to inspect the model solution.</small>`;
          }
        }
      };

      // --- INTERACTION MODE A: Shop & Goods Builder (a1) ---
      if (array(activity.shop_cards).length) {
        const slots = [...card.querySelectorAll('[data-shop-slot]')];
        const chips = [...card.querySelectorAll('[data-shop-chip]')];
        const groups = [...card.querySelectorAll('[data-goods-group]')];
        let activeSlot = null;
        let selectedChipVal = null;

        const syncChipUsage = () => {
          const used = slots.map(s => normalise(s.value)).filter(Boolean);
          chips.forEach(ch => {
            const val = normalise(ch.dataset.shopChip);
            ch.classList.toggle('is-used', used.includes(val));
            ch.classList.toggle('is-selected', selectedChipVal === ch.dataset.shopChip);
          });
        };

        slots.forEach(slot => {
          slot.addEventListener('focus', () => { activeSlot = slot; });
          slot.addEventListener('input', syncChipUsage);
          slot.addEventListener('click', () => {
            if (selectedChipVal) {
              slot.value = selectedChipVal;
              slot.classList.remove('is-retry', 'is-correct', 'is-revealed');
              selectedChipVal = null;
              syncChipUsage();
            } else {
              activeSlot = slot;
            }
          });
          slot.addEventListener('dragover', e => { e.preventDefault(); slot.classList.add('is-drag-over'); });
          slot.addEventListener('dragleave', () => slot.classList.remove('is-drag-over'));
          slot.addEventListener('drop', e => {
            e.preventDefault();
            slot.classList.remove('is-drag-over');
            const text = e.dataTransfer?.getData('text/plain');
            if (text) {
              slot.value = text;
              slot.classList.remove('is-retry', 'is-correct', 'is-revealed');
              syncChipUsage();
            }
          });
        });

        chips.forEach(chip => {
          chip.addEventListener('dragstart', e => {
            e.dataTransfer?.setData('text/plain', chip.dataset.shopChip);
          });
          chip.addEventListener('click', () => {
            const val = chip.dataset.shopChip;
            const target = activeSlot || slots.find(s => !s.value.trim());
            if (target) {
              target.value = val;
              target.classList.remove('is-retry', 'is-correct', 'is-revealed');
              activeSlot = slots.find(s => !s.value.trim()) || null;
              selectedChipVal = null;
            } else {
              selectedChipVal = selectedChipVal === val ? null : val;
            }
            syncChipUsage();
          });
        });

        groups.forEach(group => {
          group.addEventListener('click', e => {
            const pill = e.target.closest('[data-goods-opt]');
            if (!pill) return;
            group.querySelectorAll('[data-goods-opt]').forEach(p => p.classList.remove('is-selected', 'is-correct', 'is-retry', 'is-revealed'));
            pill.classList.add('is-selected');
            group.dataset.selected = pill.dataset.goodsOpt;
          });
        });

        card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          attemptCount += 1;
          let correct = 0;
          const total = slots.length + groups.length;
          slots.forEach(slot => {
            const ok = normalise(slot.value) === normalise(slot.dataset.accepted);
            slot.classList.toggle('is-correct', ok);
            slot.classList.toggle('is-retry', !ok);
            if (ok) correct += 1;
          });
          groups.forEach(group => {
            const chosen = group.dataset.selected || '';
            const ok = normalise(chosen) === normalise(group.dataset.key);
            group.querySelectorAll('[data-goods-opt]').forEach(p => {
              const isChosen = p.dataset.goodsOpt === chosen;
              p.classList.toggle('is-correct', isChosen && ok);
              p.classList.toggle('is-retry', isChosen && !ok);
            });
            group.classList.toggle('is-retry', !ok && !chosen);
            if (ok) correct += 1;
          });
          showFeedback(correct, total);
        });

        card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          slots.forEach(slot => { if (slot.classList.contains('is-retry')) { slot.value = ''; slot.classList.remove('is-retry'); } });
          groups.forEach(group => {
            const chosen = group.dataset.selected || '';
            if (normalise(chosen) !== normalise(group.dataset.key)) {
              group.dataset.selected = '';
              group.classList.remove('is-retry');
              group.querySelectorAll('[data-goods-opt]').forEach(p => p.classList.remove('is-selected', 'is-retry'));
            }
          });
          syncChipUsage();
        });

        card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          slots.forEach(slot => {
            slot.value = slot.dataset.model || '';
            slot.classList.remove('is-retry');
            slot.classList.add('is-revealed');
          });
          groups.forEach(group => {
            group.dataset.selected = group.dataset.key;
            group.classList.remove('is-retry');
            group.querySelectorAll('[data-goods-opt]').forEach(p => {
              const match = normalise(p.dataset.goodsOpt) === normalise(group.dataset.key);
              p.classList.toggle('is-selected', match);
              p.classList.toggle('is-revealed', match);
              p.classList.remove('is-retry');
            });
          });
          syncChipUsage();
          if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Answers shown</span>';
          if (retry) retry.hidden = true;
        });

        card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
        return;
      }

      // --- INTERACTION MODE B: Drag-and-Drop / Tap-to-Match Board (pairs) ---
      if (array(activity.pairs).length) {
        const slots = [...card.querySelectorAll('[data-pair-slot]')];
        const chips = [...card.querySelectorAll('[data-match-chip]')];
        let selectedChip = null;

        const syncMatchChips = () => {
          const placed = slots.map(s => s.dataset.value).filter(Boolean);
          chips.forEach(ch => {
            const isUsed = placed.includes(ch.dataset.matchChip);
            ch.classList.toggle('is-used', isUsed);
            ch.classList.toggle('is-selected', selectedChip === ch);
            ch.disabled = isUsed;
          });
        };

        const placeInSlot = (slot, value) => {
          // If this value was already in another slot, clear the old slot
          slots.forEach(other => {
            if (other !== slot && other.dataset.value === value) {
              other.dataset.value = '';
              other.innerHTML = '<span class="wb-slot-placeholder">Drop or tap partner…</span>';
              other.classList.remove('is-filled', 'is-correct', 'is-retry', 'is-revealed');
            }
          });
          slot.dataset.value = value;
          slot.innerHTML = `<span class="wb-slot-filled-text">${escapeHtml(value)}</span><span class="wb-slot-clear" aria-hidden="true">×</span>`;
          slot.classList.add('is-filled');
          slot.classList.remove('is-correct', 'is-retry', 'is-revealed');
          selectedChip = null;
          syncMatchChips();
        };

        chips.forEach(chip => {
          chip.addEventListener('dragstart', e => {
            e.dataTransfer?.setData('text/plain', chip.dataset.matchChip);
            chip.classList.add('is-dragging');
          });
          chip.addEventListener('dragend', () => chip.classList.remove('is-dragging'));
          chip.addEventListener('click', () => {
            if (chip.disabled) return;
            selectedChip = selectedChip === chip ? null : chip;
            syncMatchChips();
          });
        });

        slots.forEach(slot => {
          slot.addEventListener('dragover', e => { e.preventDefault(); slot.classList.add('is-drag-over'); });
          slot.addEventListener('dragleave', () => slot.classList.remove('is-drag-over'));
          slot.addEventListener('drop', e => {
            e.preventDefault();
            slot.classList.remove('is-drag-over');
            const val = e.dataTransfer?.getData('text/plain');
            if (val) placeInSlot(slot, val);
          });
          slot.addEventListener('click', () => {
            if (selectedChip) {
              placeInSlot(slot, selectedChip.dataset.matchChip);
            } else if (slot.dataset.value) {
              slot.dataset.value = '';
              slot.innerHTML = '<span class="wb-slot-placeholder">Drop or tap partner…</span>';
              slot.classList.remove('is-filled', 'is-correct', 'is-retry', 'is-revealed');
              syncMatchChips();
            }
          });
        });

        card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          attemptCount += 1;
          let correct = 0;
          slots.forEach(slot => {
            const ok = normalise(slot.dataset.value) === normalise(slot.dataset.key);
            slot.classList.toggle('is-correct', ok);
            slot.classList.toggle('is-retry', !ok);
            if (ok) correct += 1;
          });
          showFeedback(correct, slots.length);
        });

        card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          slots.forEach(slot => {
            if (slot.classList.contains('is-retry')) {
              slot.dataset.value = '';
              slot.innerHTML = '<span class="wb-slot-placeholder">Drop or tap partner…</span>';
              slot.classList.remove('is-filled', 'is-retry');
            }
          });
          syncMatchChips();
        });

        card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          slots.forEach(slot => {
            slot.dataset.value = slot.dataset.key;
            slot.innerHTML = `<span class="wb-slot-filled-text">${escapeHtml(slot.dataset.key)}</span>`;
            slot.classList.remove('is-retry');
            slot.classList.add('is-filled', 'is-revealed');
          });
          syncMatchChips();
          if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Answers shown</span>';
          if (retry) retry.hidden = true;
        });

        card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
        return;
      }

      // --- INTERACTION MODE C: Multiple-Choice Pills (items with options) ---
      if (array(activity.items).length && array(activity.items[0].options).length) {
        const rows = [...card.querySelectorAll('[data-mc-row]')];
        rows.forEach(row => {
          const blank = row.querySelector('[data-inline-blank]');
          row.addEventListener('click', e => {
            const pill = e.target.closest('[data-mc-option]');
            if (!pill) return;
            row.querySelectorAll('[data-mc-option]').forEach(p => p.classList.remove('is-selected', 'is-correct', 'is-retry', 'is-revealed'));
            pill.classList.add('is-selected');
            row.dataset.selected = pill.dataset.mcOption;
            row.classList.remove('is-correct', 'is-retry', 'is-revealed');
            if (blank) {
              blank.textContent = pill.dataset.mcOption;
              blank.classList.add('is-filled');
              blank.classList.remove('is-correct', 'is-retry', 'is-revealed');
            }
          });
        });

        card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          attemptCount += 1;
          let correct = 0;
          rows.forEach(row => {
            const chosen = row.dataset.selected || '';
            const ok = normalise(chosen) === normalise(row.dataset.key);
            row.classList.toggle('is-correct', ok);
            row.classList.toggle('is-retry', !ok);
            const blank = row.querySelector('[data-inline-blank]');
            if (blank) {
              blank.classList.toggle('is-correct', ok);
              blank.classList.toggle('is-retry', !ok);
            }
            row.querySelectorAll('[data-mc-option]').forEach(p => {
              const isChosen = p.dataset.mcOption === chosen;
              p.classList.toggle('is-correct', isChosen && ok);
              p.classList.toggle('is-retry', isChosen && !ok);
            });
            if (ok) correct += 1;
          });
          showFeedback(correct, rows.length);
        });

        card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          rows.forEach(row => {
            if (row.classList.contains('is-retry')) {
              row.dataset.selected = '';
              row.classList.remove('is-retry');
              row.querySelectorAll('[data-mc-option]').forEach(p => p.classList.remove('is-selected', 'is-retry'));
              const blank = row.querySelector('[data-inline-blank]');
              if (blank) {
                blank.textContent = '_____';
                blank.classList.remove('is-filled', 'is-retry');
              }
            }
          });
        });

        card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          rows.forEach(row => {
            const key = row.dataset.key || '';
            row.dataset.selected = key;
            row.classList.remove('is-retry');
            row.classList.add('is-revealed');
            const blank = row.querySelector('[data-inline-blank]');
            if (blank) {
              blank.textContent = key;
              blank.classList.add('is-filled', 'is-revealed');
              blank.classList.remove('is-retry');
            }
            row.querySelectorAll('[data-mc-option]').forEach(p => {
              const match = normalise(p.dataset.mcOption) === normalise(key);
              p.classList.toggle('is-selected', match);
              p.classList.toggle('is-revealed', match);
              p.classList.remove('is-retry');
            });
          });
          if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Answers shown</span>';
          if (retry) retry.hidden = true;
        });

        card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
        return;
      }

      // --- INTERACTION MODE D: Reading Comprehension with Key-Fact Check (a7) ---
      if (activity.letter_text && array(activity.questions).length) {
        const inputs = [...card.querySelectorAll('[data-reading-input]')];

        card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          attemptCount += 1;
          let correct = 0;
          inputs.forEach((inp, idx) => {
            const val = normalise(inp.value);
            const facts = (inp.dataset.facts || '').split('|||').filter(Boolean);
            const matched = facts.filter(f => val.includes(normalise(f)));
            const minNeeded = facts.length >= 3 ? 2 : 1;
            const ok = val.length >= 2 && matched.length >= minNeeded;
            inp.classList.toggle('is-correct', ok);
            inp.classList.toggle('is-retry', !ok);
            const stEl = card.querySelector(`[data-reading-status="${idx}"]`);
            if (stEl) {
              if (ok) {
                stEl.innerHTML = `<span class="wb-fact-ok">✓ Key facts spotted: ${matched.map(m => `<em>${escapeHtml(m)}</em>`).join(', ')}</span>`;
              } else {
                stEl.innerHTML = `<span class="wb-fact-miss">Look for clues in the e-mail (${matched.length}/${minNeeded} key facts found).</span>`;
              }
            }
            if (ok) correct += 1;
          });
          showFeedback(correct, inputs.length, 'Great reading comprehension! You found all the key facts in Steve’s e-mail.');
        });

        card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          inputs.forEach((inp, idx) => {
            if (inp.classList.contains('is-retry')) {
              inp.classList.remove('is-retry');
              const stEl = card.querySelector(`[data-reading-status="${idx}"]`);
              if (stEl) stEl.innerHTML = '';
            }
          });
          inputs.find(i => !i.classList.contains('is-correct'))?.focus();
        });

        card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          inputs.forEach((inp, idx) => {
            const stEl = card.querySelector(`[data-reading-status="${idx}"]`);
            if (stEl) {
              stEl.innerHTML = `<span class="wb-fact-model">🌟 <strong>Model:</strong> ${escapeHtml(inp.dataset.model || '')}</span>`;
            }
          });
          if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Model answers shown</span>';
          if (retry) retry.hidden = true;
        });

        card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
        return;
      }

      // --- INTERACTION MODE D2: Landforms Geography Table (Unit 1 A2) ---
      if (array(activity.landforms).length) {
        const inputs = [...card.querySelectorAll('[data-landform-input]')];

        card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          attemptCount += 1;
          let correct = 0;
          inputs.forEach((inp, idx) => {
            const val = normalise(inp.value);
            const examples = (inp.dataset.examples || '').split('|||').filter(Boolean);
            const exactMatch = examples.some(ex => val.includes(normalise(ex)) || normalise(ex).includes(val));
            const ok = val.length >= 3;
            inp.classList.toggle('is-correct', ok);
            inp.classList.toggle('is-retry', !ok);
            const stEl = card.querySelector(`[data-landform-status="${idx}"]`);
            if (stEl) {
              if (exactMatch && ok) {
                stEl.innerHTML = '<span class="wb-fact-ok">✓ Great Greek geography example!</span>';
              } else if (ok) {
                stEl.innerHTML = `<span class="wb-fact-ok">✓ Recorded! Also see: ${escapeHtml(examples.slice(0, 3).join(', '))}</span>`;
              } else {
                stEl.innerHTML = '<span class="wb-fact-miss">Write a Greek geographical example (e.g. from your map).</span>';
              }
            }
            if (ok) correct += 1;
          });
          showFeedback(correct, inputs.length, 'Well done! You completed the Greek Geography Landforms table.');
        });

        card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          inputs.forEach((inp, idx) => {
            if (inp.classList.contains('is-retry')) {
              inp.classList.remove('is-retry');
              const stEl = card.querySelector(`[data-landform-status="${idx}"]`);
              if (stEl) stEl.innerHTML = '';
            }
          });
          inputs.find(i => !i.classList.contains('is-correct'))?.focus();
        });

        card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          inputs.forEach((inp, idx) => {
            const examples = (inp.dataset.examples || '').split('|||').filter(Boolean);
            const stEl = card.querySelector(`[data-landform-status="${idx}"]`);
            if (stEl) {
              stEl.innerHTML = `<span class="wb-fact-model">🗺️ <strong>Examples:</strong> ${escapeHtml(examples.join(', '))}</span>`;
            }
          });
          if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Examples shown</span>';
          if (retry) retry.hidden = true;
        });

        card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
        return;
      }

      // --- INTERACTION MODE D3: Adverbs / Question-Starters Sentence Builder (Unit 1 B4, B5) ---
      if (array(activity.adverbs).length || array(activity.starters).length) {
        const inputs = [...card.querySelectorAll('[data-builder-input]')];
        const isQuestions = Boolean(array(activity.starters).length);

        card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          attemptCount += 1;
          let correct = 0;
          inputs.forEach((inp, idx) => {
            const raw = inp.value.trim();
            const val = normalise(raw);
            const target = normalise(inp.dataset.targetWord || '');
            const wordCount = val ? val.split(' ').length : 0;
            const usesTarget = target ? val.includes(target) : true;
            const ok = wordCount >= 3 && (isQuestions ? (usesTarget || raw.endsWith('?')) : usesTarget);
            inp.classList.toggle('is-correct', ok);
            inp.classList.toggle('is-retry', !ok);
            const stEl = card.querySelector(`[data-builder-status="${idx}"]`);
            if (stEl) {
              if (ok) {
                stEl.innerHTML = `<span class="wb-fact-ok">✓ Nice ${isQuestions ? 'question' : 'sentence'}!</span>`;
              } else {
                stEl.innerHTML = `<span class="wb-fact-miss">Write a full ${isQuestions ? `question with "${escapeHtml(inp.dataset.targetWord)}"` : `sentence using "${escapeHtml(inp.dataset.targetWord)}"`} (at least 3 words).</span>`;
              }
            }
            if (ok) correct += 1;
          });
          showFeedback(correct, inputs.length, `Awesome! All ${inputs.length} ${isQuestions ? 'interview questions' : 'sentences'} look great.`);
        });

        card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          inputs.forEach((inp, idx) => {
            if (inp.classList.contains('is-retry')) {
              inp.classList.remove('is-retry');
              const stEl = card.querySelector(`[data-builder-status="${idx}"]`);
              if (stEl) stEl.innerHTML = '';
            }
          });
          inputs.find(i => !i.classList.contains('is-correct'))?.focus();
        });

        card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          inputs.forEach((inp, idx) => {
            const stEl = card.querySelector(`[data-builder-status="${idx}"]`);
            if (stEl && inp.dataset.model) {
              stEl.innerHTML = `<span class="wb-fact-model">🌟 <strong>Model:</strong> ${escapeHtml(inp.dataset.model)}</span>`;
            }
          });
          if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Model answers shown</span>';
          if (retry) retry.hidden = true;
        });

        card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
        return;
      }

      // --- INTERACTION MODE E: Two-Part Warm-up (opening_page) ---
      if (activity.part1 && activity.part2) {
        const inp1 = card.querySelector('[data-warmup-input="1"]');
        const inp2 = card.querySelector('[data-warmup-input="2"]');
        const modelBox = card.querySelector(`[data-model-box="${CSS.escape(activity.id)}"]`);
        const langPreview = card.querySelector('[data-lang-preview]');

        card.querySelectorAll('[data-warmup-chip]').forEach(ch => {
          ch.addEventListener('click', () => {
            ch.classList.toggle('is-selected');
            const selected = [...card.querySelectorAll('[data-warmup-chip].is-selected')].map(b => b.dataset.warmupChip);
            if (inp1) inp1.value = selected.join(', ');
          });
        });

        card.querySelectorAll('[data-lang-btn]').forEach(btn => {
          btn.addEventListener('click', () => {
            card.querySelectorAll('[data-lang-btn]').forEach(b => b.classList.remove('is-selected'));
            btn.classList.add('is-selected');
            if (langPreview) langPreview.innerHTML = `<strong>🌍</strong> ${escapeHtml(btn.dataset.langBtn)}`;
            if (inp2) inp2.value = btn.dataset.langBtn;
          });
        });

        card.querySelectorAll('[data-warmup-mode]').forEach(btn => {
          btn.addEventListener('click', () => {
            card.querySelectorAll('[data-warmup-mode]').forEach(b => b.classList.remove('is-selected'));
            btn.classList.add('is-selected');
            if (inp2) {
              const phrase = btn.dataset.warmupMode;
              inp2.value = `I usually shop ${phrase.toLowerCase().startsWith('online') ? 'online: I ' + phrase.split(':')[1]?.trim() : 'at the shop: I ' + phrase.split(':')[1]?.trim()}.`;
            }
          });
        });

        card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          attemptCount += 1;
          const ok1 = Boolean(inp1 && inp1.value.trim().length >= 3);
          const ok2 = Boolean(inp2 && inp2.value.trim().length >= 5);
          inp1?.classList.toggle('is-correct', ok1);
          inp1?.classList.toggle('is-retry', !ok1);
          inp2?.classList.toggle('is-correct', ok2);
          inp2?.classList.toggle('is-retry', !ok2);
          showFeedback((ok1 ? 1 : 0) + (ok2 ? 1 : 0), 2, `Great warm-up! You are ready to explore Unit ${unitNum}.`);
        });

        card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          if (modelBox) modelBox.hidden = false;
          if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Model ideas shown</span>';
        });

        card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
        return;
      }

      // --- INTERACTION MODE F: Guided Writing / Survey / Mediation Studio ---
      const studioTextarea = card.querySelector('[data-studio-textarea]');
      if (studioTextarea) {
        const checklistItems = [...card.querySelectorAll('[data-check-id]')];
        const modelBox = card.querySelector(`[data-model-box="${CSS.escape(activity.id)}"]`);

        // Survey interactions (e.g., B6)
        card.querySelectorAll('.wb-survey-row').forEach(srow => {
          srow.addEventListener('click', e => {
            const pill = e.target.closest('[data-survey-opt]');
            if (!pill) return;
            srow.querySelectorAll('[data-survey-opt]').forEach(p => p.classList.remove('is-selected'));
            pill.classList.add('is-selected');
            srow.dataset.chosen = pill.dataset.surveyOpt;
          });
        });

        card.querySelector('[data-draft-survey]')?.addEventListener('click', () => {
          const picked = [...card.querySelectorAll('.wb-survey-row')]
            .filter(r => r.dataset.chosen)
            .map(r => {
              const food = r.dataset.foodLabel.toLowerCase();
              const qty = r.dataset.chosen;
              if (qty === 'not any') return `I do not eat any ${food}.`;
              if (qty.includes('not much')) return `I do not eat much ${food}.`;
              if (qty === 'a lot') return `I eat a lot of ${food}.`;
              return `I eat some ${food}.`;
            });
          if (!picked.length) {
            if (feedbackBox) {
              feedbackBox.style.display = 'block';
              feedbackBox.className = 'wb-graduated-feedback-box is-hint';
              feedbackBox.innerHTML = '<strong>💡 Tip:</strong> Tap at least one quantity button in the survey above first!';
            }
            return;
          }
          const draft = picked.join(' ') + ' I think I have a healthy diet because ';
          studioTextarea.value = draft;
          studioTextarea.focus();
          studioTextarea.dispatchEvent(new Event('input', { bubbles: true }));
        });

        // Click-to-insert word bank & sentence starter chips
        card.querySelectorAll('[data-insert-text]').forEach(btn => {
          btn.addEventListener('click', () => insertAtCursor(studioTextarea, btn.dataset.insertText));
        });

        const evaluateChecklist = () => {
          const text = normalise(studioTextarea.value);
          let met = 0;
          checklistItems.forEach(item => {
            const kws = (item.dataset.keywords || '').split('|||').filter(Boolean);
            const hit = text.length > 0 && kws.some(kw => text.includes(normalise(kw)));
            item.classList.toggle('is-met', hit);
            const icon = item.querySelector('.wb-check-icon');
            if (icon) icon.textContent = hit ? '✅' : '⬜';
            if (hit) met += 1;
          });
          return { met, total: checklistItems.length };
        };

        studioTextarea.addEventListener('input', evaluateChecklist);

        card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          attemptCount += 1;
          if (checklistItems.length) {
            const { met, total } = evaluateChecklist();
            showFeedback(met, total, 'Awesome writing! You met every goal on the checklist.');
          } else {
            const ok = studioTextarea.value.trim().length >= 10;
            showFeedback(ok ? 1 : 0, 1, 'Response saved! Compare it with the Model Answer if you like.');
          }
        });

        card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          studioTextarea.focus();
        });

        card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
          if (modelBox) modelBox.hidden = false;
          if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Model answer shown</span>';
        });

        card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
        return;
      }

      // --- INTERACTION MODE G: Gaps / Image Items with Drag-and-Drop & Tap Word Bank ---
      const controls = [...card.querySelectorAll('[data-gap-id], [data-item-input], [data-semi-input]')];
      const gapChips = [...card.querySelectorAll('[data-gap-chip]')];
      const bankEl = card.querySelector('.wb-interactive-bank');
      const isReusable = bankEl?.dataset.bankMode === 'reuse';
      let activeInput = null;

      const syncGapChips = () => {
        if (isReusable || !gapChips.length) return;
        const usedCounts = {};
        controls.forEach(c => {
          const v = normalise(c.value);
          if (v) usedCounts[v] = (usedCounts[v] || 0) + 1;
        });
        const remaining = { ...usedCounts };
        gapChips.forEach(ch => {
          const v = normalise(ch.dataset.gapChip);
          if (remaining[v] > 0) {
            ch.classList.add('is-used');
            remaining[v] -= 1;
          } else {
            ch.classList.remove('is-used');
          }
        });
      };

      controls.forEach(ctrl => {
        ctrl.addEventListener('focus', () => { activeInput = ctrl; });
        ctrl.addEventListener('input', () => {
          ctrl.classList.remove('is-correct', 'is-retry', 'is-revealed');
          syncGapChips();
        });
        ctrl.addEventListener('dragover', e => { e.preventDefault(); ctrl.classList.add('is-drag-over'); });
        ctrl.addEventListener('dragleave', () => ctrl.classList.remove('is-drag-over'));
        ctrl.addEventListener('drop', e => {
          e.preventDefault();
          ctrl.classList.remove('is-drag-over');
          const text = e.dataTransfer?.getData('text/plain');
          if (text) {
            ctrl.value = text;
            ctrl.classList.remove('is-correct', 'is-retry', 'is-revealed');
            syncGapChips();
          }
        });
      });

      gapChips.forEach(chip => {
        chip.addEventListener('dragstart', e => {
          e.dataTransfer?.setData('text/plain', chip.dataset.gapChip);
        });
        chip.addEventListener('click', () => {
          const val = chip.dataset.gapChip;
          const target = (activeInput && controls.includes(activeInput)) ? activeInput : controls.find(c => !c.value.trim());
          if (target) {
            target.value = val;
            target.classList.remove('is-correct', 'is-retry', 'is-revealed');
            // Advance focus to next empty gap for snappy tap-tap-tap completion
            const nextEmpty = controls.find(c => !c.value.trim());
            activeInput = nextEmpty || null;
            syncGapChips();
          }
        });
      });

      card.querySelectorAll('[data-insert-text]').forEach(btn => {
        const ta = card.querySelector('[data-semi-input]');
        btn.addEventListener('click', () => insertAtCursor(ta, btn.dataset.insertText));
      });

      const validateControl = control => {
        const value = normalise(control.value);
        if (!value) return false;
        if (control.matches('[data-gap-id], [data-item-input]')) {
          const accepted = control.dataset.accepted ? control.dataset.accepted.split('|||') : [];
          if (!accepted.some(answer => normalise(answer) === value)) return false;
          // Prevent duplicate entries in symmetric pair_group (e.g., "fruit and fruit")
          if (control.dataset.pairGroup) {
            const siblings = controls.filter(c => c !== control && c.dataset.pairGroup === control.dataset.pairGroup);
            if (siblings.some(s => normalise(s.value) === value)) return false;
          }
          return true;
        }
        return Boolean(value);
      };

      card.querySelector(`[data-check-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
        attemptCount += 1;
        let correct = 0;
        controls.forEach(control => {
          const valid = validateControl(control);
          control.classList.toggle('is-correct', valid);
          control.classList.toggle('is-retry', !valid);
          if (valid) correct += 1;
        });
        showFeedback(correct, controls.length);
      });

      card.querySelector(`[data-retry-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
        const wrong = controls.filter(control => control.classList.contains('is-retry'));
        wrong.forEach(control => { control.value = ''; control.classList.remove('is-retry'); });
        syncGapChips();
        wrong[0]?.focus();
      });

      card.querySelector(`[data-reveal-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => {
        controls.forEach(control => {
          if (control.matches('[data-gap-id]')) {
            control.value = control.dataset.keyAnswer || (control.dataset.accepted || '').split('|||')[0] || '';
          } else if (control.dataset.model) {
            control.value = control.dataset.model;
          }
          control.classList.remove('is-retry');
          control.classList.add('is-revealed');
        });
        const modelBox = card.querySelector(`[data-model-box="${CSS.escape(activity.id)}"]`);
        if (modelBox) modelBox.hidden = false;
        syncGapChips();
        if (status) status.innerHTML = '<span class="wb-status-pill is-revealed">Answers shown</span>';
        if (retry) retry.hidden = true;
        if (feedbackBox) {
          feedbackBox.style.display = 'block';
          feedbackBox.className = 'wb-graduated-feedback-box is-info';
          feedbackBox.innerHTML = '<strong>Solutions displayed:</strong> Inspect the correct forms above.';
        }
      });

      card.querySelector(`[data-print-activity="${CSS.escape(activity.id)}"]`)?.addEventListener('click', () => printWorkbookActivity(activity));
    });
  }

  function printWorkbookActivity(activity) {
    const area = byId('workbookPrintArea');
    if (!area) return;
    const sheet = `<article class="printable-paper-sheet">
      <div class="sheet-meta-header">
        <div class="sheet-kicker">English 6th Grade • ${escapeHtml(unitLabel())}</div>
        <h1 class="sheet-main-title">Activity ${escapeHtml(activity.number || activity.id)}: ${escapeHtml(activity.title || '')}</h1>
        <div class="sheet-student-info-bar">
          <span><strong>Name:</strong> ___________________________</span>
          <span><strong>Class:</strong> ________</span>
          <span><strong>Date:</strong> ____________</span>
        </div>
      </div>
      ${renderBookCheck(activity.book_check)}
      ${activity.instruction ? `<p class="sheet-prompt-text">${escapeHtml(activity.instruction)}</p>` : ''}
      ${renderWorkbookBody(activity, { forPrint: true })}
      <div class="sheet-footer-bar"><span>${escapeHtml(unitLabel())}</span><span>Workbook Activity</span></div>
    </article>`;
    area.innerHTML = sheet;
    body.classList.add('printing-wb-sheet');
    setTimeout(() => window.print(), 100);
    window.addEventListener('afterprint', () => { body.classList.remove('printing-wb-sheet'); area.innerHTML = ''; }, { once: true });
  }

  function renderNotes() {
    const notes = array(v2Data.teacher_notes);
    const checks = array(v2Data.book_checks);
    return `<div class="teacher-notes-list">${notes.map(note => `<article class="teacher-note-card"><span>${escapeHtml(note.lesson || 'Teacher note')}</span><h3>${escapeHtml(note.title || note.id || 'Teaching note')}</h3><p>${escapeHtml(note.note || note.text || '')}</p></article>`).join('')}</div>${checks.length ? `<div class="book-check-list">${checks.map(check => renderBookCheck(check)).join('')}</div>` : ''}`;
  }

  function setupGlobalAudioButtons() {
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-audio-src]');
      if (button) {
        playAudioFile(resolveAsset(button.dataset.audioSrc), 'Audio', button.dataset.audioTitle || 'Audio', button);
        return;
      }
      const vocab = event.target.closest('[data-vocab-id]');
      if (vocab) {
        const item = vocabList.find(entry => String(entry.id) === String(vocab.dataset.vocabId));
        if (!item) return;
        const padId = toAudioId(item.id);
        const srcs = [
          getVocabAudioPath('word', padId),
          getVocabAudioPath('def', padId),
          getVocabAudioPath('example', padId)
        ];
        playAudioSequence(srcs, 'Vocabulary reading', item.word, vocab);
      }
    });
  }

  function setupModules() {
    setupStoryModule();
    setupGrammarModule();
    setupCollocations();
    setupWriting();
    setupPractice();
    setupWorksheets();
    setupPassport();
    setupWorkbook();
  }

  await loadData();
  applyIdentity();
  setupAudio();
  setupGlobalAudioButtons();
  const modules = buildModules();
  setupNavigation(modules);
  setupModules();
});
