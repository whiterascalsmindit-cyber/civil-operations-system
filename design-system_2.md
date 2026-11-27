# The Complete Design System & Component Engineering Playbook

A unified, production-grade design system and UI engineering specification. Built for operational velocity, tactile ergonomics, mathematical consistency, and bulletproof responsive behavior.

---

## 1. Product Philosophy & Core Ergonomic Rules

1. **Innovation Lives Inside Simple Workflows**: Never force the user to learn a new gesture, mode, or hidden interaction. If an action is available, make it clear and one tap away.
2. **No Dead Ends**: If an action is shown, the destination exists. If an error occurs, always provide a **"Try again"** or direct remedy button rather than telling the user to reload the page.
3. **Stage Gates Actions**: Every lifecycle stage must offer only valid, deterministic actions. Never offer actions that belong to future or past states.
4. **Undo Beats Confirm for Reversible Actions**: Provide a lightweight undo mechanism (e.g. snackbar/toast with "Undo" button) for reversible deletions. Reserve confirmation dialogs or slide-to-confirm only for irreversible actions.
5. **Swipe-to-Confirm / Slide-to-Action for High-Stakes Actions**: Use interactive slide-to-send components for irreversible operational actions (e.g., sending official quotations, clearing active balances, final checkout).
6. **Numbers That Matter Use Tabular Figures**: Every currency, quantity, timestamp, percentage, and counter must use `font-variant-numeric: tabular-nums` to eliminate jitter and keep decimal alignment intact.
7. **Alignment & Visual Hierarchy**:
   - Titles and labels share one **leading edge** (left-aligned).
   - Numerical values and currencies sit in **one trailing column**, right-aligned with fixed tabular figures.
   - **Wrap before you truncate**: Never let information-bearing text be silently cut off; use `min-w-0` on flex children and let containers grow (`min-h-*`).
8. **Ergonomic Touch Targets**: Minimum hit area is **44 × 44 pt** on mobile surfaces (dense secondary pills can be 36px only when surrounded by ample padding).

---

## 2. Design Tokens: Colors & Materials

### 2.1 Semantic Surface Ladder
| Surface Role | Light Theme (Default Staff) | Dark Theme (Enterprise Canvas) | Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas / Page Background** | `#F8FAFC` (`slate-50`) | `#080D19` (Deep Obsidian) | Base background ground |
| **Surface (Card Rest)** | `#FFFFFF` (Pure White) | `#0F1629` (Navy Charcoal) | Primary cards, table rows, sheets |
| **Surface Elevated (Raise)** | `#FFFFFF` (`shadow-md`) | `#151D33` (Slate Navy) | Hovered cards, floating toolbars, popovers |
| **Recessed Well (Sunk)** | `#F1F5F9` (`slate-100`) | `#0B1120` (Dark Recessed) | Input backgrounds, metric icon wells, preview pads |
| **Hairline Border** | `#E2E8F0` (`slate-200`) | `#1E293B` (`slate-800`) | High-definition perimeter outlines |
| **Border Active / Focus** | `#0F172A` / `#2563EB` | `#14B8A6` / `#38BDF8` | Focus rings and active tab outlines |

### 2.2 Brand & Semantic Ink Hierarchy
| Token Name | Hex Code | Text Contrast Ratio | Role & Application |
| :--- | :--- | :--- | :--- |
| **`ink-primary`** | `#0F172A` (`slate-900`) | 16.0:1 on white | Primary headings, titles, active labels, table data |
| **`ink-muted`** | `#475569` (`slate-600`) | 5.9:1 on white | Secondary subtitles, supporting text, descriptive lines |
| **`ink-quiet`** | `#64748b` (`slate-500`) | 4.6:1 on white | Eyebrows, uppercase metadata tags, inactive hints |
| **`brand-primary`** | `#2563EB` / `#0F172A` | 4.5+:1 | Primary action buttons, active navigation markers |
| **`success-fill` / `success-text`** | `#ECFDF5` / `#047857` | 6.2:1 | Completed, Paid, Accepted, High stock |
| **`warning-fill` / `warning-text`** | `#FFFBEB` / `#B45309` | 5.8:1 | Low stock, Needs Review, Pending Approval |
| **`danger-fill` / `danger-text`** | `#FFF1F2` / `#BE123C` | 6.5:1 | Out of stock, Cancelled, Rejected, Destructive |
| **`info-fill` / `info-text`** | `#EFF6FF` / `#1D4ED8` | 6.1:1 | Processing, Draft, In Transit |

