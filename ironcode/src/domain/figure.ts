/**
 * Moteur d'animation schématique original : silhouette articulée en 2D (vue de profil),
 * cinématique directe à partir d'angles absolus. Angle 0 = vers le haut, 90 = vers l'avant (droite),
 * 180 = vers le bas, -90 = vers l'arrière (gauche).
 */
export type Joint = 'hip' | 'shoulder' | 'neck' | 'head' | 'elbow' | 'hand' | 'knee' | 'ankle' | 'toe' | 'elbow2' | 'hand2' | 'knee2' | 'ankle2' | 'toe2';
export type Seg = 'torso' | 'ua' | 'fa' | 'th' | 'sh';

export interface Pose {
  a: [Joint, number, number]; // articulation ancrée et sa position
  t: number; // tronc (hanche → épaule)
  ua: number;
  fa: number;
  th: number;
  sh: number;
  ft: number;
  ua2?: number;
  fa2?: number;
  th2?: number;
  sh2?: number;
  ft2?: number;
  bend?: number; // courbure du dos (défaut de forme), + = dos rond
  hd?: number; // inclinaison de la tête par rapport au tronc
}

export type Prop =
  | { k: 'barbell'; at: 'hand' | 'shoulder' | 'hip' }
  | { k: 'dumbbell'; at: 'hand' | 'chest' | 'hip' }
  | { k: 'bench'; x: number; y: number; w: number; ang?: number; legs?: boolean }
  | { k: 'seat'; x: number; y: number; back?: number }
  | { k: 'pullbar'; y: number; x1: number; x2: number }
  | { k: 'cable'; x: number; y: number; to: 'hand' | 'ankle' | 'head' }
  | { k: 'parallel'; x: number; y: number }
  | { k: 'step'; x: number; y: number; w: number }
  | { k: 'platform'; at: 'ankle' }
  | { k: 'pad'; at: 'ankle' | 'knee' };

export interface Anim {
  A: Pose;
  B: Pose;
  /** Sens de l'effort concentrique (expiration) : de A vers B ou de B vers A */
  con: 'AB' | 'BA';
  props: Prop[];
  hl: Seg[];
  view?: 'side' | 'front';
  fault?: { pose: Partial<Pose>; side: 'A' | 'B'; text: string };
  labels?: { A: string; B: string };
}

const L = { torso: 50, neck: 7, head: 9, ua: 28, fa: 25, th: 42, sh: 40, ft: 13 };
const rad = (d: number) => (d * Math.PI) / 180;
const step = (p: [number, number], a: number, len: number): [number, number] => [p[0] + len * Math.sin(rad(a)), p[1] - len * Math.cos(rad(a))];

export type Joints = Record<Joint, [number, number]>;

export function solve(p: Pose): Joints {
  const hip: [number, number] = [0, 0];
  const shoulder = step(hip, p.t, L.torso);
  const neck = step(shoulder, p.t + (p.hd ?? 0), L.neck);
  const head = step(neck, p.t + (p.hd ?? 0), L.head);
  const elbow = step(shoulder, p.ua, L.ua);
  const hand = step(elbow, p.fa, L.fa);
  const knee = step(hip, p.th, L.th);
  const ankle = step(knee, p.sh, L.sh);
  const toe = step(ankle, p.ft, L.ft);
  const elbow2 = step(shoulder, p.ua2 ?? p.ua, L.ua);
  const hand2 = step(elbow2, p.fa2 ?? p.fa, L.fa);
  const knee2 = step(hip, p.th2 ?? p.th, L.th);
  const ankle2 = step(knee2, p.sh2 ?? p.sh, L.sh);
  const toe2 = step(ankle2, p.ft2 ?? p.ft, L.ft);
  const j: Joints = { hip, shoulder, neck, head, elbow, hand, knee, ankle, toe, elbow2, hand2, knee2, ankle2, toe2 };
  const [aj, ax, ay] = p.a;
  const dx = ax - j[aj][0];
  const dy = ay - j[aj][1];
  for (const k of Object.keys(j) as Joint[]) j[k] = [j[k][0] + dx, j[k][1] + dy];
  return j;
}

