# Habitower Design System (Clay Edition)

## 1. Color Palette

### Backgrounds
* **Clean BG:** `#F0F4F8` (Light Blue/Grey)
* **Surface:** `#FFFFFF` (White Clay)

### Primary / Accents
* **Violet (Primary):** `#8B5CF6` (Main Brand)
* **Violet Dark (Shadow):** `#6D28D9` (The 3D depth color)
* **Rose (Danger):** `#FF4D6D`
* **Rose Dark (Shadow):** `#E11D48`
* **Mint (Success):** `#10B981`

## 2. Component Styles (The "Clay" Look)

### The Clay Block
* **Concept:** A rounded card with a solid "thick" bottom border to simulate 3D depth.
* **Radius:** `rounded-xl` (12px) or `rounded-2xl`.
* **Depth:** instead of CSS shadows, we use `border-b-[8px]` in React Native to create the solid 3D slab effect.

### Visual States
* **Primary Block (Active):**
    * Gradient: Violet to Indigo.
    * Depth Color: `#6D28D9`.
* **White Block (Standard):**
    * Bg: White.
    * Depth Color: `#E2E8F0`.
* **Danger Block (Risk):**
    * Bg: Rose.
    * Depth Color: `#E11D48`.
    * **Teetering:** Rotated `-4deg` and shifted left.

## 3. Typography
* **Font:** 'Plus Jakarta Sans' (or system sans-serif with rounded features).
* **Headings:** Dark Slate (`#1E293B`), Extra Bold.
* **Labels:** Uppercase, tracking-widest, tiny text (`text-[10px]`).
