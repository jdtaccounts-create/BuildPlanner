import { configure, Directions, DofusSprite, Look, SpritePlayback } from 'd3-ts-renderer';
import './style.css';

const DEFAULT_SOURCE = 'http://127.0.0.1:8000';
const DEFAULT_LOOK = '{1|5948,5988,2512,4253,3004,1562,2588|1=14325094,2=15392448,3=3435918,4=6177568,5=3435918,6=15066306,7=16711680,8=65280,9=16711680,10=65280|52}';

const source = document.querySelector<HTMLInputElement>('#source')!;
const lookInput = document.querySelector<HTMLTextAreaElement>('#look')!;
const renderButton = document.querySelector<HTMLButtonElement>('#render')!;
const reloadSourceButton = document.querySelector<HTMLButtonElement>('#source-reload')!;
const equipmentIdsInput = document.querySelector<HTMLInputElement>('#equipment-ids')!;
const resolveEquipmentButton = document.querySelector<HTMLButtonElement>('#resolve-equipment')!;
const renderMountButton = document.querySelector<HTMLButtonElement>('#render-mount')!;
const status = document.querySelector<HTMLElement>('#status')!;
const errorBox = document.querySelector<HTMLElement>('#error')!;
const placeholder = document.querySelector<HTMLElement>('#canvas-placeholder')!;
const canvas = document.querySelector<HTMLCanvasElement>('#sprite')!;
const directionButtons = [...document.querySelectorAll<HTMLButtonElement>('.direction')];

const pageUrl = new URL(window.location.href);
source.value = pageUrl.searchParams.get('source') ?? DEFAULT_SOURCE;
lookInput.value = pageUrl.searchParams.get('look') ?? DEFAULT_LOOK;

configure({
  strategy: 'LE',
  basePath: source.value,
});

let sprite: DofusSprite | undefined;
let playback: SpritePlayback | undefined;
// Vue trois-quarts par défaut : elle montre réellement la cape et le bouclier.
let direction = Directions.DOWN_RIGHT;

type ResolvedLook = {
  bonesId: number;
  skins: number[];
  scales: number[];
  indexedColors: number[];
};

const TEST_SRAM_APPEARANCE = {
  breed: 4,
  head: 607,
  sex: 1,
  colors: [14325094, 15392448, 3435918, 6177568, 3435918, 15066306],
  direction: Directions.DOWN_RIGHT,
  mount_property: 0,
  living_objects: [],
  animation: 1005,
  guilde: { name: 'Guilde', background: { id: 1, color: 16711680 }, logo: { id: 19, color: 65280 } },
  alliance: { name: 'ALLI', background: { id: 1, color: 16711680 }, logo: { id: 19, color: 65280 } },
  ornament: 0,
  body: 53,
  pseudo: 'Sram',
  titleId: 0,
  omega: 0,
} as const;

// MountDataRoot du client local : la première Dragodinde possède le bone 639.
// Le Sram devient sa sous-entité MOUNT_DRIVER (catégorie 2). Le renderer
// utilise alors le point d'ancrage et les animations synchronisées du jeu.
const TEST_MOUNT_LOOK = '{639||1=16772045,2=16772045,3=16772045,4=7758915|120|2@0={2|5948,5988,2512,4253,3004,1562,2588|1=14325094,2=15392448,3=3435918,4=6177568,5=3435918,6=15066306,7=16711680,8=65280,9=16711680,10=65280|52}}';

function parseEquipmentIds(raw: string): number[] {
  return raw.split(',')
    .map((value) => Number.parseInt(value.trim(), 10))
    .filter((value) => Number.isSafeInteger(value) && value > 0);
}

function resolvedLookToString(look: ResolvedLook): string {
  const indexedColors = look.indexedColors
    .map((value) => `${(value >>> 24) & 0xff}=${value & 0x00ff_ffff}`)
    .join(',');
  const scale = look.scales[0] ?? 100;
  return `{${look.bonesId}|${look.skins.join(',')}|${indexedColors}|${scale}}`;
}

function isResolvedLook(value: unknown): value is ResolvedLook {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<ResolvedLook>;
  return Number.isFinite(candidate.bonesId)
    && Array.isArray(candidate.skins)
    && Array.isArray(candidate.scales)
    && Array.isArray(candidate.indexedColors);
}

