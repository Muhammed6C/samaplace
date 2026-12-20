/* =====================================================================
   Portail occupant — mouvement « liquide »
   Tokens, appui/ondulation des boutons, transitions d'étapes et compteur.
   Uniquement transform / opacity / clip-path (+ border-radius
   du disque de réussite, explicitement demandé).
   ===================================================================== */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';

export const EASE_LIQUID = 'cubic-bezier(.34,1.45,.5,1)';
export const EASE_OUT = 'cubic-bezier(.22,1,.36,1)';
export const T_PRESS = 120;
export const T_STEP = 420;
export const T_SUCCESS = 700;
export const STAGGER = 60;
export const T_EXIT = 220;
export const T_LOAD = 300;
export const T_REDUCED = 120;

const RIPPLE_LIGHT = 'rgba(255,255,255,.28)';
const RIPPLE_DARK = 'rgba(11,61,145,.12)';
const BUTTON_SELECTOR = 'button, [role="button"], [role="radio"]';

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Suit en direct le réglage système « réduire les animations ». */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(prefersReducedMotion);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

/** Suit une media query sans flash au premier rendu (le portail est rendu côté client). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, [query]);

  return matches;
}

/* ---------------------------------------------------------------------
   Appui liquide + ondulation, délégués à tous les boutons d'un conteneur
   --------------------------------------------------------------------- */

function solveRippleColor(el: HTMLElement): string {
  const tone = el.dataset.liquidRipple;
  if (tone === 'light') return RIPPLE_LIGHT;
  if (tone === 'dark') return RIPPLE_DARK;

  const match = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
  if (!match) return RIPPLE_DARK;
  const parts = (match[1] ?? '')
    .split(/[,\s/]+/)
    .filter(Boolean)
    .map(Number);
  const r = parts[0] ?? 0;
  const g = parts[1] ?? 0;
  const b = parts[2] ?? 0;
  const alpha = parts[3] ?? 1;
  if (alpha < 0.5) return RIPPLE_DARK;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.55 ? RIPPLE_LIGHT : RIPPLE_DARK;
}

function findLiquidButton(target: EventTarget | null, root: HTMLElement): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest<HTMLElement>(BUTTON_SELECTOR);
  if (!el || !root.contains(el)) return null;
  // La barre basse Liquid Glass garde son propre mouvement.
  if (el.closest('.op-lg-nav')) return null;
  if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return null;
  if (el.getAttribute('aria-busy') === 'true') return null;
  return el;
}

/**
 * À brancher une seule fois sur le conteneur du portail : tous les boutons
 * (principal, secondaire, pastille, tuiles, puces, cartes opérateur, retours…)
 * reçoivent l'appui ressort et l'ondulation liquide au point de contact.
 */
