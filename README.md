# Forkify Enhanced

A modern, responsive recipe search and meal-planning web application built with vanilla JavaScript (ES6+), SCSS, and Parcel. Forkify lets you search over 1,000,000 recipes, scale servings dynamically, manage a persistent shopping list, plan meals for the next 7 days, and optionally estimate recipe nutrition.

## Features

- **Recipe Search & Pagination** — Search recipes from the Forkify API with `Page X of Y` pagination controls.
- **Search Sorting** — Sort search results by relevance, cooking duration (shortest/longest), or ingredient count (fewest/most). Recipe metadata is fetched and cached when sorting is selected.
- **Dynamic Servings** — Increase or decrease servings to automatically recalculate ingredient quantities using `fraction.js`.
- **Bookmarks** — Save and revisit favorite recipes via a touch-friendly dropdown menu (supports both hover on desktop and tap/focus on mobile and tablet).
- **Persistent Shopping List** — Add all ingredients from any recipe, check off items, remove individual items, copy the full list, or clear it. Saved in `localStorage`.
- **7-Day Meal Planner** — Assign recipes to any of the next seven days and remove planned meals directly from the calendar strip. Saved in `localStorage`.
- **Optional Nutrition Estimates** — Provide a Spoonacular API key to calculate estimated whole-recipe calories, protein, carbohydrates, and fat.
- **Custom Recipe Upload** — Add your own recipes through a modal form with validation.
- **Copy & Print Support** — Copy a recipe's ingredients to the clipboard or print a clean, print-friendly recipe view.
- **Responsive Editorial UI** — Redesigned with a warm terracotta (`#C8522E`) and garden sage (`#2D5A43`) palette, `Playfair Display` and `Plus Jakarta Sans` typography, and layouts tailored for desktop, tablet, and mobile.

## Tech Stack

- **HTML5 & SCSS** — CSS Grid, Flexbox, responsive breakpoints, and custom design tokens
- **JavaScript (ES6+)** — MVC architecture (`model.js`, `controller.js`, and modular views)
- **Bundler** — [Parcel](https://parceljs.org/) (`@parcel/transformer-sass`)
- **Libraries** — `fraction.js`, `core-js`, `regenerator-runtime`

## Getting Started

### Prerequisites

- Node.js (v16+ recommended)
- npm

### Installation & Local Development

1. Clone the repository:
   ```bash
   git clone [https://github.com/](https://github.com/)saimanoharhm/forkify-saimanohar.git
   cd forkify-saimanohar
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm start
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Optional: Spoonacular Nutrition API Setup

The core app works without an API key. To enable nutrition estimates:

1. Create an API key on [Spoonacular](https://spoonacular.com/food-api).
2. Paste your key into the **Spoonacular API key (optional)** field at the top of the app and click **Save key**.
3. Open any recipe and click **Calculate nutrition**.

> **Note:** The key is stored in your browser's `localStorage` and sent directly from the client to Spoonacular. For a public production deployment, proxy requests through a backend and keep the API key in a server-side environment variable.

## Project Structure

```text
├── index.html
├── package.json
├── FEATURES.md
└── src/
    ├── img/          # Logo, favicon, and SVG icon sprite
    ├── js/
    │   ├── config.js
    │   ├── controller.js
    │   ├── helpers.js
    │   ├── model.js
    │   └── views/    # Modular view classes (recipe, search, results, pagination, bookmarks, preview, addRecipe)
    └── sass/         # Modular SCSS partials (_base, _components, _header, _preview, _searchResults, _recipe, _features, _upload, main)
```

## Author

- **Annam Sai Manohar** — [LinkedIn](https://www.linkedin.com/in/annamsai/)

## License

ISC
