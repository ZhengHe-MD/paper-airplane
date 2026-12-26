import { useEffect, useRef } from 'preact/hooks';
import { getCourseContext } from '@/engine/course/figures';
import { mountAnimation, type AnimationName } from '@/engine/course/animations';

interface Props {
  name: AnimationName;
  caption?: string;
}

export default function LessonAnim({ name, caption }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cleanup = mountAnimation(el, name, getCourseContext());
    return () => cleanup();
  }, [name]);

  return (
    <figure class="afig animf">
      <div class="anim" ref={ref} data-anim={name} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
