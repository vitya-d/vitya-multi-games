import Phaser from "phaser";

const STAR_COLORS = [0xffd66b, 0x7ce8dc, 0xff9ecb, 0xc5acff];

export class CatchAStarScene extends Phaser.Scene {
  private readonly onScoreChange: (score: number) => void;
  private readonly fallingStars = new Set<Phaser.GameObjects.Star>();
  private score = 0;
  private backdrop: Phaser.GameObjects.Graphics | null = null;
  private audioContext: AudioContext | null = null;

  constructor(onScoreChange: (score: number) => void) {
    super({ key: "CatchAStarScene" });
    this.onScoreChange = onScoreChange;
  }

  create(): void {
    this.cameras.main.setBackgroundColor("#11142b");
    this.drawBackdrop();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.drawBackdrop, this);
    this.time.addEvent({
      delay: 1050,
      callback: this.spawnStar,
      callbackScope: this,
      loop: true,
    });
    this.spawnStar();
  }

  update(_time: number, delta: number): void {
    const fallDistance = delta / 1000;

    for (const star of this.fallingStars) {
      star.y += star.getData("fallSpeed") * fallDistance;
      if (star.y > this.scale.height + 40) {
        this.fallingStars.delete(star);
        star.destroy();
      }
    }
  }

  private drawBackdrop(): void {
    this.backdrop?.destroy();
    const { width, height } = this.scale;
    const decoration = this.add.graphics().setAlpha(0.55).setDepth(0);
    this.backdrop = decoration;

    for (let index = 0; index < 38; index += 1) {
      const x = Phaser.Math.Between(10, Math.max(10, width - 10));
      const y = Phaser.Math.Between(10, Math.max(10, height - 10));
      const radius = Phaser.Math.FloatBetween(0.7, 1.8);
      decoration.fillStyle(index % 4 === 0 ? 0x7ce8dc : 0xffffff, Phaser.Math.FloatBetween(0.16, 0.5));
      decoration.fillCircle(x, y, radius);
    }
  }

  private spawnStar(): void {
    if (this.fallingStars.size >= 9) {
      return;
    }

    const size = Phaser.Math.Between(17, 26);
    const x = Phaser.Math.Between(32, Math.max(32, this.scale.width - 32));
    const star = this.add
      .star(x, -size, 5, size * 0.45, size, Phaser.Utils.Array.GetRandom(STAR_COLORS), 1)
      .setDepth(1)
      .setInteractive();

    star.setData("fallSpeed", Phaser.Math.Between(24, 42));
    star.input!.cursor = "pointer";
    star.on("pointerdown", () => this.popStar(star));
    this.fallingStars.add(star);

    this.tweens.add({
      targets: star,
      angle: Phaser.Math.Between(-24, 24),
      duration: Phaser.Math.Between(2500, 4200),
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  private popStar(star: Phaser.GameObjects.Star): void {
    if (!this.fallingStars.delete(star)) {
      return;
    }

    star.disableInteractive();
    this.score += 1;
    this.onScoreChange(this.score);
    this.playPopSound();

    const sparkle = this.add.circle(star.x, star.y, 5, 0xffd66b, 0.85).setDepth(2);
    const points = this.add
      .text(star.x, star.y - 8, "+1", {
        color: "#ffe6a3",
        fontFamily: "system-ui, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setDepth(3);

    this.tweens.add({
      targets: [star, sparkle],
      scale: 1.7,
      alpha: 0,
      duration: 190,
      ease: "Back.easeOut",
      onComplete: () => {
        star.destroy();
        sparkle.destroy();
      },
    });
    this.tweens.add({
      targets: points,
      y: points.y - 42,
      alpha: 0,
      duration: 520,
      ease: "Cubic.easeOut",
      onComplete: () => points.destroy(),
    });
  }

  private playPopSound(): void {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
      return;
    }

    this.audioContext ??= new AudioContextConstructor();
    const context = this.audioContext;
    void context.resume();

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(680, now);
    oscillator.frequency.exponentialRampToValueAtTime(1080, now + 0.11);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.13, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
  }
}
