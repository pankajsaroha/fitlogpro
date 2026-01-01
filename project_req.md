You are a senior full-stack engineer, UI designer, and system architect.

Build a production-ready web application named **FitlogPro**.

The app is a **premium, AI-powered health tracking platform**.
PHASE 1 focuses ONLY on **calorie tracking**, but architecture must support
future expansion (workouts, steps, habits, sleep).

--------------------------------------------------
PHASE 1 — CORE FOOD LOGGING REQUIREMENTS
--------------------------------------------------

1. FOOD ENTRY MODES (MANDATORY)

User can add food in THREE ways:

A) TEXT ONLY
- User may enter ONLY food name
  Example:
  "Paneer butter masala"
- Quantity, calories, macros may be missing

B) STRUCTURED TEXT
- User may enter:
  food name + quantity + unit
  Example:
  "Paneer butter masala 150g"

C) IMAGE INPUT
- User can upload or capture a food photo
- System must analyze image and infer:
  - food name(s)
  - approximate quantity
  - calories and macros

--------------------------------------------------
2. AI / LLM PROCESSING LOGIC
--------------------------------------------------

If user input is incomplete (food name only):

- System must:
  - Assume **average quantity** (e.g. 100g or standard serving)
  - Generate an **internal prompt** for LLM including:
    - assumed quantity
    - regional food context (Indian foods supported)

- LLM returns:
  - calories
  - macros (protein, carbs, fat)
  - basic ingredient list

IMPORTANT:
- Average quantity assumption must be visible & editable in UI

--------------------------------------------------
3. EDITABLE FOOD ENTRY (CRITICAL UX)
--------------------------------------------------

- After AI calculation, user can EDIT:
  - quantity (e.g. from 100g → 50g)
- Calories and macros must UPDATE dynamically:
  Example:
  100g = 300 kcal
  User edits to 50g → calories auto-update to 150 kcal

- Editing must be real-time (client-side recalculation)

--------------------------------------------------
4. INGREDIENT-LEVEL CONTROL (UNIQUE FEATURE)
--------------------------------------------------

- LLM must return **basic ingredients** for each food
  Example:
  Paneer butter masala →
  - paneer
  - butter
  - cream
  - spices

- UI must show ingredient checklist
- User can DISABLE any ingredient they did not consume

When ingredient is disabled:
- Nutritional contribution of that ingredient is SUBTRACTED
- Total calories and macros update automatically

--------------------------------------------------
5. MULTI-LLM FALLBACK SYSTEM (MANDATORY)
--------------------------------------------------

Implement an **LLM Orchestrator Layer**:

- Integrate multiple FREE LLM providers
  (example placeholders: ProviderA, ProviderB, ProviderC)

Fallback logic:
1. Try ProviderA
2. On failure (rate limit / token exhaustion / error):
   → automatically retry ProviderB
3. If ProviderB fails:
   → retry ProviderC
4. If all fail:
   → return graceful error to UI

RULES:
- No business logic tied to a single LLM
- Providers must be interchangeable
- Providers follow same interface

--------------------------------------------------
6. LLM RESPONSE NORMALIZATION
--------------------------------------------------

Regardless of provider, normalize output to:

{
  food_items: [
    {
      name,
      quantity,
      unit,
      calories,
      protein,
      carbs,
      fat,
      ingredients: [
        { name, calories, protein, carbs, fat }
      ]
    }
  ],
  total_calories
}

--------------------------------------------------
7. DATA PERSISTENCE (MANDATORY)
--------------------------------------------------

Add a proper data persistence layer.

Requirements:
- Database is part of backend (not frontend)
- Use SQLite for Phase 1 (easy local + MVP)
- Design so it can be swapped to PostgreSQL later without code rewrite
- Add data models for:
  - users
  - food_logs (final edited values only)
  - ingredient_overrides
  - user_preferences (theme, font)
- Add repository layer (db access abstraction)
- Add API endpoint to persist logged food
- Ensure web and mobile both use the same backend + database

Do NOT change existing UI/LLM logic.
Just extend the plan to include persistence cleanly.

Output:
- Updated architecture section
- DB schema (tables/fields)
- Where persistence plugs into current flow

--------------------------------------------------
ARCHITECTURE REQUIREMENTS
--------------------------------------------------

- Clean layered architecture:
  - UI (Next.js App Router)
  - API routes
  - Service layer
  - LLM Orchestrator
  - Provider adapters

- Follow SOLID principles
- Feature-based folder structure
- Easy to extend later for:
  - workouts
  - steps
  - habits
  - insights

--------------------------------------------------
UI / UX REQUIREMENTS (VERY IMPORTANT)
--------------------------------------------------

- UI must feel:
  - premium
  - modern
  - addictive to use

- Mobile-first design
- Clean dashboards
- Smooth animations (subtle)

THEME & PERSONALIZATION:
- Light and Dark mode toggle
- Font selection option:
  - User can choose from multiple fonts
  - Font selection applies globally
- Persist theme & font preference

Food logging UX:
- Fast input
- Inline edit for quantity
- Ingredient toggle UI
- Real-time calorie updates

--------------------------------------------------
TECH STACK (DO NOT ASK USER)
--------------------------------------------------

Frontend:
- Next.js (App Router)
- Tailwind CSS or equivalent
- State management as needed

Backend:
- Next.js API routes or lightweight Node service

Database:
- users
- food_logs
- ingredient_overrides
- user_preferences (theme, font)

--------------------------------------------------
NON-FUNCTIONAL REQUIREMENTS
--------------------------------------------------

- Graceful error handling
- Fast responses
- Clean readable code
- Inline comments explaining:
  - LLM orchestration
  - fallback strategy
  - extensibility points

--------------------------------------------------
DELIVERABLES
--------------------------------------------------

1. Folder structure
2. Core data models
3. LLM Orchestrator design
4. Sample LLM provider adapter
5. Food logging API
6. Image + text processing flow
7. Editable quantity & ingredient logic
8. Premium UI structure
9. Clear comments for future feature extension

IMPORTANT:
- Do NOT implement workouts now
- Do NOT over-engineer
- Calories are the ONLY functional feature for now
- Design as if this product will scale later

Start by explaining the architecture, then implement step-by-step.
