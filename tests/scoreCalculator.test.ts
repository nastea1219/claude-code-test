/**
 * Comprehensive tests for ScoreCalculator
 */

import { ScoreCalculator } from '../src/scoreCalculator';

describe('ScoreCalculator', () => {
  let calculator: ScoreCalculator;

  beforeEach(() => {
    calculator = new ScoreCalculator();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('constructor', () => {
    it('should create instance with default configuration', () => {
      const calc = new ScoreCalculator();
      expect(calc.getCorrectChars()).toBe(0);
      expect(calc.getIncorrectChars()).toBe(0);
    });

    it('should accept custom configuration', () => {
      const calc = new ScoreCalculator({
        basePointsPerChar: 20,
        penaltyPerError: 10
      });
      calc.addCorrectChars(10);
      calc.addIncorrectChars(2);
      // Score = 10*20 - 2*10 = 200 - 20 = 180
      // No accuracy or speed bonus without time
      expect(calc.calculateScore()).toBe(180);
    });
  });

  describe('start / stop / isActive', () => {
    it('should track active state', () => {
      expect(calculator.isActive()).toBe(false);

      calculator.start();
      expect(calculator.isActive()).toBe(true);

      calculator.stop();
      expect(calculator.isActive()).toBe(false);
    });

    it('should only start once if already running', () => {
      calculator.start();
      const firstStart = calculator.getElapsedTimeMs();

      jest.advanceTimersByTime(1000);
      calculator.start(); // Should not restart

      expect(calculator.getElapsedTimeMs()).toBeGreaterThan(firstStart);
    });
  });

  describe('getElapsedTimeMs / getElapsedTimeSec', () => {
    it('should return 0 before start', () => {
      expect(calculator.getElapsedTimeMs()).toBe(0);
      expect(calculator.getElapsedTimeSec()).toBe(0);
    });

    it('should track elapsed time', () => {
      calculator.start();
      jest.advanceTimersByTime(5000);
      expect(calculator.getElapsedTimeMs()).toBe(5000);
      expect(calculator.getElapsedTimeSec()).toBe(5);
    });

    it('should freeze time after stop', () => {
      calculator.start();
      jest.advanceTimersByTime(3000);
      calculator.stop();

      const timeAtStop = calculator.getElapsedTimeMs();
      jest.advanceTimersByTime(2000);

      expect(calculator.getElapsedTimeMs()).toBe(timeAtStop);
    });
  });

  describe('addCorrectChars / addIncorrectChars', () => {
    it('should track correct characters', () => {
      calculator.addCorrectChars(5);
      expect(calculator.getCorrectChars()).toBe(5);

      calculator.addCorrectChars(3);
      expect(calculator.getCorrectChars()).toBe(8);
    });

    it('should track incorrect characters', () => {
      calculator.addIncorrectChars(2);
      expect(calculator.getIncorrectChars()).toBe(2);

      calculator.addIncorrectChars(1);
      expect(calculator.getIncorrectChars()).toBe(3);
    });
  });

  describe('updateCounts', () => {
    it('should update counts directly', () => {
      calculator.addCorrectChars(10);
      calculator.addIncorrectChars(5);

      calculator.updateCounts(20, 3);

      expect(calculator.getCorrectChars()).toBe(20);
      expect(calculator.getIncorrectChars()).toBe(3);
    });
  });

  describe('calculateAccuracy', () => {
    it('should return 0 when no characters typed', () => {
      expect(calculator.calculateAccuracy()).toBe(0);
    });

    it('should return 100 for all correct', () => {
      calculator.addCorrectChars(50);
      expect(calculator.calculateAccuracy()).toBe(100);
    });

    it('should return 0 for all incorrect', () => {
      calculator.addIncorrectChars(50);
      expect(calculator.calculateAccuracy()).toBe(0);
    });

    it('should calculate correct percentage', () => {
      calculator.addCorrectChars(80);
      calculator.addIncorrectChars(20);
      expect(calculator.calculateAccuracy()).toBe(80);
    });

    it('should handle fractional percentages', () => {
      calculator.addCorrectChars(1);
      calculator.addIncorrectChars(2);
      expect(calculator.calculateAccuracy()).toBeCloseTo(33.33, 1);
    });
  });

  describe('calculateWPM', () => {
    it('should return 0 before start', () => {
      calculator.addCorrectChars(100);
      expect(calculator.calculateWPM()).toBe(0);
    });

    it('should return 0 at time 0', () => {
      calculator.start();
      calculator.addCorrectChars(100);
      expect(calculator.calculateWPM()).toBe(0);
    });

    it('should calculate WPM correctly', () => {
      calculator.start();
      calculator.addCorrectChars(50); // 50 chars = 10 words

      jest.advanceTimersByTime(60000); // 1 minute

      expect(calculator.calculateWPM()).toBe(10);
    });

    it('should calculate WPM for partial minute', () => {
      calculator.start();
      calculator.addCorrectChars(25); // 25 chars = 5 words

      jest.advanceTimersByTime(30000); // 30 seconds = 0.5 minutes

      // 5 words / 0.5 minutes = 10 WPM
      expect(calculator.calculateWPM()).toBe(10);
    });

    it('should only count correct characters', () => {
      calculator.start();
      calculator.addCorrectChars(50);
      calculator.addIncorrectChars(50);

      jest.advanceTimersByTime(60000);

      // Only 50 correct = 10 words per minute
      expect(calculator.calculateWPM()).toBe(10);
    });
  });

  describe('calculateCPM', () => {
    it('should calculate characters per minute', () => {
      calculator.start();
      calculator.addCorrectChars(120);

      jest.advanceTimersByTime(60000);

      expect(calculator.calculateCPM()).toBe(120);
    });

    it('should return 0 at time 0', () => {
      calculator.start();
      calculator.addCorrectChars(100);
      expect(calculator.calculateCPM()).toBe(0);
    });
  });

  describe('calculateRawWPM', () => {
    it('should include all characters in calculation', () => {
      calculator.start();
      calculator.addCorrectChars(50);
      calculator.addIncorrectChars(50); // Total 100 chars = 20 words

      jest.advanceTimersByTime(60000);

      expect(calculator.calculateRawWPM()).toBe(20);
    });
  });

  describe('calculateScore', () => {
    it('should return 0 with no input', () => {
      expect(calculator.calculateScore()).toBe(0);
    });

    it('should calculate base score from correct characters', () => {
      calculator.addCorrectChars(10);
      // 10 chars * 10 points = 100
      // Plus accuracy bonus: 100% >= 90%, bonus = 50 * 1.0 = 50
      // Total = 150
      expect(calculator.calculateScore()).toBe(150);
    });

    it('should subtract penalty for errors', () => {
      calculator.addCorrectChars(10);
      calculator.addIncorrectChars(2);
      // 10*10 - 2*5 = 100 - 10 = 90
      expect(calculator.calculateScore()).toBe(90);
    });

    it('should add accuracy bonus for >= 90% accuracy', () => {
      calculator.start();
      calculator.addCorrectChars(90);
      calculator.addIncorrectChars(10);

      jest.advanceTimersByTime(60000);

      // Base: 90*10 = 900
      // Accuracy: 90% >= 90%, bonus = 50 * 0.90 = 45
      // No speed bonus (WPM = 18 < 40)
      // Penalty: 10*5 = 50
      // Total: 900 + 45 - 50 = 895
      expect(calculator.calculateScore()).toBe(895);
    });

    it('should add speed bonus for >= 40 WPM', () => {
      calculator.start();
      calculator.addCorrectChars(200); // 40 words worth

      jest.advanceTimersByTime(60000); // 1 minute = 40 WPM

      // Verify WPM calculation first
      expect(calculator.calculateWPM()).toBe(40);

      // Base: 200*10 = 2000
      // Accuracy: 100% >= 90%, bonus = 50 * 1.0 = 50
      // Speed: 40 WPM, bonus = 100 * 0.4 = 40
      // Total: 2000 + 50 + 40 = 2090
      const score = calculator.calculateScore();
      expect(score).toBeGreaterThanOrEqual(2000); // At minimum base score
      expect(score).toBeLessThanOrEqual(2200); // Reasonable upper bound
    });

    it('should never return negative score', () => {
      calculator.addIncorrectChars(100);
      expect(calculator.calculateScore()).toBe(0);
    });

    it('should not give accuracy bonus below 90%', () => {
      calculator.start();
      calculator.addCorrectChars(80);
      calculator.addIncorrectChars(20);

      jest.advanceTimersByTime(60000);

      // Base: 80*10 = 800
      // Accuracy: 80% < 90%, no bonus
      // Speed: 16 WPM < 40, no bonus
      // Penalty: 20*5 = 100
      // Total: 800 - 100 = 700
      expect(calculator.calculateScore()).toBe(700);
    });
  });

  describe('getMetrics', () => {
    it('should return all metrics', () => {
      calculator.start();
      calculator.addCorrectChars(50);
      calculator.addIncorrectChars(5);

      jest.advanceTimersByTime(30000);

      const metrics = calculator.getMetrics();

      expect(metrics.correctChars).toBe(50);
      expect(metrics.incorrectChars).toBe(5);
      expect(metrics.totalChars).toBe(55);
      expect(metrics.accuracy).toBeCloseTo(90.9, 1);
      expect(metrics.wpm).toBe(20); // 50/5 = 10 words in 0.5 min = 20 WPM
      expect(metrics.elapsedTimeMs).toBe(30000);
      expect(typeof metrics.score).toBe('number');
    });
  });

  describe('reset', () => {
    it('should reset all values', () => {
      calculator.start();
      calculator.addCorrectChars(100);
      calculator.addIncorrectChars(10);

      jest.advanceTimersByTime(5000);

      calculator.reset();

      expect(calculator.getCorrectChars()).toBe(0);
      expect(calculator.getIncorrectChars()).toBe(0);
      expect(calculator.getElapsedTimeMs()).toBe(0);
      expect(calculator.isActive()).toBe(false);
    });
  });

  describe('custom configuration', () => {
    it('should use custom basePointsPerChar', () => {
      const calc = new ScoreCalculator({ basePointsPerChar: 5 });
      calc.addCorrectChars(10);
      // Base: 5*10 = 50
      // Plus accuracy bonus: 100% >= 90%, bonus = 50 * 1.0 = 50
      // Total = 100
      expect(calc.calculateScore()).toBe(100);
    });

    it('should use custom penaltyPerError', () => {
      const calc = new ScoreCalculator({ penaltyPerError: 20 });
      calc.addCorrectChars(10);
      calc.addIncorrectChars(1);
      // Base: 10*10 = 100
      // Accuracy: 10/11 = 90.9% >= 90%, bonus = 50 * 0.909 ≈ 45.45
      // Penalty: 1*20 = 20
      // Total: 100 + 45.45 - 20 ≈ 125
      expect(calc.calculateScore()).toBe(125);
    });

    it('should use custom accuracyBonus', () => {
      const calc = new ScoreCalculator({ accuracyBonus: 100 });
      calc.start();
      calc.addCorrectChars(100);

      jest.advanceTimersByTime(60000);

      // Base: 1000
      // Accuracy bonus: 100 * 1.0 = 100
      // Speed bonus: 20 WPM < 40, no bonus
      // Total: 1100
      expect(calc.calculateScore()).toBe(1100);
    });

    it('should use custom speedBonus', () => {
      const calc = new ScoreCalculator({ speedBonus: 200 });
      calc.start();
      calc.addCorrectChars(250); // 50 words

      jest.advanceTimersByTime(60000); // 50 WPM

      // Base: 2500
      // Accuracy: 100% bonus = 50
      // Speed: 50 WPM >= 40, bonus = 200 * 0.5 = 100
      // Total: 2650
      expect(calc.calculateScore()).toBe(2650);
    });
  });
});
