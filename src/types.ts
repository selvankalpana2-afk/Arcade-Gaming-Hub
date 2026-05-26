/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameType = 'SNAKE' | 'MEMORY' | 'SHOOTER';

export interface ScoreEntry {
  id: string;
  game: GameType;
  player: string;
  score: number;
  date: string;
}

export interface GameStats {
  snakeHighScore: number;
  memoryBestTime: number; // in seconds
  memoryBestMoves: number;
  shooterHighScore: number;
  totalPlays: number;
}
