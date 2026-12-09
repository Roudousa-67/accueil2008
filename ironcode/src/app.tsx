import { useEffect, useState } from 'preact/hooks';
import { Activity, Dumbbell, Home, LayoutGrid, Salad, TrendingUp } from 'lucide-preact';
import { route } from './lib/router';
import { locked, profile, ready } from './lib/store';
import { Toasts, PageSkeleton } from './components/ui';
import { Splash } from './pages/Splash';
import { Onboarding } from './pages/Onboarding';
import { Lock } from './pages/Lock';
import { Dashboard } from './pages/Dashboard';
import { Training } from './pages/Training';
import { Workout } from './pages/Workout';
import { Library } from './pages/Library';
import { ExercisePlayer } from './pages/ExercisePlayer';
import { Nutrition } from './pages/Nutrition';
import { MealPlanner } from './pages/MealPlanner';
import { FoodDatabase } from './pages/FoodDatabase';
import { Supplements } from './pages/Supplements';
import { Recovery } from './pages/Recovery';
import { BodyProgress } from './pages/BodyProgress';
import { Gallery } from './pages/Gallery';
import { Coach } from './pages/Coach';
import { ProfilePage } from './pages/Profile';
import { SettingsPage } from './pages/Settings';
import { More } from './pages/More';

const TABS = [
  { path: '/', label: 'الرئيسية', icon: Home, match: ['/'] },
  { path: '/training', label: 'تدريبي', icon: Dumbbell, match: ['/training', '/workout', '/library', '/exercise'] },
  { path: '/nutrition', label: 'التغذية', icon: Salad, match: ['/nutrition', '/meals', '/foods', '/supplements'] },
  { path: '/progress', label: 'التطور', icon: TrendingUp, match: ['/progress', '/gallery'] },
  { path: '/more', label: 'المزيد', icon: LayoutGrid, match: ['/more', '/recovery', '/coach', '/profile', '/settings'] }
];

function Nav() {
  const p = route.value.path;
  return (
    <nav class="nav" aria-label="التنقل الرئيسي">
      <div class="nav__bar">
        {TABS.map((t) => (
          <a class="nav__item" href={'#' + t.path} aria-current={t.match.includes(p) ? 'page' : undefined}>
            <t.icon size={21} strokeWidth={1.8} />
            {t.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function Routes() {
  const r = route.value;
  switch (r.path) {
    case '/':
      return <Dashboard />;
    case '/training':
      return <Training />;
    case '/workout':
      return <Workout />;
    case '/library':
      return <Library />;
    case '/exercise':
      return <ExercisePlayer id={r.params[0]} />;
    case '/nutrition':
      return <Nutrition />;
    case '/meals':
      return <MealPlanner />;
    case '/foods':
      return <FoodDatabase />;
    case '/supplements':
      return <Supplements />;
    case '/recovery':
      return <Recovery />;
    case '/progress':
      return <BodyProgress />;
    case '/gallery':
      return <Gallery />;
    case '/coach':
      return <Coach />;
    case '/profile':
      return <ProfilePage />;
    case '/settings':
      return <SettingsPage />;
    case '/more':
      return <More />;
    default:
      return <Dashboard />;
  }
}

export function App() {
  const [splash, setSplash] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1100);
    return () => clearTimeout(t);
  }, []);
  const hideNav = ['/workout', '/coach'].includes(route.value.path);
  let body;
  if (!ready.value) body = <PageSkeleton />;
  else if (locked.value) body = <Lock />;
  else if (!profile.value) body = <Onboarding />;
  else
    body = (
      <>
        <Routes />
        {!hideNav && <Nav />}
      </>
    );
  return (
    <div class="app">
      {body}
      <Toasts />
      <Splash out={!splash && ready.value} />
      <span class="sr-only">
        <Activity />
      </span>
    </div>
  );
}
