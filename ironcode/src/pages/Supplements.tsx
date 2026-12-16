import { useState } from 'preact/hooks';
import { AlertTriangle, ChevronDown, ExternalLink, ShieldBan, Stethoscope } from 'lucide-preact';
import { FOOD_VS_SUPP_VS_DRUG, HARD_LIMITS, SUPPLEMENTS } from '../data/supplements';
import { Callout, Hero, Section } from '../components/ui';

export function Supplements() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div class="page">
      <Hero bg="supplements" eyebrow="SUPPLEMENTS GUIDE" title="دليل المكملات" sub="معلومات للتثقيف فقط — ليست وصفة طبية" backTo="/nutrition" size="compact" />
      <div class="content stagger">
        <Callout kind="warn">المكمل لا يعوّض الأكل والنوم والتدريب المنتظم. استشر طبيباً أو صيدلياً قبل أي مكمل إذا كان عندك مرض مزمن أو تتناول أدوية، أو كان عمرك أقل من 18 سنة.</Callout>

        <Section title="غذاء، مكمل أم دواء؟" eyebrow="KNOW THE DIFFERENCE">
          <div class="grid-3 diff-cards">
            {FOOD_VS_SUPP_VS_DRUG.map((x, i) => (
              <div class={`card stack sm ${i === 2 ? 'drug' : ''}`}>
                <strong>{x.title}</strong>
                <span class="muted" style={{ fontSize: 'var(--fs-xs)' }}>{x.text}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="المكملات" eyebrow="EVIDENCE-BASED">
          {SUPPLEMENTS.map((s) => {
            const isOpen = open === s.id;
            return (
              <article class={`card supp ${isOpen ? 'open' : ''}`}>
                <button class="supp__head" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>
                  <div class="stack grow" style={{ gap: 2, textAlign: 'right' }}>
                    <span class="eyebrow plain latin">{s.en}</span>
                    <strong>{s.ar}</strong>
                  </div>
                  <span class={`badge ev-${s.evidence === 'قوي' ? 'hi' : s.evidence === 'متوسط' ? 'mid' : 'lo'}`}>دليل {s.evidence}</span>
                  <ChevronDown size={18} class="supp__chev" />
                </button>
                {isOpen && (
                  <div class="stack supp__body fade-up">
                    <Item t="ما هو؟" v={s.what} />
                    <Item t="الفائدة الممكنة" v={s.benefit} />
                    <Item t="لمن؟" v={s.forWho} />
                    <Item t="الكمية المعتادة في الدراسات" v={s.dose} />
                    <div class="stack sm">
                      <strong class="row" style={{ gap: 6 }}>
                        <AlertTriangle size={15} class="warn" /> المخاطر والأعراض الجانبية
                      </strong>
                      <ul class="bul">
                        {s.risks.map((r) => (
                          <li>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div class="stack sm">
                      <strong class="row" style={{ gap: 6 }}>
                        <ShieldBan size={15} class="danger" /> موانع وتداخلات
                      </strong>
                      <ul class="bul">
                        {s.contraindications.map((r) => (
                          <li>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div class="callout info">
                      <Stethoscope size={18} />
                      <div>{s.doctor}</div>
                    </div>
                    <div class="stack sm">
                      <span class="eyebrow plain latin">SOURCES</span>
                      {s.sources.map((x) => (
                        <a class="src-link" href={x.url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink size={12} /> {x.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </Section>

        <Section title="حدود واضحة" eyebrow="HARD LIMITS">
          <div class="card">
            <ul class="list">
              {HARD_LIMITS.map((h) => (
                <li class="list-item" style={{ alignItems: 'flex-start' }}>
                  <ShieldBan size={18} class="danger" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      </div>
    </div>
  );
}

function Item(props: { t: string; v: string }) {
  return (
    <div class="stack" style={{ gap: 3 }}>
      <strong>{props.t}</strong>
      <span class="muted">{props.v}</span>
    </div>
  );
}
