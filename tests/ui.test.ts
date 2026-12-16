// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { webcrypto } from 'node:crypto';

Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const click = async (s: string) => { const el = $(s); expect(el, s).toBeTruthy(); el.click(); await wait(); };
const set = (s: string, v: string) => { ($(s) as HTMLInputElement).value = v; };

describe('interface : parcours complet sans erreur', () => {
  it("PIN, rôle administrateur, tous les écrans, bascule arabe/RTL et mode sombre", async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const errors: any[] = []; const orig = console.error; console.error = (...a) => { errors.push(a); };
    await import('../src/main');
    await wait(2500);
    set('#pin1', '1234'); set('#pin2', '1234'); await click('[data-act=pin-setup]');
    expect($('#app').textContent).toContain('Appareil identifié');
    await click('[data-go=role]'); await click('[data-act=admin-show]');
    set('#pin', '0000'); await click('[data-act=admin-enter]'); expect($('#msg').textContent).toBe('PIN incorrect.');
    set('#pin', '1234'); await click('[data-act=admin-enter]');
    expect($('#app').textContent).toContain('Bonjour Admin');
    await click('[data-nav=settings]'); const n = document.querySelectorAll('.mrow').length; expect(n).toBe(8);
    for (let i = 0; i < n; i++) {
      document.querySelectorAll<HTMLElement>('.mrow')[i].click(); await wait(120);
      expect($('.screen').innerHTML.length).toBeGreaterThan(100);
      if ($('[data-act=back]')) await click('[data-act=back]'); else await click('[data-nav=settings]');
    }
    for (const s of ['rooms', 'stats', 'settings', 'dashboard']) { await click(`[data-nav=${s}]`); expect($('.screen').innerHTML.length).toBeGreaterThan(100); }
    await click('[data-nav=rooms]'); await click('.room'); await click('[data-go^="book:"]');
    set('#f-start', '16:00'); set('#f-end', '18:00');
    await click('[data-act=submit-book]');
    expect($('#app').textContent).toContain('Demande envoyée');
    await click('[data-act=home]'); await click('[data-nav=settings]'); await click('[data-go=requests]'); expect(document.querySelectorAll('[data-act=approve]').length).toBeGreaterThan(0);
    await click('[data-act=back]'); await click('[data-nav=settings]'); await click('[data-act=lang][data-v=ar]');
    expect(document.documentElement.dir).toBe('rtl'); expect($('#app').textContent).toContain('الوضع الليلي');
    await click('[data-nav=rooms]'); expect($('#app').textContent).toContain('القاعة 01');
    await click('[data-nav=settings]'); await click('[data-act=theme]'); expect(document.documentElement.dataset.theme).toBe('dark');
    await click('[data-nav=lang][data-v=fr]'); expect(document.documentElement.dir).toBe('ltr');
    console.error = orig; expect(errors).toEqual([]);
  }, 30000);
});
```[cite: 3]

### خطوات التطبيق

1. استبدل محتوى **`tests/ui.test.ts`** بالكود أعلاه مع الإبقاء على باقي ملفات المشروع كما هي[cite: 3].
2. ارفع التعديل إلى فرع `main` في مستودعك على GitHub ليُعاد تشغيل `npm test` ثم `npm run build` و `npx cap sync android` و `./gradlew assembleDebug` ويستخرج ملف `app-debug.apk` في قسم **Artifacts**[cite: 2, 3].

هل تريد أن أعدّل لك هذا الملف فقط أم تفضّل أن أتحقق من خطوة بناء Gradle في `.github/workflows/build-apk.yml` أيضاً؟
