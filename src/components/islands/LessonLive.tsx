import { useEffect, useRef } from 'preact/hooks';
import { getCourseContext } from '@/engine/course/figures';
import { mountLiveWidget, type LiveWidgetName } from '@/engine/course/live-widgets';

interface Props {
  name: LiveWidgetName;
  caption?: string;
}

export default function LessonLive({ name, caption }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cleanup = mountLiveWidget(el, name, getCourseContext());
    return () => cleanup?.();
  }, [name]);

  return (
    <figure class="afig live">
      <div class="lv" ref={ref} data-live={name} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