---

## 3. Typography System

### 3.1 Font Stack
- **Primary Interface**: `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
  - Real static weights: `400` (Regular), `500` (Medium), `600` (Semi-bold), `700` (Bold)
- **Editorial Brand / Titles**: `Instrument Serif, "Playfair Display", Georgia, serif`
  - For screen greetings, hero quotations, and editorial branding.
- **Numbers / Data**: Same Sans with `.tabular-nums` (`font-variant-numeric: tabular-nums`).

### 3.2 Typographic Hierarchy
| Style Level | Class Combination | Line Height | Usage |
| :--- | :--- | :--- | :--- |
| **Hero / Display Title** | `font-serif text-3xl font-normal tracking-tight text-slate-900` | 1.15 | Dashboard greetings, quote totals |
| **Screen Page Title** | `text-2xl font-bold tracking-tight text-slate-900` | 1.2 | Top headers of all primary screens |
| **Section Header** | `text-lg font-semibold tracking-tight text-slate-900` | 1.3 | Card cluster headers, drawer titles |
| **Eyebrow Header** | `text-[11px] font-bold tracking-wider uppercase text-slate-500` | 1.0 | Metric card labels, table column headers |
| **Body (Default)** | `text-sm font-normal text-slate-700 leading-relaxed` | 1.5 | General descriptions, form labels |
| **Body (Strong)** | `text-sm font-semibold text-slate-900` | 1.4 | Product names, customer names, list rows |
| **Caption / Helper** | `text-xs font-normal text-slate-500` | 1.4 | Timestamps, SKU codes, validation hints |
| **Monetary Value (Big)** | `text-2xl sm:text-3xl font-bold tabular-nums text-slate-900` | 1.1 | KPI amounts, final invoice totals |

---

## 4. Radii, Shadows & Depth (Materials)

### 4.1 The Radii Hierarchy
```text
Tile (12px)  ───>  Card (16px)  ───>  Card-LG / Dialog (24px)  ───>  Pill (9999px)
rounded-xl        rounded-2xl        rounded-3xl                    rounded-full
```
* **Nested Shapes Rule**: Inner radius = `Outer radius - Padding`. A `rounded-2xl` card (16px) with `p-2` (8px) padding holds an inner element with `rounded-md` or `rounded-lg` (8px).

### 4.2 Elevation Tiers
| Tier | Visual Effect | Implementation | Use Case |
| :--- | :--- | :--- | :--- |
| **Sunk** | Inset well / recessed ground | `bg-slate-100 border border-slate-200/60` | Input wells, counter backgrounds, metric icon box |
| **Rest** | Calm surface sitting on page | `bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)]` | Default cards, data rows, list views |
| **Raise** | Slight lift above page | `bg-white border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.06)]` | Hovered items, active cards, dropdown menus |
| **Lift** | Detached floating layer | `bg-white border border-slate-200 shadow-[0_16px_32px_-4px_rgba(0,0,0,0.12)]` | Bottom sheets, dialogs, search modal, floating bottom dock |

### 4.3 Glassmorphic Frost & Backdrop Blur
- **Floating Bottom Bar / Top Sticky Bar**:
  ```tsx
  className="backdrop-blur-md bg-white/85 border border-slate-200/80 shadow-lg supports-[backdrop-filter]:bg-white/75"
  ```
- **Dark Variant**:
  ```tsx
  className="backdrop-blur-md bg-slate-900/85 border border-slate-800 shadow-xl supports-[backdrop-filter]:bg-slate-900/75"
  ```

---

## 5. Ready-to-Use Component Library

### 5.1 Button Component (`src/components/ui/button.tsx`)
```tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] select-none cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-slate-900 text-white shadow-sm hover:bg-slate-800 active:bg-slate-950",
        primary: "bg-blue-600 text-white shadow-sm hover:bg-blue-500 active:bg-blue-700",
        secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200 active:bg-slate-300",
        outline: "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 hover:border-slate-300 shadow-sm",
        ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        destructive: "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 active:bg-rose-200",
        pill: "rounded-full bg-slate-900 text-white px-5 hover:bg-slate-800",
      },
      size: {
        default: "h-11 px-4 py-2 min-h-[44px]",
        sm: "h-9 rounded-lg px-3 text-xs min-h-[36px]",
        lg: "h-12 rounded-2xl px-6 text-base min-h-[48px]",
        icon: "h-11 w-11 min-h-[44px] min-w-[44px] p-0 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";
```

---

### 5.2 Metric / KPI Stat Card (`src/components/ui/stat-card.tsx`)
```tsx
import React from "react";
import { cn } from "@/lib/utils";
import { type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: { value: string; isPositive: boolean };
  icon: LucideIcon;
  subtext?: string;
  className?: string;
}

export function StatCard({ label, value, delta, icon: Icon, subtext, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all hover:border-slate-300",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold tracking-wider uppercase text-slate-500">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-bold tabular-nums text-slate-900 tracking-tight">{value}</span>
        {delta && (
          <span
            className={cn(
              "text-xs font-semibold px-2 py-0.5 rounded-full inline-flex items-center",
              delta.isPositive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            )}
          >
            {delta.isPositive ? "+" : ""}{delta.value}
          </span>
        )}
      </div>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </div>
  );
}
```

---

### 5.3 Segmented Switcher / Smooth Tab (`src/components/ui/segmented.tsx`)
```tsx
"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface Option<T extends string> {
  id: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: number | string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: Option<T>[];
  value: T;
  onChange: (val: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex h-11 items-center rounded-xl bg-slate-100 p-1 text-slate-600 border border-slate-200/60 select-none",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              "relative flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-all duration-150 cursor-pointer",
              active
                ? "bg-white text-slate-900 shadow-sm font-bold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                className={cn(
                  "ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums",
                  active ? "bg-slate-100 text-slate-900" : "bg-slate-200 text-slate-600"
                )}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
