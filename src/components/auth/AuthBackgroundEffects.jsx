import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

export function AuthBackgroundEffects() {
  const effectsRef = useRef(null);
  const canvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const effects = effectsRef.current;
    const canvas = canvasRef.current;
    if (!effects || !canvas || typeof window.CanvasRenderingContext2D === 'undefined') {
      return undefined;
    }

    const context = canvas.getContext('2d');
    const shell = effects.parentElement;
    if (!context || !shell) return undefined;

    const reduceMotion =
      Boolean(shouldReduceMotion) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 1;
    let height = 1;
    let frameId = 0;
    let particles = [];

    const createParticles = () => {
      const count = Math.max(18, Math.min(44, Math.round((width * height) / 42000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        radius: 0.7 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const draw = (time = 0) => {
      context.clearRect(0, 0, width, height);

      if (!reduceMotion) {
        particles.forEach((particle) => {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < 0) particle.x = width;
          if (particle.x > width) particle.x = 0;
          if (particle.y < 0) particle.y = height;
          if (particle.y > height) particle.y = 0;
        });
      }

      const connectionDistance = Math.max(95, Math.min(170, width * 0.12));
      for (let first = 0; first < particles.length; first += 1) {
        const particle = particles[first];
        for (let second = first + 1; second < particles.length; second += 1) {
          const other = particles[second];
          const deltaX = particle.x - other.x;
          const deltaY = particle.y - other.y;
          const distance = Math.hypot(deltaX, deltaY);
          if (distance >= connectionDistance) continue;

          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(75, 190, 255, ${(1 - distance / connectionDistance) * 0.12})`;
          context.lineWidth = 0.7;
          context.stroke();
        }
      }

      particles.forEach((particle, index) => {
        const pulse = reduceMotion ? 0.42 : 0.28 + (Math.sin(time * 0.0007 + particle.phase) + 1) * 0.16;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(99, 231, 255, ${pulse})`;
        if (index % 8 === 0) {
          context.shadowColor = 'rgba(58, 210, 255, 0.65)';
          context.shadowBlur = 7;
        }
        context.fill();
        context.shadowBlur = 0;
      });

      // Draw once so the particle canvas remains stable instead of repeatedly
      // repainting a large full-screen composited layer.
    };

    const resize = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      const bounds = effects.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      createParticles();
      draw();
    };

    const resetParallax = () => {
      effects.style.setProperty('--auth-parallax-x', '0px');
      effects.style.setProperty('--auth-parallax-y', '0px');
      effects.style.setProperty('--auth-parallax-soft-x', '0px');
      effects.style.setProperty('--auth-parallax-soft-y', '0px');
    };

    const handlePointerMove = (event) => {
      if (reduceMotion || (event.pointerType && event.pointerType !== 'mouse')) return;
      const bounds = shell.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
      const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
      effects.style.setProperty('--auth-parallax-x', `${horizontal * -12}px`);
      effects.style.setProperty('--auth-parallax-y', `${vertical * -10}px`);
      effects.style.setProperty('--auth-parallax-soft-x', `${horizontal * -4}px`);
      effects.style.setProperty('--auth-parallax-soft-y', `${vertical * -3}px`);
    };

    const resizeObserver =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    if (resizeObserver) {
      resizeObserver.observe(effects);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }
    if (!reduceMotion) {
      shell.addEventListener('pointermove', handlePointerMove, { passive: true });
      shell.addEventListener('pointerleave', resetParallax, { passive: true });
    }
    resize();

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener('resize', resize);
      shell.removeEventListener('pointermove', handlePointerMove);
      shell.removeEventListener('pointerleave', resetParallax);
    };
  }, [shouldReduceMotion]);

  return (
    <div className="auth-background-effects" ref={effectsRef} aria-hidden="true">
      <canvas className="auth-background-particles" ref={canvasRef} />
      <span className="auth-background-shape auth-background-shape-top" />
      <span className="auth-background-shape auth-background-shape-bottom" />
      <span className="auth-background-streak auth-background-streak-one" />
      <span className="auth-background-streak auth-background-streak-two" />
    </div>
  );
}
