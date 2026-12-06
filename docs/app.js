// Discovers firmware versions from the repository tags and builds ESP Web Tools
// manifests that point at the tested build artifacts committed in the repo.
// Works both on the fork and on Zeppelin500/MBusino without configuration:
// owner and repo come from the GitHub Pages URL. Local testing:
//   index.html?repo=ZeppelinsBot/MBusino

const DEFAULT_REPO = 'ZeppelinsBot/MBusino';
const MIN_VERSION = [1, 3, 1]; // first tag with boot_app0.bin in every build folder
const MAX_VERSIONS = 6;

const VARIANTS = {
  nano: { label: 'Nano', sketch: 'MBusinoNano', board: 'esp32.esp32.makergo_c3_supermini', chip: 'ESP32-C3', bootOffset: 0 },
  nano5s: { label: 'Nano 5S', sketch: 'MBusinoNano5S', board: 'esp32.esp32.makergo_c3_supermini', chip: 'ESP32-C3', bootOffset: 0 },
  mbusino: { label: 'MBusino', sketch: 'MBusino', board: 'esp32.esp32.lolin_s2_mini', chip: 'ESP32-S2', bootOffset: 0x1000 },
  mbusino5s: { label: 'MBusino 5S', sketch: 'MBusino5S', board: 'esp32.esp32.lolin_s2_mini', chip: 'ESP32-S2', bootOffset: 0x1000 },
  mbusino_d1: { label: 'MBusino D1 mini', sketch: 'MBusino', board: 'esp8266.esp8266.d1_mini', chip: 'ESP8266', singleImage: true },
  mbusino5s_d1: { label: 'MBusino 5S D1 mini', sketch: 'MBusino5S', board: 'esp8266.esp8266.d1_mini', chip: 'ESP8266', singleImage: true },
};

const select = document.getElementById('versionSelect');
const statusEl = document.getElementById('versionStatus');
const errorEl = document.getElementById('loadError');
const buttons = [...document.querySelectorAll('esp-web-install-button')];

let manifestUrls = [];
let rawRepo = '';

function resolveRepo() {
  const override = new URLSearchParams(location.search).get('repo');
  if (override) return override;

  const host = location.hostname.match(/^([^.]+)\.github\.io$/i);
  const repo = location.pathname.split('/').filter(Boolean)[0];
  if (host && repo) return `${host[1]}/${repo}`;
  return DEFAULT_REPO;
}

function parseVersion(tag) {
  const match = tag.match(/^v(\d+)\.(\d+)\.(\d+)$/);
  return match ? [+match[1], +match[2], +match[3]] : null;
}

function atLeastMin(version) {
  for (let i = 0; i < MIN_VERSION.length; i += 1) {
    if (version[i] !== MIN_VERSION[i]) return version[i] > MIN_VERSION[i];
  }
  return true;
}

function buildPath(variant, file, tag) {
  return `${rawRepo}/${tag}/src/${variant.sketch}/build/${variant.board}/${file}`;
}

function partPaths(variant, tag) {
  const app = buildPath(variant, `${variant.sketch}.ino.bin`, tag);
  if (variant.singleImage) return { app };
  return {
    app,
    bootloader: buildPath(variant, `${variant.sketch}.ino.bootloader.bin`, tag),
    partitions: buildPath(variant, `${variant.sketch}.ino.partitions.bin`, tag),
    bootApp0: buildPath(variant, 'boot_app0.bin', tag),
  };
}

async function exists(url) {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}

async function versionWorks(tag) {
  const checks = Object.values(VARIANTS).map((variant) => exists(partPaths(variant, tag).app));
  return (await Promise.all(checks)).every(Boolean);
}

function manifestFor(button, tag, version) {
  const variant = VARIANTS[button.dataset.variant];
  const paths = partPaths(variant, tag);
  const parts = variant.singleImage
    ? [{ path: paths.app, offset: 0 }]
    : [
      { path: paths.bootloader, offset: variant.bootOffset },
      { path: paths.partitions, offset: 0x8000 },
      { path: paths.bootApp0, offset: 0xe000 },
      { path: paths.app, offset: 0x10000 },
    ];
  return {
    name: variant.label,
    version,
    // Ohne dieses Flag macht ESP Web Tools bei einer "neuen" Firmware automatisch
    // ein Chip-Erase (eraseAll), und damit sind WLAN/MQTT/M-Bus-Einstellungen weg.
    // Mit dem Flag fragt der Dialog nach ("Erase device"), Haekchen ist standardmaessig aus.
    new_install_prompt_erase: true,
    builds: [{
      chipFamily: variant.chip,
      parts,
    }],
  };
}

function applyTag(tag) {
  const version = tag.replace(/^v/, '');
  const urls = [];
  for (const button of buttons) {
    const url = URL.createObjectURL(new Blob(
      [JSON.stringify(manifestFor(button, tag, version))],
      { type: 'application/json' },
    ));
    button.setAttribute('manifest', url);
    urls.push(url);
  }
  for (const url of manifestUrls) URL.revokeObjectURL(url);
  manifestUrls = urls;
  statusEl.textContent = tag === select.dataset.latest ? '· latest' : '';
}

async function init() {
  try {
    const [owner, repo] = resolveRepo().split('/');
    rawRepo = `https://raw.githubusercontent.com/${owner}/${repo}`;

    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/tags?per_page=100`,
      { headers: { Accept: 'application/vnd.github+json' } },
    );
    if (!response.ok) throw new Error(`tags: HTTP ${response.status}`);

    const tags = (await response.json())
      .map((entry) => ({ tag: entry.name, version: parseVersion(entry.name) }))
      .filter((entry) => entry.version && atLeastMin(entry.version))
      .sort((a, b) => {
        for (let i = 0; i < 3; i += 1) {
          if (a.version[i] !== b.version[i]) return b.version[i] - a.version[i];
        }
        return 0;
      })
      .slice(0, MAX_VERSIONS);

    const usable = [];
    for (const entry of tags) {
      if (await versionWorks(entry.tag)) usable.push(entry.tag);
    }
    if (usable.length === 0) throw new Error('no complete firmware tag found');

    select.innerHTML = '';
    for (const tag of usable) {
      const option = document.createElement('option');
      option.value = tag;
      option.textContent = tag.replace(/^v/, '');
      select.append(option);
    }
    select.dataset.latest = usable[0];
    select.value = usable[0];
    select.disabled = false;

    applyTag(usable[0]);
    select.addEventListener('change', () => applyTag(select.value));
    document.body.dataset.loading = 'false';
  } catch (error) {
    console.error('Loading firmware versions failed:', error);
    errorEl.hidden = false;
    select.innerHTML = '<option>unavailable</option>';
    document.body.dataset.loading = 'true';
  }
}

init();