function lerpAngle(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
export function lerpPose(A: Pose, B: Pose, t: number): Pose {
  const keys: (keyof Pose)[] = ['t', 'ua', 'fa', 'th', 'sh', 'ft', 'ua2', 'fa2', 'th2', 'sh2', 'ft2', 'bend', 'hd'];
  const out: Pose = { ...A, a: [A.a[0], A.a[1] + (B.a[1] - A.a[1]) * t, A.a[2] + (B.a[2] - A.a[2]) * t] };
  for (const k of keys) {
    const va = (A[k] as number | undefined) ?? (k.endsWith('2') ? (A[k.slice(0, -1) as keyof Pose] as number) : 0);
    const vb = (B[k] as number | undefined) ?? (k.endsWith('2') ? (B[k.slice(0, -1) as keyof Pose] as number) : 0);
    (out as unknown as Record<string, number>)[k] = lerpAngle(va, vb, t);
  }
  return out;
}

// ───────── Bibliothèque de mouvements ─────────
const G = 180; // sol
const stand = (x = 120): Pose => ({ a: ['ankle', x, G], t: 0, ua: 180, fa: 180, th: 180, sh: 180, ft: 90 });
const seatProp: Prop = { k: 'seat', x: 104, y: 124 };

export const ANIMS: Record<string, Anim> = {
  squat: {
    A: { ...stand(118), ua: -140, fa: 30, ft: 90 },
    B: { a: ['ankle', 118, G], t: 42, ua: -98, fa: 72, th: 98, sh: 200, ft: 90 },
    con: 'BA',
    props: [{ k: 'barbell', at: 'shoulder' }],
    hl: ['th', 'sh'],
    fault: { side: 'B', pose: { bend: 14, t: 62 }, text: 'خطأ شائع: ظهر مدوّر وانحناء الجذع للأمام في العمق' },
    labels: { A: 'وقوف', B: 'العمق' }
  },
  goblet: {
    A: { ...stand(118), ua: 165, fa: 10 },
    B: { a: ['ankle', 118, G], t: 24, ua: 185, fa: 32, th: 96, sh: 202, ft: 90 },
    con: 'BA',
    props: [{ k: 'dumbbell', at: 'chest' }],
    hl: ['th', 'sh'],
    labels: { A: 'وقوف', B: 'العمق' }
  },
  air_squat: {
    A: stand(118),
    B: { a: ['ankle', 118, G], t: 32, ua: 92, fa: 92, th: 96, sh: 202, ft: 90 },
    con: 'BA',
    props: [],
    hl: ['th', 'sh'],
    labels: { A: 'وقوف', B: 'العمق' }
  },
  leg_press: {
    A: { a: ['hip', 100, 132], t: -58, ua: 175, fa: 120, th: 22, sh: 150, ft: 60 },
    B: { a: ['hip', 100, 132], t: -58, ua: 175, fa: 120, th: 62, sh: 66, ft: 330 },
    con: 'AB',
    props: [{ k: 'seat', x: 100, y: 132, back: -58 }, { k: 'platform', at: 'ankle' }],
    hl: ['th'],
    labels: { A: 'ثني', B: 'دفع' }
  },
  deadlift: {
    A: { a: ['ankle', 116, G], t: 72, ua: 182, fa: 180, th: 116, sh: 190, ft: 90 },
    B: { ...stand(116), ua: 186, fa: 182 },
    con: 'AB',
    props: [{ k: 'barbell', at: 'hand' }],
    hl: ['th', 'torso'],
    fault: { side: 'A', pose: { bend: 18 }, text: 'خطأ شائع: ظهر مدوّر عند رفع البار من الأرض' },
    labels: { A: 'البداية من الأرض', B: 'الوقوف الكامل' }
  },
  rdl: {
    A: { ...stand(116), ua: 186, fa: 182, sh: 184 },
    B: { a: ['ankle', 116, G], t: 78, ua: 182, fa: 180, th: 160, sh: 186, ft: 90 },
    con: 'BA',
    props: [{ k: 'barbell', at: 'hand' }],
    hl: ['th', 'torso'],
    fault: { side: 'B', pose: { bend: 18 }, text: 'خطأ شائع: تدوير الظهر للنزول أعمق' },
    labels: { A: 'وقوف', B: 'تمدد الفخذ الخلفي' }
  },
  rdl_db: {
    A: { ...stand(116), ua: 186, fa: 182, sh: 184 },
    B: { a: ['ankle', 116, G], t: 78, ua: 182, fa: 180, th: 160, sh: 186, ft: 90 },
    con: 'BA',
    props: [{ k: 'dumbbell', at: 'hand' }],
    hl: ['th', 'torso'],
    labels: { A: 'وقوف', B: 'تمدد الفخذ الخلفي' }
  },
  lunge: {
    A: { ...stand(140), ft: 90, ua: 182, fa: 180 },
    B: { a: ['ankle', 140, G], t: 2, ua: 182, fa: 180, th: 100, sh: 180, ft: 90, th2: 206, sh2: 262, ft2: 180 },
    con: 'BA',
    props: [{ k: 'dumbbell', at: 'hand' }],
    hl: ['th'],
    labels: { A: 'وقوف', B: 'نزول' }
  },
  split_squat: {
    A: { a: ['ankle', 150, G], t: 4, ua: 182, fa: 180, th: 160, sh: 190, ft: 90, th2: 205, sh2: 225, ft2: 270 },
    B: { a: ['ankle', 150, G], t: 8, ua: 182, fa: 180, th: 100, sh: 196, ft: 90, th2: 200, sh2: 262, ft2: 270 },
    con: 'BA',
    props: [{ k: 'dumbbell', at: 'hand' }, { k: 'bench', x: 50, y: 150, w: 44 }],
    hl: ['th'],
    labels: { A: 'وقوف', B: 'نزول' }
  },
  bench: {
    A: { a: ['hip', 150, 128], t: -90, ua: 2, fa: 0, th: 118, sh: 182, ft: 90, hd: 0 },
    B: { a: ['hip', 150, 128], t: -90, ua: 150, fa: 6, th: 118, sh: 182, ft: 90 },
    con: 'BA',
    props: [{ k: 'bench', x: 58, y: 134, w: 110, legs: true }, { k: 'barbell', at: 'hand' }],
    hl: ['torso', 'ua'],
    labels: { A: 'ذراعان ممدودتان', B: 'البار على الصدر' }
  },
  bench_db: {
    A: { a: ['hip', 150, 128], t: -90, ua: 2, fa: 0, th: 118, sh: 182, ft: 90 },
    B: { a: ['hip', 150, 128], t: -90, ua: 150, fa: 6, th: 118, sh: 182, ft: 90 },
    con: 'BA',
    props: [{ k: 'bench', x: 58, y: 134, w: 110, legs: true }, { k: 'dumbbell', at: 'hand' }],
    hl: ['torso', 'ua'],
    labels: { A: 'ذراعان ممدودتان', B: 'الدمبل بجانب الصدر' }
  },
  incline_db: {
    A: { a: ['hip', 140, 130], t: -58, ua: 8, fa: 4, th: 110, sh: 180, ft: 90 },
    B: { a: ['hip', 140, 130], t: -58, ua: 165, fa: 14, th: 110, sh: 180, ft: 90 },
    con: 'BA',
    props: [{ k: 'bench', x: 92, y: 136, w: 56, ang: -32, legs: true }, { k: 'dumbbell', at: 'hand' }],
    hl: ['torso', 'ua'],
    labels: { A: 'ذراعان ممدودتان', B: 'نزول مضبوط' }
  },
  machine_press: {
    A: { a: ['hip', 104, 124], t: -8, ua: 88, fa: 90, th: 92, sh: 180, ft: 90 },
    B: { a: ['hip', 104, 124], t: -8, ua: -128, fa: 88, th: 92, sh: 180, ft: 90 },
    con: 'BA',
    props: [{ k: 'seat', x: 104, y: 124, back: -8 }],
    hl: ['torso', 'ua'],
    labels: { A: 'دفع', B: 'رجوع' }
  },
  db_fly: {
    A: { a: ['hip', 150, 128], t: -90, ua: 6, fa: 14, th: 118, sh: 182, ft: 90 },
    B: { a: ['hip', 150, 128], t: -90, ua: 96, fa: 112, th: 118, sh: 182, ft: 90 },
    con: 'BA',
    props: [{ k: 'bench', x: 58, y: 134, w: 110, legs: true }, { k: 'dumbbell', at: 'hand' }],
    hl: ['torso'],
    labels: { A: 'ضم', B: 'فتح' }
  },
  cable_fly: {
    A: { a: ['ankle', 120, G], t: 14, ua: -40, fa: -30, th: 180, sh: 180, ft: 90, th2: 200, sh2: 190 },
    B: { a: ['ankle', 120, G], t: 14, ua: 104, fa: 96, th: 180, sh: 180, ft: 90, th2: 200, sh2: 190 },
    con: 'AB',
    props: [{ k: 'cable', x: 40, y: 50, to: 'hand' }],
    hl: ['torso', 'ua'],
    labels: { A: 'فتح', B: 'ضم' }
  },
  pushup: {
    A: { a: ['toe', 42, G], t: 76, ua: 180, fa: 180, th: -104, sh: -104, ft: 180 },
    B: { a: ['toe', 42, G], t: 86, ua: -128, fa: 172, th: -94, sh: -94, ft: 180 },
    con: 'BA',
    props: [],
    hl: ['torso', 'ua', 'fa'],
    fault: { side: 'B', pose: { th: -78, sh: -98 }, text: 'خطأ شائع: ترهل الحوض نحو الأرض' },
    labels: { A: 'ذراعان ممدودتان', B: 'الصدر قرب الأرض' }
  },
  pike_pushup: {
    A: { a: ['toe', 70, G], t: 138, ua: 182, fa: 180, th: -150, sh: -150, ft: 180, hd: 0 },
    B: { a: ['toe', 70, G], t: 150, ua: -150, fa: 176, th: -150, sh: -150, ft: 180 },
    con: 'BA',
    props: [],
    hl: ['ua', 'fa'],
    labels: { A: 'وضعية V', B: 'الرأس نحو الأرض' }
  },
  dip: {
    A: { a: ['hand', 130, 112], t: 12, ua: 178, fa: 180, th: 172, sh: 240, ft: 200 },
    B: { a: ['hand', 130, 112], t: 30, ua: -120, fa: 176, th: 168, sh: 244, ft: 200 },
    con: 'BA',
    props: [{ k: 'parallel', x: 130, y: 112 }],
    hl: ['torso', 'fa'],
    labels: { A: 'أعلى', B: 'أسفل' }
  },
  bench_dip: {
    A: { a: ['hand', 92, 120], t: 4, ua: 172, fa: 180, th: 90, sh: 120, ft: 90 },
    B: { a: ['hand', 92, 120], t: 6, ua: -104, fa: 168, th: 92, sh: 120, ft: 90 },
    con: 'BA',
    props: [{ k: 'bench', x: 40, y: 120, w: 58, legs: true }],
    hl: ['ua'],
    labels: { A: 'أعلى', B: 'أسفل' }
  },
  pullup: {
    A: { a: ['hand', 124, 26], t: 4, ua: 4, fa: 2, th: 182, sh: 196, ft: 140 },
    B: { a: ['hand', 124, 26], t: -6, ua: 162, fa: 6, th: 170, sh: 200, ft: 140 },
    con: 'AB',
    props: [{ k: 'pullbar', y: 26, x1: 60, x2: 190 }],
    hl: ['torso', 'ua', 'fa'],
    labels: { A: 'تعلّق', B: 'الذقن فوق البار' }
  },
  pulldown: {
    A: { a: ['hip', 110, 126], t: -12, ua: 8, fa: 4, th: 92, sh: 172, ft: 90 },
    B: { a: ['hip', 110, 126], t: -16, ua: 176, fa: 14, th: 92, sh: 172, ft: 90 },
    con: 'AB',
    props: [{ k: 'seat', x: 110, y: 126 }, { k: 'cable', x: 118, y: 6, to: 'hand' }],
    hl: ['torso', 'ua'],
    labels: { A: 'ذراعان ممدودتان', B: 'البار عند الصدر' }
  },
  straight_arm: {
    A: { a: ['ankle', 110, G], t: 24, ua: 52, fa: 52, th: 172, sh: 184, ft: 90 },
    B: { a: ['ankle', 110, G], t: 24, ua: 170, fa: 170, th: 172, sh: 184, ft: 90 },
    con: 'AB',
    props: [{ k: 'cable', x: 200, y: 20, to: 'hand' }],
    hl: ['torso'],
    labels: { A: 'أعلى', B: 'عند الفخذين' }
  },
  row: {
    A: { a: ['ankle', 116, G], t: 58, ua: 180, fa: 180, th: 166, sh: 188, ft: 90 },
    B: { a: ['ankle', 116, G], t: 58, ua: -118, fa: 172, th: 166, sh: 188, ft: 90 },
    con: 'AB',
    props: [{ k: 'barbell', at: 'hand' }],
    hl: ['torso', 'ua'],
    fault: { side: 'B', pose: { bend: 16, t: 40 }, text: 'خطأ شائع: رفع الجذع وتدوير الظهر لسحب الوزن' },
    labels: { A: 'ذراعان ممدودتان', B: 'سحب نحو البطن' }
  },
  db_row: {
    A: { a: ['knee', 80, 128], t: 86, ua: 180, fa: 180, th: 180, sh: -90, ft: 180, th2: 160, sh2: 184, ft2: 90, ua2: 180, fa2: 180 },
    B: { a: ['knee', 80, 128], t: 86, ua: -112, fa: 176, th: 180, sh: -90, ft: 180, th2: 160, sh2: 184, ft2: 90, ua2: 180, fa2: 180 },
    con: 'AB',
    props: [{ k: 'bench', x: 40, y: 132, w: 110, legs: true }, { k: 'dumbbell', at: 'hand' }],
    hl: ['torso', 'ua'],
    labels: { A: 'ذراع ممدودة', B: 'سحب نحو الورك' }
  },
  seated_row: {
    A: { a: ['hip', 90, 160], t: 8, ua: 92, fa: 90, th: 84, sh: 110, ft: 0 },
    B: { a: ['hip', 90, 160], t: -4, ua: -120, fa: 92, th: 84, sh: 110, ft: 0 },
    con: 'AB',
    props: [{ k: 'cable', x: 212, y: 150, to: 'hand' }],
    hl: ['torso', 'ua'],
    labels: { A: 'ذراعان ممدودتان', B: 'سحب نحو البطن' }
  },
  inverted_row: {
    A: { a: ['hand', 150, 92], t: -78, ua: 4, fa: 0, th: -102, sh: -102, ft: 180 },
    B: { a: ['hand', 150, 92], t: -84, ua: 150, fa: 10, th: -96, sh: -96, ft: 180 },
    con: 'AB',
    props: [{ k: 'pullbar', y: 92, x1: 120, x2: 190 }],
    hl: ['torso', 'ua'],
    labels: { A: 'ذراعان ممدودتان', B: 'الصدر نحو البار' }
  },
  face_pull: {
    A: { a: ['ankle', 100, G], t: -4, ua: 86, fa: 88, th: 180, sh: 180, ft: 90, th2: 196, sh2: 186 },
    B: { a: ['ankle', 100, G], t: -4, ua: -96, fa: 30, th: 180, sh: 180, ft: 90, th2: 196, sh2: 186 },
    con: 'AB',
    props: [{ k: 'cable', x: 214, y: 54, to: 'hand' }],
    hl: ['ua'],
    labels: { A: 'ذراعان ممدودتان', B: 'سحب نحو الوجه' }
  },
  rear_fly: {
    A: { a: ['ankle', 116, G], t: 80, ua: 182, fa: 178, th: 160, sh: 186, ft: 90 },
    B: { a: ['ankle', 116, G], t: 80, ua: -94, fa: -100, th: 160, sh: 186, ft: 90 },
    con: 'AB',
    props: [{ k: 'dumbbell', at: 'hand' }],
    hl: ['ua'],
    labels: { A: 'أسفل', B: 'فتح للخلف' }
  },
  ohp: {
    A: { ...stand(120), ua: 160, fa: 6 },
    B: { ...stand(120), ua: 4, fa: 2 },
    con: 'AB',
    props: [{ k: 'barbell', at: 'hand' }],
    hl: ['ua'],
    fault: { side: 'B', pose: { t: -14, bend: -14 }, text: 'خطأ شائع: تقويس أسفل الظهر للخلف' },
    labels: { A: 'البار على الصدر', B: 'فوق الرأس' }
  },
  seated_press: {
    A: { a: ['hip', 104, 124], t: -6, ua: 150, fa: 4, th: 92, sh: 180, ft: 90 },
    B: { a: ['hip', 104, 124], t: -6, ua: 6, fa: 2, th: 92, sh: 180, ft: 90 },
    con: 'AB',
    props: [{ k: 'seat', x: 104, y: 124, back: -6 }, { k: 'dumbbell', at: 'hand' }],
    hl: ['ua'],
    labels: { A: 'عند الأذنين', B: 'فوق الرأس' }
  },
  lateral_raise: {
    view: 'front',
    A: { a: ['ankle', 132, G], t: 0, ua: 172, fa: 170, th: 176, sh: 180, ft: 90 },
    B: { a: ['ankle', 132, G], t: 0, ua: 92, fa: 88, th: 176, sh: 180, ft: 90 },
    con: 'AB',
    props: [{ k: 'dumbbell', at: 'hand' }],
    hl: ['ua'],
    fault: { side: 'B', pose: { ua: 60, fa: 50 }, text: 'خطأ شائع: الرفع أعلى من الكتف وتدخل الترابيز' },
    labels: { A: 'أسفل', B: 'مستوى الكتف' }
  },
  curl_bar: {
    A: { ...stand(120), ua: 182, fa: 178 },
    B: { ...stand(120), ua: 172, fa: 24 },
    con: 'AB',
    props: [{ k: 'barbell', at: 'hand' }],
    hl: ['ua'],
    fault: { side: 'B', pose: { t: -16, ua: 150 }, text: 'خطأ شائع: التأرجح بالظهر وتقدم المرفقين' },
    labels: { A: 'ذراعان ممدودتان', B: 'انقباض' }
  },
  curl_db: {
    A: { ...stand(120), ua: 182, fa: 178, ua2: 182, fa2: 178 },
    B: { ...stand(120), ua: 172, fa: 24, ua2: 182, fa2: 178 },
    con: 'AB',
    props: [{ k: 'dumbbell', at: 'hand' }],
    hl: ['ua'],
    labels: { A: 'ذراع ممدودة', B: 'انقباض' }
  },
  incline_curl: {
    A: { a: ['hip', 130, 128], t: -38, ua: 186, fa: 184, th: 96, sh: 180, ft: 90 },
    B: { a: ['hip', 130, 128], t: -38, ua: 186, fa: 30, th: 96, sh: 180, ft: 90 },
    con: 'AB',
    props: [{ k: 'bench', x: 96, y: 134, w: 60, ang: -52, legs: true }, { k: 'dumbbell', at: 'hand' }],
    hl: ['ua'],
    labels: { A: 'تمدد', B: 'انقباض' }
  },
  pushdown: {
    A: { a: ['ankle', 110, G], t: 10, ua: 176, fa: 70, th: 180, sh: 180, ft: 90 },
    B: { a: ['ankle', 110, G], t: 10, ua: 176, fa: 178, th: 180, sh: 180, ft: 90 },
    con: 'AB',
    props: [{ k: 'cable', x: 150, y: 10, to: 'hand' }],
    hl: ['ua'],
    labels: { A: '90°', B: 'مد كامل' }
  },
  overhead_ext: {
    A: { ...stand(120), ua: 8, fa: 4 },
    B: { ...stand(120), ua: 8, fa: -150 },
    con: 'BA',
    props: [{ k: 'dumbbell', at: 'hand' }],
    hl: ['ua'],
    labels: { A: 'مد فوق الرأس', B: 'خلف الرأس' }
  },
  skull: {
    A: { a: ['hip', 150, 128], t: -90, ua: -16, fa: -10, th: 118, sh: 182, ft: 90 },
    B: { a: ['hip', 150, 128], t: -90, ua: -16, fa: -140, th: 118, sh: 182, ft: 90 },
    con: 'BA',
    props: [{ k: 'bench', x: 58, y: 134, w: 110, legs: true }, { k: 'barbell', at: 'hand' }],
    hl: ['ua'],
    labels: { A: 'مد', B: 'ثني نحو الجبهة' }
  },
  wrist_curl: {
    A: { a: ['hip', 100, 124], t: 26, ua: 150, fa: 92, th: 92, sh: 180, ft: 90 },
    B: { a: ['hip', 100, 124], t: 26, ua: 150, fa: 92, th: 92, sh: 180, ft: 90 },
    con: 'AB',
    props: [seatProp, { k: 'dumbbell', at: 'hand' }],
    hl: ['fa'],
    labels: { A: 'ثني', B: 'رفع' }
  },
  carry: {
    A: { ...stand(118), ua: 182, fa: 180, th: 166, sh: 186, th2: 196, sh2: 190 },
    B: { ...stand(118), ua: 182, fa: 180, th: 196, sh: 190, th2: 166, sh2: 186 },
    con: 'AB',
    props: [{ k: 'dumbbell', at: 'hand' }],
    hl: ['fa', 'torso'],
    labels: { A: 'خطوة', B: 'خطوة' }
  },
  leg_ext: {
    A: { a: ['hip', 104, 124], t: -10, ua: 172, fa: 176, th: 92, sh: 180, ft: 90 },
    B: { a: ['hip', 104, 124], t: -10, ua: 172, fa: 176, th: 92, sh: 94, ft: 10 },
    con: 'AB',
    props: [{ k: 'seat', x: 104, y: 124, back: -10 }, { k: 'pad', at: 'ankle' }],
    hl: ['th'],
    labels: { A: 'ثني', B: 'مد' }
  },
  leg_curl: {
    A: { a: ['hip', 110, 118], t: -92, ua: 176, fa: 90, th: 92, sh: 92, ft: 180 },
    B: { a: ['hip', 110, 118], t: -92, ua: 176, fa: 90, th: 92, sh: -10, ft: 80 },
    con: 'AB',
    props: [{ k: 'bench', x: 40, y: 124, w: 120, legs: true }, { k: 'pad', at: 'ankle' }],
    hl: ['th'],
    labels: { A: 'مد', B: 'ثني' }
  },
  slider_curl: {
    A: { a: ['shoulder', 50, 174], t: -105, ua: 92, fa: 90, th: 96, sh: 96, ft: 0 },
    B: { a: ['shoulder', 50, 174], t: -118, ua: 92, fa: 90, th: 60, sh: 165, ft: 90 },
    con: 'AB',
    props: [],
    hl: ['th'],
    labels: { A: 'مد', B: 'سحب الكعبين' }
  },
  hip_thrust: {
    A: { a: ['shoulder', 74, 134], t: -55, ua: 150, fa: 100, th: 60, sh: 170, ft: 90 },
    B: { a: ['shoulder', 74, 134], t: -88, ua: 130, fa: 90, th: 95, sh: 180, ft: 90 },
    con: 'AB',
    props: [{ k: 'bench', x: 36, y: 132, w: 40, legs: true }, { k: 'barbell', at: 'hip' }],
    hl: ['th'],
    labels: { A: 'أسفل', B: 'دفع كامل' }
  },
  bridge: {
    A: { a: ['shoulder', 60, 174], t: -92, ua: 92, fa: 92, th: 45, sh: 165, ft: 90 },
    B: { a: ['shoulder', 60, 174], t: -115, ua: 92, fa: 92, th: 75, sh: 170, ft: 90 },
    con: 'AB',
    props: [],
    hl: ['th'],
    labels: { A: 'أسفل', B: 'رفع الحوض' }
  },
  kickback: {
    A: { a: ['ankle2', 126, G], t: 30, ua: 120, fa: 90, th: 186, sh: 184, ft: 90, th2: 180, sh2: 180 },
    B: { a: ['ankle2', 126, G], t: 30, ua: 120, fa: 90, th: 230, sh: 236, ft: 160, th2: 180, sh2: 180 },
    con: 'AB',
    props: [{ k: 'cable', x: 210, y: 176, to: 'ankle' }],
    hl: ['th'],
    labels: { A: 'بداية', B: 'دفع للخلف' }
  },
  plank: {
    A: { a: ['toe', 42, G], t: 84, ua: 180, fa: 90, th: -96, sh: -96, ft: 180 },
    B: { a: ['toe', 42, G], t: 84, ua: 180, fa: 90, th: -96, sh: -96, ft: 180 },
    con: 'AB',
    props: [],
    hl: ['torso'],
    fault: { side: 'B', pose: { th: -76, sh: -100, t: 96 }, text: 'خطأ شائع: ترهل الحوض' },
    labels: { A: 'ثبات', B: 'ثبات' }
  },
  side_plank: {
    A: { a: ['toe', 42, G], t: 78, ua: 180, fa: 90, th: -100, sh: -100, ft: 180, ua2: 20, fa2: 10 },
    B: { a: ['toe', 42, G], t: 78, ua: 180, fa: 90, th: -100, sh: -100, ft: 180, ua2: 20, fa2: 10 },
    con: 'AB',
    props: [],
    hl: ['torso'],
    labels: { A: 'ثبات', B: 'ثبات' }
  },
  crunch: {
    A: { a: ['hip', 120, 172], t: -88, ua: 60, fa: -60, th: 40, sh: 150, ft: 90, hd: 0 },
    B: { a: ['hip', 120, 172], t: -60, ua: 80, fa: -40, th: 40, sh: 150, ft: 90, hd: 14, bend: 12 },
    con: 'AB',
    props: [],
    hl: ['torso'],
    labels: { A: 'استلقاء', B: 'انقباض البطن' }
  },
  hanging_raise: {
    A: { a: ['hand', 120, 26], t: 0, ua: 2, fa: 0, th: 180, sh: 184, ft: 150 },
    B: { a: ['hand', 120, 26], t: -10, ua: 2, fa: 0, th: 70, sh: 180, ft: 120, bend: 8 },
    con: 'AB',
    props: [{ k: 'pullbar', y: 26, x1: 60, x2: 190 }],
    hl: ['torso'],
    labels: { A: 'تعلّق', B: 'رفع الركبتين' }
  },
  cable_crunch: {
    A: { a: ['knee', 120, G], t: 18, ua: 30, fa: 160, th: 180, sh: -90, ft: 180 },
    B: { a: ['knee', 120, G], t: 78, ua: 90, fa: 200, th: 172, sh: -90, ft: 180, bend: 18 },
    con: 'AB',
    props: [{ k: 'cable', x: 150, y: 8, to: 'hand' }],
    hl: ['torso'],
    labels: { A: 'بداية', B: 'لف البطن' }
  },
  dead_bug: {
    A: { a: ['hip', 130, 172], t: -90, ua: 0, fa: 0, th: 0, sh: 90, ft: 0 },
    B: { a: ['hip', 130, 172], t: -90, ua: -80, fa: -84, th: 70, sh: 84, ft: 0, ua2: 0, fa2: 0, th2: 0, sh2: 90 },
    con: 'AB',
    props: [],
    hl: ['torso'],
    labels: { A: 'بداية', B: 'مد متقابل' }
  },
  calf_raise: {
    A: { a: ['toe', 128, 168], t: 0, ua: 182, fa: 180, th: 180, sh: 180, ft: 74 },
    B: { a: ['toe', 128, 168], t: 0, ua: 182, fa: 180, th: 180, sh: 180, ft: 140 },
    con: 'AB',
    props: [{ k: 'step', x: 118, y: 168, w: 40 }],
    hl: ['sh'],
    labels: { A: 'تمدد', B: 'أعلى نقطة' }
  },
  seated_calf: {
    A: { a: ['hip', 100, 124], t: 4, ua: 160, fa: 110, th: 92, sh: 180, ft: 74 },
    B: { a: ['hip', 100, 124], t: 4, ua: 160, fa: 110, th: 92, sh: 180, ft: 130 },
    con: 'AB',
    props: [seatProp, { k: 'pad', at: 'knee' }],
    hl: ['sh'],
    labels: { A: 'تمدد', B: 'أعلى نقطة' }
  }
};

export function animFor(key: string): Anim {
  return ANIMS[key] ?? ANIMS.air_squat;
}

export const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

/**
 * Phase d'animation pour un temps donné. Retourne t ∈ [0,1] (A→B) et la phase en cours.
 * Cycle : pause A → A→B → pause B → B→A.
 */
export function cycle(anim: Anim, tempo: [number, number, number], ms: number, speed = 1): { k: number; phase: 'concentric' | 'eccentric' | 'hold' } {
  const ecc = Math.max(0.9, tempo[0] || 1.5) / speed;
  const pause = Math.max(0.3, tempo[1] || 0.4) / speed;
  const con = Math.max(0.8, tempo[2] || 1.2) / speed;
  const abDur = anim.con === 'AB' ? con : ecc;
  const baDur = anim.con === 'AB' ? ecc : con;
  const holdA = anim.con === 'AB' ? 0.35 / speed : pause;
  const holdB = anim.con === 'AB' ? pause : 0.35 / speed;
  const total = holdA + abDur + holdB + baDur;
  let t = ((ms / 1000) % total + total) % total;
  if (t < holdA) return { k: 0, phase: 'hold' };
  t -= holdA;
  if (t < abDur) return { k: ease(t / abDur), phase: anim.con === 'AB' ? 'concentric' : 'eccentric' };
  t -= abDur;
  if (t < holdB) return { k: 1, phase: 'hold' };
  t -= holdB;
  return { k: 1 - ease(t / baDur), phase: anim.con === 'AB' ? 'eccentric' : 'concentric' };
}