```

---

### 5.4 Slide-to-Confirm / Slide-to-Send (`src/components/ui/slide-to-confirm.tsx`)
For irreversible operational actions:
```tsx
"use client";

import React, { useState, useRef } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function SlideToConfirm({
  label = "Slide to confirm",
  confirmedLabel = "Confirmed",
  onConfirm,
  disabled = false,
}: {
  label?: string;
  confirmedLabel?: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const startDrag = () => {
    if (disabled || confirmed) return;
    draggingRef.current = true;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const maxOffset = rect.width - 52;
    const newOffset = Math.max(0, Math.min(e.clientX - rect.left - 24, maxOffset));
    setDragOffset(newOffset);

    if (newOffset >= maxOffset * 0.95) {
      draggingRef.current = false;
      setConfirmed(true);
      setDragOffset(maxOffset);
      onConfirm();
    }
  };

  const stopDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (!confirmed) {
      setDragOffset(0);
    }
  };

  return (
    <div
      ref={trackRef}
      onPointerMove={handlePointerMove}
      onPointerUp={stopDrag}
      onPointerLeave={stopDrag}
      className={cn(
        "relative flex h-14 w-full select-none items-center overflow-hidden rounded-2xl border p-1 transition-colors",
        confirmed
          ? "border-emerald-600 bg-emerald-600 text-white"
          : "border-slate-300 bg-slate-900 text-white"
      )}
    >
      <div
        style={{ transform: `translateX(${dragOffset}px)` }}
        onPointerDown={startDrag}
        className={cn(
          "absolute left-1 z-10 flex h-12 w-12 cursor-grab items-center justify-center rounded-xl bg-white text-slate-900 shadow-md transition-transform duration-75 active:cursor-grabbing",
          confirmed && "bg-white text-emerald-600"
        )}
      >
        {confirmed ? <Check className="h-6 w-6 stroke-[3]" /> : <ArrowRight className="h-5 w-5 stroke-[2.5]" />}
      </div>
      <p className="w-full text-center text-sm font-semibold tracking-wide">
        {confirmed ? confirmedLabel : label}
      </p>
    </div>
  );
}
```

---

### 5.5 High-Contrast Solid Toast (Sonner Configuration)
Configure `Sonner` so toasts never bleed into the background and sit safely below the notch:
```tsx
import { Toaster as Sonner } from "sonner";

