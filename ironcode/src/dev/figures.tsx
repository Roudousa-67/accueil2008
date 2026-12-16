import { render } from 'preact';
import { ANIMS } from '../domain/figure';
import { ExerciseFigure } from '../components/ExerciseFigure';
const keys = Object.keys(ANIMS);
const only = new URLSearchParams(location.search).get('k');
render(
  <div class="g">
    {keys.filter((k) => !only || only.split(',').includes(k)).flatMap((k) => [
      <div class="c">{k} A<ExerciseFigure anim={k} tempo={[2, 1, 1]} still="A" /></div>,
      <div class="c">{k} B<ExerciseFigure anim={k} tempo={[2, 1, 1]} still="B" /></div>
    ])}
  </div>,
  document.getElementById('app')!
);
