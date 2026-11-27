# Complete Webapp Design System Specification & Implementation Guide

A production-grade, drop-in design system extracted from the SBB Medicare web application. It combines a warm **Calm Cream Atmosphere**, multi-layered **Glassmorphism Materials**, high-contrast **Teal & Navy Typography**, tactile **Micro-interactions**, and accessible **5-Tone Semantic Badges**.

---

## 1. Color Palette & Semantic Tokens

The visual signature relies on a high-contrast pairing of deep Navy Ink on warm Cream, energized with surgical Teal accents.

### Color Tokens Reference

| Role | Color Name | Hex / RGB | Tailwind Class | Contrast / Usage Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Canvas Base** | Cream (Default) | `#F8F3F0` | `bg-cream` | Global page background |
| Canvas Light | Cream 50 | `#FCFAF8` | `bg-cream-50` | Highlight hover rows, active tabs |
| Canvas Border | Cream 200 | `#EFE7E1` | `border-cream-200` | Subtle internal dividers |
| **Primary Accent** | Brand Teal 700 | `#0E7B75` | `bg-brand-700`, `text-brand-700` | Primary buttons, active nav pills (≥ 4.5:1 text) |
| Accent Accent | Brand Teal 500 | `#20B1AA` | `bg-brand-500` | Accent glow, borders, status dots (never on white text) |
| Accent Dark | Brand Teal 800 | `#0B5F5B` | `text-brand-800` | High-contrast headings, active text |
| Accent Soft | Brand Teal 50 | `#EAF8F7` | `bg-brand-50` | Active selection backgrounds, pill fills |
| **Primary Ink** | Navy Ink | `#00004D` | `text-ink` | Display headings, primary titles (high authority) |
| Secondary Ink | Ink Body | `#2A2A5C` | `text-ink-body` | Body prose, readable paragraphs |
| Muted Ink | Ink Muted | `#5E5E80` | `text-ink-muted` | Labels, subtitles, table headers |
| Subtle Ink | Ink Subtle | `#8C8CA6` | `text-ink-subtle` | Placeholder text, icons, timestamps |
| **Good (Success)** | Forest Emerald | `#2E9E5B` / `#1E7A44` | `bg-good`, `text-good-text` | Completed orders, active GPS, verified state |
| Good Soft | Emerald Tint | `#E4F5EB` | `bg-good-soft` | Success pill backgrounds |
| **Signal (Notice)** | Vivid Amber | `#FFA500` / `#9A5B00` | `bg-signal`, `text-signal-text` | Attention needed, prescription check, out of bounds |
| Signal Soft | Amber Tint | `#FFF3DB` | `bg-signal-soft` | Warning pill backgrounds |
| **Bad (Danger)** | Crimson Red | `#E5484D` / `#B8252A` | `bg-bad`, `text-bad-text` | Cancelled, urgent escalations, critical errors |
| Bad Soft | Crimson Tint | `#FDECEC` | `bg-bad-soft` | Danger pill backgrounds |

---

## 2. Tailwind Configuration (`tailwind.config.js`)

Copy this configuration directly into your webapp's `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F8F3F0',
          50: '#FCFAF8',
          100: '#F8F3F0',
          200: '#EFE7E1',
          300: '#E3D8D0',
        },
        ink: {
          DEFAULT: '#00004D',
          body: '#2A2A5C',
          muted: '#5E5E80',
          subtle: '#8C8CA6',
        },
        brand: {
          50: '#EAF8F7',
          100: '#D0F0EE',
          200: '#A3E1DD',
          400: '#4FC4BE',
          500: '#20B1AA', // Accent fill & dots only
          600: '#169790',
          700: '#0E7B75', // Primary CTA button & contrast text
          800: '#0B5F5B',
        },
        signal: {
          DEFAULT: '#FFA500',
          soft: '#FFF3DB',
          text: '#9A5B00',
        },
        good: {
          DEFAULT: '#2E9E5B',
          soft: '#E4F5EB',
          text: '#1E7A44',
        },
        bad: {
          DEFAULT: '#E5484D',
          soft: '#FDECEC',
          text: '#B8252A',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      borderRadius: {
        card: '1.5rem',      // 24px: Standard floating cards
        tile: '1rem',        // 16px: List items, dialogs
        btn: '0.75rem',      // 12px: Standard buttons
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 77 / .05)',
        rest: '0 1px 3px rgba(0,0,77,.06), 0 0 0 1px rgba(0,0,77,.04)',
        raise: '0 4px 10px rgba(0,0,77,.08), 0 0 0 1px rgba(0,0,77,.04)',
        lift: '0 10px 20px rgba(0,0,77,.14), 0 0 0 1px rgba(0,0,77,.04)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)', // Smooth responsive deceleration
      },
    },
  },
  plugins: [],
};
```

---

## 3. Global CSS & Materials (`globals.css`)

Copy this stylesheet into `globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    background-color: #f8f3f0;
  }
  
  /* Clean modern scrollbars (hidden by default) */
  * { 
    scrollbar-width: none; 
  }
  *::-webkit-scrollbar { 
    display: none; 
  }

  body {
    @apply font-sans text-ink-body antialiased;
    /* Transparent body allows fixed .atmosphere layer to show through */
    font-variant-numeric: tabular-nums;
  }

  h1, h2, h3, h4, h5, h6 {
    @apply text-ink font-semibold;
  }

  :focus-visible {
    outline: 2px solid #169790;
    outline-offset: 2px;
  }
}

