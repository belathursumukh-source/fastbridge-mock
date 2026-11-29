# FastBridge Mock Lab (Grades 6–8 · ELA & Math)

An interactive, zero-dependency, computer-adaptive mock testing and coaching web application aligned with **FastBridge aReading (ELA)** and **FastBridge aMath (Math)** for **Grades 6–8** (with a default Grade 7 configuration).

## Features

- **100% Procedurally Generated Questions (No Static Question List):**
  - **ELA · aReading:** Dynamically builds fresh questions across **Morphology & Greek/Latin Roots**, **Orthography & Grammar Craft**, **Vocabulary, Analogies, Connotation & Figurative Language**, and **Multi-Variant Literary & Informational Reading Passages**.
  - **Math · aMath:** Procedurally generates randomized problems with custom inline SVG diagrams (coordinate planes, number lines, circles, angle pairs, rectangular prisms, cylinders, right triangles, probability spinners, and box plots) across **Ratios & Percents**, **The Number System**, **Expressions, Equations & Inequalities**, **Geometry**, **Functions**, and **Statistics & Probability**.
- **True Computer-Adaptive Testing (CAT):**
  - **Full Adaptive Mock (30 Qs)** adjusts question difficulty dynamically after every answer using an IRT-inspired ability model and balances grade-level content domains.
  - **Quick Sprint (12 Qs)**, **Custom Domain Practice**, and **Coach Mode** (instant step-by-step explanations after every item).
- **Scale Score & National Percentile Reports:**
  - Estimates your **FastBridge Scale Score** (`350–650` for aReading, `145–275` for aMath), **National Percentile**, and **Benchmark Tier** (*High Risk*, *Some Risk*, *On Track*, *Advanced*, and *Honors 90th+*) for Grade 6, 7, or 8 across Fall, Winter, or Spring testing windows.
- **"What You Got Wrong & How to Fix It" Breakdown:**
  - Identifies the exact mistake/trap behind the wrong choice you picked, walks through a clear step-by-step fix + rule to remember, lets you test a **brand-new randomized sibling question right inside the review card**, and launches a 1-click **Fix-It Drill** targeting only your missed skills.
- **Built-In Test Tools:**
  - Interactive drawing & notes **Scratchpad**, **Safe Test Calculator** (enabled on calculator-permitted math items), toggleable elapsed timer, keyboard shortcuts (`A–D` / `1–4` + `Enter`), optional Read-Aloud audio, and Dark/Light Focus mode.
- **Local Student Accounts (GitHub Pages Compatible):**
  - Create multiple local profiles with optional PIN protection, persistent score history charts, an automatic **Fix-It Queue**, and 1-click JSON Export/Import backup.

## Publishing with GitHub Pages

This project uses pure static HTML, CSS, and standard browser ES modules with **no build step required** and relative asset paths, so it works out of the box on GitHub Pages.

1. In your GitHub repository, merge the working branch to `main` (if not already on `main`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment → Source**, either:
   - Choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**, **OR**
   - Choose **GitHub Actions** (a ready-to-use workflow is included at `.github/workflows/deploy-pages.yml`).
4. Within a minute, your site will be live at `https://<your-username>.github.io/fastbridge-mock/`.

## Running Automated Tests Locally

Requires Node.js 18+:

```bash
npm test
```
