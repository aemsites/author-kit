import { expect } from '@esm-bundle/chai';
import { sendKeys } from '@web/test-runner-commands';
import init from '../../blocks/advanced-tabs/advanced-tabs.js';

const mounted = [];

function mount(names = ['Overview', 'Pricing Plans']) {
  const fragment = document.createElement('div');
  fragment.className = 'fragment-content';
  const list = names.length ? `<ul>${names.map((n) => `<li>${n}</li>`).join('')}</ul>` : '<p>No list</p>';
  fragment.innerHTML = `<div class="section"><div class="advanced-tabs">${list}</div></div>${
    names.map((n) => `<div class="section"><p>${n} panel</p></div>`).join('')}`;
  document.body.append(fragment);
  mounted.push(fragment);
  const el = fragment.querySelector('.advanced-tabs');
  init(el);
  return el;
}

const tabs = (el) => [...el.querySelectorAll('[role="tab"]')];

describe('advanced tabs', () => {
  afterEach(() => {
    mounted.splice(0).forEach((el) => el.remove());
    window.history.replaceState(null, '', window.location.pathname);
  });

  it('marks the selected tab and links each tab to its own panel', () => {
    const el = mount();
    const [first, second] = tabs(el);
    expect(first.getAttribute('aria-selected')).to.equal('true');
    expect(second.getAttribute('aria-selected')).to.equal('false');
    for (const tab of tabs(el)) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      expect(panel.getAttribute('aria-labelledby')).to.equal(tab.id);
    }
    expect(document.getElementById(second.getAttribute('aria-controls')).textContent)
      .to.equal('Pricing Plans panel');
  });

  it('gives each tabs block its own ids', () => {
    const ids = [...tabs(mount()), ...tabs(mount())].map((tab) => tab.id);
    expect(new Set(ids).size).to.equal(ids.length);
  });

  it('puts the open tab in the address', () => {
    const el = mount();
    tabs(el)[1].click();
    expect(window.location.hash).to.equal('#Pricing-Plans');
    expect(tabs(el)[1].getAttribute('aria-selected')).to.equal('true');
  });

  it('opens the tab named in the address', () => {
    window.history.replaceState(null, '', '#Pricing-Plans');
    const el = mount();
    expect(tabs(el)[1].classList.contains('is-active')).to.be.true;
  });

  it('moves between tabs with the arrow keys', async () => {
    const el = mount();
    tabs(el)[0].focus();
    await sendKeys({ press: 'ArrowRight' });
    expect(document.activeElement).to.equal(tabs(el)[1]);
    expect(tabs(el)[1].getAttribute('aria-selected')).to.equal('true');
    await sendKeys({ press: 'ArrowRight' });
    expect(document.activeElement).to.equal(tabs(el)[0]);
  });

  it('leaves the content visible when the list is missing', () => {
    const el = mount([]);
    expect(el.closest('.fragment-content').style.display).to.equal('');
  });
});
