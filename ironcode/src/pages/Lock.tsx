import { useState } from 'preact/hooks';
import { Delete, Lock as LockIcon } from 'lucide-preact';
import { deriveAesKey, hashPin } from '../lib/crypto';
import { locked, photoKey, settings } from '../lib/store';

/** Écran de verrouillage : le PIN déverrouille l'app et dérive la clé de chiffrement des photos. */
export function Lock() {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);

  async function check(p: string) {
    const s = settings.value;
    if (!s.pinHash || !s.pinSalt) return;
    setBusy(true);
    const { hash } = await hashPin(p, s.pinSalt);
    if (hash === s.pinHash) {
      photoKey.value = await deriveAesKey(p, s.pinSalt);
      locked.value = false;
    } else {
      setErr(true);
      navigator.vibrate?.(120);
      setTimeout(() => {
        setErr(false);
        setPin('');
      }, 600);
    }
    setBusy(false);
  }
  function press(d: string) {
    if (busy || pin.length >= 6) return;
    const p = pin + d;
    setPin(p);
    if (p.length >= 4 && p.length === (settings.value.pinLength ?? 4)) check(p);
  }
  return (
    <div class="lock page">
      <div class="lock__head">
        <LockIcon size={26} class="lime" />
        <div class="wordmark__text latin" style={{ fontSize: '2rem' }}>
          IRON <b>CODE</b>
        </div>
        <p class="muted">أدخل الرمز السري</p>
      </div>
      <div class={`pin-dots ${err ? 'shake' : ''}`}>
        {Array.from({ length: settings.value.pinLength ?? 4 }, (_, i) => (
          <i class={i < pin.length ? 'on' : ''} />
        ))}
      </div>
      <div class="keypad" dir="ltr">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button class="pressable" onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <span />
        <button class="pressable" onClick={() => press('0')}>
          0
        </button>
        <button class="pressable" aria-label="مسح" onClick={() => setPin(pin.slice(0, -1))}>
          <Delete size={22} />
        </button>
      </div>
    </div>
  );
}
