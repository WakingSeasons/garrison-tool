"use strict";

(() => {
  const mobile = window.matchMedia('(max-width: 760px), (max-width: 1000px) and (pointer: coarse)');
  const header = document.querySelector('.site-header');
  const search = document.getElementById('header-any-search');
  const searchToggle = document.getElementById('mobile-search-toggle');
  const sectionToggle = document.getElementById('mobile-menu-toggle');
  const rosterToggle = document.getElementById('mobile-roster-toggle');
  const floating = document.getElementById('mobile-scroll-tools');
  const tools = document.getElementById('mobile-tools-dialog');
  const toolsSearch = document.getElementById('mobile-tools-search');
  const toolsRoster = document.getElementById('mobile-tools-roster');
  const rosterDialog = document.getElementById('mobile-roster-dialog');
  const roster = document.getElementById('roster-panel');
  const navigation = document.getElementById('encyclopedia-navigation');
  const actions = document.getElementById('header-actions');
  const movable = [
    [navigation, document.getElementById('mobile-tools-navigation')],
    [actions, document.getElementById('mobile-tools-actions')],
    [roster, rosterDialog],
  ].map(([element, destination]) => ({ element, destination, parent: element.parentNode, next: element.nextSibling }));
  const folds = document.querySelectorAll('[data-mobile-fold]');
  let returnFromTools;
  let returnFromRoster;
  let previousY = 0;
  let turnY = 0;
  let direction = 0;
  let frame = 0;

  function showSearch(open) {
    header.classList.toggle('mobile-search-open', open);
    searchToggle.setAttribute('aria-expanded', String(open));
  }

  function resetFloating() {
    previousY = turnY = Math.max(0, window.scrollY);
    direction = 0;
    floating.hidden = true;
  }

  function atTop() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    resetFloating();
  }

  function updateFloating() {
    frame = 0;
    if (!mobile.matches) return;
    const y = Math.max(0, window.scrollY);
    if (y <= Math.max(100, header.offsetHeight)
      || document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')
      || document.querySelector('dialog[open]')) {
      resetFloating();
      return;
    }
    const nextDirection = Math.sign(y - previousY);
    if (!nextDirection) return;
    if (nextDirection !== direction) {
      direction = nextDirection;
      turnY = previousY;
    }
    previousY = y;
    if (direction > 0) floating.hidden = true;
    else if (turnY - y >= 24) floating.hidden = false;
  }

  function restoreFocus(button) {
    if (!mobile.matches || !button) return;
    if (button === floating && window.scrollY > Math.max(100, header.offsetHeight)) floating.hidden = false;
    button.focus({ preventScroll: true });
  }

  function startSearch() {
    if (search.disabled) return;
    returnFromTools = null;
    if (tools.open) tools.close();
    showSearch(true);
    atTop();
    search.focus({ preventScroll: true });
  }

  function openTools(trigger) {
    returnFromTools = trigger;
    tools.showModal();
  }

  function openRoster(trigger) {
    returnFromRoster = trigger;
    rosterDialog.scrollTop = 0;
    rosterDialog.showModal();
  }

  sectionToggle.addEventListener('click', () => openTools(sectionToggle));
  floating.addEventListener('click', () => openTools(floating));
  searchToggle.addEventListener('click', () => {
    if (header.classList.contains('mobile-search-open')) showSearch(false);
    else startSearch();
  });
  toolsSearch.addEventListener('click', startSearch);
  rosterToggle.addEventListener('click', () => openRoster(rosterToggle));
  toolsRoster.addEventListener('click', () => {
    const trigger = returnFromTools;
    returnFromTools = null;
    tools.close();
    openRoster(trigger);
  });
  tools.addEventListener('close', () => {
    restoreFocus(returnFromTools);
    returnFromTools = null;
  });
  rosterDialog.addEventListener('close', () => {
    restoreFocus(returnFromRoster);
    returnFromRoster = null;
  });
  tools.addEventListener('click', event => {
    if (event.target.closest('#header-actions button, #header-actions a')) {
      tools.close();
    }
  }, true);

  // Mobile drawers are only needed on demand. Reuse the original DOM so IDs,
  // delegated handlers and desktop preferences stay shared with desktop.
  function syncLayout() {
    returnFromTools = returnFromRoster = null;
    if (tools.open) tools.close();
    if (rosterDialog.open) rosterDialog.close();
    for (const { element, destination, parent, next } of movable) {
      if (mobile.matches) destination.append(element);
      else if (element.parentNode !== parent) parent.insertBefore(element, next);
    }
    for (const fold of folds) fold.open = !mobile.matches;
    showSearch(false);
    resetFloating();
  }

  mobile.addEventListener('change', syncLayout);
  window.addEventListener('scroll', () => {
    if (mobile.matches && !frame) frame = requestAnimationFrame(updateFloating);
  }, { passive: true });
  document.addEventListener('focusin', event => {
    if (mobile.matches && event.target.matches('input, textarea, select, [contenteditable="true"]')) resetFloating();
  });
  window.visualViewport?.addEventListener('resize', () => {
    if (mobile.matches && window.visualViewport.height < window.innerHeight * 0.8) resetFloating();
  });

  window.GARRISON_MOBILE = {
    setSearchAvailable(available) {
      searchToggle.hidden = toolsSearch.hidden = !available;
      if (!available) showSearch(false);
    },
    setRosterCount(text) {
      for (const item of document.querySelectorAll('[data-mobile-roster-count]')) item.textContent = text;
    },
    selectSection() {
      returnFromTools = null;
      if (tools.open) tools.close();
      for (const fold of folds) fold.open = false;
      document.getElementById('toast').hidden = true;
      showSearch(false);
      sectionToggle.focus({ preventScroll: true });
      atTop();
    },
    closeRosterForNavigation() {
      returnFromRoster = null;
      returnFromTools = null;
      if (tools.open) tools.close();
      if (rosterDialog.open) rosterDialog.close();
      resetFloating();
    },
  };
  syncLayout();
})();
