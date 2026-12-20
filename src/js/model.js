import { async } from 'regenerator-runtime';
import { API_URL, RES_PER_PAGE, KEY } from './config.js';
// import { getJSON, sendJSON } from './helpers.js';
import { AJAX } from './helpers.js';

export const state = {
  recipe: {},
  search: {
    query: '',
    results: [],
    page: 1,
    resultsPerPage: RES_PER_PAGE,
    sort: 'default',
  },
  bookmarks: [],
  shoppingList: JSON.parse(localStorage.getItem('shoppingList') || '[]'),
  mealPlan: JSON.parse(localStorage.getItem('mealPlan') || '{}'),
};

const createRecipeObject = function (data) {
  const { recipe } = data.data;
  return {
    id: recipe.id,
    title: recipe.title,
    publisher: recipe.publisher,
    sourceUrl: recipe.source_url,
    image: recipe.image_url,
    servings: recipe.servings,
    cookingTime: recipe.cooking_time,
    ingredients: recipe.ingredients,
    ...(recipe.key && { key: recipe.key }),
  };
};

export const loadRecipe = async function (id) {
  try {
    const data = await AJAX(`${API_URL}${id}?key=${KEY}`);
    state.recipe = createRecipeObject(data);

    if (state.bookmarks.some(bookmark => bookmark.id === id))
      state.recipe.bookmarked = true;
    else state.recipe.bookmarked = false;

    console.log(state.recipe);
  } catch (err) {
    // Temp error handling
    console.error(`${err} 💥💥💥💥`);
    throw err;
  }
};

export const loadSearchResults = async function (query) {
  try {
    state.search.query = query;

    const data = await AJAX(`${API_URL}?search=${query}&key=${KEY}`);
    console.log(data);

    state.search.results = data.data.recipes.map(rec => {
      return {
        id: rec.id,
        title: rec.title,
        publisher: rec.publisher,
        image: rec.image_url,
        ...(rec.key && { key: rec.key }),
        cookingTime: rec.cooking_time,
        ingredientsCount: rec.ingredients_count,
      };
    });
    state.search.page = 1;
    state.search.sort = 'default';
  } catch (err) {
    console.error(`${err} 💥💥💥💥`);
    throw err;
  }
};

export const sortSearchResults = async function (sort) {
  state.search.sort = sort;
  if (sort !== 'default') {
    // Search results do not consistently include duration/ingredient metadata.
    // Fetch and cache each recipe's detail only when the user requests sorting.
    await Promise.all(state.search.results.map(async result => {
      if (Number.isFinite(result.cookingTime) && Number.isFinite(result.ingredientsCount)) return;
      try {
        const data = await AJAX(`${API_URL}${result.id}?key=${KEY}`);
        const recipe = data.data.recipe;
        result.cookingTime = recipe.cooking_time;
        result.ingredientsCount = recipe.ingredients.length;
      } catch (err) {
        result.cookingTime ??= Infinity;
        result.ingredientsCount ??= Infinity;
      }
    }));
  }
  const sorters = {
    'duration-asc': (a, b) => a.cookingTime - b.cookingTime,
    'duration-desc': (a, b) => b.cookingTime - a.cookingTime,
    'ingredients-asc': (a, b) => a.ingredientsCount - b.ingredientsCount,
    'ingredients-desc': (a, b) => b.ingredientsCount - a.ingredientsCount,
  };
  if (sorters[sort]) state.search.results.sort(sorters[sort]);
  state.search.page = 1;
};

const persistShopping = () => localStorage.setItem('shoppingList', JSON.stringify(state.shoppingList));
export const addIngredientsToShoppingList = recipe => {
  recipe.ingredients.forEach(ing => {
    const label = [ing.quantity, ing.unit, ing.description].filter(Boolean).join(' ').trim();
    const existing = state.shoppingList.find(item => item.label.toLowerCase() === label.toLowerCase());
    if (existing) existing.checked = false;
    else state.shoppingList.push({ id: `${Date.now()}-${Math.random()}`, label, checked: false });
  });
  persistShopping();
};
export const toggleShoppingItem = id => {
  const item = state.shoppingList.find(item => item.id === id);
  if (item) item.checked = !item.checked;
  persistShopping();
};
export const removeShoppingItem = id => {
  state.shoppingList = state.shoppingList.filter(item => item.id !== id);
  persistShopping();
};
export const clearShoppingList = () => { state.shoppingList = []; persistShopping(); };

export const assignMeal = (date, recipe) => {
  state.mealPlan[date] = { id: recipe.id, title: recipe.title };
  localStorage.setItem('mealPlan', JSON.stringify(state.mealPlan));
};
export const removeMeal = date => {
  delete state.mealPlan[date];
  localStorage.setItem('mealPlan', JSON.stringify(state.mealPlan));
};

export const getSearchResultsPage = function (page = state.search.page) {
  state.search.page = page;

  const start = (page - 1) * state.search.resultsPerPage; // 0
  const end = page * state.search.resultsPerPage; // 9

  return state.search.results.slice(start, end);
};

export const updateServings = function (newServings) {
  state.recipe.ingredients.forEach(ing => {
    ing.quantity = (ing.quantity * newServings) / state.recipe.servings;
    // newQt = oldQt * newServings / oldServings // 2 * 8 / 4 = 4
  });

  state.recipe.servings = newServings;
};

const persistBookmarks = function () {
  localStorage.setItem('bookmarks', JSON.stringify(state.bookmarks));
};

export const addBookmark = function (recipe) {
  // Add bookmark
  state.bookmarks.push(recipe);

  // Mark current recipe as bookmarked
  if (recipe.id === state.recipe.id) state.recipe.bookmarked = true;

  persistBookmarks();
};

export const deleteBookmark = function (id) {
  // Delete bookmark
  const index = state.bookmarks.findIndex(el => el.id === id);
  state.bookmarks.splice(index, 1);

  // Mark current recipe as NOT bookmarked
  if (id === state.recipe.id) state.recipe.bookmarked = false;

  persistBookmarks();
};

const init = function () {
  const storage = localStorage.getItem('bookmarks');
  if (storage) state.bookmarks = JSON.parse(storage);
};
init();

const clearBookmarks = function () {
  localStorage.clear('bookmarks');
};
// clearBookmarks();

export const uploadRecipe = async function (newRecipe) {
  try {
    const ingredients = Object.entries(newRecipe)
      .filter(entry => entry[0].startsWith('ingredient') && entry[1] !== '')
      .map(ing => {
        const ingArr = ing[1].split(',').map(el => el.trim());

        if (ingArr.length !== 3)
          throw new Error(
            'Wrong ingredient fromat! Please use the correct format :)',
          );

        const [quantity, unit, description] = ingArr;

        return { quantity: quantity ? +quantity : null, unit, description };
      });

    const recipe = {
      title: newRecipe.title,
      source_url: newRecipe.sourceUrl,
      image_url: newRecipe.image,
      publisher: newRecipe.publisher,
      cooking_time: +newRecipe.cookingTime,
      servings: +newRecipe.servings,
      ingredients,
    };

    console.log('New recipe form data:', newRecipe);
    console.log('Converted recipe data:', recipe);

    const data = await AJAX(`${API_URL}?key=${KEY}`, recipe);

    // const data = await AJAX(`${API_URL}?key=${KEY}`, recipe);
    state.recipe = createRecipeObject(data);
    addBookmark(state.recipe);
  } catch (err) {
    throw err;
  }
};
