export interface LessonRef {
  id: string;
  title: string;
}

export interface LessonRelationInput extends LessonRef {
  related: readonly string[];
}

export function buildLessonsByPlane(
  lessons: readonly LessonRelationInput[],
): Record<string, LessonRef[]> {
  const map: Record<string, LessonRef[]> = {};
  for (const lesson of lessons) {
    for (const planeId of lesson.related) {
      const list = (map[planeId] ??= []);
      if (!list.some((x) => x.id === lesson.id)) {
        list.push({ id: lesson.id, title: lesson.title });
      }
    }
  }
  return map;
}
