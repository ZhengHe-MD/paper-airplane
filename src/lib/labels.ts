export const DIFFICULTY_LABELS = ['', '入门', '简单', '中等', '较难', '挑战'] as const;

export function difficultyLabel(difficulty: number): string {
  return DIFFICULTY_LABELS[difficulty] ?? '';
}
