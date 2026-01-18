/**
 * Comprehensive tests for WordGenerator
 */

import { WordGenerator, EASY_WORDS, MEDIUM_WORDS, HARD_PHRASES } from '../src/wordGenerator';

describe('WordGenerator', () => {
  describe('constructor', () => {
    it('should create instance with default configuration', () => {
      const generator = new WordGenerator();
      expect(generator.getDifficulty()).toBe('medium');
    });

    it('should create instance with custom difficulty', () => {
      const generator = new WordGenerator({ difficulty: 'easy' });
      expect(generator.getDifficulty()).toBe('easy');
    });

    it('should create instance with custom words', () => {
      const customWords = ['apple', 'banana', 'cherry'];
      const generator = new WordGenerator({ customWords });
      expect(generator.getWordPool()).toEqual(customWords);
    });

    it('should use custom words over default pool when provided', () => {
      const customWords = ['test1', 'test2'];
      const generator = new WordGenerator({ difficulty: 'hard', customWords });
      expect(generator.getWordPool()).toEqual(customWords);
    });
  });

  describe('getWordPool', () => {
    it('should return easy words for easy difficulty', () => {
      const generator = new WordGenerator({ difficulty: 'easy' });
      expect(generator.getWordPool()).toEqual(EASY_WORDS);
    });

    it('should return medium words for medium difficulty', () => {
      const generator = new WordGenerator({ difficulty: 'medium' });
      expect(generator.getWordPool()).toEqual(MEDIUM_WORDS);
    });

    it('should return hard phrases for hard difficulty', () => {
      const generator = new WordGenerator({ difficulty: 'hard' });
      expect(generator.getWordPool()).toEqual(HARD_PHRASES);
    });

    it('should return medium words for unknown difficulty', () => {
      const generator = new WordGenerator();
      // @ts-expect-error - Testing invalid difficulty
      generator['difficulty'] = 'unknown';
      expect(generator.getWordPool()).toEqual(MEDIUM_WORDS);
    });
  });

  describe('getRandomWord', () => {
    it('should return a word from the pool', () => {
      const generator = new WordGenerator({ difficulty: 'easy' });
      const word = generator.getRandomWord();
      expect(EASY_WORDS).toContain(word);
    });

    it('should return different words on consecutive calls', () => {
      const generator = new WordGenerator({ difficulty: 'medium' });
      const words = new Set<string>();

      for (let i = 0; i < 5; i++) {
        words.add(generator.getRandomWord());
      }

      // Should have at least 2 different words (statistically almost certain)
      expect(words.size).toBeGreaterThanOrEqual(2);
    });

    it('should not repeat words until all are used', () => {
      const customWords = ['a', 'b', 'c'];
      const generator = new WordGenerator({ customWords });

      const firstRound: string[] = [];
      for (let i = 0; i < customWords.length; i++) {
        firstRound.push(generator.getRandomWord());
      }

      // All words should be used exactly once
      expect(firstRound.sort()).toEqual(customWords.sort());
    });

    it('should reset used indices when all words have been used', () => {
      const customWords = ['a', 'b'];
      const generator = new WordGenerator({ customWords });

      generator.getRandomWord();
      generator.getRandomWord();

      // Should not throw when getting a third word
      expect(() => generator.getRandomWord()).not.toThrow();
    });

    it('should fall back to default pool when customWords is empty', () => {
      // When customWords is empty array, it falls back to default difficulty pool
      const generator = new WordGenerator({ customWords: [] });
      const word = generator.getRandomWord();
      expect(MEDIUM_WORDS).toContain(word);
    });
  });

  describe('getRandomWords', () => {
    it('should return specified number of words', () => {
      const generator = new WordGenerator({ difficulty: 'easy' });
      const words = generator.getRandomWords(5);
      expect(words).toHaveLength(5);
    });

    it('should return empty array for count of 0', () => {
      const generator = new WordGenerator();
      const words = generator.getRandomWords(0);
      expect(words).toEqual([]);
    });

    it('should return all valid words', () => {
      const generator = new WordGenerator({ difficulty: 'easy' });
      const words = generator.getRandomWords(3);

      words.forEach(word => {
        expect(EASY_WORDS).toContain(word);
      });
    });
  });

  describe('setDifficulty', () => {
    it('should change difficulty level', () => {
      const generator = new WordGenerator({ difficulty: 'easy' });
      generator.setDifficulty('hard');
      expect(generator.getDifficulty()).toBe('hard');
    });

    it('should clear used indices when changing difficulty', () => {
      const generator = new WordGenerator({ difficulty: 'easy' });
      generator.getRandomWord();
      generator.getRandomWord();

      generator.setDifficulty('medium');
      expect(generator.getRemainingCount()).toBe(MEDIUM_WORDS.length);
    });
  });

  describe('reset', () => {
    it('should clear used indices', () => {
      const customWords = ['a', 'b', 'c'];
      const generator = new WordGenerator({ customWords });

      generator.getRandomWord();
      generator.getRandomWord();
      expect(generator.getRemainingCount()).toBe(1);

      generator.reset();
      expect(generator.getRemainingCount()).toBe(3);
    });
  });

  describe('getRemainingCount', () => {
    it('should return full pool size initially', () => {
      const generator = new WordGenerator({ difficulty: 'easy' });
      expect(generator.getRemainingCount()).toBe(EASY_WORDS.length);
    });

    it('should decrease as words are used', () => {
      const customWords = ['a', 'b', 'c', 'd'];
      const generator = new WordGenerator({ customWords });

      expect(generator.getRemainingCount()).toBe(4);
      generator.getRandomWord();
      expect(generator.getRemainingCount()).toBe(3);
      generator.getRandomWord();
      expect(generator.getRemainingCount()).toBe(2);
    });

    it('should reset to full when all words used', () => {
      const customWords = ['a', 'b'];
      const generator = new WordGenerator({ customWords });

      generator.getRandomWord();
      generator.getRandomWord();
      generator.getRandomWord(); // Triggers reset

      expect(generator.getRemainingCount()).toBe(1);
    });
  });

  describe('word pool contents', () => {
    it('EASY_WORDS should contain short words (hiragana)', () => {
      EASY_WORDS.forEach(word => {
        expect(word.length).toBeLessThanOrEqual(4);
      });
    });

    it('MEDIUM_WORDS should contain medium-length words (hiragana)', () => {
      MEDIUM_WORDS.forEach(word => {
        expect(word.length).toBeGreaterThan(3);
      });
    });

    it('HARD_PHRASES should contain long phrases (hiragana)', () => {
      HARD_PHRASES.forEach(phrase => {
        expect(phrase.length).toBeGreaterThan(10);
      });
    });

    it('all word pools should be non-empty', () => {
      expect(EASY_WORDS.length).toBeGreaterThan(0);
      expect(MEDIUM_WORDS.length).toBeGreaterThan(0);
      expect(HARD_PHRASES.length).toBeGreaterThan(0);
    });
  });
});
