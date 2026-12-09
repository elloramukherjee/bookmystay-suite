import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react';
import { cn } from '../utils/format';

/**
 * Dependency-free motion primitives (CSS 3D transforms + IntersectionObserver + rAF).
 * Chosen over Framer Motion / three.js to keep the guest bundle small on 3G: same effects, 0 KB of deps.
 * Every primitive is a no-op under `prefers-reduced-motion`, on touch screens, and in environments without
 * the browser APIs (tests, old browsers): content is always rendered and visible.
 */

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function canHover(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (min-width: 768px)').matches;
}

interface TiltProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** Props for the rendered element, e.g. `to` when `as={Link}`. */
  [prop: string]: unknown;
  /** Maximum rotation in degrees. Keep it subtle: 4–8. */
  max?: number;
  glare?: boolean;
  children: ReactNode;
}

/** Card that rotates toward the pointer in 3D, with an optional specular glare. */
export function Tilt({ as: Tag = 'div', max = 6, glare = true, className, children, style, ...rest }: TiltProps) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const [active, setActive] = useState(false);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !canHover() || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const px = (clientX - r.left) / r.width;
      const py = (clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    });
    if (!active) setActive(true);
  };

  const leave = () => {
    cancelAnimationFrame(frame.current);
    const el = ref.current;
    if (el) {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    }
    setActive(false);
  };

  return (
    <Tag
      ref={ref}
      className={cn('tilt relative', className)}
      data-active={active || undefined}
      onPointerMove={move}
      onPointerLeave={leave}
      style={style}
      {...rest}
    >
      {children}
      {glare && <span className="tilt-glare" aria-hidden />}
    </Tag>
  );
}

interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** Stagger delay in ms. */
  delay?: number;
  children: ReactNode;
}

/** Fades and rises content into view the first time it scrolls on screen. */
export function Reveal({ as: Tag = 'div', delay = 0, className, style, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(() => typeof window === 'undefined' || typeof IntersectionObserver === 'undefined' || prefersReducedMotion());

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  return (
    <Tag ref={ref} className={cn('reveal', className)} data-visible={visible} style={{ ...style, '--reveal-delay': `${delay}ms` } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}

/**
 * Scroll parallax: translates the element by `speed` × scroll offset of its section.
 * Returns a ref to attach. Writes transforms directly (no re-render per frame).
 */
export function useParallax<T extends HTMLElement>(speed = 0.25) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function') return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const parent = el.parentElement ?? el;
      const r = parent.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      el.style.transform = `translate3d(0, ${(-r.top * speed).toFixed(1)}px, 0) scale(1.08)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [speed]);
  return ref;
}
