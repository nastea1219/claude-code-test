/**
 * Comprehensive tests for Timer
 */

import { Timer, TimerCallback } from '../src/timer';

describe('Timer', () => {
  let timer: Timer;

  beforeEach(() => {
    timer = new Timer();
    jest.useFakeTimers();
  });

  afterEach(() => {
    timer.stop();
    jest.useRealTimers();
  });

  describe('constructor', () => {
    it('should create timer with default configuration', () => {
      const t = new Timer();
      const state = t.getState();

      expect(state.mode).toBe('countup');
      expect(state.durationMs).toBe(60000);
      expect(state.isRunning).toBe(false);
      expect(state.isPaused).toBe(false);
    });

    it('should accept custom configuration', () => {
      const t = new Timer({
        mode: 'countdown',
        durationMs: 30000,
        intervalMs: 50
      });
      const state = t.getState();

      expect(state.mode).toBe('countdown');
      expect(state.durationMs).toBe(30000);
    });

    it('should accept callbacks in configuration', () => {
      const onTick = jest.fn();
      const onComplete = jest.fn();

      const t = new Timer({ onTick, onComplete, mode: 'countdown', durationMs: 1000 });
      t.start();

      jest.advanceTimersByTime(100);
      expect(onTick).toHaveBeenCalled();

      jest.advanceTimersByTime(1000);
      expect(onComplete).toHaveBeenCalled();
    });
  });

  describe('start / stop', () => {
    it('should start the timer', () => {
      timer.start();
      expect(timer.getIsRunning()).toBe(true);
      expect(timer.getIsPaused()).toBe(false);
    });

    it('should stop the timer', () => {
      timer.start();
      timer.stop();
      expect(timer.getIsRunning()).toBe(false);
    });

    it('should not restart if already running', () => {
      timer.start();
      jest.advanceTimersByTime(1000);

      timer.start();
      expect(timer.getElapsedMs()).toBeGreaterThanOrEqual(1000);
    });

    it('should resume from pause when start is called', () => {
      timer.start();
      jest.advanceTimersByTime(1000);
      timer.pause();

      const pausedTime = timer.getElapsedMs();
      jest.advanceTimersByTime(500);

      timer.start();
      jest.advanceTimersByTime(500);

      // Should have: pausedTime + 500ms (not the 500ms during pause)
      expect(timer.getElapsedMs()).toBeCloseTo(pausedTime + 500, -2);
    });
  });

  describe('pause / resume', () => {
    it('should pause the timer', () => {
      timer.start();
      timer.pause();

      expect(timer.getIsPaused()).toBe(true);
      expect(timer.getIsRunning()).toBe(true); // Still considered "running" but paused
    });

    it('should not count time while paused', () => {
      timer.start();
      jest.advanceTimersByTime(1000);
      timer.pause();

      const timeAtPause = timer.getElapsedMs();
      jest.advanceTimersByTime(5000);

      expect(timer.getElapsedMs()).toBe(timeAtPause);
    });

    it('should resume correctly', () => {
      timer.start();
      jest.advanceTimersByTime(1000);
      timer.pause();
      jest.advanceTimersByTime(2000); // This time should not count

      timer.resume();
      jest.advanceTimersByTime(1000);

      // Total: 1000 + 1000 = 2000ms (not 4000ms)
      expect(timer.getElapsedMs()).toBe(2000);
    });

    it('should do nothing if not running', () => {
      timer.pause();
      expect(timer.getIsPaused()).toBe(false);
    });

    it('should do nothing if already paused', () => {
      timer.start();
      timer.pause();
      timer.pause();
      expect(timer.getIsPaused()).toBe(true);
    });

    it('resume should do nothing if not paused', () => {
      timer.start();
      timer.resume();
      expect(timer.getIsRunning()).toBe(true);
    });
  });

  describe('reset', () => {
    it('should reset all state', () => {
      timer.start();
      jest.advanceTimersByTime(5000);
      timer.pause();

      timer.reset();

      expect(timer.getElapsedMs()).toBe(0);
      expect(timer.getIsRunning()).toBe(false);
      expect(timer.getIsPaused()).toBe(false);
    });
  });

  describe('getElapsedMs / getElapsedSec', () => {
    it('should return 0 before start', () => {
      expect(timer.getElapsedMs()).toBe(0);
      expect(timer.getElapsedSec()).toBe(0);
    });

    it('should track elapsed time', () => {
      timer.start();
      jest.advanceTimersByTime(2500);

      expect(timer.getElapsedMs()).toBe(2500);
      expect(timer.getElapsedSec()).toBe(2); // Floors to 2
    });
  });

  describe('getRemainingMs / getRemainingSec (countdown mode)', () => {
    beforeEach(() => {
      timer = new Timer({ mode: 'countdown', durationMs: 10000 });
    });

    it('should return full duration before start', () => {
      expect(timer.getRemainingMs()).toBe(10000);
      expect(timer.getRemainingSec()).toBe(10);
    });

    it('should decrease as time passes', () => {
      timer.start();
      jest.advanceTimersByTime(3000);

      expect(timer.getRemainingMs()).toBe(7000);
      expect(timer.getRemainingSec()).toBe(7);
    });

    it('should not go below 0', () => {
      timer.start();
      jest.advanceTimersByTime(15000);

      expect(timer.getRemainingMs()).toBe(0);
      expect(timer.getRemainingSec()).toBe(0);
    });

    it('should return Infinity for countup mode', () => {
      const countupTimer = new Timer({ mode: 'countup' });
      expect(countupTimer.getRemainingMs()).toBe(Infinity);
    });
  });

  describe('getFormattedTime', () => {
    it('should format time as MM:SS', () => {
      timer.start();
      jest.advanceTimersByTime(65000); // 1:05

      expect(timer.getFormattedTime()).toBe('01:05');
    });

    it('should pad single digits', () => {
      timer.start();
      jest.advanceTimersByTime(5000);

      expect(timer.getFormattedTime()).toBe('00:05');
    });

    it('should show remaining time in countdown mode', () => {
      timer = new Timer({ mode: 'countdown', durationMs: 120000 }); // 2 minutes
      timer.start();
      jest.advanceTimersByTime(30000);

      expect(timer.getFormattedTime()).toBe('01:30');
    });

    it('should handle long durations', () => {
      timer.start();
      jest.advanceTimersByTime(3661000); // 61 minutes, 1 second

      expect(timer.getFormattedTime()).toBe('61:01');
    });
  });

  describe('getState', () => {
    it('should return complete timer state', () => {
      timer = new Timer({ mode: 'countdown', durationMs: 30000 });
      timer.start();
      jest.advanceTimersByTime(10000);

      const state = timer.getState();

      expect(state.isRunning).toBe(true);
      expect(state.isPaused).toBe(false);
      expect(state.mode).toBe('countdown');
      expect(state.elapsedMs).toBe(10000);
      expect(state.remainingMs).toBe(20000);
      expect(state.durationMs).toBe(30000);
    });
  });

  describe('isComplete (countdown mode)', () => {
    beforeEach(() => {
      timer = new Timer({ mode: 'countdown', durationMs: 5000 });
    });

    it('should return false when time remains', () => {
      timer.start();
      jest.advanceTimersByTime(3000);

      expect(timer.isComplete()).toBe(false);
    });

    it('should return true when countdown reaches 0', () => {
      timer.start();
      jest.advanceTimersByTime(6000);

      expect(timer.isComplete()).toBe(true);
    });

    it('should always return false for countup mode', () => {
      const countupTimer = new Timer({ mode: 'countup' });
      countupTimer.start();
      jest.advanceTimersByTime(1000000);

      expect(countupTimer.isComplete()).toBe(false);
    });
  });

  describe('setMode / setDuration', () => {
    it('should change timer mode', () => {
      timer.setMode('countdown');
      expect(timer.getState().mode).toBe('countdown');

      timer.setMode('countup');
      expect(timer.getState().mode).toBe('countup');
    });

    it('should change duration', () => {
      timer.setDuration(90000);
      expect(timer.getState().durationMs).toBe(90000);
    });
  });

  describe('setOnTick / setOnComplete', () => {
    it('should call onTick at intervals', () => {
      const onTick = jest.fn();
      timer.setOnTick(onTick);
      timer.start();

      jest.advanceTimersByTime(500);

      expect(onTick).toHaveBeenCalled();
    });

    it('should pass current time to onTick', () => {
      const onTick = jest.fn();
      timer.setOnTick(onTick);
      timer.start();

      jest.advanceTimersByTime(200);

      expect(onTick).toHaveBeenCalledWith(expect.any(Number));
    });

    it('should call onComplete when countdown finishes', () => {
      timer = new Timer({ mode: 'countdown', durationMs: 1000 });
      const onComplete = jest.fn();
      timer.setOnComplete(onComplete);
      timer.start();

      jest.advanceTimersByTime(1100);

      expect(onComplete).toHaveBeenCalledWith(0);
    });

    it('should stop timer when countdown completes', () => {
      timer = new Timer({ mode: 'countdown', durationMs: 1000 });
      timer.start();

      jest.advanceTimersByTime(1500);

      expect(timer.getIsRunning()).toBe(false);
    });
  });

  describe('multiple pause/resume cycles', () => {
    it('should correctly track time across multiple pauses', () => {
      timer.start();

      // First segment: 1 second
      jest.advanceTimersByTime(1000);
      timer.pause();
      jest.advanceTimersByTime(500); // Should not count

      // Second segment: 1 second
      timer.resume();
      jest.advanceTimersByTime(1000);
      timer.pause();
      jest.advanceTimersByTime(2000); // Should not count

      // Third segment: 1 second
      timer.resume();
      jest.advanceTimersByTime(1000);

      // Total: 3 seconds
      expect(timer.getElapsedMs()).toBe(3000);
    });
  });

  describe('edge cases', () => {
    it('should handle very small intervals', () => {
      timer = new Timer({ intervalMs: 10 });
      const onTick = jest.fn();
      timer.setOnTick(onTick);
      timer.start();

      jest.advanceTimersByTime(100);

      expect(onTick.mock.calls.length).toBeGreaterThanOrEqual(9);
    });

    it('should handle 0 duration countdown', () => {
      timer = new Timer({ mode: 'countdown', durationMs: 0 });
      const onComplete = jest.fn();
      timer.setOnComplete(onComplete);
      timer.start();

      jest.advanceTimersByTime(100);

      expect(onComplete).toHaveBeenCalled();
    });

    it('should not leak intervals after stop', () => {
      const onTick = jest.fn();
      timer.setOnTick(onTick);
      timer.start();
      timer.stop();

      const callsAtStop = onTick.mock.calls.length;
      jest.advanceTimersByTime(1000);

      expect(onTick.mock.calls.length).toBe(callsAtStop);
    });

    it('should not leak intervals after reset', () => {
      const onTick = jest.fn();
      timer.setOnTick(onTick);
      timer.start();
      timer.reset();

      const callsAtReset = onTick.mock.calls.length;
      jest.advanceTimersByTime(1000);

      expect(onTick.mock.calls.length).toBe(callsAtReset);
    });
  });
});
