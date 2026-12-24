/* A mono chime with known partials, sampled at the selected rate and PCM word length. */
(() => {
  'use strict';
  const referenceRate = 48000;
  const seconds = 2;
  // This instant lies on a sample at every selectable rate.
  const probeTime = .0415;
  const notes = [440, 554.37, 659.25];
  const partials = [[1, .34], [2.7, .16], [5.4, .12], [9.6, .13], [13.2, .11]];
  const format = value => value.toLocaleString('en-GB');

  function measure(rate) {
    const samples = new Float64Array(rate * seconds);
    notes.forEach((pitch, note) => {
      const start = Math.round(note * samples.length / notes.length);
      const end = Math.round((note + 1) * samples.length / notes.length);
      // Synthesize only partials in the passband. This avoids folding bright
      // overtones back into the low notes when sampling the model at a lower rate.
      const harmonics = partials.filter(([multiple]) => pitch * multiple < .45 * rate);
      for (let i = start; i < end; i++) {
        const t = (i - start) / rate;
        const attack = Math.min(1, t / .012);
        const release = Math.min(1, (end - i - 1) / (rate * .025));
        const envelope = attack * release * Math.exp(-3.8 * t);
        let amplitude = 0;
        for (const [multiple, strength] of harmonics) {
          amplitude += strength * Math.sin(2 * Math.PI * pitch * multiple * t);
        }
        samples[i] = amplitude * envelope;
      }
    });
    return samples;
  }

  function quantise(measurements, depth) {
    const scale = 2 ** (depth - 1);
    return Float32Array.from(measurements, value =>
      Math.max(-scale, Math.min(scale - 1, Math.round(value * scale))) / scale);
  }

  const visual = `
    <section class="sound-lab" aria-label="Sound sampling experiment">
      <div class="sound-lab-settings">
        <label>Sampling rate
          <select data-sound-rate>
            <option value="4000">4,000 Hz</option><option value="8000" selected>8,000 Hz</option>
            <option value="16000">16,000 Hz</option><option value="32000">32,000 Hz</option>
            <option value="48000">48,000 Hz</option>
          </select>
        </label>
        <label>Sampling resolution
          <select data-sound-depth>
            <option value="2">2 bits/sample</option><option value="4">4 bits/sample</option>
            <option value="8" selected>8 bits/sample</option><option value="16">16 bits/sample</option>
          </select>
        </label>
        <button type="button" data-sound-reset>Reset</button>
      </div>
      <div class="sound-views">
        <figure>
          <figcaption><span class="sound-ref-key">48 kHz reference</span><span class="sound-input-key">Input at 41.5 ms</span><span class="sound-sample-key">Stored</span></figcaption>
          <canvas data-sound-wave role="img" aria-label="Amplitude against time for the same four milliseconds of the chime"></canvas>
        </figure>
        <figure class="sound-probe" aria-live="polite">
          <figcaption>One sample at 41.5 ms</figcaption>
          <dl>
            <div><dt>Filtered input · <span data-sound-probe-rate></span></dt><dd data-sound-measured></dd></div>
            <div><dt>Stored amplitude · <span data-sound-probe-depth></span></dt><dd data-sound-stored></dd></div>
          </dl>
          <div class="sound-error-value">Absolute rounding error <b data-sound-difference></b></div>
          <div class="sound-error-track" aria-hidden="true"><i data-sound-error-bar></i></div>
          <div class="sound-error-scale"><span>0</span><span>Zoomed amplitude scale</span><span data-sound-scale-max></span></div>
        </figure>
      </div>
      <output data-sound-summary aria-live="polite"></output>
      <div class="sound-lab-playback">
        <button type="button" data-sound-play="reference">Play reference</button>
        <button type="button" data-sound-play="sampled">Play sampled</button>
        <button type="button" data-sound-stop disabled>Stop</button>
      </div>
      <p data-sound-error role="status" hidden></p>
    </section>`;

  function drawPlot(canvas, reference, measured, sampled, rate, depth) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const left = 38, right = width - 12, top = 12, bottom = height - 23;
    const x = fraction => left + fraction * (right - left);
    const y = amplitude => top + (1 - amplitude) * (bottom - top) / 2;
    const start = .040, span = .004;
    ctx.font = '13px system-ui, sans-serif';
    function lineAt(amplitude, colour) {
      ctx.strokeStyle = colour;
      ctx.beginPath(); ctx.moveTo(left, y(amplitude)); ctx.lineTo(right, y(amplitude)); ctx.stroke();
    }
    // Signed PCM includes −1. The upper axis limit +1 is not an extra level.
    if (depth <= 4) {
      const scale = 2 ** (depth - 1);
      for (let code = -scale; code < scale; code++) lineAt(code / scale, code === 0 ? '#a1b5aa' : '#d0dbce');
    } else {
      lineAt(0, '#a1b5aa');
    }
    ctx.fillStyle = '#40584c';
    ctx.textAlign = 'right';
    for (const amplitude of (depth === 2 ? [1, .5, 0, -.5, -1] : [1, 0, -1])) {
      ctx.fillText(String(amplitude), left - 7, y(amplitude) + 4);
    }
    ctx.textAlign = 'left';
    ctx.fillText('40 ms', left, height - 4);
    ctx.textAlign = 'right';
    ctx.fillText('44 ms', right, height - 4);
    const probeX = x((probeTime - start) / span);
    ctx.strokeStyle = '#627267';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(probeX, top); ctx.lineTo(probeX, bottom); ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.fillText('41.5 ms', probeX, height - 4);
    ctx.strokeStyle = '#728b85';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const refStart = Math.round(start * referenceRate), refSpan = Math.round(span * referenceRate);
    for (let i = 0; i <= refSpan; i++) {
      const value = reference[refStart + i];
      if (i === 0) ctx.moveTo(x(0), y(value));
      else ctx.lineTo(x(i / refSpan), y(value));
    }
    ctx.stroke();
    const sampleStart = Math.round(start * rate), sampleSpan = Math.round(span * rate);
    // Quantisation compares the filtered input and the stored value at the same instant.
    const probe = Math.round(probeTime * rate);
    const inputY = y(measured[probe]), storedY = y(sampled[probe]);
    ctx.strokeStyle = '#9c451c';
    ctx.beginPath(); ctx.moveTo(probeX, inputY); ctx.lineTo(probeX, storedY); ctx.stroke();
    ctx.strokeStyle = '#15675a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(probeX, inputY, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.stroke();
    // Plot [40 ms, 44 ms). The point at 44 ms belongs to the next window.
    const markWidth = Math.min(9, (right - left) / sampleSpan * .72);
    ctx.fillStyle = '#9c451c';
    for (let i = 0; i < sampleSpan; i++) {
      ctx.fillRect(x(i / sampleSpan) - markWidth / 2, y(sampled[sampleStart + i]) - 1, markWidth, 2);
    }
  }

  function mount(root) {
    const rate = root.querySelector('[data-sound-rate]');
    const depth = root.querySelector('[data-sound-depth]');
    const canvas = root.querySelector('[data-sound-wave]');
    const summary = root.querySelector('[data-sound-summary]');
    const stopButton = root.querySelector('[data-sound-stop]');
    const playButtons = root.querySelectorAll('[data-sound-play]');
    const error = root.querySelector('[data-sound-error]');
    const referenceInput = measure(referenceRate);
    const reference = quantise(referenceInput, 16);
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let measured, measuredRate, sampled, context, playing, playingKind;
    let playRequest = 0;

    function stop() {
      playRequest++;
      if (playing) {
        playing.onended = null;
        playing.stop();
        playing.disconnect();
        playing = null;
      }
      playingKind = null;
      stopButton.disabled = true;
      for (const button of playButtons) button.removeAttribute('aria-pressed');
    }
    async function play(kind) {
      stop();
      const request = playRequest;
      playingKind = kind;
      error.hidden = true;
      stopButton.disabled = false;
      for (const button of playButtons) button.setAttribute('aria-pressed', String(button.dataset.soundPlay === kind));
      try {
        if (!context) context = new AudioContext();
        if (context.state !== 'running') await context.resume();
        if (request !== playRequest) return;
        const data = kind === 'reference' ? reference : sampled;
        const sampleRate = kind === 'reference' ? referenceRate : Number(rate.value);
        // A neutral 48 kHz container permits 4 kHz clips even on devices with a
        // higher minimum AudioBuffer rate. Playback consumes exactly sampleRate values/s.
        const buffer = context.createBuffer(1, data.length, referenceRate);
        buffer.copyToChannel(data, 0);
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = sampleRate / referenceRate;
        source.connect(context.destination);
        playing = source;
        source.onended = () => {
          source.disconnect();
          playing = null;
          stop();
        };
        source.start();
      } catch {
        if (request !== playRequest) return;
        stop();
        error.textContent = 'Playback is unavailable. Compare the waveform and stored sample values below the controls.';
        error.hidden = false;
      }
    }
    function draw() { drawPlot(canvas, reference, measured, sampled, Number(rate.value), Number(depth.value)); }
    function update() {
      const hz = Number(rate.value), bits = Number(depth.value);
      if (measuredRate !== hz) {
        measured = hz === referenceRate ? referenceInput : measure(hz);
        measuredRate = hz;
      }
      sampled = hz === referenceRate && bits === 16 ? reference : quantise(measured, bits);
      const index = Math.round(probeTime * hz);
      const difference = Math.abs(measured[index] - sampled[index]);
      // Share a scale within each pair so switching bit depth cannot rescale away the change.
      const scaleMax = bits >= 8 ? .004 : .25;
      root.querySelector('[data-sound-probe-rate]').textContent = (hz / 1000) + ' kHz';
      root.querySelector('[data-sound-probe-depth]').textContent = bits + ' bits';
      root.querySelector('[data-sound-measured]').textContent = measured[index].toFixed(8);
      root.querySelector('[data-sound-stored]').textContent = sampled[index].toFixed(8);
      root.querySelector('[data-sound-difference]').textContent = difference.toFixed(8);
      root.querySelector('[data-sound-scale-max]').textContent = String(scaleMax);
      root.querySelector('[data-sound-error-bar]').style.width = (difference / scaleMax * 100) + '%';
      const levels = 2 ** bits;
      summary.textContent = `${format(levels)} amplitude levels · 2 s mono · ${format(sampled.length)} samples × ${bits} bits ÷ 8 = ${format(sampled.length * bits / 8)} bytes`;
      canvas.setAttribute('aria-label', `Amplitude from 40 ms up to but excluding 44 ms. ${hz * .004} stored samples, ${1000 / hz} ms apart on ${format(levels)} levels. At 41.5 ms the circle marks the filtered input ${measured[index].toFixed(8)} and the orange bar marks ${sampled[index].toFixed(8)}.`);
      draw();
      if (playingKind === 'sampled') play('sampled');
    }
    update();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    rate.addEventListener('change', update, options);
    depth.addEventListener('change', update, options);
    for (const button of playButtons) button.addEventListener('click', () => play(button.dataset.soundPlay), options);
    stopButton.addEventListener('click', stop, options);
    root.querySelector('[data-sound-reset]').addEventListener('click', () => {
      stop();
      error.hidden = true;
      rate.value = rate.querySelector('option[selected]').value;
      depth.value = depth.querySelector('option[selected]').value;
      update();
    }, options);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, options);
    window.addEventListener('pagehide', stop, options);
    return () => {
      stop();
      listeners.abort();
      observer.disconnect();
      if (context) context.close().catch(() => {});
    };
  }
  window.s1SoundLab = { visual, mount };
})();
