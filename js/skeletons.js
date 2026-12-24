/* ==========================================================================
   AgriConnect — Reusable Skeleton Loaders & State Views
   ========================================================================== */
(function (global) {
  'use strict';

  function cropCardsSkeleton(count = 6) {
    return Array.from({ length: count }).map(() => `
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="agri-card crop-card crop-card-skeleton" aria-hidden="true">
          <div class="skeleton w-100 h-100" style="border-radius: 0;"></div>
          <div class="crop-card-body">
            <div class="d-flex justify-content-between mb-1">
              <div class="skeleton skeleton-pill" style="width: 72px; height: 14px; opacity: 0.55;"></div>
              <div class="skeleton skeleton-line mb-0" style="width: 58px; height: 12px; opacity: 0.55;"></div>
            </div>
            <div class="skeleton skeleton-line-lg mb-1" style="width: 56%; height: 18px; opacity: 0.65;"></div>
            <div class="skeleton skeleton-line mb-2" style="width: 88%; height: 12px; opacity: 0.5;"></div>
            <div class="crop-card-footer pt-2">
              <div class="skeleton skeleton-line mb-0" style="width: 68px; height: 14px; opacity: 0.6;"></div>
              <div class="skeleton skeleton-btn" style="width: 96px; height: 28px; opacity: 0.65;"></div>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  function schemeCardsSkeleton(count = 4) {
    return Array.from({ length: count }).map(() => `
      <div class="col-12 col-md-6">
        <div class="agri-card p-4" aria-hidden="true">
          <div class="d-flex justify-content-between mb-3">
            <div class="skeleton skeleton-pill" style="width: 110px;"></div>
            <div class="skeleton skeleton-pill" style="width: 78px;"></div>
          </div>
          <div class="skeleton skeleton-line-lg" style="width: 76%;"></div>
          <div class="skeleton skeleton-line" style="width: 100%;"></div>
          <div class="skeleton skeleton-line" style="width: 88%;"></div>
          <div class="d-flex gap-2 mt-3">
            <div class="skeleton skeleton-btn" style="width: 130px;"></div>
            <div class="skeleton skeleton-btn" style="width: 90px;"></div>
          </div>
        </div>
      </div>
    `).join('');
  }

  function weatherSkeleton() {
    return `
      <div class="row g-4" aria-hidden="true">
        <div class="col-12 col-lg-7">
          <div class="skeleton" style="height: 250px; border-radius: 22px;"></div>
        </div>
        <div class="col-12 col-lg-5">
          <div class="row g-3">
            ${Array.from({ length: 4 }).map(() => `
              <div class="col-6"><div class="skeleton" style="height: 117px; border-radius: 16px;"></div></div>
            `).join('')}
          </div>
        </div>
      </div>
      <div class="row g-3 mt-2" aria-hidden="true">
        ${Array.from({ length: 7 }).map(() => `
          <div class="col-6 col-sm-4 col-lg"><div class="skeleton" style="height: 120px; border-radius: 16px;"></div></div>
        `).join('')}
      </div>
    `;
  }

  function tableSkeleton(rows = 6, cols = 6) {
    return `
      <div class="agri-table-wrap p-3" aria-hidden="true">
        ${Array.from({ length: rows }).map(() => `
          <div class="d-flex gap-3 py-2 border-bottom border-agri">
            ${Array.from({ length: cols }).map(() => `<div class="skeleton skeleton-line flex-fill mb-0"></div>`).join('')}
          </div>
        `).join('')}
      </div>
    `;
  }

  function detailSkeleton() {
    return `
      <div class="row g-4" aria-hidden="true">
        <div class="col-12 col-lg-5"><div class="skeleton" style="height: 360px; border-radius: 22px;"></div></div>
        <div class="col-12 col-lg-7">
          <div class="skeleton skeleton-pill mb-3"></div>
          <div class="skeleton skeleton-line-lg" style="width: 60%; height: 34px;"></div>
          <div class="skeleton skeleton-line" style="width: 100%;"></div>
          <div class="skeleton skeleton-line" style="width: 92%;"></div>
          <div class="row g-3 mt-3">
            ${Array.from({ length: 4 }).map(() => `<div class="col-6"><div class="skeleton" style="height: 82px; border-radius: 12px;"></div></div>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function errorState(message, retryFnId) {
    const t = global.AgriLang ? global.AgriLang.t : (k, f) => f || k;
    const esc = global.AgriUtils.escapeHtml;
    return `
      <div class="state-box state-box-error" role="alert">
        <div class="state-icon"><i class="bi bi-exclamation-triangle-fill"></i></div>
        <h3 class="h5 mb-2">${esc(t('common.errorTitle', 'Unable to load data'))}</h3>
        <p class="mb-3 mx-auto" style="max-width: 460px;">${esc(message || t('common.errorDesc', 'Please try again.'))}</p>
        <button type="button" class="btn btn-agri-primary" ${retryFnId ? `data-retry-id="${esc(retryFnId)}"` : ''}>
          <i class="bi bi-arrow-clockwise"></i>
          <span>${esc(t('common.retry', 'Try Again'))}</span>
        </button>
      </div>
    `;
  }

  function emptyState(titleKey, descKey, resetBtnId) {
    const t = global.AgriLang ? global.AgriLang.t : (k, f) => f || k;
    const esc = global.AgriUtils.escapeHtml;
    return `
      <div class="state-box" role="status">
        <div class="state-icon"><i class="bi bi-search"></i></div>
        <h3 class="h5 mb-2">${esc(t(titleKey || 'common.emptyTitle'))}</h3>
        <p class="mb-3 mx-auto" style="max-width: 440px;">${esc(t(descKey || 'common.emptyDesc'))}</p>
        ${resetBtnId ? `<button type="button" class="btn btn-agri-outline" id="${esc(resetBtnId)}"><i class="bi bi-arrow-counterclockwise"></i> ${esc(t('common.resetFilters'))}</button>` : ''}
      </div>
    `;
  }

  global.AgriSkeletons = {
    cropCardsSkeleton,
    schemeCardsSkeleton,
    weatherSkeleton,
    tableSkeleton,
    detailSkeleton,
    errorState,
    emptyState
  };
})(window);
