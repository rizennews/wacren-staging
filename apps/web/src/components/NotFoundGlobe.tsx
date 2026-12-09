'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import Link from 'next/link';
import createGlobe from 'cobe';

interface Hub {
  id: string;
  country: string;
  city: string;
  nren: string;
  role: string;
  href: string;
  /** Member or partner logo from /public/members. */
  logo: string;
  location: [number, number];
}

const HUBS: Hub[] = [
  { id: 'ghana', country: 'Ghana', city: 'Accra', nren: 'GARNET', role: 'WACREN HQ & Core Hub', href: '/en/member/garnet', logo: '/members/garnet.png', location: [5.6037, -0.187] },
  { id: 'geant', country: 'Netherlands', city: 'Amsterdam', nren: 'GÉANT', role: 'Pan-European REN Partner', href: '/en/community/partners', logo: '/members/geant.png', location: [52.3676, 4.9041] },
  { id: 'nigeria', country: 'Nigeria', city: 'Lagos', nren: 'NgREN', role: 'West Africa Core Node', href: '/en/member/ngren', logo: '/members/ngren.png', location: [6.5244, 3.3792] },
  { id: 'ubuntunet', country: 'Malawi', city: 'Lilongwe', nren: 'UbuntuNet Alliance', role: 'Eastern & Southern Africa REN', href: '/en/community/partners', logo: '/members/ubuntunet.png', location: [-13.9626, 33.7741] },
  { id: 'togo', country: 'Togo', city: 'Lomé', nren: 'TogoRER', role: 'Coastal Fiber Link', href: '/en/member/togorer', logo: '/members/togorer.png', location: [6.1375, 1.2123] },
  { id: 'nordunet', country: 'Denmark', city: 'Copenhagen', nren: 'NORDUnet', role: 'Nordic REN Partner', href: '/en/community/partners', logo: '/members/nordunet.jpg', location: [55.6761, 12.5683] },
  { id: 'cote-divoire', country: "Côte d'Ivoire", city: 'Abidjan', nren: 'RITER', role: 'Regional Interconnect', href: '/en/member/riter', logo: '/members/riter.gif', location: [5.3599, -4.0083] },
  { id: 'burkina-faso', country: 'Burkina Faso', city: 'Ouagadougou', nren: 'FasoREN', role: 'Sahel Backbone Node', href: '/en/member/fasoren', logo: '/members/burkina-faso-research-and-education-network-fasoren.png', location: [12.3714, -1.5197] },
];

/** How far "up" the visible cap the active country should sit (angle from the disc centre). */
const CAP_ANGLE = (50 * Math.PI) / 180;
/** Time each hub stays in focus, and length of the rotation between hubs. */
const CYCLE_MS = 4500;
const TRANSITION_MS = 1800;

const DEG = Math.PI / 180;
// cobe: a point at longitude `lon` faces the viewer when phi = -lon - PI/2 (mod 2PI).
const phiFor = (lon: number) => -lon * DEG - Math.PI / 2;
// Tilt so the country lands in the visible top cap instead of the hidden centre.
const thetaFor = (lat: number) => lat * DEG - CAP_ANGLE;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Free drag: spin any direction, but don't flip over the poles. */
const clampTheta = (t: number) => Math.max(-1.45, Math.min(1.45, t));
const DRAG_SPEED = 0.005;
/** After the user lets go, wait this long before the auto-tour takes over again. */
const IDLE_MS = 5000;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

interface Tween {
  start: number;
  fromPhi: number;
  fromTheta: number;
  dPhi: number;
  dTheta: number;
}

