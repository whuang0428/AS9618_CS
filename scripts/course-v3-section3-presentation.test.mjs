import { presentationChecks } from './course-v3-section3-browser/presentation.mjs';
import { flashChecks } from './course-v3-section3-browser/flash.mjs';
import { bufferChecks } from './course-v3-section3-browser/buffers.mjs';
import { deviceChecks } from './course-v3-section3-browser/device-scenes.mjs';
import { memoryChecks } from './course-v3-section3-browser/memory-cells.mjs';
import { logicChecks } from './course-v3-section3-browser/logic.mjs';

const entry = new URL('../web/course-v3/section-3/index.html', import.meta.url);
presentationChecks(entry);
flashChecks(entry);
bufferChecks(entry);
deviceChecks(entry);
memoryChecks(entry);
logicChecks(entry);
