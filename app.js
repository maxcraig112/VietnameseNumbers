// ── Vietnamese number conversion ────────────────────────────────────────────

const ONES = ['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];

function twoDigits(n) {
  if (n < 10) return ONES[n];
  const ten = Math.floor(n / 10), unit = n % 10;
  const tenStr = ten === 1 ? 'mười' : ONES[ten] + ' mươi';
  if (unit === 0) return tenStr;
  // After mười (teens): standard; after higher tens: mốt for 1, lăm for 5
  let u;
  if (ten === 1) { u = unit === 5 ? 'lăm' : ONES[unit]; }
  else           { u = unit === 1 ? 'mốt' : unit === 5 ? 'lăm' : ONES[unit]; }
  return tenStr + ' ' + u;
}

function threeDigits(n) {
  if (n < 100) return twoDigits(n);
  const hun = Math.floor(n / 100), rem = n % 100;
  let s = ONES[hun] + ' trăm';
  if (rem === 0)   return s;
  if (rem < 10)    return s + ' linh ' + ONES[rem];
  return s + ' ' + twoDigits(rem);
}

function toVietnamese(n) {
  if (n === 0)    return 'không';
  if (n < 100)   return twoDigits(n);
  if (n < 1000)  return threeDigits(n);
  // 1 000–9 999
  const thou = Math.floor(n / 1000), rem = n % 1000;
  let s = ONES[thou] + ' nghìn';
  if (rem === 0) return s;
  if (rem < 100) {
    s += ' không trăm';
    s += rem < 10 ? ' linh ' + ONES[rem] : ' ' + twoDigits(rem);
  } else {
    s += ' ' + threeDigits(rem);
  }
  return s;
}

// ── Alpine component ─────────────────────────────────────────────────────────

const RANGES = { 1:[0,9], 2:[10,99], 3:[100,999], 4:[1000,9999] };

document.addEventListener('alpine:init', () => {
  Alpine.data('app', () => ({
    mode: 'num',          // 'num'  → show number, recall Vietnamese
                          // 'viet' → show Vietnamese, recall number
    activeSizes: [1],
    currentNumber: 5,
    revealed: false,
    reviewCount: 0,
    sizeError: false,

    sizes: [
      { n: 1, label: '1 digit',  range: '0–9' },
      { n: 2, label: '2 digits', range: '10–99' },
      { n: 3, label: '3 digits', range: '100–999' },
      { n: 4, label: '4 digits', range: '1k–9k' },
    ],

    // ── computed ────────────────────────────────────────────────────────────

    get viet()         { return toVietnamese(this.currentNumber); },
    get formatted()    { return this.currentNumber.toLocaleString('en'); },
    get promptText()   { return this.mode === 'num' ? this.formatted : this.viet; },
    get answerText()   { return this.mode === 'num' ? this.viet   : this.formatted; },
    get promptHint()   { return this.mode === 'num' ? 'Say this in Vietnamese:' : 'What number is this?'; },
    get answerHint()   { return this.mode === 'num' ? 'Vietnamese' : 'Number'; },
    get promptIsViet() { return this.mode === 'viet'; },
    get answerIsViet() { return this.mode === 'num'; },
    get modeBadge()    { return this.mode === 'num' ? '→ Tiếng Việt' : '→ 123'; },

    // ── actions ─────────────────────────────────────────────────────────────

    hasSize(sz) { return this.activeSizes.includes(sz); },

    setMode(m) { this.mode = m; this.next(); },

    toggleSize(sz) {
      if (this.hasSize(sz) && this.activeSizes.length === 1) {
        this.sizeError = true;
        return;
      }
      this.sizeError = false;
      this.activeSizes = this.hasSize(sz)
        ? this.activeSizes.filter(s => s !== sz)
        : [...this.activeSizes, sz];
      this.next();
    },

    reveal() {
      if (this.revealed) return;
      this.revealed = true;
      this.reviewCount++;
      document.activeElement?.blur();
    },

    next() {
      this.revealed = false;
      const sz = this.activeSizes[Math.floor(Math.random() * this.activeSizes.length)];
      const [lo, hi] = RANGES[sz];
      this.currentNumber = Math.floor(Math.random() * (hi - lo + 1)) + lo;
      document.activeElement?.blur();
    },

    init() {
      this.next();
      window.addEventListener('keydown', (e) => {
        if (e.key !== ' ') return;
        e.preventDefault();
        this.revealed ? this.next() : this.reveal();
      });
    },
  }));
});