export function NotFoundGlobe() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const markerBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const activeIdxRef = useRef(0);
  const phi = useRef(phiFor(HUBS[0].location[1]));
  const theta = useRef(thetaFor(HUBS[0].location[0]));
  const tween = useRef<Tween | null>(null);
  /** Active pointer drag: start position, start angles and last sample for velocity. */
  const dragging = useRef<{
    x: number;
    y: number;
    phi: number;
    theta: number;
    lastX: number;
    lastY: number;
    lastT: number;
  } | null>(null);
  /** Spin velocity (radians per frame) kept after release for momentum. */
  const velocity = useRef({ phi: 0, theta: 0 });
  /** Last time the user touched the globe; auto-tour waits IDLE_MS after this. */
  const lastInteraction = useRef(-Infinity);

  /** Start an eased rotation from wherever the globe is now to hub `idx`. */
  const rotateTo = (idx: number) => {
    const hub = HUBS[idx];
    tween.current = {
      start: performance.now(),
      fromPhi: phi.current,
      fromTheta: theta.current,
      dPhi: wrap(phiFor(hub.location[1]) - phi.current),
      dTheta: thetaFor(hub.location[0]) - theta.current,
    };
  };

  // Lock page scroll so the hidden header/footer underneath can't be scrolled into view.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  // Auto-advance Ghana -> Nigeria -> Senegal -> ... and rotate smoothly to each one.
  useEffect(() => {
    activeIdxRef.current = activeIdx;
    rotateTo(activeIdx);
    let t = 0;
    const arm = (ms: number) => {
      t = window.setTimeout(() => {
        // While the user is exploring the globe, hold the tour; resume once they've been idle.
        if (dragging.current || performance.now() - lastInteraction.current < IDLE_MS) arm(800);
        else setActiveIdx((i) => (i + 1) % HUBS.length);
      }, ms);
    };
    arm(CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [activeIdx]);

  // Create the globe once; animate rotation + track the real projected marker position.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let width = canvas.offsetWidth;
    const onResize = () => {
      width = canvas.offsetWidth;
    };
    window.addEventListener('resize', onResize);

    const markersFor = (idx: number) =>
      HUBS.map((h, i) => ({
        location: h.location,
        size: i === idx ? 0.075 : 0.045,
        id: h.id,
      }));

    let lastIdx = activeIdxRef.current;
    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      width: width * 2,
      height: width * 2,
      phi: phi.current,
      theta: theta.current,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 20000,
      mapBrightness: 7,
      mapBaseBrightness: 0.05,
      baseColor: [0.12, 0.42, 0.78],
      markerColor: [0.95, 0.44, 0.13],
      glowColor: [0.45, 0.72, 1],
      markers: markersFor(lastIdx),
    });

    // cobe wraps the canvas in a div and appends 1px anchor divs (left/top in %) for markers with an id.
    const wrapper = canvas.parentElement as HTMLElement;
    // Current on-screen position of the pin (in % of the globe box); glides toward the marker.
    let pinX = NaN;
    let pinY = NaN;

    let raf = 0;
    const tick = (now: number) => {
      const idx = activeIdxRef.current;
      if (idx !== lastIdx) {
        lastIdx = idx;
        globe.update({ markers: markersFor(idx) });
      }

      // Momentum after a fling.
      const v = velocity.current;
      if (!dragging.current && (Math.abs(v.phi) > 0.0001 || Math.abs(v.theta) > 0.0001)) {
        phi.current += v.phi;
        theta.current = clampTheta(theta.current + v.theta);
        v.phi *= 0.95;
        v.theta *= 0.95;
      }
      const userControl = !!dragging.current || now - lastInteraction.current < IDLE_MS;

      const tw = tween.current;
      if (tw && !userControl) {
        const t = Math.min(1, (now - tw.start) / TRANSITION_MS);
        const e = easeInOutCubic(t);
        phi.current = tw.fromPhi + tw.dPhi * e;
        theta.current = tw.fromTheta + tw.dTheta * e;
        if (t >= 1) tween.current = null;
      }

      globe.update({ phi: phi.current, theta: theta.current, width: width * 2, height: width * 2 });

      // Sync clickable hit-targets for every hub and keep the pin on the active hub.
      const rootStyle = getComputedStyle(document.documentElement);
      const anchorDivs = Array.from(wrapper.children).filter(
        (el): el is HTMLElement => el !== canvas && el.tagName === 'DIV',
      );

      HUBS.forEach((hub, i) => {
        const btn = markerBtnRefs.current[i];
        const anc = anchorDivs[i];
        if (!btn || !anc) return;
        const vis = rootStyle.getPropertyValue(`--cobe-visible-${hub.id}`).trim() !== '';
        btn.style.left = anc.style.left;
        btn.style.top = anc.style.top;
        btn.style.display = vis ? 'block' : 'none';
      });

      const activeHub = HUBS[idx];
      const anchor = anchorDivs[idx];
      if (anchor && pinRef.current) {
        const ax = parseFloat(anchor.style.left);
        const ay = parseFloat(anchor.style.top);
        if (Number.isFinite(ax) && Number.isFinite(ay)) {
          // Stick tightly while the user drags; glide when switching between hubs.
          const follow = userControl ? 1 : 0.12;
          if (!Number.isFinite(pinX)) {
            pinX = ax;
            pinY = ay;
          } else {
            pinX += (ax - pinX) * follow;
            pinY += (ay - pinY) * follow;
          }
          pinRef.current.style.left = `${pinX}%`;
          pinRef.current.style.top = `${pinY}%`;
          // cobe sets --cobe-visible-<id> on :root only while the marker is on the front of the globe.
          const visible =
            rootStyle.getPropertyValue(`--cobe-visible-${activeHub.id}`).trim() !== '';
          pinRef.current.style.opacity = visible ? '1' : '0';
          pinRef.current.style.pointerEvents = visible ? '' : 'none';
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      globe.destroy();
    };
  }, []);

  const active = HUBS[activeIdx];

  const startDrag = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    tween.current = null;
    velocity.current = { phi: 0, theta: 0 };
    lastInteraction.current = performance.now();
    dragging.current = {
      x: e.clientX,
      y: e.clientY,
      phi: phi.current,
      theta: theta.current,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: performance.now(),
    };
  };

  const moveDrag = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const d = dragging.current;
    if (!d) return;
    const now = performance.now();
    phi.current = d.phi + (e.clientX - d.x) * DRAG_SPEED;
    theta.current = clampTheta(d.theta + (e.clientY - d.y) * DRAG_SPEED);
    // Velocity in radians per ~16ms frame, for momentum on release.
    const dt = Math.max(1, now - d.lastT) / 16.67;
    velocity.current = {
      phi: ((e.clientX - d.lastX) * DRAG_SPEED) / dt,
      theta: ((e.clientY - d.lastY) * DRAG_SPEED) / dt,
    };
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastT = now;
    lastInteraction.current = now;
  };

  const selectHub = (idx: number) => {
    dragging.current = null;
    velocity.current = { phi: 0, theta: 0 };
    lastInteraction.current = -Infinity;
    setActiveIdx(idx);
    rotateTo(idx);
  };

  const endDrag = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const d = dragging.current;
    if (!d) return;
    // A pause before letting go means no fling.
    if (performance.now() - d.lastT > 80) velocity.current = { phi: 0, theta: 0 };
    dragging.current = null;
    lastInteraction.current = performance.now();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    // Full-screen layer above the layout's Header/Footer/floating widgets: the 404 is standalone.
    <div className="fixed inset-0 z-[2147483000] flex flex-col items-center overflow-hidden bg-[#0072bc] px-5 pt-14 text-white select-none sm:pt-24">
      <style>{`@keyframes hubTagIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
/* Globe box: canvas is square; the sphere fills ~80% of it, so its top edge sits ~10% below the box top.
   --gs = globe size, --gt = where the top of the sphere should land on screen. */
.nf-globe{--gs:max(940px,240vw);--gt:max(330px,47dvh);width:var(--gs);height:var(--gs);top:calc(var(--gt) - var(--gs)*0.1)}
@media (min-width:640px){.nf-globe{--gs:max(1150px,150vw);--gt:max(380px,50dvh)}}
@media (min-width:1024px){.nf-globe{--gs:max(1300px,105vw);--gt:max(400px,52dvh)}}`}</style>
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(0,38,66,0.55) 0%, rgba(0,114,188,0) 70%)' }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%]"
        style={{ background: 'radial-gradient(ellipse 60% 60% at 50% 100%, rgba(124,196,242,0.35) 0%, rgba(0,114,188,0) 70%)' }}
      />

      <div className="relative z-20 flex max-w-xl flex-col items-center text-center">
        <p className="text-4xl font-semibold text-white/70 sm:text-5xl">404</p>
        <h1 className="mt-1 text-[2.5rem] leading-tight font-bold tracking-tight text-white sm:text-6xl">Page not found.</h1>
        <p className="mt-3 text-sm text-white/80 sm:text-base">
          The page you requested could not be found on wacren.net.
        </p>
        <Link
          href="/en"
          className="mt-7 inline-flex items-center justify-center rounded-full bg-[#ffffff] px-6 py-2.5 text-sm font-semibold text-[#002642] shadow-lg transition hover:bg-white/90"
        >
          Back to home
        </Link>
      </div>

      {/* Globe rising from the bottom edge */}
      <div className="nf-globe pointer-events-none absolute left-1/2 z-10 -translate-x-1/2">
        {/* Dedicated container: cobe re-parents the canvas inside it */}
        <div className="pointer-events-auto absolute inset-0">
          <canvas
            ref={canvasRef}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            style={{ touchAction: 'none' }}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
        </div>

        {/* Clickable hit-targets over every highlighted country marker on the globe */}
        {HUBS.map((hub, i) => (
          <button
            key={hub.id}
            ref={(el) => {
              markerBtnRefs.current[i] = el;
            }}
            type="button"
            aria-label={`Focus ${hub.nren} in ${hub.country}`}
            onClick={() => selectHub(i)}
            style={{ display: 'none' }}
            className="pointer-events-auto absolute z-15 h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-transparent transition hover:ring-2 hover:ring-[#7cc4f2]/80 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          />
        ))}

        {/* Pin: follows the active marker's projected location every frame */}
        <div ref={pinRef} className="absolute z-20 opacity-0 transition-opacity duration-500" style={{ left: '50%', top: '30%' }}>
          <div className="pointer-events-auto absolute bottom-0 left-0 flex w-max -translate-x-1/2 translate-y-[6px] flex-col items-center">
            <Link
              href={active.href}
              className="group flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-xl border border-white/25 bg-[#002642]/80 px-3 py-2 text-left shadow-2xl backdrop-blur-md transition hover:border-[#7cc4f2]/70 hover:bg-[#002642] sm:gap-3 sm:px-3.5"
            >
              <span
                key={active.id}
                className="flex min-w-0 items-center gap-2.5 sm:gap-3"
                style={{ animation: 'hubTagIn 450ms ease-out' }}
              >
                {active.logo ? (
                  // White chip so the logos (designed for light backgrounds) stay legible.
                  <span className="flex h-9 w-14 shrink-0 items-center justify-center rounded-md bg-[#ffffff] p-1 ring-1 ring-white/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={active.logo} alt={`${active.nren} logo`} className="max-h-full max-w-full object-contain" draggable={false} />
                  </span>
                ) : (
                  <span className="flex h-9 w-14 shrink-0 items-center justify-center rounded-md bg-[#0072bc] text-[11px] font-bold text-white ring-1 ring-[#7cc4f2]/50">
                    {active.nren}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-white">
                    {active.nren} · {active.country}
                  </span>
                  <span className="block truncate text-xs text-white/70">
                    {active.city} · {active.role}
                  </span>
                </span>
              </span>
            </Link>
            <span className="h-6 w-px bg-white/70" />
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="absolute h-6 w-6 animate-ping rounded-full bg-[#f37021]/55" />
              <span className="absolute h-5 w-5 rounded-full border border-[#f37021]/80" />
              <span className="h-2 w-2 rounded-full bg-[#f37021] ring-1 ring-white" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
