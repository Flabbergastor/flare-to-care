# Flare to Care — Design System (`DESIGN.md`)

Codified design system following the principles from DesignCode (`M4DNgmI7MIM`), Adam Lyttle (`Q4msn6DOmfQ`), and Tristan O'Brien (`S2DE95bGld0`).

## 1. Brand Palette (Every Color Has a Job)
- **Brand Lavender (`#d9c8fa`)**: Primary brand surface matching `public/logo.png`. Used for Header, Footer, Hero accents, and primary interactive buttons.
- **Deep Ink (`#120d1d`)**: Primary text color on light and `#d9c8fa` surfaces. Guarantees WCAG AAA contrast (>12:1).
- **Dark Slate (`#2e2640`)**: Secondary body text on light surfaces — never washed-out gray.
- **Warm Paper (`#faf7ff`) & Pure Card (`#ffffff`)**: Clean, high-contrast surfaces.
- **Semantic Status Colors**:
  - Safe / Remission: Emerald (`#15803d`)
  - Caution / Transitional: Amber (`#b45309`)
  - Trigger / Flare Alert: Red (`#b91c1c`)

## 2. Typography & Copywriting Rules
- **Font Pairing**: `Newsreader` for warm editorial headings + `Plus Jakarta Sans` for crisp UI controls.
- **No Essays**: Keep headlines under 8 words and card descriptions under 14 words.
- **No Technical Jargon in Main UI**: Use human-friendly names (*Label Scanner*, *Recipe Swapper*, *Diet Guide*). Reserve technical terms (*OCR*, *WebAssembly*, *localStorage*) strictly for `/privacy`, `/hipaa`, `/terms`, and the Help/Data modal.
- **No Oversized Eyebrows or Random Pills**: Avoid stacking `MODULE 01` or `ENGINE 01` all-caps eyebrows above every card.
