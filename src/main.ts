import Phaser from "phaser";
import { CatchAStarScene } from "./CatchAStarScene";
import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("The app root element is missing.");
}

app.innerHTML = `
  <main class="site-shell">
    <section class="screen home-screen" id="home-screen" aria-labelledby="home-title">
      <header class="site-header">
        <a class="wordmark" href="/" aria-label="Tiny Games home">
          <span class="wordmark-icon" aria-hidden="true">✦</span>
          <span>tiny games</span>
        </a>
        <span class="header-note">A little play goes a long way</span>
      </header>

      <div class="home-content">
        <p class="eyebrow"><span class="eyebrow-dot"></span> YOUR MOMENT OF FUN</p>
        <h1 id="home-title">Small games.<br /><span>Brighten your day.</span></h1>
        <p class="intro-copy">Pick a game, take a tiny break, and see where a little play takes you.</p>

        <div class="game-grid" aria-label="Choose a game">
          <article class="game-card catch-card">
            <div class="card-art" aria-hidden="true">
              <span class="art-star art-star-one">✦</span>
              <span class="art-star art-star-two">✦</span>
              <span class="art-star art-star-three">✧</span>
              <span class="art-orbit"></span>
            </div>
            <div class="card-info">
              <div>
                <p class="card-kicker">A LITTLE SPARK</p>
                <h2>Catch a Star</h2>
                <p>Tap the falling stars before they drift away.</p>
              </div>
              <button class="play-button" id="play-button" type="button" aria-label="Play Catch a Star">
                <span>Play now</span><span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>

          <article class="game-card soon-card" aria-label="Build a Tower, coming soon">
            <div class="tower-art" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
            <div class="soon-copy">
              <span class="coming-soon">COMING SOON</span>
              <h2>Build a Tower</h2>
              <p>One more little game is on its way.</p>
            </div>
            <span class="soon-spark" aria-hidden="true">✧</span>
          </article>
        </div>
        <p class="home-footer"><span aria-hidden="true">☼</span> Made for the joy of a small break</p>
      </div>
    </section>

    <section class="screen game-screen" id="game-screen" aria-labelledby="game-title" hidden>
      <header class="game-header">
        <button class="back-button" id="back-button" type="button">
          <span aria-hidden="true">←</span> All games
        </button>
        <h1 id="game-title"><span aria-hidden="true">✦</span> Catch a Star</h1>
        <div class="score-pill" aria-live="polite" aria-atomic="true">
          <span class="score-label">SCORE</span><span id="score-value">0</span>
        </div>
      </header>
      <div class="playfield" id="game-canvas" aria-label="Game area. Tap or click a falling star to catch it."></div>
      <footer class="game-hint"><span class="hint-icon" aria-hidden="true">✦</span> Tap a star to catch it <span class="hint-separator">·</span> Take it slow and enjoy</footer>
    </section>
  </main>
`;

const homeScreen = document.querySelector<HTMLElement>("#home-screen")!;
const gameScreen = document.querySelector<HTMLElement>("#game-screen")!;
const gameCanvas = document.querySelector<HTMLDivElement>("#game-canvas")!;
const scoreValue = document.querySelector<HTMLElement>("#score-value")!;
const playButton = document.querySelector<HTMLButtonElement>("#play-button")!;
const backButton = document.querySelector<HTMLButtonElement>("#back-button")!;

let game: Phaser.Game | null = null;

playButton.addEventListener("click", () => {
  homeScreen.hidden = true;
  gameScreen.hidden = false;

  const scene = new CatchAStarScene((score) => {
    scoreValue.textContent = String(score);
  });

  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: gameCanvas,
    backgroundColor: "#11142b",
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    scene,
    input: {
      activePointers: 3,
    },
    render: {
      antialias: true,
      roundPixels: false,
    },
  });
  scoreValue.textContent = "0";
});

backButton.addEventListener("click", () => {
  game?.destroy(true);
  game = null;
  gameCanvas.replaceChildren();
  gameScreen.hidden = true;
  homeScreen.hidden = false;
  playButton.focus();
});
