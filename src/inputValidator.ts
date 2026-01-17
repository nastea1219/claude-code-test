/**
 * Input validator for real-time typing validation
 */

export interface CharacterResult {
  char: string;
  expected: string;
  isCorrect: boolean;
  position: number;
}

export interface ValidationResult {
  isComplete: boolean;
  isCorrect: boolean;
  correctCount: number;
  incorrectCount: number;
  totalTyped: number;
  accuracy: number;
  characters: CharacterResult[];
  remainingText: string;
}

export class InputValidator {
  private targetText: string = '';

  constructor(targetText: string = '') {
    this.targetText = targetText;
  }

  /**
   * Set the target text to validate against
   */
  setTargetText(text: string): void {
    this.targetText = text;
  }

  /**
   * Get the current target text
   */
  getTargetText(): string {
    return this.targetText;
  }

  /**
   * Validate user input against target text
   */
  validate(userInput: string): ValidationResult {
    const characters: CharacterResult[] = [];
    let correctCount = 0;
    let incorrectCount = 0;

    for (let i = 0; i < userInput.length; i++) {
      const char = userInput[i];
      const expected = this.targetText[i] ?? '';
      const isCorrect = char === expected;

      if (isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }

      characters.push({
        char,
        expected,
        isCorrect,
        position: i
      });
    }

    const totalTyped = userInput.length;
    const isComplete = userInput.length >= this.targetText.length;
    const isCorrect = userInput === this.targetText;
    const accuracy = totalTyped > 0 ? (correctCount / totalTyped) * 100 : 0;
    const remainingText = this.targetText.slice(userInput.length);

    return {
      isComplete,
      isCorrect,
      correctCount,
      incorrectCount,
      totalTyped,
      accuracy,
      characters,
      remainingText
    };
  }

  /**
   * Check if a single character at position is correct
   */
  isCharCorrect(char: string, position: number): boolean {
    if (position < 0 || position >= this.targetText.length) {
      return false;
    }
    return char === this.targetText[position];
  }

  /**
   * Get the expected character at a position
   */
  getExpectedChar(position: number): string | null {
    if (position < 0 || position >= this.targetText.length) {
      return null;
    }
    return this.targetText[position];
  }

  /**
   * Calculate error positions in input
   */
  getErrorPositions(userInput: string): number[] {
    const errors: number[] = [];

    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] !== this.targetText[i]) {
        errors.push(i);
      }
    }

    return errors;
  }

  /**
   * Get the first error position, or -1 if no errors
   */
  getFirstErrorPosition(userInput: string): number {
    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] !== this.targetText[i]) {
        return i;
      }
    }
    return -1;
  }

  /**
   * Check if input matches target exactly
   */
  isExactMatch(userInput: string): boolean {
    return userInput === this.targetText;
  }

  /**
   * Check if input is a valid prefix of target
   */
  isValidPrefix(userInput: string): boolean {
    return this.targetText.startsWith(userInput);
  }
}
