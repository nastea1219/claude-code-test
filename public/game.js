/**
 * Typing Game - Browser UI Controller
 * Note: This file uses the compiled TypeScript from dist/
 */

// Import game modules (when using bundler) or access from global
// For simplicity, we'll implement a standalone version here that mirrors the TS logic

class BrowserGame {
  constructor() {
    this.status = 'idle';
    this.currentWord = '';
    this.userInput = '';
    this.wordsCompleted = 0;
    this.totalWords = 10;
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.startTime = null;
    this.timerInterval = null;
    this.difficulty = 'medium';

    this.wordPools = {
      easy: ['cat', 'dog', 'run', 'jump', 'play', 'code', 'type', 'fast', 'game', 'win', 'sun', 'moon', 'star', 'tree', 'book'],
      medium: ['typing', 'computer', 'keyboard', 'practice', 'improve', 'challenge', 'adventure', 'experience', 'knowledge', 'development'],
      hard: [
        'The quick brown fox jumps over the lazy dog',
        'Pack my box with five dozen liquor jugs',
        'How vexingly quick daft zebras jump',
        'Sphinx of black quartz judge my vow'
      ]
    };

    this.usedWords = new Set();
    this.initElements();
    this.bindEvents();
  }

  initElements() {
    this.elements = {
      wordDisplay: document.getElementById('word-display'),
      typingInput: document.getElementById('typing-input'),
      startBtn: document.getElementById('start-btn'),
      resetBtn: document.getElementById('reset-btn'),
      skipBtn: document.getElementById('skip-btn'),
      timer: document.getElementById('timer'),
      wpm: document.getElementById('wpm'),
      accuracy: document.getElementById('accuracy'),
      progress: document.getElementById('progress'),
      difficulty: document.getElementById('difficulty'),
      timerMode: document.getElementById('timer-mode'),
      wordCount: document.getElementById('word-count'),
      settingsPanel: document.getElementById('settings-panel'),
      resultsPanel: document.getElementById('results-panel'),
      finalScore: document.getElementById('final-score'),
      finalWpm: document.getElementById('final-wpm'),
      finalAccuracy: document.getElementById('final-accuracy'),
      finalTime: document.getElementById('final-time'),
      playAgainBtn: document.getElementById('play-again-btn')
    };
  }

  bindEvents() {
    this.elements.startBtn.addEventListener('click', () => this.startGame());
    this.elements.resetBtn.addEventListener('click', () => this.resetGame());
    this.elements.skipBtn.addEventListener('click', () => this.skipWord());
    this.elements.playAgainBtn.addEventListener('click', () => this.resetGame());
    this.elements.typingInput.addEventListener('input', (e) => this.handleInput(e));
    this.elements.difficulty.addEventListener('change', (e) => {
      this.difficulty = e.target.value;
    });
    this.elements.wordCount.addEventListener('change', (e) => {
      this.totalWords = parseInt(e.target.value);
    });
  }

  startGame() {
    this.status = 'playing';
    this.wordsCompleted = 0;
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.userInput = '';
    this.usedWords.clear();
    this.startTime = Date.now();

    this.totalWords = parseInt(this.elements.wordCount.value);
    this.difficulty = this.elements.difficulty.value;

    this.elements.typingInput.disabled = false;
    this.elements.typingInput.value = '';
    this.elements.typingInput.focus();
    this.elements.startBtn.disabled = true;
    this.elements.resetBtn.disabled = false;
    this.elements.skipBtn.disabled = false;
    this.elements.settingsPanel.style.opacity = '0.5';
    this.elements.settingsPanel.style.pointerEvents = 'none';
    this.elements.resultsPanel.classList.add('hidden');

    this.nextWord();
    this.startTimer();
    this.updateStats();
  }

  resetGame() {
    this.status = 'idle';
    this.stopTimer();

    this.elements.typingInput.disabled = true;
    this.elements.typingInput.value = '';
    this.elements.startBtn.disabled = false;
    this.elements.resetBtn.disabled = true;
    this.elements.skipBtn.disabled = true;
    this.elements.settingsPanel.style.opacity = '1';
    this.elements.settingsPanel.style.pointerEvents = 'auto';
    this.elements.resultsPanel.classList.add('hidden');

    this.elements.wordDisplay.innerHTML = '<p class="instruction">Press "Start" to begin</p>';
    this.elements.timer.textContent = '00:00';
    this.elements.wpm.textContent = '0';
    this.elements.accuracy.textContent = '0%';
    this.elements.progress.textContent = '0/' + this.totalWords;
  }

