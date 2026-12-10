export function Splash(props: { out: boolean }) {
  return (
    <div class={`splash ${props.out ? 'out' : ''}`} aria-hidden={props.out}>
      <div class="wordmark">
        <div class="wordmark__text latin">
          SINOU <b>GYM</b>
        </div>
        <div class="wordmark__bar">
          <i />
        </div>
        <div class="wordmark__tag latin">PERSONAL TRAINING SYSTEM</div>
        <div class="wordmark__tag latin" style={{ opacity: 0.7 }}>BY SINOU_ZR</div>
      </div>
    </div>
  );
}