async function resolveEquipmentLook(itemIds: number[]): Promise<ResolvedLook> {
  const request = { ...TEST_SRAM_APPEARANCE, item_id: itemIds };
  const cacheKey = `buildplanner.dofus-look.v1:${JSON.stringify(request)}`;
  const cached = window.localStorage.getItem(cacheKey);
  if (cached) {
    try {
      const value = JSON.parse(cached) as unknown;
      if (isResolvedLook(value)) return value;
    } catch {
      window.localStorage.removeItem(cacheKey);
    }
  }

  const response = await fetch('/equipment-resolver', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!response.ok) throw new Error(`Le resolver a répondu ${response.status}.`);
  const resolved = await response.json() as unknown;
  if (!isResolvedLook(resolved)) throw new Error('Le resolver a retourné un Look invalide.');
  window.localStorage.setItem(cacheKey, JSON.stringify(resolved));
  return resolved;
}

function setStatus(message: string, state: 'idle' | 'loading' | 'ready' | 'error') {
  status.textContent = message;
  status.dataset.state = state;
}

function formatError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

function setDirectionButton(selected: number) {
  directionButtons.forEach((button) => button.classList.toggle('is-active', Number(button.dataset.direction) === selected));
}

async function renderCurrentLook() {
  const lookString = lookInput.value.trim();
  if (!lookString) {
    setStatus('Un Look est nécessaire.', 'error');
    return;
  }

  renderButton.disabled = true;
  errorBox.textContent = '';
  placeholder.hidden = true;
  setStatus('Extraction et préparation du sprite…', 'loading');

  try {
    playback?.stop();
    const parsedLook = Look.fromString(lookString);
    sprite = await DofusSprite.create(parsedLook, canvas);
    playback = new SpritePlayback();
    await playback.play(sprite, {
      animName: 'AnimStatique',
      direction,
      scale: 2.25,
    });
    setStatus(`Sprite prêt — ${sprite.animations.size} animations disponibles.`, 'ready');
  } catch (error) {
    const message = formatError(error);
    errorBox.textContent = `Impossible de rendre ce sprite.\n${message}`;
    setStatus('Le rendu a échoué : vérifie que l’extracteur tourne.', 'error');
    placeholder.hidden = false;
  } finally {
    renderButton.disabled = false;
  }
}

renderButton.addEventListener('click', () => void renderCurrentLook());

resolveEquipmentButton.addEventListener('click', () => void (async () => {
  const itemIds = parseEquipmentIds(equipmentIdsInput.value);
  if (!itemIds.length) {
    setStatus('Au moins un ID d’équipement est nécessaire.', 'error');
    return;
  }

  resolveEquipmentButton.disabled = true;
  errorBox.textContent = '';
  setStatus('Résolution des équipements…', 'loading');

  try {
    const resolvedLook = await resolveEquipmentLook(itemIds);
    lookInput.value = resolvedLookToString(resolvedLook);
    await renderCurrentLook();
  } catch (error) {
    errorBox.textContent = `Impossible de résoudre les équipements.\n${formatError(error)}`;
    setStatus('La résolution des équipements a échoué.', 'error');
  } finally {
    resolveEquipmentButton.disabled = false;
  }
})());

renderMountButton.addEventListener('click', () => void (async () => {
  renderMountButton.disabled = true;
  errorBox.textContent = '';
  lookInput.value = TEST_MOUNT_LOOK;
  try {
    await renderCurrentLook();
  } finally {
    renderMountButton.disabled = false;
  }
})());

reloadSourceButton.addEventListener('click', () => {
  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.set('source', source.value.trim() || DEFAULT_SOURCE);
  nextUrl.searchParams.set('look', lookInput.value.trim() || DEFAULT_LOOK);
  window.location.assign(nextUrl);
});

directionButtons.forEach((button) => {
  button.addEventListener('click', () => {
    direction = Number(button.dataset.direction) as Directions;
    setDirectionButton(direction);
    if (sprite && playback) {
      void playback.setDirection(direction).catch((error) => {
        errorBox.textContent = formatError(error);
        setStatus('Impossible de changer la direction.', 'error');
      });
    }
  });
});

setDirectionButton(direction);
void renderCurrentLook();
