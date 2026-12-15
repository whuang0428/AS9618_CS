const esc = (value = '') => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const assetUrl = path => path.startsWith('/') ? `../..${path}` : path;

// Shared by the guided Paper 2 chapters.
export { esc as escapeGuidedHtml, figure as renderGuidedFigure, renderSteps as renderGuidedSteps };

function tableMarkup(table) {
  return `<div class="s5-table-scroll" tabindex="0" role="region" aria-label="${esc(table.title ?? 'Worked values')}"><table>${table.title ? `<caption>${esc(table.title)}</caption>` : ''}<thead><tr>${table.headers.map(cell => `<th scope="col">${esc(cell)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row => `<tr>${row.map((cell, index) => index ? `<td>${esc(cell)}</td>` : `<th scope="row">${esc(cell)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function stepContent(step) {
  const code = typeof step.code === 'object' ? step.code.text : step.code;
  return `${step.body ? `<p>${esc(step.body)}</p>` : ''}${step.table ? tableMarkup(step.table) : ''}${code ? `<pre class="s5-code" tabindex="0" aria-label="${esc(step.codeLabel ?? 'Complete teaching example')}"><code>${esc(code)}</code></pre>` : ''}`;
}

function figure(group) {
  const source = typeof group.image === 'string' ? { asset: group.image, alt: group.imageAlt ?? group.title, caption: group.imageCaption } : group.image;
  if (source?.asset) return `<figure class="s5-figure"><button type="button" class="s5-image-button" data-s5-zoom aria-label="Enlarge ${esc(source.alt ?? group.title)}"><img src="${assetUrl(source.asset)}" alt="${esc(source.alt ?? group.title)}" loading="eager" decoding="async"></button>${source.caption ? `<figcaption>${esc(source.caption)} <span>Click image to enlarge.</span></figcaption>` : ''}</figure>`;
  const example = group.steps?.find(step => step.table || step.code);
  return example ? `<div class="s5-starting-example">${stepContent({ table: example.table, code: example.code })}</div>` : '';
}

function renderSteps(group, kind, steps, media = '') {
  const sequence = `<ol class="s5-step-map" aria-label="${kind === 'worked' ? 'Worked example' : 'Explanation'} steps">${steps.map((step, index) => `<li><button type="button" data-s5-step="${index}" aria-label="Step ${index + 1}: ${esc(step.title)}"><span>${index + 1}</span>${esc(step.title)}</button></li>`).join('')}</ol>`;
  return `<div class="s5-explanation${media ? ' s5-has-media' : ''}">${media ? `<div class="s5-explanation-media">${media}${sequence}</div>` : ''}<div class="s5-step-stack">${steps.map((step, index) => `<section class="s5-step" id="${group.id}--${kind}-${index + 1}" data-s5-step-panel="${index}"><p class="s5-eyebrow">${kind === 'worked' ? 'Work together' : 'Explanation'} · ${index + 1} / ${steps.length}</p><h3 tabindex="-1">${esc(step.title)}</h3>${stepContent(step)}</section>`).join('')}${!media ? sequence : ''}</div></div>`;
}

