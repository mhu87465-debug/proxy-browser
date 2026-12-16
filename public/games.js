// [name, url, tags]
export const GAMES = [
  ["Slither.io", "https://slither.io", "io snake multiplayer"],
  ["Agar.io", "https://agar.io", "io multiplayer"],
  ["Krunker", "https://krunker.io", "fps shooter multiplayer"],
  ["Shell Shockers", "https://shellshock.io", "fps shooter eggs multiplayer"],
  ["Paper.io 2", "https://paper-io.com", "io territory"],
  ["Skribbl.io", "https://skribbl.io", "drawing party multiplayer"],
  ["Minecraft Classic", "https://classic.minecraft.net", "minecraft sandbox"],
  ["Cookie Clicker", "https://orteil.dashnet.org/cookieclicker/", "idle clicker"],
  ["2048", "https://play2048.co", "puzzle"],
  ["Hextris", "https://hextris.io", "puzzle tetris"],
  ["Tetris", "https://tetris.com/play-tetris", "puzzle"],
  ["Little Alchemy 2", "https://littlealchemy2.com", "puzzle crafting"],
  ["Wordle", "https://www.nytimes.com/games/wordle/index.html", "word puzzle"],
  ["Chess", "https://www.chess.com/play/computer", "board chess"],
  ["Lichess", "https://lichess.org", "board chess multiplayer"],
  ["Poki (all games)", "https://poki.com", "portal arcade"],
  ["CrazyGames (all games)", "https://www.crazygames.com", "portal arcade"],
  ["Y8 (all games)", "https://www.y8.com", "portal arcade"],
  ["Miniclip (all games)", "https://www.miniclip.com/games/en/", "portal arcade"],
  ["itch.io browser games", "https://itch.io/games/html5", "portal indie"],
  ["GeForce NOW (cloud)", "https://play.geforcenow.com", "cloud streaming pc"],
  ["Xbox Cloud Gaming", "https://www.xbox.com/play", "cloud streaming xbox"],
];

export function searchGames(q) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return GAMES.filter(([n, , t]) => terms.every((w) => (n + " " + t).toLowerCase().includes(w)));
}
