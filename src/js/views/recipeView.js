import View from './View';
// import icons from '../img/icons.svg'; // Parcel 1
import icons from 'url:../../img/icons.svg'; // Parcel 2
import Fraction from 'fraction.js';

class RecipeView extends View {
  _parentElement = document.querySelector('.recipe');
  _errorMessage = 'We could not find that recipe. Please try another one!';
  _message = '';

  addHandlerRender(handler) {
    ['hashchange', 'load'].forEach(ev => window.addEventListener(ev, handler));
  }

  addHandlerUpdateServings(handler) {
    this._parentElement.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn--update-servings');
      if (!btn) return;
      const { updateTo } = btn.dataset;
      if (+updateTo > 0) handler(+updateTo);
    });
  }

  addHandlerAddToShopping(handler) {
    this._parentElement.addEventListener('click', e => {
      if (e.target.closest('.btn--shopping')) handler();
      if (e.target.closest('.btn--print')) window.print();
      if (e.target.closest('.btn--copy-ingredients')) {
        const text = this._data.ingredients.map(i => [i.quantity, i.unit, i.description].filter(Boolean).join(' ')).join('\n');
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(text).then(() => {
            const status = this._parentElement.querySelector('.recipe__copy-status');
            if (status) status.textContent = 'Ingredients copied!';
          }).catch(() => alert('Clipboard access is unavailable in this browser.'));
        } else alert('Clipboard access is unavailable in this browser.');
      }
      if (e.target.closest('.btn--meal-plan')) {
        const date = this._parentElement.querySelector('.meal-plan-date')?.value;
        if (date) this._onAssignMeal?.(date);
      }
      if (e.target.closest('.btn--nutrition')) handler('nutrition');
    });
  }

  addHandlerAssignMeal(handler) { this._onAssignMeal = handler; }

  addHandlerAddBookmark(handler) {
    this._parentElement.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn--bookmark');
      if (!btn) return;
      handler();
    });
  }

  _generateMarkup() {
    console.log(this._data.ingredients.map(ing => ing.quantity));
    console.log(
      this._data.ingredients.map(ing =>
        new Fraction(ing.quantity).toFraction(true).toString(),
      ),
    );
    return `
        <figure class="recipe__fig">
          <img src="${this._data.image}" alt="${this._data.title}" class="recipe__img" />
          <h1 class="recipe__title">
            <span>${this._data.title}</span>
          </h1>
        </figure>

        <div class="recipe__details">
          <div class="recipe__info">
            <svg class="recipe__info-icon">
              <use href="${icons}#icon-clock"></use>
            </svg>
            <span class="recipe__info-data recipe__info-data--minutes">${this._data.cookingTime}</span>
            <span class="recipe__info-text">minutes</span>
          </div>
          <div class="recipe__info">
            <svg class="recipe__info-icon">
              <use href="${icons}#icon-users"></use>
            </svg>
            <span class="recipe__info-data recipe__info-data--people">${this._data.servings}</span>
            <span class="recipe__info-text">servings</span>

            <div class="recipe__info-buttons">
              <button class="btn--tiny btn--update-servings" data-update-to = "${this._data.servings - 1}">
                <svg>
                  <use href="${icons}#icon-minus-circle"></use>
                </svg>
              </button>
              <button class="btn--tiny btn--update-servings" data-update-to = "${this._data.servings + 1}">
                <svg>
                  <use href="${icons}#icon-plus-circle"></use>
                </svg>
              </button>
            </div>
          </div>

          <div class="recipe__user-generated ${this._data.key ? '' : 'hidden'}">
            <svg>
              <use href="${icons}#icon-user"></use>
            </svg>
          </div>
          <button class="btn--round btn--bookmark">
            <svg>
              <use href="${icons}#icon-bookmark${this._data.bookmarked ? '-fill' : ''}"></use>
            </svg>
          </button>
        </div>

        <div class="recipe__actions">
          <button class="feature-button btn--shopping" type="button">＋ Add ingredients to shopping list</button>
          <button class="feature-button btn--copy-ingredients" type="button">Copy ingredients</button>
          <button class="feature-button btn--print" type="button">Print recipe</button>
          <label class="meal-plan-label">Plan for <input class="meal-plan-date" type="date" min="${new Date().toISOString().slice(0,10)}" max="${new Date(Date.now()+6*86400000).toISOString().slice(0,10)}"></label>
          <button class="feature-button btn--meal-plan" type="button">Add to meal plan</button>
          <button class="feature-button btn--nutrition" type="button">Calculate nutrition</button>
          <p class="recipe__copy-status" aria-live="polite"></p>
        </div>
        <div class="recipe__nutrition" aria-live="polite"></div>

        <div class="recipe__ingredients">
          <h2 class="heading--2">Recipe ingredients</h2>
          <ul class="recipe__ingredient-list">
            ${this._data.ingredients.map(this._generateMarkupIngredient).join('')}


          </ul>
        </div>

        <div class="recipe__directions">
          <h2 class="heading--2">How to cook it</h2>
          <p class="recipe__directions-text">
            This recipe was carefully designed and tested by
            <span class="recipe__publisher">${this._data.publisher}</span>. Please check out
            directions at their website.
          </p>
          <a
            class="btn--small recipe__btn"
            href="${this._data.sourceUrl}"
            target="_blank"
          >
            <span>Directions</span>
            <svg class="search__icon">
              <use href="${icons}#icon-arrow-right"></use>
            </svg>
          </a>
        </div>
    `;
  }

  _generateMarkupIngredient(ing) {
    return `
      <li class="recipe__ingredient">
        <svg class="recipe__icon">
          <use href="${icons}#icon-check"></use>
        </svg>
        <div class="recipe__quantity">${
          ing.quantity
            ? new Fraction(ing.quantity).toFraction(true).toString()
            : ''
        }</div>
        <div class="recipe__description">
          <span class="recipe__unit">${ing.unit}</span>
          ${ing.description}
        </div>
      </li>
    `;
  }
}

export default new RecipeView();