  endGame() {
    this.status = 'completed';
    this.stopTimer();

    const metrics = this.calculateMetrics();

    this.elements.typingInput.disabled = true;
    this.elements.startBtn.disabled = false;
    this.elements.skipBtn.disabled = true;
    this.elements.settingsPanel.style.opacity = '1';
    this.elements.settingsPanel.style.pointerEvents = 'auto';

    this.elements.finalScore.textContent = metrics.score;
    this.elements.finalWpm.textContent = metrics.wpm;
    this.elements.finalAccuracy.textContent = metrics.accuracy.toFixed(1) + '%';
    this.elements.finalTime.textContent = this.formatTime(metrics.elapsedMs);
    this.elements.resultsPanel.classList.remove('hidden');
  }

  nextWord() {
    const pool = this.wordPools[this.difficulty];
    let word;

    if (this.usedWords.size >= pool.length) {
      this.usedWords.clear();
    }

    do {
      word = pool[Math.floor(Math.random() * pool.length)];
    } while (this.usedWords.has(word));

    this.usedWords.add(word);
    this.currentWord = word;
    this.userInput = '';
    this.renderWord();
  }

  handleInput(e) {
    if (this.status !== 'playing') return;

    this.userInput = e.target.value;
    const validation = this.validate();

    this.renderWord();
    this.updateStats();

    if (validation.isComplete && validation.isCorrect) {
      this.correctChars += this.currentWord.length;
      this.wordsCompleted++;

      if (this.wordsCompleted >= this.totalWords) {
        this.endGame();
      } else {
        this.elements.typingInput.value = '';
        this.nextWord();
      }
    } else if (!validation.isValidPrefix) {
      this.elements.typingInput.classList.add('error');
      setTimeout(() => {
        this.elements.typingInput.classList.remove('error');
      }, 300);
    }
  }

  skipWord() {
    if (this.status !== 'playing') return;

    const remaining = this.currentWord.length - this.userInput.length;
    this.incorrectChars += remaining;
    this.wordsCompleted++;

    if (this.wordsCompleted >= this.totalWords) {
      this.endGame();
    } else {
      this.elements.typingInput.value = '';
      this.nextWord();
    }
  }

  validate() {
    let correctCount = 0;
    let incorrectCount = 0;

    for (let i = 0; i < this.userInput.length; i++) {
      if (this.userInput[i] === this.currentWord[i]) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    }

    return {
      isComplete: this.userInput.length >= this.currentWord.length,
      isCorrect: this.userInput === this.currentWord,
      isValidPrefix: this.currentWord.startsWith(this.userInput),
      correctCount,
      incorrectCount
    };
  }

  renderWord() {
    let html = '<span class="word">';

    for (let i = 0; i < this.currentWord.length; i++) {
      const char = this.currentWord[i];
      let className = 'char ';

      if (i < this.userInput.length) {
        className += this.userInput[i] === char ? 'correct' : 'incorrect';
      } else if (i === this.userInput.length) {
        className += 'current pending';
      } else {
        className += 'pending';
      }

      const displayChar = char === ' ' ? '&nbsp;' : char;
      html += `<span class="${className}">${displayChar}</span>`;
    }

    html += '</span>';
    this.elements.wordDisplay.innerHTML = html;
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      this.updateStats();
    }, 100);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  calculateMetrics() {
    const elapsedMs = Date.now() - this.startTime;
    const elapsedMinutes = elapsedMs / 60000;
    const totalChars = this.correctChars + this.incorrectChars;
    const accuracy = totalChars > 0 ? (this.correctChars / totalChars) * 100 : 0;
    const wpm = elapsedMinutes > 0 ? Math.round((this.correctChars / 5) / elapsedMinutes) : 0;

    let score = this.correctChars * 10;
    if (accuracy >= 90) score += 50 * (accuracy / 100);
    if (wpm >= 40) score += 100 * (wpm / 100);
    score -= this.incorrectChars * 5;
    score = Math.max(0, Math.round(score));

    return { elapsedMs, accuracy, wpm, score };
  }

  updateStats() {
    const metrics = this.calculateMetrics();

    this.elements.timer.textContent = this.formatTime(metrics.elapsedMs);
    this.elements.wpm.textContent = metrics.wpm;
    this.elements.accuracy.textContent = metrics.accuracy.toFixed(0) + '%';
    this.elements.progress.textContent = this.wordsCompleted + '/' + this.totalWords;
  }

  formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.game = new BrowserGame();
});