@layer components {
  /* =========================================================================
     1. THE ATMOSPHERE (Canvas Ambient Wash)
     Fixed full-bleed backdrop: soft cream gradient with 2 diffuse teal ribbons.
     ========================================================================= */
  .atmosphere {
    position: fixed;
    inset: 0;
    z-index: -10;
    pointer-events: none;
    background:
      radial-gradient(60% 40% at 50% 0%, rgba(255,255,255,0.9), transparent 70%),
      linear-gradient(140deg, #fcfaf8 0%, #f8f3f0 45%, #f1e9e3 100%);
  }

  .atmosphere::before,
  .atmosphere::after {
    content: '';
    position: absolute;
    width: 90vmax;
    height: 28vmax;
    border-radius: 9999px;
    transform: rotate(-24deg);
    filter: blur(45px);
    background: linear-gradient(90deg, rgba(32, 177, 170, 0.14), rgba(32, 177, 170, 0));
  }

  .atmosphere::before {
    right: -30vmax;
    top: 6vmax;
  }

  .atmosphere::after {
    left: -40vmax;
    bottom: -4vmax;
    opacity: 0.7;
  }

  /* =========================================================================
     2. GLASS MATERIALS
     ========================================================================= */
  
  /* Primary floating glass panel (Sidebar, Modals, Overlays) */
  .glass {
    background: rgba(255, 255, 255, 0.58);
    border: 1px solid rgba(255, 255, 255, 0.78);
    box-shadow: 0 20px 40px -15px rgba(0, 0, 77, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.85);
    -webkit-backdrop-filter: blur(24px) saturate(1.6);
    backdrop-filter: blur(24px) saturate(1.6);
  }

  /* High-opacity glass (Command palette, Dropdowns, Slide-overs) */
  .glass-strong {
    background: rgba(255, 255, 255, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.92);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 77, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95);
    -webkit-backdrop-filter: blur(30px) saturate(1.8);
    backdrop-filter: blur(30px) saturate(1.8);
  }

  /* Sticky top navigation bar */
  .glass-header {
    background: rgba(248, 243, 240, 0.82);
    border-bottom: 1px solid rgba(255, 255, 255, 0.7);
    -webkit-backdrop-filter: blur(16px);
    backdrop-filter: blur(16px);
  }

  /* Backdrop scrim behind dialogs */
  .glass-scrim {
    background: rgba(0, 0, 77, 0.28);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }

  /* =========================================================================
     3. CARDS & SURFACES
     ========================================================================= */
  
  /* Card: Translucent, frosted glass for metrics, widgets, and highlights */
  .card {
    @apply rounded-card;
    background: rgba(255, 255, 255, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.8);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 12px 32px -14px rgba(0, 0, 77, 0.14), 0 1px 3px rgba(0, 0, 77, 0.04);
    -webkit-backdrop-filter: blur(20px) saturate(1.5);
    backdrop-filter: blur(20px) saturate(1.5);
  }

  /* Surface: Opaque crisp canvas for tables, forms, and data grids */
  .surface {
    @apply rounded-[1.25rem] bg-white/95 shadow-rest border border-ink/5;
  }

  /* Cursor-following spotlight glow on hover */
  .spot {
    background-image: radial-gradient(350px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.7), transparent 80%);
  }

  /* Eyebrow subhead tag */
  .eyebrow {
    @apply text-[11px] font-bold uppercase tracking-wider text-ink-muted;
  }

  /* =========================================================================
     4. BUTTONS & INPUTS
     ========================================================================= */
  
  .btn {
    @apply inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition duration-150 ease-out active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none;
  }

  .btn-primary {
    @apply btn bg-brand-700 text-white shadow-[0_8px_18px_-6px_rgba(14,123,117,0.55),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-brand-800;
  }

  .btn-secondary {
    @apply btn bg-white text-ink shadow-rest hover:bg-cream-50 hover:shadow-raise;
  }

  .btn-ghost {
    @apply btn text-ink-body hover:bg-ink/5;
  }

  .btn-danger {
    @apply btn bg-white text-bad-text shadow-rest hover:bg-bad-soft;
  }

  /* Form Text Input & Select */
  .field {
    @apply min-h-11 w-full rounded-xl border border-ink/10 bg-white px-3.5 text-base text-ink placeholder:text-ink-subtle transition focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:text-sm;
  }

  /* Data Table Typography */
  .th {
    @apply px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-ink-muted;
  }
  
  .td {
    @apply px-5 py-4 text-sm text-ink-body;
  }
}

/* Reduced Motion Safety */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 4. Reusable Component Code Recipes (React + Tailwind)

### A. Ambient Background Canvas (`Atmosphere.tsx`)