export function useLiquidPress(root: HTMLElement | null): void {
  const reduced = usePrefersReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(() => {
    if (!root) return undefined;

    const pressAnims = new Map<HTMLElement, Animation>();
    const keyboardPressed = new Set<HTMLElement>();
    const activePointers = new Map<number, HTMLElement>();
    const ripples = new Set<HTMLElement>();

    function trackPress(el: HTMLElement, anim: Animation) {
      const previous = pressAnims.get(el);
      if (previous && previous !== anim) previous.cancel();
      pressAnims.set(el, anim);
      anim.finished
        .then(() => {
          if (pressAnims.get(el) === anim) {
            pressAnims.delete(el);
            el.style.willChange = '';
          }
        })
        .catch(() => {});
    }

    function fadePress(el: HTMLElement) {
      const anim = el.animate(
        [{ opacity: 1 }, { opacity: 0.82 }, { opacity: 1 }],
        { duration: T_REDUCED, easing: 'ease' }
      );
      trackPress(el, anim);
    }

    function pressDown(el: HTMLElement) {
      const previous = pressAnims.get(el);
      if (previous) previous.cancel();
      el.style.willChange = 'transform';
      const anim = el.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(.97)' }],
        { duration: T_PRESS, easing: 'ease-out', fill: 'forwards' }
      );
      trackPress(el, anim);
    }

    function pressUp(el: HTMLElement) {
      const previous = pressAnims.get(el);
      if (previous) previous.cancel();
      if (!el.isConnected) {
        pressAnims.delete(el);
        return;
      }
      el.style.willChange = 'transform';
      const anim = el.animate(
        [
          { transform: 'scale(.97)', easing: EASE_OUT },
          { transform: 'scale(1.02)', offset: 0.5, easing: EASE_LIQUID },
          { transform: 'scale(1)' },
        ],
        { duration: 340 }
      );
      trackPress(el, anim);
    }

    function spawnRipple(el: HTMLElement, clientX: number, clientY: number) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
      const y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
      const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));

      el.classList.add('op-liquid-host');
      const ripple = document.createElement('span');
      ripple.className = 'op-liquid-ripple';
      ripple.setAttribute('aria-hidden', 'true');
      ripple.style.width = `${radius * 2}px`;
      ripple.style.height = `${radius * 2}px`;
      ripple.style.left = `${x - radius}px`;
      ripple.style.top = `${y - radius}px`;
      ripple.style.background = solveRippleColor(el);
      el.appendChild(ripple);
      ripples.add(ripple);

      const anim = ripple.animate(
        [
          { transform: 'scale(0)', opacity: 1, offset: 0 },
          { transform: 'scale(1)', opacity: 1, offset: 0.72 },
          { transform: 'scale(1)', opacity: 0, offset: 1 },
        ],
        { duration: 450, easing: EASE_OUT, fill: 'none' }
      );
      const remove = () => {
        ripples.delete(ripple);
        ripple.remove();
      };
      anim.finished.then(remove).catch(remove);
    }

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const btn = findLiquidButton(event.target, root!);
      if (!btn) return;
      activePointers.set(event.pointerId, btn);
      if (reducedRef.current) {
        fadePress(btn);
        return;
      }
      pressDown(btn);
      spawnRipple(btn, event.clientX, event.clientY);
    }

    function onPointerEnd(event: PointerEvent) {
      const btn = activePointers.get(event.pointerId);
      if (!btn) return;
      activePointers.delete(event.pointerId);
      if (!reducedRef.current) pressUp(btn);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      ) {
        return;
      }
      const btn = findLiquidButton(target, root!);
      if (!btn) return;
      keyboardPressed.add(btn);
      if (reducedRef.current) {
        fadePress(btn);
        return;
      }
      pressDown(btn);
      const rect = btn.getBoundingClientRect();
      spawnRipple(btn, rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    function onKeyUp(event: KeyboardEvent) {
      if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest<HTMLElement>(BUTTON_SELECTOR);
      if (!btn || !keyboardPressed.has(btn)) return;
      keyboardPressed.delete(btn);
      if (!reducedRef.current && btn.isConnected) pressUp(btn);
    }

    function releaseAll() {
      activePointers.clear();
      keyboardPressed.clear();
      pressAnims.forEach((anim, el) => {
        anim.cancel();
        el.style.willChange = '';
      });
      pressAnims.clear();
    }

    root.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointerup', onPointerEnd, true);
    window.addEventListener('pointercancel', onPointerEnd, true);
    root.addEventListener('keydown', onKeyDown, true);
    root.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', releaseAll);

    return () => {
      root.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerEnd, true);
      window.removeEventListener('pointercancel', onPointerEnd, true);
      root.removeEventListener('keydown', onKeyDown, true);
      root.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', releaseAll);
      pressAnims.forEach((anim, el) => {
        anim.cancel();
        el.style.willChange = '';
      });
      pressAnims.clear();
      ripples.forEach((ripple) => ripple.remove());
      ripples.clear();
    };
  }, [root]);
}

/* ---------------------------------------------------------------------
   Transitions d'étapes directionnelles, interruptibles
   --------------------------------------------------------------------- */

