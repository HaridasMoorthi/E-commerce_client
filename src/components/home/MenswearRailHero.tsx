import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Product } from '../../types';
import { useECommerce } from '../../context/ECommerceContext';
import './MenswearRailHero.css';

interface RailSlot {
  slotIndex: number;
  product: Product;
  tiltDeg: number;
  heightFactor: number;
}

const TILT_PATTERN = [-5, 4, -3, 6, -4, 3, -6, 4, -3, 5];

function getGarmentHeightFactor(product: Product): number {
  const cat = product.category.toLowerCase();
  const title = product.title.toLowerCase();
  if (title.includes('overcoat') || title.includes('tuxedo') || cat.includes('suit')) {
    return 1.06;
  }
  if (cat.includes('trouser') || title.includes('trouser') || title.includes('flannel')) {
    return 1.0;
  }
  if (cat.includes('shoe') || cat.includes('footwear') || title.includes('loafer')) {
    return 0.78;
  }
  return 0.9;
}

function formatINR(price: number): string {
  return `₹${price.toLocaleString('en-IN')}`;
}

export const MenswearRailHero: React.FC = () => {
  const {
    products,
    storeContent,
    addToCart,
    openProduct,
    openCategory,
    isCartOpen,
    isWishlistOpen,
    isSearchOpen,
  } = useECommerce();

  // Strictly menswear-only showcase (no women's garments ever appear on the rail)
  const mensProducts = useMemo(() => {
    const filtered = products.filter((p) => p.gender === 'men' || p.gender === 'unisex');
    return filtered.length > 0 ? filtered : products;
  }, [products]);

  // Build an unbroken atelier rail sequence (at least 16 hanging garments so dragging & scrolling feel full)
  const railSlots = useMemo<RailSlot[]>(() => {
    if (mensProducts.length === 0) return [];
    const targetCount = Math.max(mensProducts.length, 16);
    const slots: RailSlot[] = [];
    for (let i = 0; i < targetCount; i++) {
      const product = mensProducts[i % mensProducts.length];
      slots.push({
        slotIndex: i,
        product,
        tiltDeg: TILT_PATTERN[i % TILT_PATTERN.length],
        heightFactor: getGarmentHeightFactor(product),
      });
    }
    return slots;
  }, [mensProducts]);

  // Refs for 60fps imperative DOM kinematics (mirrors boutique-rail.html zero-React-jitter loop)
  const pageRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const railSvgRef = useRef<SVGSVGElement | null>(null);
  const railShadowRef = useRef<SVGPathElement | null>(null);
  const railMainRef = useRef<SVGPathElement | null>(null);
  const railHiRef = useRef<SVGPathElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const footLeftRef = useRef<HTMLDivElement | null>(null);
  const footRightRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const qvImgRef = useRef<HTMLDivElement | null>(null);
  const qvRodRef = useRef<HTMLDivElement | null>(null);
  const qvInfoRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Array<{
    el: HTMLDivElement | null;
    drop: HTMLDivElement | null;
    sway: HTMLDivElement | null;
    side: HTMLDivElement | null;
    front: HTMLDivElement | null;
  }>>([]);

  // Mutable animation & physics state inside ref so rAF never restarts on React state updates
  const physRef = useRef({
    U: 1,
    cfg: { top: 270, sag: 74, gap: 124, gs: 1, start: 113 },
    cur: 0,
    target: 0,
    vel: 0,
    maxS: 0,
    hov: -1,
    lastW: 0,
    lastH: 0,
    off: [] as number[],
    a: [] as number[],
    av: [] as number[],
    drag: null as { x: number; t: number; lx: number; v: number; tm: number } | null,
    moved: false,
    introPlayed: false,
  });

  // React UI states (discrete interactions only)
  const [hoveredSlot, setHoveredSlot] = useState<RailSlot | null>(null);
  const [qvSlot, setQvSlot] = useState<RailSlot | null>(null);
  const [qvView, setQvView] = useState<'front' | 'back'>('front');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const qvSlotRef = useRef<RailSlot | null>(null);
  const isAddingRef = useRef(false);
  const overlaysOpenRef = useRef(false);
  const qvTokenRef = useRef(0);

  useEffect(() => {
    qvSlotRef.current = qvSlot;
  }, [qvSlot]);

  useEffect(() => {
    isAddingRef.current = isAdding;
  }, [isAdding]);

  useEffect(() => {
    overlaysOpenRef.current = isCartOpen || isWishlistOpen || isSearchOpen;
  }, [isCartOpen, isWishlistOpen, isSearchOpen]);

  useEffect(() => {
    const touchMatch = window.matchMedia('(hover: none)').matches;
    setIsTouchDevice(touchMatch);
  }, []);

  // Initialize array buffers when slot count changes
  useEffect(() => {
    const n = railSlots.length;
    physRef.current.off = new Array(n).fill(0);
    physRef.current.a = new Array(n).fill(0);
    physRef.current.av = new Array(n).fill(0);
    slotRefs.current = railSlots.map((_, idx) => slotRefs.current[idx] || {
      el: null,
      drop: null,
      sway: null,
      side: null,
      front: null,
    });
  }, [railSlots]);

  const getRailY = (x: number, W: number) => {
    const p = physRef.current;
    const zoneTop = zoneRef.current?.offsetTop || 0;
    const t = W > 0 ? (x - W / 2) / (W / 2) : 0;
    return p.cfg.top * p.U + p.cfg.sag * p.U * (1 - t * t) - zoneTop;
  };

  const drawRail = () => {
    const page = pageRef.current;
    const svg = railSvgRef.current;
    const shadow = railShadowRef.current;
    const main = railMainRef.current;
    const hi = railHiRef.current;
    if (!page || !svg || !shadow || !main || !hi) return;
    const W = page.clientWidth;
    const U = physRef.current.U;
    if (W <= 0 || U <= 0) return;

    const y0 = getRailY(0, W);
    const yc = 2 * getRailY(W / 2, W) - y0;
    const dd = `M0 ${y0} Q${W / 2} ${yc} ${W} ${y0}`;

    svg.setAttribute('height', String(Math.max(12, yc + 24)));
    main.setAttribute('d', dd);
    main.setAttribute('stroke-width', String(5.2 * U));
    hi.setAttribute('d', `M0 ${y0 - 1.3 * U} Q${W / 2} ${yc - 1.3 * U} ${W} ${y0 - 1.3 * U}`);
    hi.setAttribute('stroke-width', String(1.1 * U));
    shadow.setAttribute('d', `M0 ${y0 + 4 * U} Q${W / 2} ${yc + 4 * U} ${W} ${y0 + 4 * U}`);
    shadow.setAttribute('stroke-width', String(3 * U));
  };

  const updateBoundsAndScale = () => {
    const page = pageRef.current;
    if (!page) return;
    const w = page.clientWidth;
    const h = page.clientHeight;
    if (!(w > 0 && h > 0)) return;

    const mob = w <= 820;
    const U = mob ? Math.min(w / 390, h / 720) : Math.min(w / 1440, h / 820);
    physRef.current.U = U;
    page.style.setProperty('--u', `${U}px`);

    physRef.current.cfg = mob
      ? { top: 274, sag: 28, gap: 82, gs: 0.68, start: 46 }
      : { top: 248, sag: 70, gap: 124, gs: 1, start: 113 };

    const span =
      physRef.current.cfg.start * U * 2 +
      Math.max(0, railSlots.length - 1) * physRef.current.cfg.gap * U;
    physRef.current.maxS = Math.max(0, span - w);
    drawRail();
  };

  // Layout, Intro Drop Reveal & 60fps Pendulum/Scroll Frame Loop
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    updateBoundsAndScale();

    // Play bespoke intro reveal once per mount
    if (!physRef.current.introPlayed) {
      physRef.current.introPlayed = true;
      if (!reduce) {
        const dropEasing = 'cubic-bezier(.2,.9,.3,1)';
        slotRefs.current.forEach((refs, i) => {
          if (refs.drop) {
            refs.drop.animate(
              [
                {
                  transform: `translateY(${-42 * physRef.current.U}px)`,
                  opacity: 0,
                  filter: 'blur(6px)',
                },
                { transform: 'none', opacity: 1, filter: 'blur(0)' },
              ],
              { duration: 620, delay: i * 55, easing: dropEasing, fill: 'backwards' }
            );
            window.setTimeout(() => {
              if (physRef.current.av[i] !== undefined) {
                physRef.current.av[i] += (i % 2 ? 1 : -1) * 1.5;
              }
            }, i * 55 + 380);
          }
        });

        headlineRef.current?.querySelectorAll('.rail-word').forEach((word, i) => {
          (word as HTMLElement).animate(
            [
              { filter: 'blur(12px)', opacity: 0, transform: `translateY(${6 * physRef.current.U}px)` },
              { filter: 'blur(0)', opacity: 1, transform: 'none' },
            ],
            { duration: 820, delay: 60 + i * 110, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'backwards' }
          );
        });

        [footLeftRef.current, progressRef.current, footRightRef.current].forEach((el, i) => {
          el?.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 420,
            delay: 520 + i * 80,
            easing: 'ease-out',
            fill: 'backwards',
          });
        });
      }
    }

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(3, Math.max(0.1, (now - last) / 16.667));
      last = now;

      const page = pageRef.current;
      if (page) {
        const W = page.clientWidth;
        const H = page.clientHeight;
        if (W !== physRef.current.lastW || H !== physRef.current.lastH) {
          physRef.current.lastW = W;
          physRef.current.lastH = H;
          updateBoundsAndScale();
        }

        const p = physRef.current;
        p.target = Math.max(0, Math.min(p.maxS, p.target));
        const prev = p.cur;
        p.cur += (p.target - p.cur) * (1 - Math.pow(1 - 0.085, dt));
        p.vel = (p.cur - prev) / dt;

        const U = p.U;
        const partSteps = [0, 50, 24, 9, 0];

        for (let i = 0; i < railSlots.length; i++) {
          const refs = slotRefs.current[i];
          if (!refs || !refs.el) continue;

          const d = p.hov < 0 ? 0 : i - p.hov;
          const ad = Math.abs(d);
          const offT =
            p.hov < 0 || d === 0
              ? 0
              : Math.sign(d) * partSteps[Math.min(ad, 4)] * U * (W <= 820 ? 0.65 : 1);

          p.off[i] += (offT - p.off[i]) * (1 - Math.pow(1 - 0.16, dt));

          const x = p.cfg.start * U + i * p.cfg.gap * U - p.cur + p.off[i];
          const y = getRailY(x, W) - 3 * U;
          refs.el.style.transform = `translate3d(${x}px,${y}px,0)`;

          if (!reduce && refs.sway) {
            const at = Math.max(-7, Math.min(7, -p.vel * 0.22));
            p.av[i] += (at - p.a[i]) * 0.05 * dt;
            p.av[i] *= Math.pow(0.88, dt);
            p.a[i] += p.av[i] * dt;
            refs.sway.style.transform = `rotate(${p.a[i].toFixed(3)}deg)`;
          }
        }

        if (thumbRef.current) {
          const pct = p.maxS > 0 ? p.cur / p.maxS : 0;
          thumbRef.current.style.left = `${pct * 42}%`;
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    const onResize = () => updateBoundsAndScale();
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [railSlots]);

  // Drag, Wheel & Keyboard Navigation on the Rail
  useEffect(() => {
    const page = pageRef.current;
    const zone = zoneRef.current;
    if (!page || !zone) return;

    const onWheel = (e: WheelEvent) => {
      if (qvSlotRef.current || overlaysOpenRef.current) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      physRef.current.target += delta * 0.9;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (qvSlotRef.current || isAddingRef.current) return;
      physRef.current.drag = {
        x: e.clientX,
        t: physRef.current.target,
        lx: e.clientX,
        v: 0,
        tm: performance.now(),
      };
      physRef.current.moved = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      const drag = physRef.current.drag;
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6 && !physRef.current.moved) {
        physRef.current.moved = true;
        zone.classList.add('dragging');
        handleHover(-1);
      }
      if (physRef.current.moved) {
        physRef.current.target = drag.t - dx * 1.15;
        const now = performance.now();
        drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.tm);
        drag.lx = e.clientX;
        drag.tm = now;
      }
    };

    const onPointerUp = () => {
      const drag = physRef.current.drag;
      if (drag && physRef.current.moved) {
        physRef.current.target -= drag.v * 260;
      }
      physRef.current.drag = null;
      zone.classList.remove('dragging');
      // Clear moved flag right after click phase completes
      window.setTimeout(() => {
        physRef.current.moved = false;
      }, 40);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (overlaysOpenRef.current) return;
      if (e.key === 'Escape' && qvSlotRef.current) {
        closeQV();
        return;
      }
      if (!qvSlotRef.current) {
        if (e.key === 'ArrowRight') {
          physRef.current.target += physRef.current.cfg.gap * physRef.current.U;
        } else if (e.key === 'ArrowLeft') {
          physRef.current.target -= physRef.current.cfg.gap * physRef.current.U;
        }
      }
    };

    page.addEventListener('wheel', onWheel, { passive: false });
    zone.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      page.removeEventListener('wheel', onWheel);
      zone.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [railSlots]);

  const handleHover = (idx: number) => {
    const prev = physRef.current.hov;
    if (prev === idx) return;
    if (prev >= 0 && slotRefs.current[prev]?.el) {
      slotRefs.current[prev].el?.classList.remove('hov');
    }
    physRef.current.hov = idx;
    if (idx >= 0 && slotRefs.current[idx]?.el) {
      slotRefs.current[idx].el?.classList.add('hov');
      setHoveredSlot(railSlots[idx] || null);
    } else {
      setHoveredSlot(null);
    }
  };

  const getQuickViewGeometry = () => {
    const page = pageRef.current;
    const W = page?.clientWidth || window.innerWidth;
    const H = page?.clientHeight || window.innerHeight;
    const U = physRef.current.U;
    const mob = W <= 820;
    if (!mob) {
      return { cardW: 255 * U, cardH: 350 * U, hx: 440 * U, top: 46 * U };
    }
    const top = 46 * U;
    const infoH = qvInfoRef.current?.offsetHeight || 280 * U;
    const availH = Math.max(180 * U, H - infoH - top - 32 * U);
    const cardH = Math.min(270 * U, availH);
    const cardW = cardH * 0.72;
    return { cardW, cardH, hx: W / 2, top };
  };

  const openQV = (slot: RailSlot) => {
    const idx = slot.slotIndex;
    const prevOpen = qvSlotRef.current;
    if (prevOpen && prevOpen.slotIndex !== idx) {
      const prevEl = slotRefs.current[prevOpen.slotIndex]?.el;
      if (prevEl) prevEl.style.visibility = '';
    }

    const token = ++qvTokenRef.current;
    const srcRefs = slotRefs.current[idx];
    const srcFace =
      srcRefs?.el?.classList.contains('hov') && srcRefs.front
        ? srcRefs.front
        : srcRefs?.side || srcRefs?.el;
    const srcRect = srcFace?.getBoundingClientRect();
    const hookFromX = srcRefs?.el?.getBoundingClientRect().left ?? srcRect?.left ?? 0;
    const hookFromY = srcRect?.top ?? 0;
    const srcHeight = srcRect?.height ?? 200;

    setQvView('front');
    setSelectedSize(slot.product.sizes[0] || 'Classic');
    setQvSlot(slot);
    handleHover(-1);

    if (srcRefs?.el) {
      srcRefs.el.style.visibility = 'hidden';
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      if (qvTokenRef.current !== token) return;
      const qvImg = qvImgRef.current;
      const qvRod = qvRodRef.current;
      if (!qvImg || !qvRod) return;

      const geom = getQuickViewGeometry();
      qvImg.style.left = `${geom.hx}px`;
      qvImg.style.top = `${geom.top}px`;
      qvImg.style.width = `${geom.cardW}px`;
      qvImg.style.height = `${geom.cardH}px`;
      qvImg.style.marginLeft = `${-geom.cardW / 2}px`;
      qvImg.style.transformOrigin = '50% 0';

      qvRod.style.left = `${geom.hx - 0.75}px`;
      qvRod.style.top = '0px';
      qvRod.style.height = `${geom.top + 8 * physRef.current.U}px`;

      qvImg.getAnimations().forEach((a) => a.cancel());
      if (!reduce && srcRect) {
        const sx = Math.max(0.08, srcHeight / geom.cardH);
        qvImg.animate(
          [
            {
              transform: `translate(${hookFromX - geom.hx}px, ${hookFromY - geom.top}px) scale(${sx})`,
              opacity: 0.65,
            },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 680, easing: 'cubic-bezier(.22,1,.36,1)' }
        );
      }
    });
  };

  const closeQV = (after?: () => void, toBag = false) => {
    const active = qvSlotRef.current;
    if (!active) {
      after?.();
      return;
    }

    const token = ++qvTokenRef.current;
    const refs = slotRefs.current[active.slotIndex];
    const qvImg = qvImgRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (toBag) {
      setQvSlot(null);
      if (refs?.el) refs.el.style.visibility = '';
      if (!reduce && refs?.drop) {
        refs.drop.animate(
          [
            { opacity: 0, transform: `translateY(${-24 * physRef.current.U}px)` },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 520, delay: 240, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }
        );
      }
      if (physRef.current.av[active.slotIndex] !== undefined) {
        physRef.current.av[active.slotIndex] += 1.4;
      }
      after?.();
      return;
    }

    if (qvImg && refs?.el && refs.side && !reduce) {
      qvImg.getAnimations().forEach((a) => a.cancel());
      refs.el.style.visibility = '';
      if (refs.front) refs.front.style.opacity = '0';

      const r = refs.side.getBoundingClientRect();
      const box = qvImg.getBoundingClientRect();
      const hk = parseFloat(qvImg.style.left || '0');
      const tp = parseFloat(qvImg.style.top || '0');
      const sx = Math.max(0.08, r.height / Math.max(1, box.height));
      const hookX = refs.el.getBoundingClientRect().left;
      const hookY = r.top;

      setQvSlot(null);

      const an = qvImg.animate(
        [
          { transform: 'none', opacity: 1 },
          {
            transform: `translate(${hookX - hk}px, ${hookY - tp}px) scale(${sx})`,
            opacity: 0,
          },
        ],
        { duration: 480, easing: 'cubic-bezier(.55,0,.2,1)', fill: 'forwards' }
      );

      const finish = () => {
        if (refs.front) refs.front.style.opacity = '';
        if (token !== qvTokenRef.current) return;
        an.cancel();
        after?.();
      };
      an.onfinish = finish;
      an.oncancel = () => {
        if (refs.front) refs.front.style.opacity = '';
      };
    } else {
      if (refs?.el) refs.el.style.visibility = '';
      if (refs?.front) refs.front.style.opacity = '';
      setQvSlot(null);
      after?.();
    }
  };

  const handleAddToBag = () => {
    const slot = qvSlotRef.current;
    if (!slot || isAdding) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sizeToAdd = selectedSize || slot.product.sizes[0] || 'Classic';
    const colorToAdd = slot.product.colors[0]?.name || 'Classic';
    const imgUrl =
      qvView === 'back' && slot.product.images[1]
        ? slot.product.images[1]
        : slot.product.images[0];

    setIsAdding(true);

    window.setTimeout(() => {
      const qvImg = qvImgRef.current;
      const fr = qvImg?.getBoundingClientRect();
      const bagBtn = document.getElementById('header-bag-btn');
      const br = bagBtn?.getBoundingClientRect();

      let flyEl: HTMLDivElement | null = null;
      if (fr && br && !reduce) {
        flyEl = document.createElement('div');
        flyEl.className = 'rail-fly';
        Object.assign(flyEl.style, {
          left: `${fr.left}px`,
          top: `${fr.top}px`,
          width: `${fr.width}px`,
          height: `${fr.height}px`,
          backgroundImage: `url("${imgUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
          borderRadius: '4px',
          boxShadow: '0 18px 36px rgba(26,23,22,0.22)',
        });
        document.body.appendChild(flyEl);
      }

      closeQV(() => {
        setIsAdding(false);
      }, true);

      const land = () => {
        flyEl?.remove();
        addToCart(slot.product, sizeToAdd, colorToAdd, 1, false);
        if (bagBtn && !reduce) {
          bagBtn.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.22) rotate(-6deg)' },
              { transform: 'scale(0.94)' },
              { transform: 'scale(1)' },
            ],
            { duration: 520, easing: 'ease-out' }
          );
        }
      };

      if (reduce || !flyEl || !fr || !br) {
        land();
        return;
      }

      const U = physRef.current.U;
      const endS = Math.max(0.05, (br.height * 1.35) / Math.max(1, fr.height));
      const dx = br.left + br.width / 2 - (fr.left + fr.width / 2);
      const dy = br.top + br.height / 2 - (fr.top + fr.height * 0.42);

      const anim = flyEl.animate(
        [
          { transform: 'translate(0,0) scale(1)', opacity: 1 },
          {
            transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 85 * U}px) scale(${(1 + endS) * 0.42})`,
            opacity: 1,
            offset: 0.45,
          },
          { transform: `translate(${dx}px, ${dy}px) scale(${endS})`, opacity: 0.3 },
        ],
        { duration: 780, easing: 'cubic-bezier(.55,.05,.35,1)', fill: 'forwards' }
      );
      anim.onfinish = land;
    }, reduce ? 0 : 620);
  };

  const activeImageSrc = qvSlot
    ? qvView === 'back' && qvSlot.product.images[1]
      ? qvSlot.product.images[1]
      : qvSlot.product.images[0]
    : '';

  return (
    <section
      ref={pageRef}
      className={`rail-page ${qvSlot ? 'qv-open' : ''}`}
      aria-label="Curated Menswear Rail"
    >
      {/* Main Interactive Stage */}
      <div ref={stageRef} className="rail-stage">
        {/* Eyebrow */}
        <div className="rail-eyebrow">
          <span>NEW COLLECTION</span>
          <i aria-hidden="true" />
          <span>{storeContent.heroTag ? `${storeContent.heroTag} · ` : ''}MENSWEAR ONLY</span>
        </div>

        {/* Editorial Headline */}
        <h1 ref={headlineRef} className="rail-headline">
          <span className="rail-word w1">Silhouettes</span>
          <span className="rail-word w2">that</span>
          <span className="rail-word w3">hang</span>
          <span className="rail-word w4">right.</span>
        </h1>

        {/* Curved Gold Rail & Hanging Garments */}
        <div ref={zoneRef} className="rail-zone">
          <svg ref={railSvgRef} className="rail-svg" aria-hidden="true">
            <defs>
              <linearGradient id="mensRailGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#E9DCBC" />
                <stop offset="0.45" stopColor="#C2A877" />
                <stop offset="1" stopColor="#7F6743" />
              </linearGradient>
            </defs>
            <path ref={railShadowRef} fill="none" stroke="rgba(80,60,35,.12)" />
            <path ref={railMainRef} fill="none" stroke="url(#mensRailGold)" />
            <path ref={railHiRef} fill="none" stroke="rgba(255,247,226,.85)" />
          </svg>

          <div className="rail-items">
            {railSlots.map((slot, idx) => {
              const p = slot.product;
              const imgUrl = p.images[0];

              return (
                <div
                  key={`${p.id}-${idx}`}
                  ref={(el) => {
                    if (!slotRefs.current[idx]) {
                      slotRefs.current[idx] = { el: null, drop: null, sway: null, side: null, front: null };
                    }
                    slotRefs.current[idx].el = el;
                  }}
                  className="rail-garment"
                  data-height-factor={slot.heightFactor}
                  style={{ '--hf': slot.heightFactor } as React.CSSProperties}
                >
                  <div
                    ref={(el) => {
                      if (slotRefs.current[idx]) slotRefs.current[idx].drop = el;
                    }}
                    className="rail-drop"
                  >
                    <div
                      ref={(el) => {
                        if (slotRefs.current[idx]) slotRefs.current[idx].sway = el;
                      }}
                      className="rail-sway"
                    >
                      <div className="rail-lift">
                        {/* Polished Brass Hook Gripping the Rail */}
                        <svg className="rail-hook" viewBox="-12 -14 24 28" aria-hidden="true">
                          <path
                            d="M0,12 L0,2 C0,-5 -8,-8 -7,-2 C-6.5,2 0,3 0,3"
                            fill="none"
                            stroke="#8B6F47"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                          />
                          <path
                            d="M0,12 L0,2 C0,-5 -8,-8 -7,-2"
                            fill="none"
                            stroke="#F2E4C2"
                            strokeWidth="0.9"
                            strokeLinecap="round"
                          />
                        </svg>

                        {/* Resting Narrow Profile on Rail (Side Silhouette) */}
                        <div
                          ref={(el) => {
                            if (slotRefs.current[idx]) slotRefs.current[idx].side = el;
                          }}
                          className="rail-face rail-side"
                        >
                          <div className="hanger-bar-slim" aria-hidden="true" />
                          <div className="garment-plate-slim">
                            <img src={imgUrl} alt="" loading="eager" draggable={false} />
                            <div className="garment-pleat-shade" />
                          </div>
                        </div>

                        {/* Hover Full Front View (3D RotateY Flip) */}
                        <div
                          ref={(el) => {
                            if (slotRefs.current[idx]) slotRefs.current[idx].front = el;
                          }}
                          className="rail-face rail-front"
                        >
                          <div className="hanger-bar-wide" aria-hidden="true">
                            <span className="hanger-collar-dot" />
                          </div>
                          <div className="garment-plate-wide">
                            <img src={imgUrl} alt={p.title} loading="eager" draggable={false} />
                            <div className="garment-brand-ribbon">{p.brand}</div>
                          </div>
                        </div>

                        {/* Pinned Tilted Parchment Price Tag */}
                        <div
                          className="rail-tag"
                          style={{ transform: `rotate(${slot.tiltDeg}deg)` }}
                        >
                          {formatINR(p.price)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Elliptical Floor Shadow */}
                  <div className="rail-shadow" />

                  {/* Accessible Click/Hover Target */}
                  <button
                    type="button"
                    className="rail-hit"
                    aria-label={`${p.title}, ${formatINR(p.price)}`}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse' && !physRef.current.drag && !isAdding) {
                        handleHover(idx);
                      }
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse' && physRef.current.hov === idx) {
                        handleHover(-1);
                      }
                    }}
                    onClick={() => {
                      if (physRef.current.moved || isAdding) return;
                      if (isTouchDevice && physRef.current.hov !== idx) {
                        handleHover(idx);
                        return;
                      }
                      openQV(slot);
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Left: Dynamic Hover Readout */}
        <div
          ref={footLeftRef}
          className={`rail-foot-left ${hoveredSlot ? 'on' : ''}`}
        >
          <div className="rail-hint">
            {isTouchDevice ? 'Tap a piece · tap again to look closer' : 'Hover a piece · click to look closer'}
          </div>
          <div className="rail-hover-label">
            <b>{hoveredSlot ? hoveredSlot.product.title : ''}</b>
            <span>{hoveredSlot ? `${hoveredSlot.product.brand} · ${formatINR(hoveredSlot.product.price)}` : ''}</span>
          </div>
        </div>

        {/* Bottom Center: Scroll Progress Bar (clickable scrub track) */}
        <div
          ref={progressRef}
          className="rail-progress"
          role="slider"
          aria-label="Scroll garment rail"
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
            physRef.current.target = ratio * physRef.current.maxS;
          }}
        >
          <div ref={thumbRef} className="rail-thumb" />
        </div>

        {/* Bottom Right: Atelier Copy & Catalog CTA */}
        <div ref={footRightRef} className="rail-foot-right">
          <p>
            Cut from Italian wool and cashmere.
            <br />
            Tailored for men. Made to last.
          </p>
          <button
            type="button"
            className="rail-cta"
            onClick={() => openCategory('All', 'men')}
          >
            <span>Shop the Collection</span>
            <svg viewBox="0 0 15 10" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="M0 5h14M10 1l4 4-4 4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Full-Screen Blurred Quick View Stage */}
      <div
        className="rail-qv"
        role="dialog"
        aria-modal="true"
        aria-label={qvSlot ? `${qvSlot.product.title} quick view` : 'Garment quick view'}
        aria-hidden={!qvSlot}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeQV();
        }}
      >
        <div ref={qvRodRef} className="qv-rod" aria-hidden="true" />

        <div ref={qvImgRef} className="qv-img">
          {qvSlot && (
            <div className="qv-garment-stage">
              <div className="qv-hanger-mount" aria-hidden="true">
                <svg className="qv-hook-svg" viewBox="-12 -14 24 28">
                  <path
                    d="M0,12 L0,2 C0,-5 -8,-8 -7,-2 C-6.5,2 0,3 0,3"
                    fill="none"
                    stroke="#3B3631"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="hanger-bar-wide qv-hanger-bar" />
              </div>
              <div className="qv-photo-card">
                <img
                  src={activeImageSrc}
                  alt={qvSlot.product.title}
                  className={qvView === 'back' ? 'qv-img-detail' : ''}
                />
                {qvView === 'back' && (!qvSlot.product.images[1] || qvSlot.product.images[1] === qvSlot.product.images[0]) && (
                  <div className="qv-tailor-badge">
                    {qvSlot.product.specifications?.Fabric || 'Atelier Hand-Stitched Finish'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="qv-close"
          data-in=""
          tabIndex={qvSlot ? 0 : -1}
          onClick={() => closeQV()}
        >
          <span>Close</span>
          <svg viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M1 1l12 12M13 1 1 13" />
          </svg>
        </button>

        <div ref={qvInfoRef} className="qv-info">
          <div className="qv-count" data-in="">
            {qvSlot ? `${qvSlot.slotIndex + 1} / ${railSlots.length} · ${qvSlot.product.brand.toUpperCase()}` : ''}
          </div>
          <div className="qv-name" data-in="">
            {qvSlot?.product.title || ''}
          </div>
          <div className="qv-price" data-in="">
            {qvSlot && (
              <>
                <span>{formatINR(qvSlot.product.price)}</span>
                {qvSlot.product.mrp > qvSlot.product.price && (
                  <span className="qv-mrp">{formatINR(qvSlot.product.mrp)}</span>
                )}
              </>
            )}
          </div>

          <div className="qv-tabs" data-in="">
            <button
              type="button"
              tabIndex={qvSlot ? 0 : -1}
              className={qvView === 'front' ? 'on' : ''}
              onClick={() => setQvView('front')}
            >
              Front
            </button>
            <button
              type="button"
              tabIndex={qvSlot ? 0 : -1}
              className={qvView === 'back' ? 'on' : ''}
              onClick={() => setQvView('back')}
            >
              {qvSlot?.product.images[1] && qvSlot.product.images[1] !== qvSlot.product.images[0]
                ? 'Alternate View'
                : 'Craft Detail'}
            </button>
          </div>

          <div className="qv-sz-label" data-in="">SIZE</div>
          <div className="qv-sizes" data-in="">
            {(qvSlot?.product.sizes || ['S', 'M', 'L', 'XL']).map((size) => (
              <button
                key={size}
                type="button"
                tabIndex={qvSlot ? 0 : -1}
                className={selectedSize === size ? 'on' : ''}
                onClick={() => setSelectedSize(size)}
              >
                {size}
              </button>
            ))}
          </div>

          <button
            type="button"
            tabIndex={qvSlot ? 0 : -1}
            className={`qv-add ${isAdding ? 'loading' : ''}`}
            data-in=""
            disabled={isAdding}
            onClick={handleAddToBag}
          >
            {isAdding && <progress aria-label="Adding to bag" className="rail-loading-spinner" />}
            <span>{isAdding ? 'Adding to Bag…' : 'Add to Bag'}</span>
          </button>

          <div className="qv-meta" data-in="">
            <span className="qv-fabric-note">
              {qvSlot?.product.specifications?.Fabric || qvSlot?.product.category || 'Menswear Atelier'}
            </span>
            <button
              type="button"
              tabIndex={qvSlot ? 0 : -1}
              className="qv-pdp-link"
              onClick={() => {
                if (!qvSlot) return;
                const prod = qvSlot.product;
                closeQV(() => openProduct(prod), false);
              }}
            >
              View product page
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
