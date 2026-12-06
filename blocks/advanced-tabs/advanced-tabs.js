import { getConfig } from '../../scripts/ak.js';

const { log } = getConfig();

let instance = 0;

const toHash = (text) => text.trim().replace(/\s+/g, '-');

function selectTab(buttons, tabPanels, idx) {
  for (const [i, button] of buttons.entries()) {
    const selected = i === idx;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-selected', selected);
    button.tabIndex = selected ? 0 : -1;
    tabPanels[i]?.classList.toggle('is-visible', selected);
  }
}

function getTabList(tabs, tabPanels, id) {
  const tabList = document.createElement('div');
  tabList.className = 'tab-list';
  tabList.role = 'tablist';

  const buttons = [...tabs.querySelectorAll('li')].map((tab, idx) => {
    const btn = document.createElement('button');
    btn.role = 'tab';
    btn.id = `tab-${id}-${idx + 1}`;
    btn.setAttribute('aria-controls', `tabpanel-${id}-${idx + 1}`);
    btn.textContent = tab.textContent;
    return btn;
  });
  tabList.append(...buttons);

  // The open tab is in the address (#Tab-Name), so it can be linked to
  const open = (idx) => {
    selectTab(buttons, tabPanels, idx);
    window.history.replaceState(null, '', `#${toHash(buttons[idx].textContent)}`);
  };
  const fromHash = () => {
    const hash = decodeURIComponent(window.location.hash.slice(1)).toLowerCase();
    const idx = buttons.findIndex((btn) => toHash(btn.textContent).toLowerCase() === hash);
    if (idx >= 0) selectTab(buttons, tabPanels, idx);
  };

  for (const [idx, btn] of buttons.entries()) btn.addEventListener('click', () => open(idx));

  tabList.addEventListener('keydown', (e) => {
    const current = buttons.indexOf(document.activeElement);
    const last = buttons.length - 1;
    const next = {
      ArrowRight: current === last ? 0 : current + 1,
      ArrowLeft: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    open(next);
    buttons[next].focus();
  });

  selectTab(buttons, tabPanels, 0);
  fromHash();
  window.addEventListener('hashchange', fromHash);

  return tabList;
}

export default function init(el) {
  const tabs = el.querySelector('ul');
  if (!tabs) {
    log('Please add an unordered list to the advanced tabs block.');
    return;
  }

  // Find the top most parent where all tab sections live
  const parent = el.closest('.fragment-content, main');

  // Forefully hide parent because sections may not be loaded yet
  parent.style = 'display: none;';

  // Find the section that contains the actual block
  const currSection = el.closest('.section');

  instance += 1;

  // Every other section is a panel, numbered to match its tab
  const tabPanels = [...parent.querySelectorAll(':scope > .section')]
    .filter((section) => section !== currSection);
  for (const [idx, section] of tabPanels.entries()) {
    section.id = `tabpanel-${instance}-${idx + 1}`;
    section.role = 'tabpanel';
    section.setAttribute('aria-labelledby', `tab-${instance}-${idx + 1}`);
  }

  const tabList = getTabList(tabs, tabPanels, instance);

  tabs.remove();
  el.append(tabList, ...tabPanels);
  parent.removeAttribute('style');
}
