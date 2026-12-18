import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../../types';
import { useECommerce } from '../../context/ECommerceContext';
import './MenswearRailHero.css';

interface RailSlot {
  slotIndex: number;
  product: Product;
  tiltDeg: number;
  heightFactor: number;
  cutoutSrc: string;
}

const TILT_PATTERN = [-5, 4, -3, 6, -4, 3, -6, 4, -3, 5];

function getGarmentHeightFactor(product: Product): number {
  const cat = product.category.toLowerCase();
  const title = product.title.toLowerCase();
  if (title.includes('overcoat') || title.includes('tuxedo')) {
    return 1.08;
  }
  if (cat.includes('trouser') || title.includes('trouser') || title.includes('chino') || title.includes('flannel')) {
    return 1.04;
  }
  if (cat.includes('suit') || title.includes('blazer') || title.includes('jacket')) {
    return 0.96;
  }
  if (title.includes('polo') && !title.includes('sweater')) {
    return 0.86;
  }
  return 0.92;
}

function getFallbackCutout(product: Product): string {
  if (product.railCutout) return product.railCutout;
  return product.images[0] || '/images/menswear/cutouts/shirt-white.png';
}

function formatINR(price: number): string {
  return `₹${price.toLocaleString('en-IN')}`;
}

// Balanced visual rhythm alternating Shirts -> Pants -> T-Shirt -> Coats -> Knitwear
const PRIORITY_ORDER = [
  'prod-5',  // Crisp White Western Dress Shirt
  'prod-4',  // Ivory Pleated Gurkha Pants
  'prod-14', // Heavyweight Supima Cotton Crewneck T-Shirt
  'prod-12', // Classic Western Indigo Overshirt
  'prod-9',  // Charcoal Wool Flannel Pants
  'prod-7',  // Camel Cashmere Overcoat
  'prod-13', // Tailored Taupe Pleated Chinos
  'prod-2',  // Midnight Navy Blazer/Dinner Jacket
  'prod-3',  // Oatmeal Cashmere Sweater
  'prod-8',  // Navy Silk-Cotton Knit Polo
  'prod-1',  // Black-Tie Double-Breasted Tuxedo
  'prod-10', // Unlined Navy Linen-Wool Blazer
  'prod-11', // Windowpane Wool Coat
];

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

  const mensRailProducts = useMemo(() => {
    const hanging = products.filter((p) => {
      if (p.showInHeroRail === false) return false;
      if (p.showInHeroRail === true) return true;
      return (
        (p.gender === 'men' || p.gender === 'unisex') &&
        !p.category.toLowerCase().includes('shoe') &&
        !p.category.toLowerCase().includes('footwear')
      );
    });

    // Newly uploaded / custom Admin garments appear right at the front of the Curved Rail
    const customFront = hanging.filter(
      (p) => !PRIORITY_ORDER.includes(p.id)
    );
    const ordered: Product[] = [...customFront];
    PRIORITY_ORDER.forEach((id) => {
      const found = hanging.find((p) => p.id === id);
      if (found) ordered.push(found);
    });
    return ordered.length > 0 ? ordered : products;
  }, [products]);

  const railSlots = useMemo<RailSlot[]>(() => {
    if (mensRailProducts.length === 0) return [];
    const targetCount = Math.max(mensRailProducts.length, 16);
    const slots: RailSlot[] = [];
    for (let i = 0; i < targetCount; i++) {
      const product = mensRailProducts[i % mensRailProducts.length];
      slots.push({
        slotIndex: i,
        product,
        tiltDeg: TILT_PATTERN[i % TILT_PATTERN.length],
        heightFactor: getGarmentHeightFactor(product),
        cutoutSrc: getFallbackCutout(product),
      });
    }
    return slots;
  }, [mensRailProducts]);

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
    garmentBody: HTMLDivElement | null;
  }>>([]);

  const physRef = useRef({
    U: 1,
    cfg: { top: 184, sag: 52, gap: 112, start: 110 },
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
    setIsTouchDevice(window.matchMedia('(hover: none)').matches);
  }, []);

  useEffect(() => {
    const n = railSlots.length;
    physRef.current.off = new Array(n).fill(0);
    physRef.current.a = new Array(n).fill(0);
    physRef.current.av = new Array(n).fill(0);
    slotRefs.current = railSlots.map((_, idx) => slotRefs.current[idx] || {
      el: null,
      drop: null,
      sway: null,
      garmentBody: null,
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
    main.setAttribute('stroke-width', String(4.6 * U));
    hi.setAttribute('d', `M0 ${y0 - 1.1 * U} Q${W / 2} ${yc - 1.1 * U} ${W} ${y0 - 1.1 * U}`);
    hi.setAttribute('stroke-width', String(1.0 * U));
    shadow.setAttribute('d', `M0 ${y0 + 3.5 * U} Q${W / 2} ${yc + 3.5 * U} ${W} ${y0 + 3.5 * U}`);
    shadow.setAttribute('stroke-width', String(2.6 * U));
  };

  const updateBoundsAndScale = () => {
    const page = pageRef.current;
    if (!page) return;
    const w = page.clientWidth;
    const h = page.clientHeight;
    if (!(w > 0 && h > 0)) return;

    const mob = w <= 820;
    const U = mob ? Math.min(w / 390, 1.1) : Math.min(w / 1440, 1.05);
    physRef.current.U = U;
    page.style.setProperty('--u', `${U}px`);

    physRef.current.cfg = mob
      ? { top: 185, sag: 26, gap: 82, start: 54 }
      : { top: 182, sag: 52, gap: 112, start: 110 };

    const span =
      physRef.current.cfg.start * U * 2 +
      Math.max(0, railSlots.length - 1) * physRef.current.cfg.gap * U;
    physRef.current.maxS = Math.max(0, span - w);
    drawRail();
  };

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    updateBoundsAndScale();

    if (!physRef.current.introPlayed) {
      physRef.current.introPlayed = true;
      if (!reduce) {
        const dropEasing = 'cubic-bezier(.2,.9,.3,1)';
        slotRefs.current.forEach((refs, i) => {
          if (refs.drop) {
            refs.drop.animate(
              [
                {
                  transform: `translateY(${-36 * physRef.current.U}px)`,
                  opacity: 0,
                  filter: 'blur(5px)',
                },
                { transform: 'none', opacity: 1, filter: 'blur(0)' },
              ],
              { duration: 600, delay: i * 48, easing: dropEasing, fill: 'backwards' }
            );
            window.setTimeout(() => {
              if (physRef.current.av[i] !== undefined) {
                physRef.current.av[i] += (i % 2 ? 1 : -1) * 1.3;
              }
            }, i * 48 + 340);
          }
        });

        headlineRef.current?.querySelectorAll('.rail-word').forEach((word, i) => {
          (word as HTMLElement).animate(
            [
              { filter: 'blur(10px)', opacity: 0, transform: `translateY(${6 * physRef.current.U}px)` },
              { filter: 'blur(0)', opacity: 1, transform: 'none' },
            ],
            { duration: 760, delay: 50 + i * 100, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'backwards' }
          );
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
        const partSteps = [0, 44, 20, 8, 0];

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
          const y = getRailY(x, W) - 1.2 * U;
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

  useEffect(() => {
    const page = pageRef.current;
    const zone = zoneRef.current;
    if (!page || !zone) return;

    // Allow normal vertical mouse wheel scrolling down the page; only intercept horizontal trackpad swipes or Shift+Wheel
    const onWheel = (e: WheelEvent) => {
      if (qvSlotRef.current || overlaysOpenRef.current) return;
      const isHorizontalIntent = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15;
      if (!isHorizontalIntent) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      physRef.current.target += delta * 0.9;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (qvSlotRef.current || isAddingRef.current) return;
      if ((e.target as HTMLElement).closest('.rail-nav-arrow')) return;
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

  const nudgeRail = (direction: 'left' | 'right') => {
    const p = physRef.current;
    const step = p.cfg.gap * p.U * 2.5;
    p.target += direction === 'right' ? step : -step;
  };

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
    const W = window.innerWidth;
    const H = window.innerHeight;
    const U = Math.min(W / 1440, H / 900);
    const mob = W <= 820;
    if (!mob) {
      return { cardH: 480 * U, hx: 460 * U, top: 88 * U };
    }
    const mobU = Math.min(W / 390, H / 780);
    const infoH = qvInfoRef.current?.offsetHeight || 280 * mobU;
    const availH = Math.max(180 * mobU, H - infoH - 96 * mobU);
    const cardH = Math.min(310 * mobU, availH);
    return { cardH, hx: W / 2, top: 64 * mobU };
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
    const srcRect = srcRefs?.garmentBody?.getBoundingClientRect() || srcRefs?.el?.getBoundingClientRect();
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
      qvImg.style.height = `${geom.cardH}px`;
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
            { opacity: 0, transform: `translateY(${-20 * physRef.current.U}px)` },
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

    if (qvImg && refs?.el && refs.garmentBody && !reduce) {
      qvImg.getAnimations().forEach((a) => a.cancel());
      refs.el.style.visibility = '';

      const r = refs.garmentBody.getBoundingClientRect();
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
        if (token !== qvTokenRef.current) return;
        an.cancel();
        after?.();
      };
      an.onfinish = finish;
    } else {
      if (refs?.el) refs.el.style.visibility = '';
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
    const imgUrl = slot.cutoutSrc;

    setIsAdding(true);

    window.setTimeout(() => {
      const qvImg = qvImgRef.current;
      const imgEl = qvImg?.querySelector('img');
      const fr = imgEl?.getBoundingClientRect() || qvImg?.getBoundingClientRect();
      const bagBtn = document.getElementById('header-bag-btn');
      const br = bagBtn?.getBoundingClientRect();

      let flyEl: HTMLImageElement | null = null;
      if (fr && br && !reduce) {
        flyEl = document.createElement('img');
        flyEl.src = imgUrl;
        flyEl.alt = '';
        flyEl.className = 'rail-fly';
        Object.assign(flyEl.style, {
          left: `${fr.left}px`,
          top: `${fr.top}px`,
          width: `${fr.width}px`,
          height: `${fr.height}px`,
          objectFit: 'contain',
          filter: 'drop-shadow(0 18px 32px rgba(26,23,22,0.22))',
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

  const rawHeadline = (storeContent.railHeroHeadline || 'Classic Menswear, Crafted Right.').trim();
  const headlineWords = rawHeadline.split(/\s+/).filter(Boolean);

  return (
    <section
      ref={pageRef}
      className={`rail-page ${qvSlot ? 'qv-open' : ''}`}
      aria-label="Menswear Featured Rail"
    >
      <div ref={stageRef} className="rail-stage">
        <div className="rail-eyebrow">
          <span>{storeContent.railHeroEyebrowLeft || 'NEW ARRIVALS'}</span>
          <i aria-hidden="true" />
          <span>{storeContent.heroTag || "MEN'S SHIRTS, TROUSERS & SUITS"}</span>
        </div>

        <h1 ref={headlineRef} className="rail-headline">
          {headlineWords.map((word, wi) => {
            const toneClass = wi === headlineWords.length - 1 ? 'w4' : `w${Math.min(3, wi + 1)}`;
            return (
              <span key={`${word}-${wi}`} className={`rail-word ${toneClass}`}>
                {word}
              </span>
            );
          })}
        </h1>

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

              return (
                <div
                  key={`${p.id}-${idx}`}
                  ref={(el) => {
                    if (!slotRefs.current[idx]) {
                      slotRefs.current[idx] = { el: null, drop: null, sway: null, garmentBody: null };
                    }
                    slotRefs.current[idx].el = el;
                  }}
                  className="rail-garment"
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
                        <div
                          ref={(el) => {
                            if (slotRefs.current[idx]) slotRefs.current[idx].garmentBody = el;
                          }}
                          className="rail-cutout-wrap"
                        >
                          <img
                            src={slot.cutoutSrc}
                            alt={p.title}
                            className="rail-cutout-img"
                            loading="eager"
                            draggable={false}
                          />
                        </div>

                        {/* Unskewed Flat Stitched Hang Tag Pinned on Shoulder */}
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

          {/* Subtle Left / Right Rail Glide Arrows */}
          <button
            type="button"
            className="rail-nav-arrow left"
            onClick={() => nudgeRail('left')}
            aria-label="Slide garments left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="rail-nav-arrow right"
            onClick={() => nudgeRail('right')}
            aria-label="Slide garments right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Bottom Left: Hover Readout */}
        <div
          ref={footLeftRef}
          className={`rail-foot-left ${hoveredSlot ? 'on' : ''}`}
        >
          <div className="rail-hint">
            {isTouchDevice
              ? 'Tap a piece · tap again to look closer'
              : storeContent.railHeroHint || 'Drag or arrow to browse · click to inspect'}
          </div>
          <div className="rail-hover-label">
            <b>{hoveredSlot ? hoveredSlot.product.title : ''}</b>
            <span>{hoveredSlot ? `${hoveredSlot.product.brand} · ${formatINR(hoveredSlot.product.price)}` : ''}</span>
          </div>
        </div>

        {/* Hero Bottom Center: Clickable Progress Bar */}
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

        {/* Hero Bottom Right: Brand Copy & Collection CTA */}
        <div ref={footRightRef} className="rail-foot-right">
          <p>
            {storeContent.railHeroManifestoLine1 || 'Pure Italian wool & Supima cotton.'}
            <br />
            {storeContent.railHeroManifestoLine2 || 'Tailored fits for everyday wear.'}
          </p>
          <button
            type="button"
            className="rail-cta"
            onClick={() => openCategory('All', 'men')}
          >
            <span>{storeContent.heroButtonText || 'Shop Menswear'}</span>
            <svg viewBox="0 0 15 10" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="M0 5h14M10 1l4 4-4 4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Viewport-Fixed Full Quick View Overlay */}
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
              <img
                src={qvSlot.cutoutSrc}
                alt={qvSlot.product.title}
                className={`qv-cutout-img ${qvView === 'back' ? 'qv-img-detail' : ''}`}
              />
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
              Front View
            </button>
            <button
              type="button"
              tabIndex={qvSlot ? 0 : -1}
              className={qvView === 'back' ? 'on' : ''}
              onClick={() => setQvView('back')}
            >
              Fabric &amp; Weave Zoom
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
              {qvSlot?.product.specifications?.Fabric || qvSlot?.product.category || 'Menswear Store'}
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
