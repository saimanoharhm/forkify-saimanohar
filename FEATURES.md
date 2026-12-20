# Forkify enhancements

## Added features

1. **Pagination count** — pagination now shows `Page X of Y` between Previous and Next.
2. **Search sorting** — sort search results by cooking duration or ingredient count, ascending or descending. Recipe detail metadata is fetched and cached when a sort is selected because the search response may not include these fields.
3. **Shopping list** — add all ingredients from the open recipe, check off items, remove individual items, copy the list, or clear it. The list persists in browser local storage.
4. **7-day meal planner** — assign the open recipe to any of the next seven days. Planned meals persist in browser local storage and can be removed.
5. **Nutrition estimates** — optionally provide a Spoonacular API key, then select Calculate nutrition on a recipe. The app displays whole-recipe calories, protein, carbohydrates, and fat based on Spoonacular ingredient parsing.

## Additional features

- Copy a recipe's ingredient list.
- Print-friendly recipe layout.
- Shopping-list checkbox state and item count.

## Run locally

```bash
npm install
npm start
```

## Nutrition API setup

Create a Spoonacular API key and enter it in the optional API-key field at the top of the app, then press Save key. The key is stored in this browser's local storage and is sent directly from the browser to Spoonacular. For a public production deployment, proxy Spoonacular requests through a backend and keep the key in a server-side environment variable instead of exposing it in the browser.

Nutrition values are estimates and depend on Spoonacular's ingredient matching. The rest of the app works without a Spoonacular key.
