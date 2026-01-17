/**
 * Timer for typing game - supports countdown and count-up modes
 */

export type TimerMode = 'countdown' | 'countup';
export type TimerCallback = (timeMs: number) => void;

export interface TimerConfig {
  mode?: TimerMode;
  durationMs?: number;
  intervalMs?: number;
  onTick?: TimerCallback;
  onComplete?: TimerCallback;
}

export interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  mode: TimerMode;
  elapsedMs: number;
  remainingMs: number;
  durationMs: number;
}

export class Timer {
  private mode: TimerMode;
  private durationMs: number;
  private intervalMs: number;
  private onTick?: TimerCallback;
  private onComplete?: TimerCallback;

  private startTime: number | null = null;
  private pausedTime: number | null = null;
  private totalPausedMs: number = 0;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private isRunning: boolean = false;
  private isPaused: boolean = false;

  constructor(config: TimerConfig = {}) {
    this.mode = config.mode ?? 'countup';
    this.durationMs = config.durationMs ?? 60000; // Default 60 seconds
    this.intervalMs = config.intervalMs ?? 100; // Default 100ms updates
    this.onTick = config.onTick;
    this.onComplete = config.onComplete;
  }

  /**
   * Start the timer
   */
  start(): void {
    if (this.isRunning && !this.isPaused) {
      return; // Already running
    }

    if (this.isPaused && this.pausedTime !== null) {
      // Resume from pause
      this.totalPausedMs += Date.now() - this.pausedTime;
      this.pausedTime = null;
      this.isPaused = false;
    } else {
      // Fresh start
      this.startTime = Date.now();
      this.totalPausedMs = 0;
    }

    this.isRunning = true;
    this.startInterval();
  }

  /**
   * Pause the timer
   */
  pause(): void {
    if (!this.isRunning || this.isPaused) {
      return;
    }

    this.pausedTime = Date.now();
    this.isPaused = true;
    this.stopInterval();
  }

  /**
   * Resume the timer (alias for start when paused)
   */
  resume(): void {
    if (this.isPaused) {
      this.start();
    }
  }

  /**
   * Stop the timer completely
   */
  stop(): void {
    this.stopInterval();
    // Capture the stop time so getElapsedMs doesn't continue counting
    if (this.isRunning && !this.isPaused && this.startTime !== null) {
      this.pausedTime = Date.now();
    }
    this.isRunning = false;
    this.isPaused = false;
  }

  /**
   * Reset the timer to initial state
   */
  reset(): void {
    this.stop();
    this.startTime = null;
    this.pausedTime = null;
    this.totalPausedMs = 0;
  }

  /**
   * Get elapsed time in milliseconds
   */
  getElapsedMs(): number {
    if (this.startTime === null) {
      return 0;
    }

    // Use pausedTime if paused or stopped, otherwise use current time
    const currentTime = this.pausedTime !== null
      ? this.pausedTime
      : Date.now();

    return currentTime - this.startTime - this.totalPausedMs;
  }

  /**
   * Get remaining time in milliseconds (for countdown mode)
   */
  getRemainingMs(): number {
    if (this.mode === 'countup') {
      return Infinity;
    }

    const remaining = this.durationMs - this.getElapsedMs();
    return Math.max(0, remaining);
  }

  /**
   * Get elapsed time in seconds
   */
  getElapsedSec(): number {
    return Math.floor(this.getElapsedMs() / 1000);
  }

  /**
   * Get remaining time in seconds
   */
  getRemainingSec(): number {
    return Math.ceil(this.getRemainingMs() / 1000);
  }

  /**
   * Get formatted time string (MM:SS)
   */
  getFormattedTime(): string {
    const ms = this.mode === 'countdown' ? this.getRemainingMs() : this.getElapsedMs();
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * Get current timer state
   */
  getState(): TimerState {
    return {
      isRunning: this.isRunning,
      isPaused: this.isPaused,
      mode: this.mode,
      elapsedMs: this.getElapsedMs(),
      remainingMs: this.getRemainingMs(),
      durationMs: this.durationMs
    };
  }

  /**
   * Check if timer is currently running
   */
  getIsRunning(): boolean {
    return this.isRunning;
  }

  /**
   * Check if timer is paused
   */
  getIsPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Check if timer has completed (countdown reached 0)
   */
  isComplete(): boolean {
    if (this.mode === 'countup') {
      return false;
    }
    return this.getRemainingMs() <= 0;
  }

  /**
   * Set timer mode
   */
  setMode(mode: TimerMode): void {
    this.mode = mode;
  }

  /**
   * Set duration (for countdown mode)
   */
  setDuration(durationMs: number): void {
    this.durationMs = durationMs;
  }

  /**
   * Set tick callback
   */
  setOnTick(callback: TimerCallback): void {
    this.onTick = callback;
  }

  /**
   * Set completion callback
   */
  setOnComplete(callback: TimerCallback): void {
    this.onComplete = callback;
  }

  private startInterval(): void {
    this.stopInterval();

    this.intervalId = setInterval(() => {
      const timeMs = this.mode === 'countdown' ? this.getRemainingMs() : this.getElapsedMs();

      if (this.onTick) {
        this.onTick(timeMs);
      }

      // Check for countdown completion
      if (this.mode === 'countdown' && this.getRemainingMs() <= 0) {
        this.stop();
        if (this.onComplete) {
          this.onComplete(0);
        }
      }
    }, this.intervalMs);
  }

  private stopInterval(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
