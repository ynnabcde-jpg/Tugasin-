# Sistem Motion & Animasi TUGASIN!

- **Tokens terpusat:** `src/styles/motion.css` dan `src/lib/motion.ts`.
- **Komponen reusable:** `src/components/animation/MotionPrimitives.tsx` (`PageTransition`, `StaggerContainer`, `BentoCard`, `CountUpNumber`, `AnimatedProgressRing`, `CelebrationBurst`).
- **Aksesibilitas:** Terhubung langsung ke `MotionConfig` Framer Motion dan atribut CSS `data-reduced-motion`, `data-respect-system-motion`, `data-motion-intensity`.
- **Kinerja:** Fokus pada `transform`, `opacity`, dan `stroke-dashoffset` (GPU-friendly) tanpa animasi berat yang menguras baterai.
