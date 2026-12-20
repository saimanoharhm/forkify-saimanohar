import View from './View.js';
import icons from 'url:../../img/icons.svg';

class PaginationView extends View {
  _parentElement = document.querySelector('.pagination');

  addHandlerClick(handler) {
    this._parentElement.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn--inline');
      if (!btn) return;
      handler(+btn.dataset.goto);
    });
  }

  _generateMarkup() {
    const { page, results, resultsPerPage } = this._data;
    const numPages = Math.ceil(results.length / resultsPerPage);
    if (numPages <= 1) return `<span class="pagination__pages">Page 1 of 1</span>`;
    return `
      ${page > 1 ? `<button data-goto="${page - 1}" class="btn--inline pagination__btn--prev"><svg><use href="${icons}#icon-arrow-left"></use></svg><span>Previous</span></button>` : '<span></span>'}
      <span class="pagination__pages">Page <strong>${page}</strong> of <strong>${numPages}</strong></span>
      ${page < numPages ? `<button data-goto="${page + 1}" class="btn--inline pagination__btn--next"><span>Next</span><svg><use href="${icons}#icon-arrow-right"></use></svg></button>` : '<span></span>'}
    `;
  }
}
export default new PaginationView();