Mount this once inside your root layout:

```tsx
export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true" />
  );
}
```

```tsx
// app/layout.tsx
import { Atmosphere } from '@/components/ui/Atmosphere';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <Atmosphere />
        {children}
      </body>
    </html>
  );
}
```

---

### B. Metric Card with Interactive Spotlight (`StatCard.tsx`)

Features an illuminated left accent pill and a dynamic cursor glow:

```tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export type Tone = 'idle' | 'active' | 'attention' | 'done' | 'alert';

const accentBar: Record<Tone, string> = {
  idle: 'bg-ink/20',
  active: 'bg-brand-500',
  attention: 'bg-signal',
  done: 'bg-good',
  alert: 'bg-bad',
};

interface StatCardProps {
  label: string;
  value: string | number;
  note: string;
  tone?: Tone;
  href?: string;
}

export function StatCard({ label, value, note, tone = 'idle', href }: StatCardProps) {
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const content = (
    <div
      onPointerMove={handlePointerMove}
      className="card spot relative flex h-full flex-col justify-between overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5"
    >
      {/* Semantic Left Accent Ribbon */}
      <span
        className={`absolute inset-y-5 left-0 w-1 rounded-r-full ${accentBar[tone]}`}
        aria-hidden="true"
      />
      
      <div className="flex items-start justify-between">
        <span className="eyebrow">{label}</span>
        {href && <ArrowUpRight className="h-4 w-4 text-ink-subtle" aria-hidden="true" />}
      </div>

      <div className="mt-4 font-display text-4xl sm:text-5xl leading-none text-ink tracking-tight font-serif">
        {value}
      </div>

      <p className="mt-2 text-xs text-ink-muted">{note}</p>
    </div>
  );

  return href ? (
    <Link href={href} className="block active:scale-[0.98]">
      {content}
    </Link>
  ) : (
    content
  );
}
```

---

### C. 5-Tone Status Badge (`StatusBadge.tsx`)

The design system's complete operational vocabulary:

```tsx
import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Circle } from 'lucide-react';

export type Tone = 'idle' | 'active' | 'attention' | 'done' | 'alert';

const tones: Record<Tone, string> = {
  idle: 'bg-ink/5 text-ink-muted',
  active: 'bg-brand-50 text-brand-800',
  attention: 'bg-signal-soft text-signal-text',
  done: 'bg-good-soft text-good-text',
  alert: 'bg-bad-soft text-bad-text',
};

const icons = {
  idle: Circle,
  active: Circle,
  attention: AlertTriangle,
  done: CheckCircle2,
  alert: XCircle,
};

export function StatusBadge({
  tone = 'idle',
  children,
  pulse = false,
}: {
  tone?: Tone;
  children: React.ReactNode;
  pulse?: boolean;
}) {
  const Icon = icons[tone] || icons.idle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {tone === 'active' ? (
        <span className="relative flex h-2 w-2">
          {pulse && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
        </span>
      ) : (
        <Icon className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
```

---

### D. Responsive Sheet / Modal Dialog (`Sheet.tsx`)

Transforms dynamically from a centered floating glass modal on desktops into a mobile drawer on mobile devices:

```tsx
'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface SheetProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Sheet({ title, onClose, children, footer }: SheetProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Frosted Backdrop */}
      <div
        className="glass-scrim fixed inset-0 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet Container */}
      <div className="glass-strong relative z-10 flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-[28px] sm:rounded-[28px] shadow-lift overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <h2 className="text-lg font-bold text-ink">{title}</h2>
          <button
            onClick={onClose}
            className="btn-ghost !h-8 !w-8 !p-0 rounded-full text-ink-muted hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>

        {/* Pinned Footer */}
        {footer && (
          <div className="border-t border-ink/10 bg-white/70 px-6 py-4 backdrop-blur-md">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
```

---

### E. Data Table Wrapper Pattern

```tsx
export function DataTable() {
  return (
    <div className="surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-ink/10 bg-cream-50/70">
              <th className="th">Item Name</th>
              <th className="th">Status</th>
              <th className="th">Quantity</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            <tr className="transition hover:bg-cream-50/50">
              <td className="td font-bold text-ink">Telma 40</td>
              <td className="td">
                <StatusBadge tone="active">In Stock</StatusBadge>
              </td>
              <td className="td">30 strips</td>
              <td className="td text-right">
                <button className="btn-secondary !h-8 !px-3 !text-xs">Edit</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

---

## 5. Summary Checklist for New Projects

1. **Install dependencies**: `npm install clsx tailwind-merge lucide-react`
2. **Apply Tailwind config**: Merge the colors, shadows, and font variables into your `tailwind.config.js`.
3. **Mount Atmosphere**: Insert `.atmosphere` in your root layout `<body>`.
4. **Enforce Contrast Rule**: Always use `brand-700` (`#0E7B75`) for text and white-text buttons; reserve `brand-500` for decorative accents and status dots.
5. **Pair Fonts**: Pair `Inter` (prose/data) with `Instrument Serif` (metrics/hero titles).
