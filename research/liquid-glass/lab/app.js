import liquidGL from './vendor/liquidGL-2.0.1.js';

const sceneButtons = [...document.querySelectorAll('[data-scene]')];

sceneButtons.forEach((button) => button.addEventListener('click', () => {
  document.body.dataset.scene = button.dataset.scene;
  sceneButtons.forEach((entry) => entry.classList.toggle('active', entry === button));
}));

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  liquidGL({
    target: '.kit-clean',
    snapshot: 'body',
    resolution: 1.5,
    refraction: 0.01,
    aberration: 0,
    bevelDepth: 0.065,
    bevelWidth: 0.15,
    frost: 0.8,
    shadow: true,
    specular: true,
    reveal: 'none',
    tilt: false,
    magnify: 1,
  });

  liquidGL({
    target: '.kit-muted',
    snapshot: 'body',
    resolution: 1.5,
    refraction: 0.0035,
    aberration: 0,
    bevelDepth: 0.025,
    bevelWidth: 0.1,
    frost: 1.4,
    shadow: true,
    specular: true,
    reveal: 'none',
    tilt: false,
    magnify: 1,
  });

  liquidGL.registerDynamic('.scene');
}
