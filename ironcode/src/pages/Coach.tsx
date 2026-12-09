import { useEffect, useRef, useState } from 'preact/hooks';
import { ArrowRight, Bot, Cpu, Send, Sparkles, Trash2 } from 'lucide-preact';
import type { ChatMessage } from '../lib/types';
import { all, clearStore, get, put, uid } from '../lib/db';
import { bump, profile, program, settings, toast } from '../lib/store';
import { today } from '../lib/date';
import { isTrainingDay } from '../lib/hooks';
import { workoutsSorted, bodySorted } from '../lib/db';
import { coachLangNote } from '../lib/i18n';
import { claudeAnswer, localAnswer, type CoachContext } from '../domain/coach';
import { back } from '../lib/router';
import { Sheet } from '../components/ui';

const PROMPTS = ['شنو حصتي اليوم؟', 'كيفاش نزيد في الوزن؟', 'واش ناكل قبل التمرين؟', 'راني متعب، نتدرب ولا لا؟', 'علاش وقفت ما نتقدمش؟', 'كيفاش ندير السكوات صح؟'];

async function context(): Promise<CoachContext> {
  const d = today();
  const checks = (await all('daily')).sort((a, b) => (a.date < b.date ? -1 : 1));
  return {
    profile: profile.value!,
    program: program.value!,
    workouts: await workoutsSorted(),
    body: await bodySorted(),
    checks,
    plan: (await get('plans', d)) ?? null,
    isTrainingDay: isTrainingDay(profile.value!, d)
  };
}

export function Coach() {
  const [msgs, setMsgs] = useState<ChatMessage[] | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [streaming, setStreaming] = useState('');
  const [info, setInfo] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const s = settings.value;
  const useClaude = s.coachEngine === 'claude' && !!s.anthropicKey;

  useEffect(() => {
    all('chat').then((l) => setMsgs(l.sort((a, b) => a.at - b.at)));
  }, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs?.length, streaming]);

  async function send(q: string) {
    const question = q.trim();
    if (!question || busy || !msgs) return;
    setText('');
    const um: ChatMessage = { id: uid(), role: 'user', text: question, at: Date.now(), engine: useClaude ? 'claude' : 'local' };
    const list = [...msgs, um];
    setMsgs(list);
    await put('chat', um);
    setBusy(true);
    let answer = '';
    let engine: ChatMessage['engine'] = 'local';
    const ctx = await context();
    if (useClaude) {
      try {
        answer = await claudeAnswer(s.anthropicKey!, list.map((m) => ({ role: m.role, text: m.text })), ctx, setStreaming, coachLangNote(s.lang ?? 'ar', s.lang2 ?? null));
        engine = 'claude';
      } catch (e) {
        const msg = (e as { status?: number }).status === 401 ? 'مفتاح API غير صالح' : navigator.onLine ? 'تعذّر الاتصال بـ Claude' : 'لا يوجد اتصال بالإنترنت';
        toast(`${msg} — إجابة من المدرب المحلي`, 'err');
        answer = localAnswer(question, ctx);
      }
    } else {
      await new Promise((r) => setTimeout(r, 350));
      answer = localAnswer(question, ctx);
    }
    const am: ChatMessage = { id: uid(), role: 'assistant', text: answer, at: Date.now(), engine };
    await put('chat', am);
    setStreaming('');
    setMsgs([...list, am]);
    setBusy(false);
  }

  return (
    <div class="page coach">
      <header class="wk-head coach__head">
        <button class="icon-btn" aria-label="رجوع" onClick={() => back('/more')}>
          <ArrowRight size={20} />
        </button>
        <span class="coach__avatar">
          <Bot size={20} />
        </span>
        <div class="stack grow" style={{ gap: 0 }}>
          <strong>المدرب الشخصي</strong>
          <button class="link-btn dim" style={{ fontSize: 'var(--fs-xs)' }} onClick={() => setInfo(true)}>
            {useClaude ? <Sparkles size={12} /> : <Cpu size={12} />} {useClaude ? 'Claude · يعتمد على بياناتك' : 'محلي · بدون إنترنت'}
          </button>
        </div>
        {msgs && msgs.length > 0 && (
          <button
            class="icon-btn sm"
            aria-label="مسح المحادثة"
            onClick={async () => {
              await clearStore('chat');
              setMsgs([]);
              bump();
            }}
          >
            <Trash2 size={16} />
          </button>
        )}
      </header>

      <div class="chat">
        {msgs && msgs.length === 0 && (
          <div class="chat__intro fade-up">
            <span class="eyebrow latin">SINOU GYM COACH</span>
            <h2 class="h2">اسألني عن تدريبك، أكلك، نومك أو تطورك.</h2>
            <p class="muted" style={{ fontSize: 'var(--fs-sm)' }}>
              أجاوب من بياناتك المسجلة فقط. لا أصف أدوية ولا هرمونات ولا منشطات، ولا أشخّص الأمراض.
            </p>
          </div>
        )}
        {msgs?.map((m) => (
          <div class={`bubble ${m.role}`}>
            <Rich text={m.text} />
          </div>
        ))}
        {busy && (
          <div class="bubble assistant">
            {streaming ? <Rich text={streaming} /> : <span class="typing"><i /><i /><i /></span>}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div class="chat__foot">
        {msgs && msgs.length < 2 && (
          <div class="chips scroll-x" style={{ marginBottom: 8 }}>
            {PROMPTS.map((p) => (
              <button class="chip" onClick={() => send(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
        <form
          class="chat__input"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <textarea
            rows={1}
            value={text}
            placeholder="اكتب سؤالك…"
            onInput={(e) => setText(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send(text);
              }
            }}
          />
          <button class="icon-btn send" type="submit" disabled={!text.trim() || busy} aria-label="إرسال">
            <Send size={18} />
          </button>
        </form>
      </div>

      <Sheet open={info} onClose={() => setInfo(false)} title="محرك المدرب">
        <div class="stack" style={{ fontSize: 'var(--fs-sm)' }}>
          <p>
            <strong>المحلي</strong>: يعمل بدون إنترنت. يجيب على الأسئلة الشائعة (حصة اليوم، تطوير الأوزان، الأكل حول التمرين، الاستشفاء، التمارين) بقواعد مبنية على بياناتك.
          </p>
          <p>
            <strong>Claude</strong>: محادثة حرة وأكثر تفصيلاً. يتطلب مفتاح Anthropic API خاصاً بك (من الإعدادات). عند الاستعمال تُرسل إلى Anthropic رسائلك وملخص بياناتك (الملف، آخر الحصص، القياسات، النوم، خطة اليوم) — بدون صور.
          </p>
          <a class="btn btn-metal" href="#/settings">
            الإعدادات
          </a>
        </div>
      </Sheet>
    </div>
  );
}

/** Rendu minimal : paragraphes, **gras** et listes « - ». Aucun HTML injecté. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((l) => {
        const t = l.trim();
        if (!t) return null;
        const parts = t.replace(/^#+\s*/, '').replace(/^[-*]\s+/, '• ').split(/\*\*(.+?)\*\*/g);
        return <p>{parts.map((x, i) => (i % 2 ? <strong>{x}</strong> : x))}</p>;
      })}
    </>
  );
}
