/**
 * Game state manager for the typing game
 */

import { WordGenerator, WordGeneratorConfig } from './wordGenerator';
import { InputValidator, ValidationResult } from './inputValidator';
import { ScoreCalculator, ScoreMetrics, ScoreConfig } from './scoreCalculator';
import { Timer, TimerConfig, TimerMode } from './timer';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'completed';

export interface GameConfig {
  wordGenerator?: WordGeneratorConfig;
  scoreCalculator?: ScoreConfig;
  timer?: TimerConfig;
  wordsPerRound?: number;
}

export interface GameSnapshot {
  status: GameStatus;
  currentWord: string;
  userInput: string;
  validation: ValidationResult | null;
  metrics: ScoreMetrics;
  timerDisplay: string;
  wordsCompleted: number;
  totalWords: number;
}

export class GameState {
  private wordGenerator: WordGenerator;
  private inputValidator: InputValidator;
  private scoreCalculator: ScoreCalculator;
  private timer: Timer;

  private status: GameStatus = 'idle';
  private currentWord: string = '';
  private userInput: string = '';
  private wordsCompleted: number = 0;
  private totalWords: number;
  private lastValidation: ValidationResult | null = null;

  constructor(config: GameConfig = {}) {
    this.wordGenerator = new WordGenerator(config.wordGenerator);
    this.inputValidator = new InputValidator();
    this.scoreCalculator = new ScoreCalculator(config.scoreCalculator);
    this.timer = new Timer(config.timer);
    this.totalWords = config.wordsPerRound ?? 10;
  }

  /**
   * Start a new game
   */
  startGame(): void {
    this.status = 'playing';
    this.wordsCompleted = 0;
    this.userInput = '';
    this.lastValidation = null;

    this.wordGenerator.reset();
    this.scoreCalculator.reset();
    this.timer.reset();

    this.nextWord();
    this.scoreCalculator.start();
    this.timer.start();
  }

  /**
   * Pause the current game
   */
  pauseGame(): void {
    if (this.status === 'playing') {
      this.status = 'paused';
      this.timer.pause();
    }
  }

  /**
   * Resume a paused game
   */
  resumeGame(): void {
    if (this.status === 'paused') {
      this.status = 'playing';
      this.timer.resume();
    }
  }

  /**
   * End the current game
   */
  endGame(): void {
    this.status = 'completed';
    this.scoreCalculator.stop();
    this.timer.stop();
  }

  /**
   * Reset game to initial state
   */
  resetGame(): void {
    this.status = 'idle';
    this.currentWord = '';
    this.userInput = '';
    this.wordsCompleted = 0;
    this.lastValidation = null;

    this.wordGenerator.reset();
    this.scoreCalculator.reset();
    this.timer.reset();
  }

  /**
   * Process user input
   */
  handleInput(input: string): ValidationResult {
    if (this.status !== 'playing') {
      return this.lastValidation ?? this.createEmptyValidation();
    }

    this.userInput = input;
    const validation = this.inputValidator.validate(input);
    this.lastValidation = validation;

    // Update score calculator with current counts
    this.scoreCalculator.updateCounts(validation.correctCount, validation.incorrectCount);

    // Check if word is completed correctly
    if (validation.isComplete && validation.isCorrect) {
      this.wordCompleted();
    }

    return validation;
  }

  /**
   * Handle word completion
   */
  private wordCompleted(): void {
    this.wordsCompleted++;
    this.userInput = '';

    if (this.wordsCompleted >= this.totalWords) {
      this.endGame();
    } else {
      this.nextWord();
    }
  }

  /**
   * Load next word
   */
  private nextWord(): void {
    this.currentWord = this.wordGenerator.getRandomWord();
    this.inputValidator.setTargetText(this.currentWord);
    this.userInput = '';
    this.lastValidation = null;
  }

  /**
   * Skip current word (with penalty)
   */
  skipWord(): void {
    if (this.status !== 'playing') {
      return;
    }

    // Add penalty for skipping (count remaining chars as errors)
    const remaining = this.currentWord.length - this.userInput.length;
    this.scoreCalculator.addIncorrectChars(remaining);

    this.wordsCompleted++;
    this.userInput = '';

    if (this.wordsCompleted >= this.totalWords) {
      this.endGame();
    } else {
      this.nextWord();
    }
  }

  /**
   * Get current game snapshot
   */
  getSnapshot(): GameSnapshot {
    return {
      status: this.status,
      currentWord: this.currentWord,
      userInput: this.userInput,
      validation: this.lastValidation,
      metrics: this.scoreCalculator.getMetrics(),
      timerDisplay: this.timer.getFormattedTime(),
      wordsCompleted: this.wordsCompleted,
      totalWords: this.totalWords
    };
  }

  /**
   * Get current game status
   */
  getStatus(): GameStatus {
    return this.status;
  }

  /**
   * Get current word
   */
  getCurrentWord(): string {
    return this.currentWord;
  }

  /**
   * Get current user input
   */
  getUserInput(): string {
    return this.userInput;
  }

  /**
   * Get score metrics
   */
  getMetrics(): ScoreMetrics {
    return this.scoreCalculator.getMetrics();
  }

  /**
   * Get words completed count
   */
  getWordsCompleted(): number {
    return this.wordsCompleted;
  }

  /**
   * Get total words in round
   */
  getTotalWords(): number {
    return this.totalWords;
  }

  /**
   * Set difficulty level
   */
  setDifficulty(difficulty: 'easy' | 'medium' | 'hard'): void {
    this.wordGenerator.setDifficulty(difficulty);
  }

  /**
   * Set timer mode
   */
  setTimerMode(mode: TimerMode): void {
    this.timer.setMode(mode);
  }

  /**
   * Set timer duration (for countdown mode)
   */
  setTimerDuration(durationMs: number): void {
    this.timer.setDuration(durationMs);
  }

  /**
   * Set total words per round
   */
  setTotalWords(count: number): void {
    this.totalWords = count;
  }

  /**
   * Check if game is active (playing or paused)
   */
  isGameActive(): boolean {
    return this.status === 'playing' || this.status === 'paused';
  }

  private createEmptyValidation(): ValidationResult {
    return {
      isComplete: false,
      isCorrect: false,
      correctCount: 0,
      incorrectCount: 0,
      totalTyped: 0,
      accuracy: 0,
      characters: [],
      remainingText: this.currentWord
    };
  }
}