export function AppToaster() {
  return (
    <Sonner
      position="top-center"
      offset={{ top: 16 }}
      mobileOffset={{ top: "calc(4rem + env(safe-area-inset-top))", left: 16, right: 16 }}
      toastOptions={{
        classNames: {
          toast: "!bg-white !text-slate-900 !border !border-slate-200 !shadow-2xl !rounded-2xl !text-sm !font-semibold !py-4 !px-4",
          description: "!text-slate-600 !font-normal",
          success: "[&_[data-icon]]:!text-emerald-600",
          error: "!border-rose-200 [&_[data-icon]]:!text-rose-600",
        },
      }}
    />
  );
}
```

---

### 5.6 Floating Mobile Navigation Dock (`src/components/layout/mobile-nav.tsx`)
```tsx
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, Library, FileOutput, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Documents", href: "/documents", icon: FileText },
  { name: "Prices", href: "/products", icon: Library },
  { name: "Quotes", href: "/quotations", icon: FileOutput },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] sm:hidden pointer-events-none">
      <div className="mx-auto flex max-w-sm justify-center px-4 pb-3">
        <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-xl backdrop-blur-md">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 text-[10px] font-semibold transition-all duration-150 active:scale-95",
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/60"
                )}
              >
                <Icon className={cn("h-4 w-4", active ? "stroke-[2.5]" : "stroke-[2]")} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
```

---

### 5.7 Load Error & Offline States
```tsx
import { RotateCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoadError({ what, onRetry }: { what: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 p-8 text-center rounded-2xl bg-slate-50 border border-slate-200/80">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <WifiOff className="h-6 w-6" />
      </span>
      <div>
        <p className="text-base font-bold text-slate-900">Couldn't load your {what}</p>
        <p className="mt-0.5 text-sm text-slate-500">Check your internet connection and try again.</p>
      </div>
      <Button variant="outline" className="mt-2" onClick={onRetry ?? (() => window.location.reload())}>
        <RotateCw className="mr-2 h-4 w-4" /> Try again
      </Button>
    </div>
  );
}
```

---

## 6. Global Tailwind & CSS Configuration

### 6.1 `src/app/globals.css` (Tokens & Base Utility)
```css
@import "tailwindcss";

:root {
  /* Surface Layers */
  --canvas: #f8fafc;
  --surface: #ffffff;
  --surface-raised: #ffffff;
  --well: #f1f5f9;
  --hairline: #e2e8f0;

  /* Text & Inks */
  --ink-primary: #0f172a;
  --ink-muted: #475569;
  --ink-quiet: #64748b;

  /* Brand Accents */
  --primary: #0f172a;
  --primary-foreground: #ffffff;
  --accent: #2563eb;

  /* Semantic Status Roles */
  --success-bg: #ecfdf5;
  --success-ink: #047857;
  --warning-bg: #fffbeb;
  --warning-ink: #b45309;
  --danger-bg: #fff1f2;
  --danger-ink: #be123c;
  --info-bg: #eff6ff;
  --info-ink: #1d4ed8;

  /* Radii */
  --radius-tile: 12px;
  --radius-card: 16px;
  --radius-card-lg: 24px;
  --radius-pill: 9999px;
}

body {
  background-color: var(--canvas);
  color: var(--ink-primary);
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Numerals that line up consistently */
.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* Safe Area Inset Support for notch/home-indicator */
.safe-bottom {
  padding-bottom: max(1rem, env(safe-area-inset-bottom));
}
.safe-top {
  padding-top: max(1rem, env(safe-area-inset-top));
}
```

---

## 7. Formatting & Numerical Utilities (`src/lib/utils.ts`)

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format currency with tabular figures and optional locale currency symbol */
export function formatCurrency(amount: number | null | undefined, currency = "INR"): string {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Format number with standard grouping */
export function formatNumber(num: number | null | undefined): string {
  if (num == null) return "—";
  return new Intl.NumberFormat("en-IN").format(num);
}
```
