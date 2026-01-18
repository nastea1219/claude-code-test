/**
 * Word/phrase generator for the typing game
 */

export interface WordGeneratorConfig {
  difficulty?: 'easy' | 'medium' | 'hard';
  customWords?: string[];
}

const EASY_WORDS = [
  'ねこ', 'いぬ', 'そら', 'うみ', 'やま', 'かわ', 'はな', 'ほし', 'つき', 'あめ',
  'ゆき', 'かぜ', 'もり', 'まち', 'いえ', 'みず', 'ひと', 'くに', 'あさ', 'よる'
];

const MEDIUM_WORDS = [
  'たいぴんぐ', 'こんぴゅーた', 'きーぼーど', 'ぷろぐらむ', 'でべろっぱ', 'あるごりずむ',
  'いんたーねっと', 'そふとうぇあ', 'でーたべーす', 'ねっとわーく', 'ぷろぐらみんぐ',
  'あぷりけーしょん', 'ふぁんくしょん', 'いんたーふぇーす', 'しすてむ', 'でざいん'
];

const HARD_PHRASES = [
  'すもももももももものうち',
  'となりのきゃくはよくかきくうきゃくだ',
  'あかまきがみあおまきがみきまきがみ',
  'なまむぎなまごめなまたまご',
  'ぼうずがびょうぶにじょうずにぼうずのえをかいた',
  'かえるぴょこぴょこみぴょこぴょこ',
  'にわにはにわにわとりがいる'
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
