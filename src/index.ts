/**
 * Typing Game - Main exports
 */

export { WordGenerator, EASY_WORDS, MEDIUM_WORDS, HARD_PHRASES } from './wordGenerator';
export type { WordGeneratorConfig } from './wordGenerator';

export { InputValidator } from './inputValidator';
export type { CharacterResult, ValidationResult } from './inputValidator';

export { ScoreCalculator } from './scoreCalculator';
export type { ScoreMetrics, ScoreConfig } from './scoreCalculator';

export { Timer } from './timer';
export type { TimerMode, TimerCallback, TimerConfig, TimerState } from './timer';

export { GameState } from './gameState';
export type { GameStatus, GameConfig, GameSnapshot } from './gameState';
