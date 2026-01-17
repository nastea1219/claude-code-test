/**
 * Word/phrase generator for the typing game
 */

export interface WordGeneratorConfig {
  difficulty?: 'easy' | 'medium' | 'hard';
  customWords?: string[];
}

const EASY_WORDS = [
  'cat', 'dog', 'run', 'jump', 'play', 'code', 'type', 'fast', 'game', 'win',
  'sun', 'moon', 'star', 'tree', 'book', 'time', 'work', 'home', 'love', 'life'
];

const MEDIUM_WORDS = [
  'typing', 'computer', 'keyboard', 'practice', 'improve', 'challenge',
  'adventure', 'experience', 'knowledge', 'development', 'programming',
  'software', 'function', 'variable', 'algorithm', 'interface'
];

const HARD_PHRASES = [
  'The quick brown fox jumps over the lazy dog',
  'Pack my box with five dozen liquor jugs',
  'How vexingly quick daft zebras jump',
  'Sphinx of black quartz judge my vow',
  'Two driven jocks help fax my big quiz',
  'The five boxing wizards jump quickly',
  'Jackdaws love my big sphinx of quartz'
];

export class WordGenerator {
  private difficulty: 'easy' | 'medium' | 'hard';
  private customWords: string[];
  private usedIndices: Set<number> = new Set();

  constructor(config: WordGeneratorConfig = {}) {
    this.difficulty = config.difficulty ?? 'medium';
    this.customWords = config.customWords ?? [];
  }

  /**
   * Get the word pool based on current difficulty
   */
  getWordPool(): string[] {
    if (this.customWords.length > 0) {
      return this.customWords;
    }

    switch (this.difficulty) {
      case 'easy':
        return EASY_WORDS;
      case 'medium':
        return MEDIUM_WORDS;
      case 'hard':
        return HARD_PHRASES;
      default:
        return MEDIUM_WORDS;
    }
  }

  /**
   * Generate a random word/phrase from the pool
   */
  getRandomWord(): string {
    const pool = this.getWordPool();

    if (pool.length === 0) {
      throw new Error('Word pool is empty');
    }

    // Reset used indices if all words have been used
    if (this.usedIndices.size >= pool.length) {
      this.usedIndices.clear();
    }

    let index: number;
    do {
      index = Math.floor(Math.random() * pool.length);
    } while (this.usedIndices.has(index));

    this.usedIndices.add(index);
    return pool[index];
  }

  /**
   * Generate multiple random words
   */
  getRandomWords(count: number): string[] {
    const words: string[] = [];
    for (let i = 0; i < count; i++) {
      words.push(this.getRandomWord());
    }
    return words;
  }

  /**
   * Set difficulty level
   */
  setDifficulty(difficulty: 'easy' | 'medium' | 'hard'): void {
    this.difficulty = difficulty;
    this.usedIndices.clear();
  }

  /**
   * Get current difficulty
   */
  getDifficulty(): 'easy' | 'medium' | 'hard' {
    return this.difficulty;
  }

  /**
   * Reset the used indices tracker
   */
  reset(): void {
    this.usedIndices.clear();
  }

  /**
   * Get count of remaining unused words
   */
  getRemainingCount(): number {
    return this.getWordPool().length - this.usedIndices.size;
  }
}

export { EASY_WORDS, MEDIUM_WORDS, HARD_PHRASES };
