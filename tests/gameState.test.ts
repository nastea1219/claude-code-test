/**
 * Comprehensive tests for GameState
 */

import { GameState } from '../src/gameState';

describe('GameState', () => {
  let game: GameState;

  beforeEach(() => {
    game = new GameState({
      wordGenerator: { customWords: ['apple', 'banana', 'cherry'] },
      wordsPerRound: 3
    });
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('constructor', () => {
    it('should create game with default configuration', () => {
      const defaultGame = new GameState();
      expect(defaultGame.getStatus()).toBe('idle');
      expect(defaultGame.getTotalWords()).toBe(10);
    });

    it('should accept custom configuration', () => {
      const customGame = new GameState({
        wordsPerRound: 5
      });
      expect(customGame.getTotalWords()).toBe(5);
    });
  });

  describe('startGame', () => {
    it('should change status to playing', () => {
      game.startGame();
      expect(game.getStatus()).toBe('playing');
    });

    it('should set a current word', () => {
      game.startGame();
      const word = game.getCurrentWord();
      expect(['apple', 'banana', 'cherry']).toContain(word);
    });

    it('should reset progress', () => {
      game.startGame();
      jest.advanceTimersByTime(1000);

      game.startGame(); // Restart
      expect(game.getWordsCompleted()).toBe(0);
    });

    it('should start timer', () => {
      game.startGame();
      jest.advanceTimersByTime(1000);

      const snapshot = game.getSnapshot();
      expect(snapshot.timerDisplay).toBe('00:01');
    });
  });

  describe('pauseGame / resumeGame', () => {
    it('should pause when playing', () => {
      game.startGame();
      game.pauseGame();
      expect(game.getStatus()).toBe('paused');
    });

    it('should not pause when not playing', () => {
      game.pauseGame();
      expect(game.getStatus()).toBe('idle');
    });

    it('should resume from pause', () => {
      game.startGame();
      game.pauseGame();
      game.resumeGame();
      expect(game.getStatus()).toBe('playing');
    });

    it('should not resume if not paused', () => {
      game.startGame();
      game.resumeGame();
      expect(game.getStatus()).toBe('playing');
    });

    it('should pause timer when game pauses', () => {
      game.startGame();
      jest.advanceTimersByTime(1000);
      game.pauseGame();

      const timeAtPause = game.getSnapshot().timerDisplay;
      jest.advanceTimersByTime(5000);

      expect(game.getSnapshot().timerDisplay).toBe(timeAtPause);
    });
  });

  describe('endGame', () => {
    it('should change status to completed', () => {
      game.startGame();
      game.endGame();
      expect(game.getStatus()).toBe('completed');
    });

    it('should stop timer', () => {
      game.startGame();
      jest.advanceTimersByTime(2000);
      game.endGame();

      const timeAtEnd = game.getSnapshot().timerDisplay;
      jest.advanceTimersByTime(3000);

      expect(game.getSnapshot().timerDisplay).toBe(timeAtEnd);
    });
  });

  describe('resetGame', () => {
    it('should reset to idle state', () => {
      game.startGame();
      jest.advanceTimersByTime(1000);
      game.handleInput('app');

      game.resetGame();

      expect(game.getStatus()).toBe('idle');
      expect(game.getCurrentWord()).toBe('');
      expect(game.getUserInput()).toBe('');
      expect(game.getWordsCompleted()).toBe(0);
    });
  });

  describe('handleInput', () => {
    beforeEach(() => {
      game.startGame();
    });

    it('should update user input', () => {
      game.handleInput('app');
      expect(game.getUserInput()).toBe('app');
    });

    it('should return validation result', () => {
      const result = game.handleInput('a');
      expect(result.correctCount).toBeGreaterThanOrEqual(0);
      expect(typeof result.isComplete).toBe('boolean');
    });

    it('should not process input when not playing', () => {
      game.pauseGame();
      const result = game.handleInput('test');
      expect(game.getUserInput()).toBe('');
    });

    it('should advance to next word on correct completion', () => {
      const firstWord = game.getCurrentWord();
      game.handleInput(firstWord);

      expect(game.getWordsCompleted()).toBe(1);
      expect(game.getUserInput()).toBe('');
    });

    it('should not advance on incomplete input', () => {
      const firstWord = game.getCurrentWord();
      game.handleInput(firstWord.slice(0, -1));

      expect(game.getWordsCompleted()).toBe(0);
    });

    it('should not advance on incorrect completion', () => {
      const firstWord = game.getCurrentWord();
      game.handleInput(firstWord + 'x');

      // Still on first word (incorrect completion doesn't advance)
      expect(game.getWordsCompleted()).toBe(0);
    });

    it('should end game when all words completed', () => {
      // Complete all 3 words
      for (let i = 0; i < 3; i++) {
        const word = game.getCurrentWord();
        game.handleInput(word);
      }

      expect(game.getStatus()).toBe('completed');
    });
  });

  describe('skipWord', () => {
    beforeEach(() => {
      game.startGame();
    });

    it('should advance to next word', () => {
      const firstWord = game.getCurrentWord();
      game.skipWord();

      expect(game.getWordsCompleted()).toBe(1);
      expect(game.getCurrentWord()).not.toBe(firstWord);
    });

    it('should not skip when not playing', () => {
      game.pauseGame();
      game.skipWord();

      expect(game.getWordsCompleted()).toBe(0);
    });

    it('should end game if last word skipped', () => {
      game.skipWord();
      game.skipWord();
      game.skipWord();

      expect(game.getStatus()).toBe('completed');
    });

    it('should add penalty for remaining characters', () => {
      game.handleInput('ap'); // 2 chars typed of "apple"
      game.skipWord(); // 3 remaining chars penalized

      const metrics = game.getMetrics();
      expect(metrics.incorrectChars).toBeGreaterThan(0);
    });
  });

  describe('getSnapshot', () => {
    it('should return complete game snapshot', () => {
      game.startGame();
      jest.advanceTimersByTime(1000);
      game.handleInput('a');

      const snapshot = game.getSnapshot();

      expect(snapshot.status).toBe('playing');
      expect(snapshot.currentWord).toBeTruthy();
      expect(snapshot.userInput).toBe('a');
      expect(snapshot.validation).not.toBeNull();
      expect(snapshot.metrics).toBeDefined();
      expect(snapshot.timerDisplay).toBe('00:01');
      expect(snapshot.wordsCompleted).toBe(0);
      expect(snapshot.totalWords).toBe(3);
    });

    it('should have null validation before input', () => {
      game.startGame();
      const snapshot = game.getSnapshot();
      expect(snapshot.validation).toBeNull();
    });
  });

  describe('getMetrics', () => {
    it('should track typing metrics', () => {
      game.startGame();
      jest.advanceTimersByTime(30000);

      // Type one word correctly
      const word = game.getCurrentWord();
      game.handleInput(word);

      const metrics = game.getMetrics();

      expect(metrics.correctChars).toBe(word.length);
      expect(metrics.accuracy).toBe(100);
      expect(typeof metrics.wpm).toBe('number');
      expect(typeof metrics.score).toBe('number');
    });
  });

  describe('setDifficulty', () => {
    it('should change word difficulty', () => {
      const easyGame = new GameState();
      easyGame.setDifficulty('easy');
      easyGame.startGame();

      const word = easyGame.getCurrentWord();
      expect(word.length).toBeLessThanOrEqual(6);
    });
  });

  describe('setTimerMode / setTimerDuration', () => {
    it('should change timer mode', () => {
      game.setTimerMode('countdown');
      game.setTimerDuration(30000);
      game.startGame();

      const snapshot = game.getSnapshot();
      expect(snapshot.timerDisplay).toBe('00:30');
    });
  });

  describe('setTotalWords', () => {
    it('should change words per round', () => {
      game.setTotalWords(20);
      expect(game.getTotalWords()).toBe(20);
    });
  });

  describe('isGameActive', () => {
    it('should return true when playing', () => {
      game.startGame();
      expect(game.isGameActive()).toBe(true);
    });

    it('should return true when paused', () => {
      game.startGame();
      game.pauseGame();
      expect(game.isGameActive()).toBe(true);
    });

    it('should return false when idle', () => {
      expect(game.isGameActive()).toBe(false);
    });

    it('should return false when completed', () => {
      game.startGame();
      game.endGame();
      expect(game.isGameActive()).toBe(false);
    });
  });

  describe('integration scenarios', () => {
    it('should handle complete game flow', () => {
      // Start game
      game.startGame();
      expect(game.getStatus()).toBe('playing');

      // Type first word correctly
      const word1 = game.getCurrentWord();
      game.handleInput(word1);
      expect(game.getWordsCompleted()).toBe(1);

      // Pause and resume
      game.pauseGame();
      expect(game.getStatus()).toBe('paused');
      game.resumeGame();
      expect(game.getStatus()).toBe('playing');

      // Type second word correctly
      const word2 = game.getCurrentWord();
      game.handleInput(word2);
      expect(game.getWordsCompleted()).toBe(2);

      // Skip final word
      game.skipWord();

      // Game should be complete
      expect(game.getStatus()).toBe('completed');
      expect(game.getWordsCompleted()).toBe(3);
    });

    it('should handle restart mid-game', () => {
      game.startGame();
      game.handleInput(game.getCurrentWord());

      // Restart
      game.startGame();

      expect(game.getWordsCompleted()).toBe(0);
      expect(game.getStatus()).toBe('playing');
    });

    it('should track accuracy across multiple words', () => {
      game.startGame();

      // Type first word correctly
      const word1 = game.getCurrentWord();
      game.handleInput(word1);

      // Skip second word to add some incorrect chars
      game.skipWord();

      const metrics = game.getMetrics();
      // Skip adds incorrect chars for remaining characters
      expect(metrics.incorrectChars).toBeGreaterThan(0);
    });
  });

  describe('edge cases', () => {
    it('should fall back to default pool with empty word list', () => {
      // When customWords is empty, it falls back to default pool
      const emptyWordsGame = new GameState({ wordGenerator: { customWords: [] } });
      emptyWordsGame.startGame();
      // Should have a word from the default medium pool
      expect(emptyWordsGame.getCurrentWord()).toBeTruthy();
    });

    it('should handle rapid input changes', () => {
      game.startGame();

      for (let i = 0; i < 100; i++) {
        game.handleInput('a'.repeat(i % 10));
      }

      expect(game.getStatus()).toBe('playing');
    });

    it('should handle unicode input', () => {
      const unicodeGame = new GameState({
        wordGenerator: { customWords: ['日本語'] },
        wordsPerRound: 1
      });

      unicodeGame.startGame();
      unicodeGame.handleInput('日本語');

      expect(unicodeGame.getStatus()).toBe('completed');
    });
  });
});
