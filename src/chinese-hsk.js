import data from './chinese-data/hsk-2025-characters.json' with { type: 'json' };

export function hskCharacterLevel(character) {
  return Object.hasOwn(data.levels, character) ? data.levels[character] : null;
}

export function hskCharacterLabel(character) {
  const level = hskCharacterLevel(character);
  return level ? `HSK ${String(level).replace('-', '–')}` : 'HSK —';
}
