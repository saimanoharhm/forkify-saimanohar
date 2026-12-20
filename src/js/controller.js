import * as model from './model.js';
import { MODAL_CLOSE_SEC } from './config.js';
import recipeView from './views/recipeView.js';
import searchView from './views/searchView.js';
import resultsView from './views/resultsView.js';
import paginationView from './views/paginationView.js';
import bookmarksView from './views/bookmarksView.js';
import addRecipeView from './views/addRecipeView.js';

import 'core-js/stable';
import 'regenerator-runtime/runtime';
import { async } from 'regenerator-runtime';

const controlRecipes = async function () {
  try {
    const id = window.location.hash.slice(1);

    if (!id) return;
    recipeView.renderSpinner();

    // 0) Update results view to mark selected search result
    resultsView.update(model.getSearchResultsPage());

    // 1) Updating bookmarks view
    bookmarksView.update(model.state.bookmarks);

    // 2) Loading recipe
    await model.loadRecipe(id);

    // 3) Rendering recipe
    recipeView.render(model.state.recipe);
  } catch (err) {
    recipeView.renderError();
    console.error(err);
  }
};

const controlSearchResults = async function () {
  try {
    resultsView.renderSpinner();

    // 1) Get search query
    const query = searchView.getQuery();
    if (!query) return;

    // 2) Load search results
    await model.loadSearchResults(query);

    // 3) Render results
    resultsView.render(model.getSearchResultsPage());
    const sortControl = document.querySelector('#sort-recipes');
    if (sortControl) sortControl.value = 'default';

    // 4) Render initial pagination buttons
    paginationView.render(model.state.search);
  } catch (err) {
    console.log(err);
  }
};

const controlPagination = function (goToPage) {
  // 1) Render NEW results
  resultsView.render(model.getSearchResultsPage(goToPage));

  // 2) Render NEW pagination buttons
  paginationView.render(model.state.search);
};

const controlServings = function (newServings) {
  // Update the recipe servings (in state)
  model.updateServings(newServings);

  // Update the recipe view
  recipeView.update(model.state.recipe);
};

const controlAddBookmark = function () {
  // 1) Add/remove bookmark
  if (!model.state.recipe.bookmarked) model.addBookmark(model.state.recipe);
  else model.deleteBookmark(model.state.recipe.id);

  // 2) Update recipe view
  recipeView.update(model.state.recipe);

  // 3) Render bookmarks
  bookmarksView.render(model.state.bookmarks);
};

const controlBookmarks = function () {
  bookmarksView.render(model.state.bookmarks);
};

const controlAddRecipe = async function (newRecipe) {
  try {
    // Show loading spinner
    addRecipeView.renderSpinner();

    // Upload the new recipe data
    await model.uploadRecipe(newRecipe);
    console.log(model.state.recipe);

    // Render recipe
    recipeView.render(model.state.recipe);

    // Success message
    addRecipeView.renderMessage();

    // Render bookmark view
    bookmarksView.render(model.state.bookmarks);

    // Change ID in URL
    window.history.pushState(null, '', `#${model.state.recipe.id}`);

    // Close form window
    setTimeout(function () {
      addRecipeView.toggleWindow();
    }, MODAL_CLOSE_SEC * 1000);
  } catch (err) {
    console.error('💥', err);
    addRecipeView.renderError(err.message);
  }
};

const renderShoppingList = () => {
  const list = document.querySelector('#shopping-list');
  const count = document.querySelector('#shopping-count');
  if (!list || !count) return;
  count.textContent = model.state.shoppingList.length;
  list.innerHTML = model.state.shoppingList.length ? model.state.shoppingList.map(item => `
    <li class="shopping-list__item ${item.checked ? 'is-checked' : ''}">
      <label><input type="checkbox" data-shopping-check="${item.id}" ${item.checked ? 'checked' : ''}> ${item.label}</label>
      <button type="button" data-shopping-remove="${item.id}" aria-label="Remove ${item.label}">×</button>
    </li>`).join('') : '<li class="tool-empty">Add ingredients from a recipe.</li>';
};

const renderMealPlan = () => {
  const el = document.querySelector('#meal-planner');
  if (!el) return;
  el.innerHTML = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() + i);
    const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
    const meal = model.state.mealPlan[key];
    return `<div class="meal-day"><strong>${date.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</strong><span>${meal ? meal.title : 'No recipe planned'}</span>${meal ? `<button data-meal-remove="${key}" type="button">×</button>` : ''}</div>`;
  }).join('');
};

