// Divide um texto em pedaços de até `limit` caracteres (limite de mensagem do Discord é 2000).
export function splitMessage(text, limit = 1900) {
  const parts = [];
  let rest = text;
  while (rest.length > limit) {
    let cut = rest.lastIndexOf('\n', limit);
    if (cut < limit * 0.5) cut = rest.lastIndexOf(' ', limit);
    if (cut < limit * 0.5) cut = limit;
    parts.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  if (rest) parts.push(rest);
  return parts;
}

export function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Limite simples de uso por usuário, para evitar spam e gasto excessivo com a IA.
const lastUse = new Map();
export function onCooldown(userId, seconds = 8) {
  const now = Date.now();
  const last = lastUse.get(userId) ?? 0;
  if (now - last < seconds * 1000) return Math.ceil((seconds * 1000 - (now - last)) / 1000);
  lastUse.set(userId, now);
  return 0;
}
