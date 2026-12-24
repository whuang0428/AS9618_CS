(() => {
  'use strict';

  // Crop of the leaf photograph in web/assets/course-v3/section-1/information-sources.png
  // (x 514, y 394, width 408, height 272). An embedded preview keeps canvas reads available
  // when the chapter is opened from disk as well as when it is served over HTTP.
  const leafSource = 'data:image/webp;base64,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';

  // Median-cut RGB palettes from the same reference photo. A change in the sampling grid
  // leaves these palette entries fixed, isolating the effect of resolution.
  const paletteBytes = {
    1: 'bo9QKUcp',
    2: 'iqZpU3c3MlUuHzkk',
    4: 'rcOoi6djf5k8bJJaYYQ5WHgzR29TSG8ePWEzN1UxLFMsJ0kpJz8qHT4hHTUkGS4g',
    8: 'z9y9xtXMv9Hjvc6vtMndrcXarcS4tcVno73Uobq4lbXMkrLFqrxepbRRmrZVl7FIi63DkKl7mKpPi6dNgqi+fKO6fKO1gqRnmaw3kqs2laY2kKUziqg1iaQyiqIvgaIzfZ+YfZd0hJ1HfZRHiJ40fZ03fZk2epM1h54rhpopfZwpfJgnfpYnfpImd5Qmdo8lcp2wb5msa5WoZJGkbJSNcZRFZY2LbI1HcZcrb5MpcZEoa5Epb44tb40gaI0mY40mYoZ1aoVFa4cvYYUvWYWQWIJsWoQ+WIA8bokgZ4gfaYQeYoggYoIfXYYgW4IdWn8fWnxbXnwyU3xrU3s+XnQ8VnRDUnZIUm47YXwdWXweVHwiVXwXWngcWnEbUngbUnIcTnlzS3RoTHlMSnRISnFiRHBnTHFGRHBGRmteR2xPQGppQGpOSmw9S2g8QGs/PmdATnoeTXYdS3QlTHQWTXEmRnAkTHAURnAWSW0oSWkqSW0WSWkVQ2skPmkjQWwVP2gUQ2NJSGI0PWJTPWI9OWJSN15QOGI7NV47S2IkQ2IiPmImPWIVOGIlNl4lOGIWNl4WNVlUN1pEPFg2NVk5QlooO1kjNVooNFkVN1Q2M1NANFA4NE00O1MnNFImN00iM0snL1o6LlY8LlNFLFMyL1odLlYdK1MjLFMUL09CL04yKE84J08vKk8mKk8UJE4cLUs8LUo0LUc2L0ouLUctJ0szKUc1IUkwK0koJEknKUkWJEoZIEklIEYkIEgXKkUxKkIwJkMxJ0AvJz4wJTwtIz0vJTouIzotLUMhJ0IjJz4oKjwZI0IfJD0nIzspJDohH0QpH0EoHEInHD8oH0MaG0IZHj8cGj8bITsqITknHzopGjsoHDsgHTsUGDsgGDsWIjctIDcqIjUrIDYtHzYqHzMqITcmIDUmIjYbHjYlHjQpHTMmGjYmFTUkGjUfGTYUFTUdEzURHzIpHTEoHjIhGzIjHDAoGy4nHC8cGywZFjAjFy0iFi8XES8TFiofECoRFSYe',
  };
  const palettes = new Map(Object.entries(paletteBytes).map(([depth, encoded]) =>
    [Number(depth), Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0))]));

  const widths = [12, 24, 48, 96, 192];
  const depths = [1, 2, 4, 8, 24];
  const defaultWidth = 96, defaultDepth = 4;
  const number = new Intl.NumberFormat('en-GB');

  const visual = `<div class="bitmap-lab">
    <div class="bitmap-settings">
      <label>Image resolution
        <select data-bitmap-width>${widths.map(width => `<option value="${width}" ${width === defaultWidth ? 'selected' : ''}>${width} × ${width * 2 / 3} pixels</option>`).join('')}</select>
      </label>
      <label>Colour depth
        <select data-bitmap-depth>${depths.map(depth => `<option value="${depth}" ${depth === defaultDepth ? 'selected' : ''}>${depth} ${depth === 1 ? 'bit' : 'bits'}/pixel</option>`).join('')}</select>
      </label>
      <button type="button" data-bitmap-reset>Reset</button>
    </div>
    <div class="bitmap-compare">
      <figure><figcaption>Original <span>192 × 128</span></figcaption><img data-bitmap-source alt="Green leaf with diagonal veins, fine teeth and a lighter tip" width="192" height="128"></figure>
      <figure><figcaption>Encoded <span data-bitmap-size></span></figcaption><canvas data-bitmap-output role="img" aria-label="Leaf encoded with the selected resolution and colour depth" width="96" height="64"></canvas></figure>
    </div>
    <output class="bitmap-readout" data-bitmap-summary aria-live="polite"></output>
  </div>`;

  function applyPalette(image, palette) {
    const pixels = image.data;
    for (let p = 0; p < pixels.length; p += 4) {
      let nearest = 0;
      let bestDistance = Infinity;
      for (let k = 0; k < palette.length; k += 3) {
        const red = pixels[p] - palette[k];
        const green = pixels[p + 1] - palette[k + 1];
        const blue = pixels[p + 2] - palette[k + 2];
        const distance = red * red + green * green + blue * blue;
        if (distance < bestDistance) {
          bestDistance = distance;
          nearest = k;
        }
      }
      pixels[p] = palette[nearest];
      pixels[p + 1] = palette[nearest + 1];
      pixels[p + 2] = palette[nearest + 2];
    }
  }

  function mount(root) {
    const source = root.querySelector('[data-bitmap-source]');
    const output = root.querySelector('[data-bitmap-output]');
    const width = root.querySelector('[data-bitmap-width]');
    const depth = root.querySelector('[data-bitmap-depth]');
    const summary = root.querySelector('[data-bitmap-summary]');
    const size = root.querySelector('[data-bitmap-size]');
    const ctx = output.getContext('2d', { willReadFrequently: true });

    function draw() {
      if (!source.naturalWidth) return;
      const w = Number(width.value);
      const model = window.Section1Models.bitmapModel(w, w * 2 / 3, Number(depth.value));
      output.width = model.width;
      output.height = model.height;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source, 0, 0, model.width, model.height);
      const image = ctx.getImageData(0, 0, model.width, model.height);
      const palette = palettes.get(model.depth);
      if (palette) {
        applyPalette(image, palette);
        ctx.putImageData(image, 0, 0);
      }
      // All pixels in the source are opaque, so one RGBA word identifies one colour.
      const used = new Set(new Uint32Array(image.data.buffer)).size;
      size.textContent = `${w} × ${model.height}`;
      output.setAttribute('aria-label', `Leaf at ${size.textContent} pixels, ${model.depth} bits per pixel, ${used} colours used.`);
      summary.innerHTML = `<strong>${number.format(model.colours)} possible colours · ${number.format(used)} used</strong><span>Raw pixel data: ${size.textContent} × ${model.depth} = ${number.format(model.bits)} bits (${number.format(model.bytes)} B)</span>`;
    }

    width.onchange = depth.onchange = draw;
    root.querySelector('[data-bitmap-reset]').onclick = () => {
      width.value = String(defaultWidth);
      depth.value = String(defaultDepth);
      draw();
    };
    source.onload = draw;
    source.onerror = () => { summary.textContent = 'The reference image could not be loaded.'; };
    source.src = leafSource;
  }

  const preview = '<div class="leaf-preview">' + ['Original', 'Preview', 'Error × 30'].map(label =>
    '<figure><figcaption>' + label + '</figcaption><span class="leaf-full"><canvas width="192" height="128" role="img" aria-label="' + label +
    ' leaf"></canvas></span><span class="leaf-crop"><canvas width="24" height="16" role="img" aria-label="Central crop, ' + label + ', pixel (96, 64) outlined"></canvas></span></figure>'
  ).join('') + '</div><output class="leaf-values"></output>';

  function mountPreview(root) {
    const source = new Image();
    const values = root.querySelector('.leaf-values');
    source.onload = () => {
      const figures = [...root.querySelectorAll('.leaf-preview figure')];
      const original = figures[0].querySelector('canvas').getContext('2d');
      original.drawImage(source, 0, 0);
      const input = original.getImageData(0, 0, 192, 128);
      const quantised = new ImageData(192, 128);
      const difference = new ImageData(192, 128);
      // The 16 levels are 0, 17, ... 255. The largest absolute error is 8.
      input.data.forEach((v, i) => {
        const rounded = Math.round(v / 17) * 17;
        quantised.data[i] = rounded;
        difference.data[i] = i % 4 === 3 ? 255 : Math.abs(v - rounded) * 30;
      });
      const center = (64 * 192 + 96) * 4;
      const differences = difference.data.slice(center, center+3);
      const channel = differences.indexOf(Math.max(...differences));
      const colours = [input, quantised, difference].map((image, i) => {
        const [full, detail] = figures[i].querySelectorAll('canvas');
        const ctx = full.getContext('2d');
        ctx.putImageData(image, 0, 0);
        detail.getContext('2d').drawImage(full, 84, 56, 24, 16, 0, 0, 24, 16);
        return image.data[center + channel];
      });
      values.textContent = ['Red','Green','Blue'][channel] + ' at (96, 64) · Original ' + colours[0] + ' · Preview ' + colours[1] + ' · Error × 30 = |' + colours[0] + ' − ' + colours[1] + '| × 30 = ' + colours[2];
    };
    source.onerror = () => { values.textContent = 'The leaf could not be loaded.'; };
    source.src = leafSource;
  }

  window.s1BitmapLab = { visual, mount, preview, mountPreview };
})();
