(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };
/* cánh hoa rơi: phần tử DOM, chỉ chạy khi phần đó trên màn hình */
const tha = (cha, n, burst) => { for (let i = 0; i < n; i++) { const e = document.createElement('i'), w = ng(12, 30), d = ng(6500, 12500), x = ng(-5, 100); e.className = 'canh'; e.style.cssText = `width:${w}px;height:${w}px;left:${x}%;background-image:url(assets/img/canh${i % 3}.svg)`; cha.append(e);
  const h = cha.offsetHeight + 90, k = ng(60, 220) * (Math.random() < .5 ? -1 : 1), q = ng(200, 620);
  const a = e.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${k}px,${h * .34}px) rotate(${q * .35}deg) rotateX(50deg)` }, { transform: `translate(${-k * .4}px,${h * .68}px) rotate(${q * .7}deg)` }, { transform: `translate(${k * .7}px,${h}px) rotate(${q}deg) rotateX(40deg)` }], burst ? { duration: d * .5, delay: ng(0, 900), fill: 'backwards' } : { duration: d, delay: -ng(0, d), iterations: Infinity });
  if (burst) a.onfinish = () => e.remove(); else (cha.hoat ||= []).push(a); } };
$$('.roi').forEach(r => { tha(r, innerWidth < 760 ? 8 : 16); new IntersectionObserver(d => r.hoat.forEach(a => d[0].isIntersecting ? a.play() : a.pause())).observe(r); });
/* rê chuột là có gió: cánh hoa dạt theo, rèm đung đưa như lò xo */
const gioRoi = $$('.roi').map(e => ({ e, x: 0, v: 0 })), remLX = $$('.noren a').map(e => ({ e, x: 0, v: 0, l: 0, r: 0, t: 0, b: 0 })); let chuotX = null, luc = 0, chay = false;
const doRem = () => remLX.forEach(o => { const r = o.e.parentNode.getBoundingClientRect(); o.l = r.left; o.r = r.right; o.t = r.top; o.b = r.bottom; });
const buoc = () => { let con = Math.abs(luc) > .05; luc *= .9;
  gioRoi.forEach(o => { o.v += luc * .22 - o.x * .012; o.v *= .92; o.x += o.v; if (Math.abs(o.x) + Math.abs(o.v) > .2) con = true; o.e.style.translate = o.x.toFixed(1) + 'px'; });
  remLX.forEach(o => { o.v += -o.x * .05; o.v *= .94; o.x += o.v; if (Math.abs(o.x) + Math.abs(o.v) > .03) con = true; o.e.style.rotate = o.x.toFixed(2) + 'deg'; });
  if (con) requestAnimationFrame(buoc); else chay = false; };
theoChuot.push((x, y) => { const d = chuotX === null ? 0 : kep(x - chuotX, -60, 60); chuotX = x; luc = kep(luc + d * .06, -6, 6); if ($('#du-an').classList.contains('song')) { doRem(); remLX.forEach(o => { if (x > o.l - 10 && x < o.r + 10 && y > o.t && y < o.b) o.v = kep(o.v - d * .035, -2.4, 2.4); }); } if (!chay) { chay = true; requestAnimationFrame(buoc); } });
nghieng($('.danh-thiep'), $('.danh-thiep'), 9); $$('.khung-vat').forEach(k => nghieng(k, k, 6));
/* pháo hoa bằng cánh anh đào */
const phao = (cha, x, y, n = 26) => { for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = i / n * 6.283, w = ng(16, 30), R = ng(.65, 1) * Math.min(innerWidth * .3, 330); e.className = 'canh'; e.style.cssText = `width:${w}px;height:${w}px;left:${x}px;top:${y}px;background-image:url(assets/img/canh${i % 3}.svg)`; cha.append(e);
  e.animate([{ transform: 'translate(0,0) scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * R}px,${Math.sin(a) * R}px) rotate(${a * 57 + 90}deg)`, opacity: 1, offset: .4, easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: `translate(${Math.cos(a) * R * 1.15}px,${Math.sin(a) * R + 260}px) rotate(${a * 57 + 300}deg)`, opacity: 0 }], { duration: ng(1900, 2600), easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => e.remove(); } };
const ar = $('.arigato'), rk = $('#ket .roi'); ar.onclick = () => { const w = rk.offsetWidth, h = rk.offsetHeight; if (rk.childElementCount < 160) [[.5, .42], [.2, .34], [.8, .34]].forEach(([a, b], i) => setTimeout(() => phao(rk, w * a, h * b), i * 260)); if (rk.childElementCount < 120) tha(rk, 44, true); ar.animate([{ transform: 'none' }, { transform: 'scale(1.06,.9)' }, { transform: 'translateY(-16px) scale(.98,1.05)' }, { transform: 'none' }], { duration: 600, easing: 'ease-in-out' }); };

})();