export type StepDirection = 1 | -1;
export type StagePhase = 'idle' | 'exiting' | 'entering';

interface StageState {
  shown: number;
  target: number;
  direction: StepDirection;
  phase: StagePhase;
}

export interface StepStage {
  shown: number;
  target: number;
  direction: StepDirection;
  phase: StagePhase;
  sectionRef: RefObject<HTMLElement>;
  goTo: (next: number) => void;
  reset: (next: number) => void;
}

export function useStepStage(initial: number, reduced: boolean): StepStage {
  const [state, setState] = useState<StageState>({
    shown: initial,
    target: initial,
    direction: 1,
    phase: 'idle',
  });
  const stateRef = useRef(state);
  stateRef.current = state;
  const sectionRef = useRef<HTMLElement>(null);
  const animsRef = useRef<Animation[]>([]);
  const tokenRef = useRef(0);
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const enterPendingRef = useRef(false);

  const commit = useCallback((next: StageState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const setPhase = useCallback(
    (phase: StagePhase) => {
      commit({ ...stateRef.current, phase });
    },
    [commit]
  );

  const cancelAnims = useCallback(() => {
    for (const anim of animsRef.current) {
      try {
        anim.cancel();
      } catch {
        /* déjà terminée */
      }
    }
    animsRef.current = [];
    const el = sectionRef.current;
    if (el) {
      el.style.willChange = '';
      el.querySelectorAll<HTMLElement>('[data-stagger]').forEach((kid) => {
        kid.style.willChange = '';
      });
    }
  }, []);

  const playEnter = useCallback(
    (el: HTMLElement, dir: StepDirection, token: number) => {
      if (reducedRef.current) {
        const fade = el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: T_REDUCED,
          easing: 'ease-out',
        });
        animsRef.current.push(fade);
        fade.finished
          .then(() => {
            if (token === tokenRef.current) setPhase('idle');
          })
          .catch(() => {});
        return;
      }

      el.style.willChange = 'transform, opacity';
      const main = el.animate(
        [
          {
            transform: `translate3d(${dir > 0 ? 32 : -32}px, 0, 0)`,
            opacity: 0,
          },
          { transform: 'translate3d(0, 0, 0)', opacity: 1 },
        ],
        { duration: T_STEP, easing: EASE_LIQUID, fill: 'backwards' }
      );
      animsRef.current.push(main);

      const kids = Array.from(el.querySelectorAll<HTMLElement>('[data-stagger]'));
      kids.forEach((kid, index) => {
        kid.style.willChange = 'transform, opacity';
        const child = kid.animate(
          [
            { transform: 'translate3d(0, 12px, 0)', opacity: 0 },
            { transform: 'translate3d(0, 0, 0)', opacity: 1 },
          ],
          {
            duration: 360,
            delay: index * STAGGER,
            easing: EASE_OUT,
            fill: 'backwards',
          }
        );
        animsRef.current.push(child);
        child.finished
          .then(() => {
            kid.style.willChange = '';
          })
          .catch(() => {
            kid.style.willChange = '';
          });
      });

      main.finished
        .then(() => {
          if (token !== tokenRef.current) return;
          el.style.willChange = '';
          setPhase('idle');
        })
        .catch(() => {});
    },
    [setPhase]
  );

  const swapToTarget = useCallback(
    (token: number) => {
      if (token !== tokenRef.current) return;
      const st = stateRef.current;
      if (st.target === st.shown) {
        setPhase('idle');
        return;
      }
      enterPendingRef.current = true;
      commit({ ...st, shown: st.target, phase: 'entering' });
    },
    [commit, setPhase]
  );

  const goTo = useCallback(
    (next: number) => {
      const st = stateRef.current;
      if (next === st.target) return;
      const dir: StepDirection = next > st.target ? 1 : -1;
      const token = ++tokenRef.current;
      const el = sectionRef.current;
      const busy = st.phase !== 'idle';

      // Retour vers l'étape encore affichée : on rattrape la sortie en cours.
      if (st.shown === next) {
        const captured = el
          ? {
              transform: getComputedStyle(el).transform,
              opacity: Number(getComputedStyle(el).opacity),
            }
          : null;
        cancelAnims();
        commit({ ...st, target: next, direction: dir, phase: 'entering' });
        if (!el || reducedRef.current || !captured) {
          if (reducedRef.current && el) {
            const fade = el.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: T_REDUCED,
              easing: 'ease-out',
            });
            animsRef.current.push(fade);
            fade.finished
              .then(() => {
                if (token === tokenRef.current) setPhase('idle');
              })
              .catch(() => {});
          } else {
            setPhase('idle');
          }
          return;
        }
        el.style.willChange = 'transform, opacity';
        const back = el.animate(
          [
            {
              transform: captured.transform === 'none' ? 'translate3d(0,0,0)' : captured.transform,
              opacity: captured.opacity,
            },
            { transform: 'translate3d(0, 0, 0)', opacity: 1 },
          ],
          { duration: 320, easing: EASE_LIQUID }
        );
        animsRef.current.push(back);
        back.finished
          .then(() => {
            if (token !== tokenRef.current) return;
            el.style.willChange = '';
            setPhase('idle');
          })
          .catch(() => {});
        return;
      }

      if (reducedRef.current) {
        cancelAnims();
        enterPendingRef.current = true;
        commit({ ...st, target: next, shown: next, direction: dir, phase: 'entering' });
        return;
      }

      // Interruption pendant une entrée ou une sortie : bascule immédiate puis entrée.
      if (busy) {
        cancelAnims();
        enterPendingRef.current = true;
        commit({ ...st, target: next, shown: next, direction: dir, phase: 'entering' });
        return;
      }

      commit({ ...st, target: next, direction: dir, phase: 'exiting' });
      if (!el) {
        swapToTarget(token);
        return;
      }
      el.style.willChange = 'transform, opacity';
      const out = el.animate(
        [
          { transform: 'translate3d(0, 0, 0)', opacity: 1 },
          {
            transform: `translate3d(${dir > 0 ? -24 : 24}px, 0, 0)`,
            opacity: 0,
          },
        ],
        { duration: T_EXIT, easing: EASE_OUT, fill: 'forwards' }
      );
      animsRef.current.push(out);
      out.finished
        .then(() => {
          if (token !== tokenRef.current) return;
          swapToTarget(token);
        })
        .catch(() => {});
    },
    [cancelAnims, commit, setPhase, swapToTarget]
  );

  const reset = useCallback(
    (next: number) => {
      tokenRef.current += 1;
      cancelAnims();
      enterPendingRef.current = false;
      commit({ shown: next, target: next, direction: 1, phase: 'idle' });
    },
    [cancelAnims, commit]
  );

  useLayoutEffect(() => {
    if (!enterPendingRef.current) return;
    enterPendingRef.current = false;
    const el = sectionRef.current;
    if (!el) return;
    playEnter(el, state.direction, tokenRef.current);
  }, [state.shown, state.direction, playEnter]);

  useEffect(
    () => () => {
      tokenRef.current += 1;
      cancelAnims();
    },
    [cancelAnims]
  );

  return {
    shown: state.shown,
    target: state.target,
    direction: state.direction,
    phase: state.phase,
    sectionRef,
    goTo,
    reset,
  };
}

/* ---------------------------------------------------------------------
   Compteur animé (chiffres tabulaires, sans saut de largeur)
   --------------------------------------------------------------------- */

export function AnimatedAmount({
  from,
  to,
  format,
  className,
}: {
  from: number;
  to: number;
  format: (value: number) => string;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(() => (reduced ? to : from));

  useEffect(() => {
    if (reduced || from === to) {
      setValue(to);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / T_STEP);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(from + (to - from) * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to, reduced]);

  return <span className={className}>{format(value)}</span>;
}
