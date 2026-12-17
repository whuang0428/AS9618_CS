/* Each section ships only the models it exercises. No requests, eval or runtime imports. */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { labMarkup as ticket } from './9/controls.mjs';
import { labMarkup as structures } from './10/controls.mjs';
import { renderLab as programming } from './11/controls.mjs';
import { renderLab as development } from './12/controls.mjs';

function configured(markup, config) {
  const attributes = Object.entries(config).map(([key, value]) => {
    if (!/^[a-z][A-Za-z0-9]*$/.test(key)) throw new Error('Invalid lab setting ' + key);
    const name = key.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
    const encoded = String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
    return ' data-' + name + '="' + encoded + '"';
  });
  return markup?.replace('<div ', '<div' + attributes.join('') + ' ');
}

export function labHTML(n, {lab, labConfig = {}}) {
  if (!lab) return '';
  const html = {
    9: () => configured(ticket[lab], labConfig),
    10: () => configured(structures[lab], labConfig),
    11: () => programming(lab, labConfig),
    12: () => development(lab, labConfig)
  }[n]?.();
  if (!html) throw new RangeError('Unknown activity ' + n + '/' + lab);
  return html.replace('class="s' + n + '-lab"', 'class="p2-lab s' + n + '-lab" data-lab="' + lab + '"');
}

const source = name => readFile(new URL(name, import.meta.url), 'utf8');
export async function writeLabs(n, dir) {
  if (![9,10,11,12].includes(Number(n))) throw new RangeError('Invalid lab chapter ' + n);
  const scripts = await Promise.all([n + '/models.js', n + '/controller.js', ...(n===12?['12/lifecycle.js','12/workshop.js']:[]), 'navigation.js'].map(source));
  const styles = await Promise.all(['common.css', n + '/view.css', ...(n===12?['12/lifecycle.css','12/workshop.css']:[])].map(source));
  await Promise.all([
    writeFile(join(dir, 'labs.js'), scripts.join('\n;\n')),
    writeFile(join(dir, 'labs.css'), styles.join('\n'))
  ]);
}
