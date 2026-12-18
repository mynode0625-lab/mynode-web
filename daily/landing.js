// 하루첫말 랜딩 움직임. 외부로 아무것도 보내지 않는다.
// 입력 카드에 적은 문장은 휴대폰 모형에만 넣고, 브라우저 저장소·주소 어디에도 남기지 않는다.
// <head>에서 불러온다: .js 표시를 먼저 달아 하단 고정 버튼 자리를 잡는다.
// 등장 효과는 준비가 끝난 뒤에만 켠다(.reveal-on) — 스크립트가 중간에 멈춰도 내용은 보인다.
document.documentElement.classList.add('js');

// "다른 예시 보기"가 차례로 보여 주는 예시 문장
const EXAMPLES = [
  '나는 12월 22일, 토익 900점을 받았다.',
  '나는 영어로 막힘없이 회의하는 사람이다.',
  '나는 2027년 5월, 정보처리기사에 최종 합격했다.',
  '나는 매달 수입의 20%를 저축하는 사람이다.',
  '나는 2027년 3월 31일까지 1,000만 원을 모았다.',
  '나는 2027년 6월 30일, 원하는 회사로 이직했다.',
];

document.addEventListener('DOMContentLoaded', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // 상단 메뉴 아래 선
  const top = document.querySelector('.top');
  if (top) {
    const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // 스크롤 등장
  if (hasIO && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    document.documentElement.classList.add('reveal-on');
    setupSweep();
  }

  setupTry(setupPhone(reduce, hasIO), reduce);
  setupGallery(reduce);
  setupSticky(hasIO);
});

// 휴대폰 모형: 알람 → '확언 쓰기' 누름 → 한 줄 쓰기 → 저장
// 미리 보기 전에는 예시 문장으로 반복 재생, 미리 보기 뒤에는 방문자 문장으로 한 번 재생하고 멈춘다.
function setupPhone(reduce, hasIO) {
  const phone = document.querySelector('.phone');
  const typed = phone && phone.querySelector('.typed');
  if (!phone || !typed) return null;

  const first = typed.dataset.text;
  const label = phone.getAttribute('aria-label');
  let text = first;
  let once = false;     // 미리 보기 뒤에는 한 번만 재생
  let gen = 0;          // 돌고 있는 루프 번호. 바뀌면 이전 루프는 그 자리에서 끝난다
  let timer = null;
  let wake = null;      // 기다리는 중인 루프를 깨우는 함수 (멈출 때 바로 끝내게)
  let inView = !hasIO;

  // 방문자 문장은 글자로만 넣는다(textContent). 어디에도 저장하거나 보내지 않는다
  const setGoal = (t) => {
    text = t;
    phone.querySelectorAll('[data-goal]').forEach((el) => { el.textContent = t; });
    phone.setAttribute('aria-label', label.split(first).join(t));
  };

  const rest = () => {
    typed.textContent = text;
    phone.classList.remove('typing', 'tap');
    phone.dataset.scene = once ? 'done' : 'write';
  };

  function stop() {
    gen++;
    clearTimeout(timer);
    if (wake) { const w = wake; wake = null; w(); }
    rest();
  }

  async function start() {
    stop();
    if (reduce) return; // 동작 줄이기: 멈춘 화면만
    const my = gen;
    const chars = Array.from(text);
    const wait = (ms) => new Promise((resolve) => {
      wake = resolve;
      timer = setTimeout(() => { wake = null; resolve(); }, ms);
    });
    const alive = () => my === gen;
    do {
      typed.textContent = '';
      phone.classList.remove('typing', 'tap');
      if (!once) { // 미리 보기는 알람 화면을 건너뛴다. 3초 동안 그대로면 버튼이 고장 난 것처럼 보인다
        phone.dataset.scene = 'alarm';
        await wait(2200); if (!alive()) return;
        phone.classList.add('tap');
        await wait(650); if (!alive()) return;
        phone.classList.remove('tap');
      }
      phone.classList.add('typing');
      phone.dataset.scene = 'write';
      await wait(700); if (!alive()) return;
      for (let i = 1; i <= chars.length; i++) {
        typed.textContent = chars.slice(0, i).join('');
        await wait(chars[i - 1] === ' ' ? 60 : 95); if (!alive()) return;
      }
      phone.classList.remove('typing');
      await wait(1300); if (!alive()) return;
      phone.dataset.scene = 'done';
      if (once) return;
      await wait(3400);
    } while (alive());
  }

  const sync = () => { if (inView && !document.hidden) start(); else stop(); };

  if (hasIO) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.25 }).observe(phone);
  } else {
    sync();
  }
  document.addEventListener('visibilitychange', () => { if (!once) sync(); });

  return {
    el: phone,
    preview(t) {
      setGoal(t);
      once = true;
      inView = true;
      start();
    },
  };
}

