import { BedDouble, Bot, ChevronLeft, Database, Dumbbell, FlaskConical, Images, Settings, User, UtensilsCrossed } from 'lucide-preact';
import type { ComponentChildren } from 'preact';
import { profile, program } from '../lib/store';
import { PHASES } from '../domain/program';
import { GOAL_INFO } from './Onboarding';
import { Hero } from '../components/ui';

export function More() {
  const p = profile.value!;
  const s = program.value!;
  return (
    <div class="page">
      <Hero bg="hall" eyebrow={`${PHASES[s.phase - 1].code} · ${GOAL_INFO[p.goal].en}`} title={p.name || 'SINOU GYM'} sub={`${p.age} سنة · ${p.heightCm} سم · ${p.weightKg} كغ`} backTo={false} size="compact" />
      <div class="content stagger">
        <div class="more-grid">
          <Tile href="/coach" icon={<Bot size={22} />} title="المدرب الشخصي" sub="AI COACH" big />
          <Tile href="/recovery" icon={<BedDouble size={22} />} title="النوم والاستشفاء" sub="RECOVERY" big />
        </div>
        <div class="card" style={{ padding: '4px 14px' }}>
          <ul class="list">
            <Row href="/library" icon={<Dumbbell size={18} />} t="مكتبة التمارين" />
            <Row href="/meals" icon={<UtensilsCrossed size={18} />} t="خطة الوجبات" />
            <Row href="/foods" icon={<Database size={18} />} t="قاعدة الأطعمة" />
            <Row href="/supplements" icon={<FlaskConical size={18} />} t="دليل المكملات" />
            <Row href="/gallery" icon={<Images size={18} />} t="صور التحول" />
          </ul>
        </div>
        <div class="card" style={{ padding: '4px 14px' }}>
          <ul class="list">
            <Row href="/profile" icon={<User size={18} />} t="ملفي الشخصي" />
            <Row href="/settings" icon={<Settings size={18} />} t="الإعدادات والنسخ الاحتياطي" />
          </ul>
        </div>
        <p class="dim latin" style={{ fontSize: 'var(--fs-xs)', textAlign: 'center' }}>
          SINOU GYM · v1.3 · BY HASSANE — SINOU_ZR
        </p>
      </div>
    </div>
  );
}

function Tile(props: { href: string; icon: ComponentChildren; title: string; sub: string; big?: boolean }) {
  return (
    <a class="card card-metal pressable more-tile" href={'#' + props.href}>
      <span class="quick__icon">{props.icon}</span>
      <span class="eyebrow plain latin">{props.sub}</span>
      <strong>{props.title}</strong>
    </a>
  );
}
function Row(props: { href: string; icon: ComponentChildren; t: string }) {
  return (
    <li>
      <a class="list-item pressable" href={'#' + props.href}>
        <span class="list-item__icon">{props.icon}</span>
        <span class="grow">{props.t}</span>
        <ChevronLeft size={16} class="dim" />
      </a>
    </li>
  );
}
