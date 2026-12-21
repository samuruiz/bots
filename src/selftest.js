// Teste rápido sem precisar de token: valida comandos, dados e funções auxiliares.
import assert from 'node:assert/strict';
import { commands } from './commands/index.js';
import { curiosidades } from './data/curiosidades.js';
import { piadas } from './data/piadas.js';
import { splitMessage } from './util.js';

const nomes = commands.map((c) => c.data.toJSON().name);
assert.equal(new Set(nomes).size, nomes.length, 'nomes de comando repetidos');
for (const c of commands) assert.equal(typeof c.execute, 'function');
assert.ok(curiosidades.length >= 30 && curiosidades.every((t) => typeof t === 'string' && t.length < 4000));
assert.ok(piadas.every((p) => p.pergunta && p.resposta));
const partes = splitMessage('palavra '.repeat(1000));
assert.ok(partes.length > 1 && partes.every((p) => p.length <= 1900));
console.log(`OK: ${nomes.length} comandos (${nomes.map((n) => '/' + n).join(', ')}), ${curiosidades.length} curiosidades, ${piadas.length} piadas.`);
