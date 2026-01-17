/**
 * Comprehensive tests for InputValidator
 */

import { InputValidator } from '../src/inputValidator';

describe('InputValidator', () => {
  describe('constructor', () => {
    it('should create instance with empty target text by default', () => {
      const validator = new InputValidator();
      expect(validator.getTargetText()).toBe('');
    });

    it('should create instance with provided target text', () => {
      const validator = new InputValidator('hello');
      expect(validator.getTargetText()).toBe('hello');
    });
  });

  describe('setTargetText / getTargetText', () => {
    it('should update target text', () => {
      const validator = new InputValidator('initial');
      validator.setTargetText('updated');
      expect(validator.getTargetText()).toBe('updated');
    });

    it('should handle empty string', () => {
      const validator = new InputValidator('something');
      validator.setTargetText('');
      expect(validator.getTargetText()).toBe('');
    });

    it('should handle special characters', () => {
      const validator = new InputValidator();
      const specialText = 'Hello, World! @#$%';
      validator.setTargetText(specialText);
      expect(validator.getTargetText()).toBe(specialText);
    });
  });

  describe('validate', () => {
    let validator: InputValidator;

    beforeEach(() => {
      validator = new InputValidator('hello');
    });

    it('should validate empty input', () => {
      const result = validator.validate('');
      expect(result.isComplete).toBe(false);
      expect(result.isCorrect).toBe(false);
      expect(result.correctCount).toBe(0);
      expect(result.incorrectCount).toBe(0);
      expect(result.totalTyped).toBe(0);
      expect(result.accuracy).toBe(0);
      expect(result.characters).toHaveLength(0);
      expect(result.remainingText).toBe('hello');
    });

    it('should validate correct partial input', () => {
      const result = validator.validate('hel');
      expect(result.isComplete).toBe(false);
      expect(result.isCorrect).toBe(false);
      expect(result.correctCount).toBe(3);
      expect(result.incorrectCount).toBe(0);
      expect(result.totalTyped).toBe(3);
      expect(result.accuracy).toBe(100);
      expect(result.remainingText).toBe('lo');
    });

    it('should validate incorrect partial input', () => {
      const result = validator.validate('hxx');
      expect(result.isComplete).toBe(false);
      expect(result.isCorrect).toBe(false);
      expect(result.correctCount).toBe(1);
      expect(result.incorrectCount).toBe(2);
      expect(result.accuracy).toBeCloseTo(33.33, 1);
    });

    it('should validate complete correct input', () => {
      const result = validator.validate('hello');
      expect(result.isComplete).toBe(true);
      expect(result.isCorrect).toBe(true);
      expect(result.correctCount).toBe(5);
      expect(result.incorrectCount).toBe(0);
      expect(result.accuracy).toBe(100);
      expect(result.remainingText).toBe('');
    });

    it('should validate complete incorrect input', () => {
      const result = validator.validate('hxllo');
      expect(result.isComplete).toBe(true);
      expect(result.isCorrect).toBe(false);
      expect(result.correctCount).toBe(4);
      expect(result.incorrectCount).toBe(1);
    });

    it('should validate overly long input', () => {
      const result = validator.validate('hello world');
      expect(result.isComplete).toBe(true);
      expect(result.isCorrect).toBe(false);
      expect(result.totalTyped).toBe(11);
      // Characters beyond target length are counted as incorrect
      expect(result.incorrectCount).toBe(6);
    });

    it('should return character-by-character results', () => {
      const result = validator.validate('hXl');
      expect(result.characters).toHaveLength(3);

      expect(result.characters[0]).toEqual({
        char: 'h',
        expected: 'h',
        isCorrect: true,
        position: 0
      });

      expect(result.characters[1]).toEqual({
        char: 'X',
        expected: 'e',
        isCorrect: false,
        position: 1
      });

      expect(result.characters[2]).toEqual({
        char: 'l',
        expected: 'l',
        isCorrect: true,
        position: 2
      });
    });

    it('should handle case sensitivity', () => {
      const result = validator.validate('Hello');
      expect(result.characters[0].isCorrect).toBe(false);
      expect(result.characters[1].isCorrect).toBe(true);
    });

    it('should handle spaces in text', () => {
      validator.setTargetText('hi there');
      const result = validator.validate('hi there');
      expect(result.isComplete).toBe(true);
      expect(result.isCorrect).toBe(true);
    });

    it('should detect incorrect space', () => {
      validator.setTargetText('hithere');
      const result = validator.validate('hi there');
      expect(result.isCorrect).toBe(false);
      expect(result.characters[2].isCorrect).toBe(false);
    });
  });

  describe('isCharCorrect', () => {
    let validator: InputValidator;

    beforeEach(() => {
      validator = new InputValidator('test');
    });

    it('should return true for correct character', () => {
      expect(validator.isCharCorrect('t', 0)).toBe(true);
      expect(validator.isCharCorrect('e', 1)).toBe(true);
      expect(validator.isCharCorrect('s', 2)).toBe(true);
      expect(validator.isCharCorrect('t', 3)).toBe(true);
    });

    it('should return false for incorrect character', () => {
      expect(validator.isCharCorrect('x', 0)).toBe(false);
      expect(validator.isCharCorrect('T', 0)).toBe(false);
    });

    it('should return false for negative position', () => {
      expect(validator.isCharCorrect('t', -1)).toBe(false);
    });

    it('should return false for position beyond text length', () => {
      expect(validator.isCharCorrect('x', 4)).toBe(false);
      expect(validator.isCharCorrect('x', 100)).toBe(false);
    });
  });

  describe('getExpectedChar', () => {
    let validator: InputValidator;

    beforeEach(() => {
      validator = new InputValidator('abc');
    });

    it('should return expected character at valid position', () => {
      expect(validator.getExpectedChar(0)).toBe('a');
      expect(validator.getExpectedChar(1)).toBe('b');
      expect(validator.getExpectedChar(2)).toBe('c');
    });

    it('should return null for negative position', () => {
      expect(validator.getExpectedChar(-1)).toBeNull();
    });

    it('should return null for position beyond text length', () => {
      expect(validator.getExpectedChar(3)).toBeNull();
      expect(validator.getExpectedChar(100)).toBeNull();
    });
  });

  describe('getErrorPositions', () => {
    let validator: InputValidator;

    beforeEach(() => {
      validator = new InputValidator('hello');
    });

    it('should return empty array for correct input', () => {
      expect(validator.getErrorPositions('hel')).toEqual([]);
      expect(validator.getErrorPositions('hello')).toEqual([]);
    });

    it('should return positions of errors', () => {
      expect(validator.getErrorPositions('hXlXo')).toEqual([1, 3]);
    });

    it('should return empty array for empty input', () => {
      expect(validator.getErrorPositions('')).toEqual([]);
    });

    it('should handle all incorrect input', () => {
      expect(validator.getErrorPositions('xxxxx')).toEqual([0, 1, 2, 3, 4]);
    });

    it('should handle input longer than target', () => {
      expect(validator.getErrorPositions('hello!')).toEqual([5]);
    });
  });

  describe('getFirstErrorPosition', () => {
    let validator: InputValidator;

    beforeEach(() => {
      validator = new InputValidator('hello');
    });

    it('should return -1 for correct input', () => {
      expect(validator.getFirstErrorPosition('hello')).toBe(-1);
      expect(validator.getFirstErrorPosition('hel')).toBe(-1);
    });

    it('should return first error position', () => {
      expect(validator.getFirstErrorPosition('Xello')).toBe(0);
      expect(validator.getFirstErrorPosition('hXllo')).toBe(1);
      expect(validator.getFirstErrorPosition('hellX')).toBe(4);
    });

    it('should return -1 for empty input', () => {
      expect(validator.getFirstErrorPosition('')).toBe(-1);
    });
  });

  describe('isExactMatch', () => {
    let validator: InputValidator;

    beforeEach(() => {
      validator = new InputValidator('test');
    });

    it('should return true for exact match', () => {
      expect(validator.isExactMatch('test')).toBe(true);
    });

    it('should return false for partial match', () => {
      expect(validator.isExactMatch('tes')).toBe(false);
    });

    it('should return false for incorrect input', () => {
      expect(validator.isExactMatch('tEst')).toBe(false);
    });

    it('should return false for longer input', () => {
      expect(validator.isExactMatch('testing')).toBe(false);
    });

    it('should return true for empty target with empty input', () => {
      validator.setTargetText('');
      expect(validator.isExactMatch('')).toBe(true);
    });
  });

  describe('isValidPrefix', () => {
    let validator: InputValidator;

    beforeEach(() => {
      validator = new InputValidator('hello world');
    });

    it('should return true for valid prefix', () => {
      expect(validator.isValidPrefix('')).toBe(true);
      expect(validator.isValidPrefix('h')).toBe(true);
      expect(validator.isValidPrefix('hello')).toBe(true);
      expect(validator.isValidPrefix('hello ')).toBe(true);
      expect(validator.isValidPrefix('hello world')).toBe(true);
    });

    it('should return false for invalid prefix', () => {
      expect(validator.isValidPrefix('H')).toBe(false);
      expect(validator.isValidPrefix('world')).toBe(false);
      expect(validator.isValidPrefix('hello!')).toBe(false);
    });

    it('should return false for input longer than target', () => {
      expect(validator.isValidPrefix('hello world!')).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('should handle unicode characters', () => {
      const validator = new InputValidator('日本語');
      const result = validator.validate('日本語');
      expect(result.isCorrect).toBe(true);
      expect(result.correctCount).toBe(3);
    });

    it('should handle emoji', () => {
      const validator = new InputValidator('👋🌍');
      expect(validator.isExactMatch('👋🌍')).toBe(true);
    });

    it('should handle newlines', () => {
      const validator = new InputValidator('line1\nline2');
      const result = validator.validate('line1\nline2');
      expect(result.isCorrect).toBe(true);
    });

    it('should handle tabs', () => {
      const validator = new InputValidator('col1\tcol2');
      expect(validator.isValidPrefix('col1\t')).toBe(true);
    });
  });
});
