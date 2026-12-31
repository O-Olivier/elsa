document.addEventListener('DOMContentLoaded', () => {
    // --- Constants ---
    const SPREADSHEET_ID = '1vhdAs7Bcz0tU9tIxp44U_XmYMegx2msyKGxK6lWDrwg';
    const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw4SY1czzSACtv8_x0gv4WOYKOuD1jHZ1Lvv3jGQ--sj9vBRdSgb_qBunfGgpGlcbn5/exec';
    const USAGE_STORAGE_KEY = 'elsa_usage_log_v1';
    const GEMINI_KEY_STORAGE = 'elsa_gemini_api_key_v1';
    const GEMINI_MODEL = 'gemini-2.5-flash';

    // Verified fallback sentences (dynamically filtered against live Column A characters)
    const FALLBACK_SENTENCES = [
        { chinese: '我去上学。', french: "Je vais à l'école.", english: 'I go to school.' },
        { chinese: '我喜欢看书。', french: "J'aime lire des livres.", english: 'I like reading books.' },
        { chinese: '爸爸和妈妈在家。', french: 'Papa et maman sont à la maison.', english: 'Dad and mum are at home.' },
        { chinese: '早上好，同学们！', french: 'Bonjour les camarades de classe !', english: 'Good morning, classmates!' },
        { chinese: '我们下午去打网球。', french: 'Nous allons jouer au tennis cet après-midi.', english: 'We are going to play tennis this afternoon.' },
        { chinese: '妹妹喜欢吃饭。', french: 'Ma petite sœur aime manger.', english: 'My younger sister likes to eat.' },
        { chinese: '你有电脑吗？', french: 'As-tu un ordinateur ?', english: 'Do you have a computer?' },
        { chinese: '我每天早上起床。', french: 'Je me lève tous les matins.', english: 'I get up every morning.' },
        { chinese: '哥哥和弟弟一起玩。', french: 'Le grand frère et le petit frère jouent ensemble.', english: 'Older brother and younger brother play together.' },
        { chinese: '现在几点了？', french: 'Quelle heure est-il maintenant ?', english: 'What time is it now?' },
        { chinese: '爷爷奶奶喜欢看电视。', french: 'Papy et mamie aiment regarder la télévision.', english: 'Grandpa and grandma like watching television.' },
        { chinese: '我买了两本书。', french: "J'ai acheté deux livres.", english: 'I bought two books.' },
        { chinese: '你叫什么名字？', french: "Comment t'appelles-tu ?", english: 'What is your name?' },
        { chinese: '姐姐在学校学习。', french: "Ma grande sœur étudie à l'école.", english: 'My older sister studies at school.' },
        { chinese: '我没有时间。', french: "Je n'ai pas le temps.", english: "I don't have time." },
        { chinese: '我喜欢吃水果。', french: "J'aime manger des fruits.", english: 'I like eating fruit.' },
        { chinese: '今天天气很好。', french: "Il fait très beau aujourd'hui.", english: 'The weather is very nice today.' },
        { chinese: '我们去公园玩。', french: 'Nous allons jouer au parc.', english: 'We are going to play at the park.' }
    ];

    // --- DOM Elements ---
    const welcomePage = document.getElementById('welcome-page');
    const flashcardPage = document.getElementById('flashcard-page');
    const sentencePage = document.getElementById('sentence-page');

    const wordCountEl = document.getElementById('word-count');
    const stat24hWordsEl = document.getElementById('stat-24h-words');
    const stat24hSentencesEl = document.getElementById('stat-24h-sentences');
    const stat7dWordsEl = document.getElementById('stat-7d-words');
    const stat7dSentencesEl = document.getElementById('stat-7d-sentences');

    const dailyReviewBtn = document.getElementById('daily-review-btn');
    const tooEasyBtn = document.getElementById('too-easy-btn');
    const toLearnBtn = document.getElementById('to-learn-btn');
    const cnSentencesBtn = document.getElementById('cn-sentences-btn');
    const frenSentencesBtn = document.getElementById('fren-sentences-btn');
    const homeBtn = document.getElementById('home-btn');

    const charDisplay = document.getElementById('char-display');
    const toneDisplay = document.getElementById('tone-display');
    const showAnswerBtn = document.getElementById('show-answer-btn');
    const nextWordBtnFront = document.getElementById('next-word-btn-front');

    const flashcardFront = document.getElementById('flashcard-front');
    const flashcardBack = document.getElementById('flashcard-back');
    const charBackDisplay = document.getElementById('char-back-display');
    const pinyinDisplay = document.getElementById('pinyin-display');
    const englishDisplay = document.getElementById('english-display');
    const flashcardBackActions = document.getElementById('flashcard-back-actions');
    const noWordsMessage = document.getElementById('no-words-message');
    const loadingSpinner = document.getElementById('loading-spinner');
    const loadingText = document.getElementById('loading-text');

    // Sentence Page DOM Elements
    const sentenceHomeBtn = document.getElementById('sentence-home-btn');
    const sentenceListenBtn = document.getElementById('sentence-listen-btn');
    const sentenceViewCn = document.getElementById('sentence-view-cn');
    const sentenceViewPinyin = document.getElementById('sentence-view-pinyin');
    const sentenceViewFren = document.getElementById('sentence-view-fren');
    const sentenceCnDisplay = document.getElementById('sentence-cn-display');
    const sentencePinyinDisplay = document.getElementById('sentence-pinyin-display');
    const sentenceFrDisplay = document.getElementById('sentence-fr-display');
    const sentenceEnDisplay = document.getElementById('sentence-en-display');
    const sentenceSourceNote = document.getElementById('sentence-source-note');

    const btnCnToPinyin = document.getElementById('btn-cn-to-pinyin');
    const btnCnToFren = document.getElementById('btn-cn-to-fren');
    const btnCnNext = document.getElementById('btn-cn-next');
    const btnPinyinToCn = document.getElementById('btn-pinyin-to-cn');
    const btnPinyinToFren = document.getElementById('btn-pinyin-to-fren');
    const btnPinyinNext = document.getElementById('btn-pinyin-next');
    const btnFrenToCn = document.getElementById('btn-fren-to-cn');
    const btnFrenToPinyin = document.getElementById('btn-fren-to-pinyin');
    const btnFrenNext = document.getElementById('btn-fren-next');

    // Settings Modal DOM Elements
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const geminiKeyInput = document.getElementById('gemini-key-input');
    const saveSettingsBtn = document.getElementById('save-settings-btn');
    const clearSettingsBtn = document.getElementById('clear-settings-btn');
    const closeSettingsBtn = document.getElementById('close-settings-btn');

    // --- Global State ---
    let allWords = [];
    let allowedChars = new Set();
    let columnABMap = new Map(); // Chinese term/char (Column A) -> Pinyin (Column B)
    let maxTermLen = 1;

    let currentFilteredList = [];
    let currentWord = null;
    let currentListType = '';
    let speechSynthVoices = [];
    let audioPrimed = false;

    // Sentence Mode State
    let sentenceEntryMode = 'cn'; // 'cn' (from CN SENTENCES) or 'fren' (from FR/EN SENTENCES)
    let currentSentence = null;   // { chinese, pinyin, french, english, source }
    let sentenceQueue = [];
    let isFetchingSentences = false;
    let fallbackIndex = 0;

    // --- Utility Functions ---
    function showLoading(show, message = 'Loading words...') {
        if (loadingText) loadingText.textContent = message;
        if (loadingSpinner) {
            loadingSpinner.classList.toggle('hidden', !show);
        }
    }

    function getToneHtml(toneSymbol) {
        let pictogram = toneSymbol;
        let cssClass = '';
        switch (toneSymbol) {
            case '─': pictogram = '▬'; cssClass = 'tone-1'; break;
            case '↗': pictogram = '⬆️'; cssClass = 'tone-2'; break;
            case '͝': pictogram = '✓'; cssClass = 'tone-3'; break;
            case '↘': pictogram = '⬇️'; cssClass = 'tone-4'; break;
            default: cssClass = 'tone-neutral'; break;
        }
        return `<span class="${cssClass}">${pictogram}</span>`;
    }

    function showPage(pageId) {
        if (welcomePage) welcomePage.classList.remove('active');
        if (flashcardPage) flashcardPage.classList.remove('active');
        if (sentencePage) sentencePage.classList.remove('active');

        const pageToShow = document.getElementById(pageId);
        if (pageToShow) {
            pageToShow.classList.add('active');
            if (pageId === 'welcome-page') {
                refreshUsageStats();
            }
        } else {
            console.error('Page not found:', pageId);
        }
    }

    function showSentenceView(viewName) {
        if (sentenceViewCn) sentenceViewCn.classList.toggle('hidden-view', viewName !== 'cn');
        if (sentenceViewPinyin) sentenceViewPinyin.classList.toggle('hidden-view', viewName !== 'pinyin');
        if (sentenceViewFren) sentenceViewFren.classList.toggle('hidden-view', viewName !== 'fren');
    }

    // --- Speech Synthesis ---
    function primeAudio() {
        if (!audioPrimed && 'speechSynthesis' in window) {
            try {
                const dummyUtterance = new SpeechSynthesisUtterance(' ');
                dummyUtterance.volume = 0;
                dummyUtterance.lang = 'zh-CN';
                speechSynthesis.speak(dummyUtterance);
                audioPrimed = true;
                document.body.removeEventListener('click', primeAudio, true);
                document.body.removeEventListener('touchend', primeAudio, true);
            } catch (e) {
                console.error('Error priming audio:', e);
                audioPrimed = true;
            }
        }
    }

    function speakChinese(text) {
        if (!text || !('speechSynthesis' in window)) {
            alert('Sorry, Text-to-Speech is not supported or no text is loaded.');
            return;
        }
        if (!audioPrimed) primeAudio();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'zh-CN';
        if (speechSynthVoices.length > 0) {
            const chineseVoice = speechSynthVoices.find(
                voice => voice.lang === 'zh-CN' || voice.lang.startsWith('zh-')
            );
            if (chineseVoice) {
                utterance.voice = chineseVoice;
            }
        }
        speechSynthesis.cancel();
        speechSynthesis.speak(utterance);
    }

    // --- Column A & B Vocabulary Dictionary (for strict character checks & Column B Pinyin) ---
    function buildColumnABDictionary(words) {
        allowedChars = new Set();
        columnABMap = new Map();
        maxTermLen = 1;

        const cleanChinese = str => String(str || '').replace(/[^\u4e00-\u9fff]/g, '');

        words.forEach(w => {
            const rawCn = String(w.chinese || '').trim();
            const rawPy = String(w.pinyin || '').trim();
            if (!rawCn) return;

            // Register every Chinese character in Column A as allowed
            for (const ch of rawCn) {
                if (/[\u4e00-\u9fff]/.test(ch)) {
                    allowedChars.add(ch);
                }
            }

            // Handle comma-separated variants like "书本, 书" paired with "shūběn, shū"
            const cnParts = rawCn.split(/[,，/]/).map(s => s.trim()).filter(Boolean);
            const pyParts = rawPy.split(/[,，/]/).map(s => s.trim()).filter(Boolean);

            cnParts.forEach((cnPart, idx) => {
                const key = cleanChinese(cnPart);
                if (!key) return;
                const pyVal = pyParts.length === cnParts.length ? pyParts[idx] : (pyParts[0] || rawPy);
                if (pyVal && !columnABMap.has(key)) {
                    columnABMap.set(key, pyVal);
                    if (key.length > maxTermLen) maxTermLen = key.length;
                }
                // Also populate individual character fallback if syllable count matches char count
                if (key.length > 1 && pyVal) {
                    const syllables = pyVal.replace(/[?!.,。？！，]/g, '').trim().split(/\s+/);
                    if (syllables.length === key.length) {
                        for (let i = 0; i < key.length; i++) {
                            const singleChar = key[i];
                            if (!columnABMap.has(singleChar)) {
                                columnABMap.set(singleChar, syllables[i]);
                            }
                        }
                    }
                }
            });
        });
    }

    function isSentenceStrictlyColumnA(chineseSentence) {
        const chars = String(chineseSentence || '').match(/[\u4e00-\u9fff]/g) || [];
        if (chars.length === 0) return false;
        return chars.every(ch => allowedChars.has(ch));
    }

    function mapSentenceToColumnBPinyin(chineseSentence) {
        const text = String(chineseSentence || '').trim();
        const tokens = [];
        let i = 0;

        while (i < text.length) {
            const ch = text[i];
            if (!/[\u4e00-\u9fff]/.test(ch)) {
                // Convert Chinese punctuation to readable spacing/punctuation
                if (ch === '。') tokens.push('.');
                else if (ch === '？') tokens.push('?');
                else if (ch === '！') tokens.push('!');
                else if (ch === '，' || ch === '、') tokens.push(',');
                else if (/[.?!,]/.test(ch)) tokens.push(ch);
                i += 1;
                continue;
            }

            let matched = false;
            const limit = Math.min(maxTermLen, text.length - i);
            for (let len = limit; len >= 1; len--) {
                const sub = text.slice(i, i + len);
                if (columnABMap.has(sub)) {
                    tokens.push(columnABMap.get(sub));
                    i += len;
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                tokens.push(ch);
                i += 1;
            }
        }

        return tokens
            .join(' ')
            .replace(/\s+([.,?!])/g, '$1')
            .trim();
    }

    // --- Usage Reporting (Past 24h & Past 1 week) ---
    function loadLocalUsageLog() {
        try {
            const raw = localStorage.getItem(USAGE_STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveLocalUsageLog(entries) {
        try {
            const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
            const pruned = entries.filter(item => item && item.ts >= cutoff);
            localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(pruned));
        } catch (e) {
            console.warn('Could not persist local usage log:', e);
        }
    }

    function computeLocalStats() {
        const entries = loadLocalUsageLog();
        const now = Date.now();
        const cutoff24h = now - 24 * 60 * 60 * 1000;
        const cutoff7d = now - 7 * 24 * 60 * 60 * 1000;

        const stats = {
            past24h: { words: 0, sentences: 0 },
            past7d: { words: 0, sentences: 0 }
        };

        entries.forEach(item => {
            if (!item || !item.ts) return;
            if (item.ts >= cutoff7d) {
                if (item.type === 'word') stats.past7d.words += 1;
                if (item.type === 'sentence') stats.past7d.sentences += 1;
            }
            if (item.ts >= cutoff24h) {
                if (item.type === 'word') stats.past24h.words += 1;
                if (item.type === 'sentence') stats.past24h.sentences += 1;
            }
        });
        return stats;
    }

    function renderUsageStats(stats) {
        if (!stats) return;
        if (stat24hWordsEl) stat24hWordsEl.textContent = stats.past24h.words;
        if (stat24hSentencesEl) stat24hSentencesEl.textContent = stats.past24h.sentences;
        if (stat7dWordsEl) stat7dWordsEl.textContent = stats.past7d.words;
        if (stat7dSentencesEl) stat7dSentencesEl.textContent = stats.past7d.sentences;
    }

    function logUsageEvent(type, mode, detail = '') {
        // 1. Immediate local tracking
        const entries = loadLocalUsageLog();
        entries.push({ ts: Date.now(), type, mode, detail });
        saveLocalUsageLog(entries);
        renderUsageStats(computeLocalStats());

        // 2. Non-blocking sync to Google Sheet UsageLog via Apps Script
        if (APPS_SCRIPT_URL && APPS_SCRIPT_URL.startsWith('https://script.google.com/')) {
            fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'cors',
                body: JSON.stringify({
                    action: 'logUsage',
                    type,
                    mode,
                    detail,
                    timestamp: new Date().toISOString()
                })
            }).catch(() => {
                // Silent fail if Apps Script hasn't been updated yet
            });
        }
    }

    async function refreshUsageStats() {
        // Show local stats immediately
        const localStats = computeLocalStats();
        renderUsageStats(localStats);

        // Try fetching cross-device totals from Apps Script
        if (!APPS_SCRIPT_URL || !APPS_SCRIPT_URL.startsWith('https://script.google.com/')) return;
        try {
            const response = await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'cors',
                body: JSON.stringify({ action: 'getStats' })
            });
            if (!response.ok) return;
            const result = await response.json();
            if (result && result.status === 'success' && result.stats) {
                renderUsageStats({
                    past24h: {
                        words: Math.max(result.stats.past24h?.words || 0, localStats.past24h.words),
                        sentences: Math.max(result.stats.past24h?.sentences || 0, localStats.past24h.sentences)
                    },
                    past7d: {
                        words: Math.max(result.stats.past7d?.words || 0, localStats.past7d.words),
                        sentences: Math.max(result.stats.past7d?.sentences || 0, localStats.past7d.sentences)
                    }
                });
            }
        } catch {
            // Keep local stats if backend doesn't support getStats yet
        }
    }

    // --- Core Flashcard Logic ---
    async function fetchSpreadsheetData() {
        showLoading(true, 'Loading words...');
        try {
            const gvizUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&t=${Date.now()}`;
            const response = await fetch(gvizUrl);

            if (!response.ok) {
                throw new Error(`Failed to fetch spreadsheet data: ${response.status} ${response.statusText}`);
            }

            const text = await response.text();
            const jsonString = text.substring(text.indexOf('(') + 1, text.lastIndexOf(')'));
            const parsedData = JSON.parse(jsonString);

            if (!parsedData.table || !parsedData.table.rows) {
                allWords = [];
            } else {
                allWords = parsedData.table.rows.map((row, index) => {
                    if (!row || !row.c || !Array.isArray(row.c) || row.c.length < 6) {
                        return null;
                    }
                    return {
                        id: index,
                        chinese: row.c[0] ? row.c[0].v : '',
                        pinyin: row.c[1] ? row.c[1].v : '',
                        english: row.c[2] ? row.c[2].v : '',
                        tone: row.c[3] ? row.c[3].v : '',
                        tooEasy: row.c[4] && row.c[4].v === 1,
                        toLearn: row.c[5] && row.c[5].v === 1
                    };
                }).filter(word => word !== null && word.chinese);
            }

            buildColumnABDictionary(allWords);

            if (wordCountEl) {
                wordCountEl.textContent = allWords.length;
            }
        } catch (error) {
            console.error('Error in fetchSpreadsheetData:', error);
            alert('Could not load words. Please check the console for more details.');
            allWords = [];
            if (wordCountEl) wordCountEl.textContent = 'Error';
        } finally {
            showLoading(false);
        }
    }

    function filterWords() {
        if (!allWords) {
            currentFilteredList = [];
            return;
        }
        if (currentListType === 'daily') {
            currentFilteredList = allWords.filter(word => !word.tooEasy && !word.toLearn);
        } else if (currentListType === 'tooEasy') {
            currentFilteredList = allWords.filter(word => word.tooEasy);
        } else if (currentListType === 'toLearn') {
            currentFilteredList = allWords.filter(word => word.toLearn);
        } else {
            currentFilteredList = [];
        }
    }

    function displayRandomWord() {
        filterWords();
        if (currentFilteredList.length === 0) {
            if (charDisplay) charDisplay.textContent = '🎉';
            if (toneDisplay) toneDisplay.innerHTML = '';
            if (noWordsMessage) noWordsMessage.style.display = 'block';
            if (flashcardFront) flashcardFront.style.display = 'flex';
            const frontActions = document.getElementById('flashcard-front')?.querySelector('.flashcard-actions');
            if (frontActions) frontActions.style.display = 'none';
            if (flashcardBack) flashcardBack.style.display = 'none';
            currentWord = null;
            return;
        }

        if (noWordsMessage) noWordsMessage.style.display = 'none';
        const frontActions = document.getElementById('flashcard-front')?.querySelector('.flashcard-actions');
        if (frontActions) frontActions.style.display = 'flex';

        const randomIndex = Math.floor(Math.random() * currentFilteredList.length);
        currentWord = currentFilteredList[randomIndex];

        if (charDisplay) charDisplay.textContent = currentWord.chinese;
        if (toneDisplay) toneDisplay.innerHTML = getToneHtml(currentWord.tone);

        if (flashcardFront) flashcardFront.style.display = 'flex';
        if (flashcardBack) flashcardBack.style.display = 'none';
    }

    function renderBackButtons() {
        if (!flashcardBackActions || !currentWord) return;
        flashcardBackActions.innerHTML = '';

        const listenBtn = document.createElement('button');
        listenBtn.textContent = 'LISTEN 🔊';
        listenBtn.classList.add('action-button', 'listen');
        listenBtn.addEventListener('click', () => {
            if (currentWord) speakChinese(currentWord.chinese);
        });
        flashcardBackActions.appendChild(listenBtn);

        if (currentListType === 'daily') {
            const markTooEasyBtn = document.createElement('button');
            markTooEasyBtn.textContent = 'TOO EASY 👍';
            markTooEasyBtn.classList.add('action-button', 'too-easy-action');
            markTooEasyBtn.addEventListener('click', () => updateWordStatus(currentWord, 'E', 1));
            flashcardBackActions.appendChild(markTooEasyBtn);

            const markToLearnBtn = document.createElement('button');
            markToLearnBtn.textContent = 'TO LEARN 🤔';
            markToLearnBtn.classList.add('action-button', 'to-learn-action');
            markToLearnBtn.addEventListener('click', () => updateWordStatus(currentWord, 'F', 1));
            flashcardBackActions.appendChild(markToLearnBtn);
        } else if (currentListType === 'tooEasy') {
            const markNotTooEasyBtn = document.createElement('button');
            markNotTooEasyBtn.textContent = 'NOT EASY 😬';
            markNotTooEasyBtn.classList.add('action-button', 'not-too-easy-action');
            markNotTooEasyBtn.addEventListener('click', () => updateWordStatus(currentWord, 'E', 0));
            flashcardBackActions.appendChild(markNotTooEasyBtn);
        } else if (currentListType === 'toLearn') {
            const markLearntBtn = document.createElement('button');
            markLearntBtn.textContent = 'LEARNT ✅';
            markLearntBtn.classList.add('action-button', 'learnt-action');
            markLearntBtn.addEventListener('click', () => updateWordStatus(currentWord, 'F', 0));
            flashcardBackActions.appendChild(markLearntBtn);
        }

        const nextWordBtnBack = document.createElement('button');
        nextWordBtnBack.textContent = 'NEXT WORD ➡️';
        nextWordBtnBack.classList.add('action-button', 'next-word-action');
        nextWordBtnBack.addEventListener('click', displayRandomWord);
        flashcardBackActions.appendChild(nextWordBtnBack);
    }

    async function updateWordStatus(wordToUpdate, column, value) {
        if (!wordToUpdate) return;

        if (!APPS_SCRIPT_URL || !APPS_SCRIPT_URL.startsWith('https://script.google.com/')) {
            alert('Developer: Please configure a valid APPS_SCRIPT_URL in script.js.');
            displayRandomWord();
            return;
        }

        showLoading(true, 'Saving...');
        try {
            const response = await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'cors',
                body: JSON.stringify({
                    action: 'updateStatus',
                    char: wordToUpdate.chinese,
                    column: column,
                    value: value
                }),
            });

            if (!response.ok) {
                throw new Error(`Sheet update failed with status ${response.status}.`);
            }

            const result = await response.json();
            if (result.status === 'success') {
                const wordInAll = allWords.find(w => w.id === wordToUpdate.id);
                if (wordInAll) {
                    if (column === 'E') wordInAll.tooEasy = (value === 1);
                    if (column === 'F') wordInAll.toLearn = (value === 1);
                }
            } else {
                throw new Error(`Apps Script error: ${result.message}`);
            }
        } catch (error) {
            console.error('Error calling Apps Script:', error);
            alert(`Failed to save changes: ${error.message}.`);
            showLoading(false);
            return;
        }
        showLoading(false);
        displayRandomWord();
    }

    // --- NEW SENTENCE GENERATION & TRANSLATION LOGIC ---
    async function fetchSentencesFromAppsScript(count = 5) {
        if (!APPS_SCRIPT_URL || !APPS_SCRIPT_URL.startsWith('https://script.google.com/')) {
            return null;
        }
        try {
            const response = await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'cors',
                body: JSON.stringify({
                    action: 'generateSentences',
                    count
                })
            });
            if (!response.ok) return null;
            const result = await response.json();
            if (result && result.status === 'success' && Array.isArray(result.sentences) && result.sentences.length > 0) {
                return result.sentences
                    .filter(s => s && s.chinese && isSentenceStrictlyColumnA(s.chinese))
                    .map(s => ({
                        chinese: s.chinese.trim(),
                        pinyin: mapSentenceToColumnBPinyin(s.chinese) || s.pinyin || '',
                        french: (s.french || '').trim(),
                        english: (s.english || '').trim(),
                        source: 'AI (Apps Script)'
                    }));
            }
        } catch (e) {
            console.warn('Apps Script sentence generation unavailable, trying fallback:', e);
        }
        return null;
    }

    async function fetchSentencesFromBrowserGemini(count = 5) {
        const apiKey = localStorage.getItem(GEMINI_KEY_STORAGE);
        if (!apiKey) return null;

        const vocabList = Array.from(columnABMap.keys()).join('、');
        const charList = Array.from(allowedChars).join('');

        const prompt = [
            `Create ${count} natural, simple, kid-friendly Chinese sentences for a student learning Mandarin.`,
            `STRICT RULES:`,
            `1. Each sentence must have NO MORE THAN 10 words (and at most 10 Chinese characters).`,
            `2. ONLY use Chinese characters from this exact allowed character set: ${charList}`,
            `3. Prefer combining words from this taught vocabulary list: ${vocabList}`,
            `4. Translate each sentence accurately into French and English.`,
            `5. Return ONLY a JSON array of objects with keys "chinese", "french", "english". No markdown or extra text.`
        ].join('\n');

        try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        responseMimeType: 'application/json',
                        temperature: 0.8
                    }
                })
            });
            if (!response.ok) return null;
            const data = await response.json();
            const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const parsed = JSON.parse(rawText);
            if (!Array.isArray(parsed)) return null;

            return parsed
                .filter(s => s && s.chinese && isSentenceStrictlyColumnA(s.chinese))
                .map(s => ({
                    chinese: s.chinese.trim(),
                    pinyin: mapSentenceToColumnBPinyin(s.chinese),
                    french: (s.french || '').trim(),
                    english: (s.english || '').trim(),
                    source: 'AI (Gemini)'
                }));
        } catch (e) {
            console.warn('Direct Gemini sentence generation failed:', e);
            return null;
        }
    }

    function getFallbackSentences() {
        const valid = FALLBACK_SENTENCES
            .filter(s => isSentenceStrictlyColumnA(s.chinese))
            .map(s => ({
                chinese: s.chinese,
                pinyin: mapSentenceToColumnBPinyin(s.chinese),
                french: s.french,
                english: s.english,
                source: 'Offline bank (configure AI in ⚙️ or Code.gs)'
            }));

        // Shuffle for variety
        for (let i = valid.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [valid[i], valid[j]] = [valid[j], valid[i]];
        }
        return valid;
    }

    async function refillSentenceQueue() {
        if (isFetchingSentences) return;
        isFetchingSentences = true;
        try {
            let batch = await fetchSentencesFromAppsScript(5);
            if (!batch || batch.length === 0) {
                batch = await fetchSentencesFromBrowserGemini(5);
            }
            if (batch && batch.length > 0) {
                sentenceQueue.push(...batch);
            } else {
                const fallbacks = getFallbackSentences();
                if (fallbacks.length > 0) {
                    const item = fallbacks[fallbackIndex % fallbacks.length];
                    fallbackIndex += 1;
                    sentenceQueue.push(item);
                }
            }
        } finally {
            isFetchingSentences = false;
        }
    }

    async function loadNextSentence(initialView) {
        const viewToShow = initialView || sentenceEntryMode;

        if (sentenceQueue.length === 0) {
            showLoading(true, 'Creating sentence...');
            await refillSentenceQueue();
            showLoading(false);
        }

        currentSentence = sentenceQueue.shift() || null;
        if (!currentSentence) {
            alert('Could not generate a sentence from your vocabulary yet.');
            showPage('welcome-page');
            return;
        }

        if (sentenceCnDisplay) sentenceCnDisplay.textContent = currentSentence.chinese;
        if (sentencePinyinDisplay) sentencePinyinDisplay.textContent = currentSentence.pinyin;
        if (sentenceFrDisplay) sentenceFrDisplay.textContent = currentSentence.french;
        if (sentenceEnDisplay) sentenceEnDisplay.textContent = currentSentence.english;
        if (sentenceSourceNote) sentenceSourceNote.textContent = currentSentence.source || '';

        showSentenceView(viewToShow);

        // Log sentence practice for Past 24h & Past 1 week reporting
        const modeLabel = sentenceEntryMode === 'cn' ? 'cnSentences' : 'frEnSentences';
        logUsageEvent('sentence', modeLabel, currentSentence.chinese);

        // Background prefetch so NEXT feels instant
        if (sentenceQueue.length < 2) {
            refillSentenceQueue();
        }
    }

    function startSentenceMode(mode) {
        sentenceEntryMode = mode; // 'cn' or 'fren'
        showPage('sentence-page');
        loadNextSentence(mode);
    }

    // --- Event Handlers ---
    function handleNavButtonClick(listType) {
        currentListType = listType;
        showPage('flashcard-page');
        displayRandomWord();
    }

    function setupEventListeners() {
        // Home buttons
        if (dailyReviewBtn) dailyReviewBtn.addEventListener('click', () => handleNavButtonClick('daily'));
        if (tooEasyBtn) tooEasyBtn.addEventListener('click', () => handleNavButtonClick('tooEasy'));
        if (toLearnBtn) toLearnBtn.addEventListener('click', () => handleNavButtonClick('toLearn'));
        if (cnSentencesBtn) cnSentencesBtn.addEventListener('click', () => startSentenceMode('cn'));
        if (frenSentencesBtn) frenSentencesBtn.addEventListener('click', () => startSentenceMode('fren'));

        // Flashcard page
        if (homeBtn) homeBtn.addEventListener('click', () => showPage('welcome-page'));

        if (showAnswerBtn) {
            showAnswerBtn.addEventListener('click', () => {
                if (!currentWord) return;
                if (flashcardFront) flashcardFront.style.display = 'none';
                if (flashcardBack) flashcardBack.style.display = 'flex';
                if (charBackDisplay) charBackDisplay.textContent = currentWord.chinese;
                if (pinyinDisplay) pinyinDisplay.textContent = currentWord.pinyin;
                if (englishDisplay) englishDisplay.textContent = currentWord.english;
                renderBackButtons();
                logUsageEvent('word', currentListType, currentWord.chinese);
            });
        }
        if (nextWordBtnFront) {
            nextWordBtnFront.addEventListener('click', () => {
                if (currentWord) {
                    logUsageEvent('word', currentListType, currentWord.chinese);
                }
                displayRandomWord();
            });
        }

        // Sentence page navigation (matching wireframe arrows)
        if (sentenceHomeBtn) sentenceHomeBtn.addEventListener('click', () => showPage('welcome-page'));
        if (sentenceListenBtn) {
            sentenceListenBtn.addEventListener('click', () => {
                if (currentSentence) speakChinese(currentSentence.chinese);
            });
        }

        // From Chinese view (Page 1/3)
        if (btnCnToPinyin) btnCnToPinyin.addEventListener('click', () => showSentenceView('pinyin'));
        if (btnCnToFren) btnCnToFren.addEventListener('click', () => showSentenceView('fren'));
        if (btnCnNext) btnCnNext.addEventListener('click', () => loadNextSentence(sentenceEntryMode));

        // From Pinyin view (Page 2/3)
        if (btnPinyinToCn) btnPinyinToCn.addEventListener('click', () => showSentenceView('cn'));
        if (btnPinyinToFren) btnPinyinToFren.addEventListener('click', () => showSentenceView('fren'));
        if (btnPinyinNext) btnPinyinNext.addEventListener('click', () => loadNextSentence(sentenceEntryMode));

        // From FR/EN view (Page 3/3)
        if (btnFrenToCn) btnFrenToCn.addEventListener('click', () => showSentenceView('cn'));
        if (btnFrenToPinyin) btnFrenToPinyin.addEventListener('click', () => showSentenceView('pinyin'));
        if (btnFrenNext) btnFrenNext.addEventListener('click', () => loadNextSentence(sentenceEntryMode));

        // Settings Modal
        if (settingsBtn && settingsModal) {
            settingsBtn.addEventListener('click', () => {
                if (geminiKeyInput) {
                    geminiKeyInput.value = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
                }
                settingsModal.classList.remove('hidden');
            });
        }
        if (closeSettingsBtn && settingsModal) {
            closeSettingsBtn.addEventListener('click', () => settingsModal.classList.add('hidden'));
        }
        if (saveSettingsBtn && settingsModal) {
            saveSettingsBtn.addEventListener('click', () => {
                const key = (geminiKeyInput?.value || '').trim();
                if (key) {
                    localStorage.setItem(GEMINI_KEY_STORAGE, key);
                } else {
                    localStorage.removeItem(GEMINI_KEY_STORAGE);
                }
                sentenceQueue = []; // Reset queue so next sentence uses updated key
                settingsModal.classList.add('hidden');
            });
        }
        if (clearSettingsBtn && settingsModal) {
            clearSettingsBtn.addEventListener('click', () => {
                localStorage.removeItem(GEMINI_KEY_STORAGE);
                if (geminiKeyInput) geminiKeyInput.value = '';
                sentenceQueue = [];
                settingsModal.classList.add('hidden');
            });
        }

        // Audio priming on first interaction
        document.body.addEventListener('click', primeAudio, { capture: true, once: true });
        document.body.addEventListener('touchend', primeAudio, { capture: true, once: true });
    }

    function loadSpeechVoices() {
        if ('speechSynthesis' in window) {
            speechSynthVoices = speechSynthesis.getVoices();
            if (speechSynthVoices.length === 0 && speechSynthesis.onvoiceschanged !== undefined) {
                speechSynthesis.onvoiceschanged = () => {
                    speechSynthVoices = speechSynthesis.getVoices();
                };
            }
        }
    }

    // --- Initialization ---
    async function initializeApp() {
        showLoading(true, 'Loading words...');
        setupEventListeners();
        loadSpeechVoices();
        await fetchSpreadsheetData();
        showPage('welcome-page');
    }

    initializeApp().catch(error => {
        console.error('Critical error during app initialization:', error);
        alert('A critical error occurred while starting the app. Please check the console.');
        showLoading(false);
    });
});
