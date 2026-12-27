// three.js, models.js un bosses.js ielādēti Node vidē rīkiem
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
export const box = { console, Math, Float32Array, Uint8Array, performance }; box.window = box; box.self = box; vm.createContext(box); vm.runInContext(read('three.min.js'), box);
export const M = vm.runInContext(read('models.js').replace('const FOE_GEO = {', 'const FOE_SRC = {').replace(/const FOE_GEO = foeGeo.*\n/, '') + '\n;({FOE_SRC,GLOW,SPH,SP2,SPL,CYL,CY6,CON,BOX,CONF,DISC,THREE})', box);
