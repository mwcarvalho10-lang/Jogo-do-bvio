export type Level = 'Fácil' | 'Médio' | 'Difícil';

export interface Card {
  id: string;
  level: Level;
  genre: string;
  text: string;
  question: string;
  answer: string;
}

export interface GameState {
  currentLevel: Level | null;
  cards: Card[];
  currentIndex: number;
  score: number;
  isFlipped: boolean;
}
