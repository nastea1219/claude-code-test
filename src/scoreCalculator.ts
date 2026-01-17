/**
 * Score calculator for typing game metrics
 */

export interface ScoreMetrics {
  correctChars: number;
  incorrectChars: number;
  totalChars: number;
  accuracy: number;
  wpm: number;
  cpm: number;
  elapsedTimeMs: number;
  score: number;
}

export interface ScoreConfig {
  basePointsPerChar?: number;
  accuracyBonus?: number;
  speedBonus?: number;
  penaltyPerError?: number;
}

const DEFAULT_CONFIG: Required<ScoreConfig> = {
  basePointsPerChar: 10,
  accuracyBonus: 50,
  speedBonus: 100,
  penaltyPerError: 5
};

export class ScoreCalculator {
  private config: Required<ScoreConfig>;
  private correctChars: number = 0;
  private incorrectChars: number = 0;
  private startTime: number | null = null;
  private endTime: number | null = null;

  constructor(config: ScoreConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Start tracking time
   */
  start(): void {
    // Don't restart if already running
    if (this.startTime !== null && this.endTime === null) {
      return;
    }
    this.startTime = Date.now();
    this.endTime = null;
  }

  /**
   * Stop tracking time
   */
  stop(): void {
    if (this.startTime !== null) {
      this.endTime = Date.now();
    }
  }

  /**
   * Check if scoring is active
   */
  isActive(): boolean {
    return this.startTime !== null && this.endTime === null;
  }

  /**
   * Get elapsed time in milliseconds
   */
  getElapsedTimeMs(): number {
    if (this.startTime === null) {
      return 0;
    }

    const endTime = this.endTime ?? Date.now();
    return endTime - this.startTime;
  }

  /**
   * Get elapsed time in seconds
   */
  getElapsedTimeSec(): number {
    return this.getElapsedTimeMs() / 1000;
  }

  /**
   * Record correct characters typed
   */
  addCorrectChars(count: number): void {
    this.correctChars += count;
  }

  /**
   * Record incorrect characters typed
   */
  addIncorrectChars(count: number): void {
    this.incorrectChars += count;
  }

  /**
   * Update character counts directly
   */
  updateCounts(correct: number, incorrect: number): void {
    this.correctChars = correct;
    this.incorrectChars = incorrect;
  }

  /**
   * Calculate accuracy percentage (0-100)
   */
  calculateAccuracy(): number {
    const total = this.correctChars + this.incorrectChars;
    if (total === 0) {
      return 0;
    }
    return (this.correctChars / total) * 100;
  }

  /**
   * Calculate words per minute (WPM)
   * Standard: 5 characters = 1 word
   */
  calculateWPM(): number {
    const elapsedMinutes = this.getElapsedTimeMs() / 60000;
    if (elapsedMinutes === 0) {
      return 0;
    }

    // Only count correct characters for WPM
    const words = this.correctChars / 5;
    return Math.round(words / elapsedMinutes);
  }

  /**
   * Calculate characters per minute (CPM)
   */
  calculateCPM(): number {
    const elapsedMinutes = this.getElapsedTimeMs() / 60000;
    if (elapsedMinutes === 0) {
      return 0;
    }

    return Math.round(this.correctChars / elapsedMinutes);
  }

  /**
   * Calculate raw WPM (including errors)
   */
  calculateRawWPM(): number {
    const elapsedMinutes = this.getElapsedTimeMs() / 60000;
    if (elapsedMinutes === 0) {
      return 0;
    }

    const totalChars = this.correctChars + this.incorrectChars;
    const words = totalChars / 5;
    return Math.round(words / elapsedMinutes);
  }

  /**
   * Calculate total score
   */
  calculateScore(): number {
    const accuracy = this.calculateAccuracy();
    const wpm = this.calculateWPM();

    // Base score from correct characters
    let score = this.correctChars * this.config.basePointsPerChar;

    // Accuracy bonus (only if accuracy >= 90%)
    if (accuracy >= 90) {
      score += this.config.accuracyBonus * (accuracy / 100);
    }

    // Speed bonus (scaled by WPM, bonus kicks in at 40+ WPM)
    if (wpm >= 40) {
      score += this.config.speedBonus * (wpm / 100);
    }

    // Penalty for errors
    score -= this.incorrectChars * this.config.penaltyPerError;

    return Math.max(0, Math.round(score));
  }

  /**
   * Get all metrics
   */
  getMetrics(): ScoreMetrics {
    return {
      correctChars: this.correctChars,
      incorrectChars: this.incorrectChars,
      totalChars: this.correctChars + this.incorrectChars,
      accuracy: this.calculateAccuracy(),
      wpm: this.calculateWPM(),
      cpm: this.calculateCPM(),
      elapsedTimeMs: this.getElapsedTimeMs(),
      score: this.calculateScore()
    };
  }

  /**
   * Reset all stats
   */
  reset(): void {
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.startTime = null;
    this.endTime = null;
  }

  /**
   * Get correct character count
   */
  getCorrectChars(): number {
    return this.correctChars;
  }

  /**
   * Get incorrect character count
   */
  getIncorrectChars(): number {
    return this.incorrectChars;
  }
}