const controlAddToShopping = () => {
  model.addIngredientsToShoppingList(model.state.recipe);
  renderShoppingList();
};
const controlAssignMeal = date => {
  if (!date || !model.state.recipe.id) return;
  model.assignMeal(date, model.state.recipe);
  renderMealPlan();
};

const controlNutrition = async () => {
  const key = localStorage.getItem('spoonacularKey');
  const target = document.querySelector('.recipe__nutrition');
  if (!target) return;
  if (!key) { target.textContent = 'Add your Spoonacular API key in the top panel to calculate nutrition.'; return; }
  target.textContent = 'Calculating nutrition…';
  try {
    const response = await fetch(`https://api.spoonacular.com/recipes/parseIngredients?apiKey=${encodeURIComponent(key)}&includeNutrition=true`, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ ingredientList: model.state.recipe.ingredients.map(i => [i.quantity, i.unit, i.description].filter(Boolean).join(' ')).join('\n'), servings: String(model.state.recipe.servings) }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || `Spoonacular error (${response.status})`);
    const nutrients = data.flatMap(i => i.nutrition?.nutrients || []);
    const calories = nutrients.filter(n => n.name?.toLowerCase() === 'calories').reduce((sum,n) => sum + n.amount, 0);
    const protein = nutrients.filter(n => n.name?.toLowerCase() === 'protein').reduce((sum,n) => sum + n.amount, 0);
    const carbs = nutrients.filter(n => n.name?.toLowerCase() === 'carbohydrates').reduce((sum,n) => sum + n.amount, 0);
    const fat = nutrients.filter(n => n.name?.toLowerCase() === 'fat').reduce((sum,n) => sum + n.amount, 0);
    target.innerHTML = `<strong>Estimated nutrition · whole recipe</strong><span>${Math.round(calories)} kcal</span><span>Protein ${protein.toFixed(1)} g</span><span>Carbs ${carbs.toFixed(1)} g</span><span>Fat ${fat.toFixed(1)} g</span><small>Estimates depend on Spoonacular ingredient matching.</small>`;
  } catch (err) { target.textContent = `Nutrition unavailable: ${err.message}`; }
};

const setupFeatureControls = () => {
  const sort = document.querySelector('#sort-recipes');
  sort?.addEventListener('change', async () => {
    sort.disabled = true;
    try {
      await model.sortSearchResults(sort.value);
      resultsView.render(model.getSearchResultsPage(1));
      paginationView.render(model.state.search);
    } catch (err) { console.error(err); }
    finally { sort.disabled = false; }
  });
  const keyInput = document.querySelector('#spoonacular-key');
  if (keyInput) keyInput.value = localStorage.getItem('spoonacularKey') || '';
  document.querySelector('#save-api-key')?.addEventListener('click', () => {
    localStorage.setItem('spoonacularKey', keyInput.value.trim());
    document.querySelector('#nutrition-status').textContent = keyInput.value.trim() ? 'API key saved in this browser.' : 'API key cleared.';
  });
  document.querySelector('#shopping-list')?.addEventListener('change', e => {
    const id = e.target.dataset.shoppingCheck; if (id) { model.toggleShoppingItem(id); renderShoppingList(); }
  });
  document.querySelector('#shopping-list')?.addEventListener('click', e => {
    const id = e.target.dataset.shoppingRemove; if (id) { model.removeShoppingItem(id); renderShoppingList(); }
  });
  document.querySelector('#clear-shopping-list')?.addEventListener('click', () => { model.clearShoppingList(); renderShoppingList(); });
  document.querySelector('#copy-shopping-list')?.addEventListener('click', async () => {
    await navigator.clipboard?.writeText(model.state.shoppingList.map(i => `${i.checked ? '[x]' : '[ ]'} ${i.label}`).join('\n'));
    document.querySelector('#copy-shopping-list').textContent = 'Copied!';
  });
  document.querySelector('#meal-planner')?.addEventListener('click', e => {
    const date = e.target.dataset.mealRemove; if (date) { model.removeMeal(date); renderMealPlan(); }
  });
  renderShoppingList(); renderMealPlan();
};

const init = function () {
  bookmarksView.addHandlerRender(controlBookmarks);
  recipeView.addHandlerRender(controlRecipes);
  recipeView.addHandlerUpdateServings(controlServings);
  recipeView.addHandlerAddBookmark(controlAddBookmark);
  recipeView.addHandlerAddToShopping(action => action === 'nutrition' ? controlNutrition() : controlAddToShopping());
  recipeView.addHandlerAssignMeal(controlAssignMeal);
  searchView.addHandlerSearch(controlSearchResults);
  paginationView.addHandlerClick(controlPagination);
  addRecipeView.addHandlerUpload(controlAddRecipe);
  setupFeatureControls();
};
init();