// 목표 한 줄 입력과 미리 보기
function setupTry(phone, reduce) {
  const form = document.querySelector('.try');
  if (!form || !phone) return;
  const ta = form.querySelector('textarea');
  let i = 0;

  form.querySelector('[data-act="next-example"]').addEventListener('click', () => {
    i = (i + 1) % EXAMPLES.length;
    ta.placeholder = `예: ${EXAMPLES[i]}`;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    phone.preview(ta.value.replace(/\s+/g, ' ').trim() || EXAMPLES[i]);
    phone.el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });
}

// 스크롤 등장 보완: 빠른 스크롤·메뉴 이동으로 화면에 들어오지 않고 지나친 묶음,
// 페이지 맨 아래라 시작선에 닿지 못하는 묶음이 숨은 채 남지 않게 한다.
function setupSweep() {
  const root = document.documentElement;
  const sweep = () => {
    const vh = window.innerHeight;
    const atBottom = vh + window.scrollY >= root.scrollHeight - 2;
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom <= 0) el.classList.add('in-now', 'in');                              // 위로 지나간 묶음: 효과 없이 바로
      else if (r.top < vh && (atBottom || r.top < vh * 0.92)) el.classList.add('in');   // 화면 안인데 아직 숨은 묶음
    });
  };
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; sweep(); });
  };
  window.addEventListener('load', sweep);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('hashchange', () => requestAnimationFrame(sweep));
}

// 카드 갤러리 이전·다음 버튼
function setupGallery(reduce) {
  const track = document.querySelector('.cards');
  const nav = document.querySelector('.cards-nav');
  if (!track || !nav) return;
  const prev = nav.querySelector('[data-dir="-1"]');
  const next = nav.querySelector('[data-dir="1"]');
  const step = () => {
    const img = track.querySelector('img');
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return img ? img.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
  };
  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
  };
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-dir]');
    if (!b) return;
    track.scrollBy({ left: step() * Number(b.dataset.dir), behavior: reduce ? 'auto' : 'smooth' });
  });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  nav.hidden = false;
  update();
}

// 휴대폰 하단 고정 신청 버튼: 히어로를 지난 뒤, 다른 신청 버튼·푸터가 안 보일 때만
function setupSticky(hasIO) {
  const sticky = document.querySelector('.sticky-cta');
  const link = sticky && sticky.querySelector('a');
  const anchors = ['#hero-cta', '#final-cta', 'footer'].map((s) => document.querySelector(s)).filter(Boolean);
  if (!sticky || !link || !hasIO || anchors.length < 3) return;

  const seen = new Set();
  let passedHero = false;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
      if (e.target === anchors[0]) passedHero = !e.isIntersecting && e.boundingClientRect.top < 0;
    });
    const show = passedHero && seen.size === 0;
    sticky.classList.toggle('show', show);
    sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    link.tabIndex = show ? 0 : -1;
  });
  anchors.forEach((el) => io.observe(el));
}
