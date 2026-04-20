function buildWordBank() {
  const starts = ['sun', 'moon', 'star', 'sky', 'sea', 'stone', 'mist', 'pine', 'brook', 'cloud', 'maple', 'river', 'iron', 'amber', 'silver', 'gold', 'crystal', 'coral', 'cocoa', 'berry', 'meadow', 'forest', 'echo', 'dawn', 'dusk', 'glow', 'storm', 'apple', 'cinder', 'pepper'];
  const middles = ['bright', 'quiet', 'rapid', 'gentle', 'lucky', 'copper', 'velvet', 'little', 'happy', 'royal', 'winter', 'summer', 'autumn', 'spring', 'golden', 'scarlet', 'violet', 'mint', 'honey', 'marble', 'shadow', 'sunny', 'snowy', 'windy', 'spicy', 'shiny', 'brave', 'clever', 'calm', 'swift'];
  const ends = ['house', 'garden', 'bridge', 'valley', 'planet', 'harbor', 'canyon', 'island', 'castle', 'falcon', 'lantern', 'feather', 'mountain', 'voyage', 'thunder', 'sprout', 'pebble', 'willow', 'rocket', 'pencil', 'mirror', 'coconut', 'anchor', 'prairie', 'library', 'puzzle', 'comet', 'grove', 'ocean', 'meadow'];
  const words = [];
  for (const a of starts) {
    for (const b of middles) {
      for (const c of ends) {
        words.push(`${a}${b}${c}`);
        if (words.length >= 1200) return words;
      }
    }
  }
  return words;
}

export const WORD_BANK = buildWordBank();

export function generateThreeWordName() {
  const pick = () => WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
  const titleCase = (word) => word.charAt(0).toUpperCase() + word.slice(1);
  return `${titleCase(pick())} ${titleCase(pick())} ${titleCase(pick())}`;
}
