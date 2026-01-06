import { Player } from './Player';
import { Input } from './Input';
import { Assets } from './Assets';
import { Bullet } from './Bullet';
import { Enemy, EnemyType } from './Enemy';
import { Boss } from './Boss';
import { Item, ItemType } from './Item';
import { Utils } from './utils';

export enum GameState {
    START,
    PLAYING,
    PAUSED,
    GAMEOVER
}

export class Game {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    lastTime: number = 0;

    player: Player;
    input: Input;
    assets: Assets;

    bullets: Bullet[] = [];
    enemies: Enemy[] = [];
    items: Item[] = [];
    boss: Boss | null = null;

    score: number = 0;
    highScore: number = 0;
    gameTime: number = 0;

    state: GameState = GameState.START;

    enemySpawnTimer: number = 0;
    bossSpawnScore: number = 1000;
    bossSpawned: boolean = false;

    settings = {
        sound: true,
        autoFire: true
    };

    backgroundY: number = 0;

    // UI Areas
    pauseBtnRect = { x: 0, y: 0, w: 40, h: 40 };

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;

        this.pauseBtnRect.x = canvas.width - 50;
        this.pauseBtnRect.y = 10;

        this.input = new Input();
        this.assets = new Assets();
        this.player = new Player(canvas.width, canvas.height);

        const saved = localStorage.getItem('1945_highscore');
        if (saved) this.highScore = parseInt(saved, 10);

        // Handle UI interaction
        window.addEventListener('touchstart', (e) => this.handleTouch(e));
        window.addEventListener('click', (e) => this.handleClick(e));
    }

    async start() {
        await this.assets.loadAll();
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    loop(timestamp: number) {
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        if (this.state === GameState.PLAYING) {
            this.update(dt);
        }

        this.draw();
        requestAnimationFrame((t) => this.loop(t));
    }

    handleTouch(e: TouchEvent) {
        const t = e.touches[0];
        this.handleInteraction(t.clientX, t.clientY);
    }

    handleClick(e: MouseEvent) {
        this.handleInteraction(e.clientX, e.clientY);
    }

    handleInteraction(cx: number, cy: number) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        const x = (cx - rect.left) * scaleX;
        const y = (cy - rect.top) * scaleY;

        if (this.state === GameState.START) {
            this.reset();
            this.state = GameState.PLAYING;
        } else if (this.state === GameState.GAMEOVER) {
            this.reset();
            this.state = GameState.PLAYING;
        } else if (this.state === GameState.PLAYING) {
            // Check Pause Button
            if (Utils.checkCollision({ x: x, y: y, width: 1, height: 1 },
                { x: this.pauseBtnRect.x, y: this.pauseBtnRect.y, width: this.pauseBtnRect.w, height: this.pauseBtnRect.h })) {
                this.state = GameState.PAUSED;
                return;
            }
        } else if (this.state === GameState.PAUSED) {
            // Resume area (center)
            if (y > this.canvas.height / 2 - 50 && y < this.canvas.height / 2 + 50) {
                this.state = GameState.PLAYING;
            }
            // Settings Toggles
            // Sound
            if (y > this.canvas.height / 2 + 60 && y < this.canvas.height / 2 + 90) {
                this.settings.sound = !this.settings.sound;
            }
            // AutoFire
            if (y > this.canvas.height / 2 + 100 && y < this.canvas.height / 2 + 130) {
                this.settings.autoFire = !this.settings.autoFire;
            }
        }
    }

    update(dt: number) {
        this.gameTime += dt;
        this.backgroundY = (this.backgroundY + 50 * dt) % this.canvas.height;

        // Player
        const inputVector = this.input.getVector();
        this.player.updateInput(dt, inputVector);

        // Shooting
        if (this.settings.autoFire) {
            const bullet = this.player.shoot();
            if (bullet) this.bullets.push(bullet);
        }

        // Spawning Enemies
        if (!this.bossSpawned) {
            this.enemySpawnTimer -= dt;
            if (this.enemySpawnTimer <= 0) {
                this.spawnEnemy();
                this.enemySpawnTimer = 1.5 - Math.min(this.gameTime / 60, 1.0);
            }

            if (this.score >= this.bossSpawnScore) {
                this.spawnBoss();
            }
        }

        // Update Entities
        this.bullets.forEach(b => b.update(dt));
        this.enemies.forEach(e => e.update(dt));
        this.items.forEach(i => i.update(dt));
        if (this.boss) {
            this.boss.update(dt);
            const bossBullets = this.boss.shoot();
            this.bullets.push(...bossBullets);
        }

        // Cleanup off-screen
        this.bullets = this.bullets.filter(b => b.active);
        this.enemies = this.enemies.filter(e => {
            if (e.y > this.canvas.height) return false;
            if (e.hp <= 0) return false;
            return true;
        });

        this.checkCollisions();
    }

    spawnEnemy() {
        const x = Math.random() * (this.canvas.width - 32);
        const rand = Math.random();
        let type = EnemyType.BASIC;
        if (rand > 0.7) type = EnemyType.ZIGZAG;
        if (rand > 0.9) type = EnemyType.FORMATION;

        this.enemies.push(new Enemy(x, -50, type));
    }

    spawnBoss() {
        this.bossSpawned = true;
        this.boss = new Boss(this.canvas.width, this.canvas.height);
    }

    checkCollisions() {
        // Bullets vs Enemies
        this.bullets.forEach(b => {
            if (!b.active) return;

            if (b.isPlayerBullet) {
                this.enemies.forEach(e => {
                    if (Utils.checkCollision(b.getBounds(), e.getBounds())) {
                        b.active = false;
                        e.hp--;
                        if (e.hp <= 0) {
                            this.handleEnemyDeath(e);
                        }
                    }
                });

                if (this.boss && Utils.checkCollision(b.getBounds(), this.boss.getBounds())) {
                    b.active = false;
                    this.boss.hp--;
                    if (this.boss.hp <= 0) {
                        this.handleBossDeath();
                    }
                }
            } else {
                if (Utils.checkCollision(b.getBounds(), this.player.getBounds())) {
                    b.active = false;
                    this.handlePlayerHit();
                }
            }
        });

        // Player vs Enemies
        this.enemies.forEach(e => {
            if (Utils.checkCollision(e.getBounds(), this.player.getBounds())) {
                e.hp = 0;
                this.handlePlayerHit();
            }
        });

        // Player vs Items
        this.items.forEach(i => {
            if (Utils.checkCollision(i.getBounds(), this.player.getBounds())) {
                i.active = false;
                if (i.itemType === ItemType.POWER) {
                    this.player.fireRate = Math.max(0.05, this.player.fireRate - 0.02);
                } else if (i.itemType === ItemType.SHIELD) {
                    this.player.hp++;
                }
                this.items = this.items.filter(item => item !== i);
            }
        });
    }

    handleEnemyDeath(e: Enemy) {
        this.score += 100;
        if (Math.random() < 0.1) {
            this.items.push(new Item(e.x, e.y, Math.random() > 0.5 ? ItemType.POWER : ItemType.SHIELD));
        }
    }

    handleBossDeath() {
        this.score += 5000;
        this.boss = null;
        this.bossSpawned = false;
        this.bossSpawnScore += 5000;
    }

    handlePlayerHit() {
        this.player.hp--;
        if (this.player.hp <= 0) {
            this.gameOver();
        }
    }

    gameOver() {
        this.state = GameState.GAMEOVER;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('1945_highscore', this.highScore.toString());
        }
    }

    draw() {
        // Clear
        this.ctx.fillStyle = '#000033';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Background Stars
        this.ctx.fillStyle = '#ccc';
        for (let i = 0; i < 30; i++) {
            const speed = (i % 3) + 1;
            const y = (this.backgroundY * speed + i * 137) % this.canvas.height;
            const x = (i * 53) % this.canvas.width;
            this.ctx.fillRect(x, y, 2, 2);
        }

        // Draw Game Objects
        this.player.draw(this.ctx, this.assets.getImage('player'));
        this.enemies.forEach(e => e.draw(this.ctx, this.assets.getImage(e.type)));
        this.bullets.forEach(b => b.draw(this.ctx, this.assets.getImage(b.isPlayerBullet ? 'bullet_player' : 'bullet_enemy')));
        this.items.forEach(i => i.draw(this.ctx, this.assets.getImage(i.itemType)));
        if (this.boss) this.boss.draw(this.ctx, this.assets.getImage('boss'));

        // UI
        this.ctx.fillStyle = 'white';
        this.ctx.font = '20px Inter, sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`Score: ${this.score}`, 10, 30);
        this.ctx.fillText(`HP: ${this.player.hp}`, 10, 60);

        if (this.bossSpawned && this.boss) {
            const barW = 200;
            const barH = 10;
            const barX = (this.canvas.width - barW) / 2;
            this.ctx.fillStyle = 'red';
            this.ctx.fillRect(barX, 10, barW * (this.boss.hp / this.boss.maxHp), barH);
            this.ctx.strokeStyle = 'white';
            this.ctx.strokeRect(barX, 10, barW, barH);
        }

        if (this.state === GameState.PLAYING) {
            // Pause Button
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.fillRect(this.pauseBtnRect.x, this.pauseBtnRect.y, this.pauseBtnRect.w, this.pauseBtnRect.h);
            this.ctx.fillStyle = 'black';
            this.ctx.fillRect(this.pauseBtnRect.x + 10, this.pauseBtnRect.y + 10, 8, 20);
            this.ctx.fillRect(this.pauseBtnRect.x + 22, this.pauseBtnRect.y + 10, 8, 20);
        }

        if (this.state === GameState.START) {
            this.drawOverlay('1945 WEB', 'Tap to Start');
        } else if (this.state === GameState.GAMEOVER) {
            this.drawOverlay('GAME OVER', `Score: ${this.score}\nTap to Retry`);
        } else if (this.state === GameState.PAUSED) {
            this.drawPauseMenu();
        }
    }

    drawOverlay(title: string, subtitle: string) {
        this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 40px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(title, this.canvas.width / 2, this.canvas.height / 2 - 20);

        this.ctx.font = '20px Inter, sans-serif';
        const lines = subtitle.split('\n');
        lines.forEach((line, i) => {
            this.ctx.fillText(line, this.canvas.width / 2, this.canvas.height / 2 + 30 + (i * 30));
        });
    }

    drawPauseMenu() {
        this.ctx.fillStyle = 'rgba(0,0,0,0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 30px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2 - 50);

        this.ctx.font = '20px Inter, sans-serif';
        this.ctx.fillText('Tap Center to Resume', this.canvas.width / 2, this.canvas.height / 2);

        // Settings
        this.ctx.fillText(`Sound: ${this.settings.sound ? 'ON' : 'OFF'}`, this.canvas.width / 2, this.canvas.height / 2 + 70);
        this.ctx.fillText(`AutoFire: ${this.settings.autoFire ? 'ON' : 'OFF'}`, this.canvas.width / 2, this.canvas.height / 2 + 110);
    }

    reset() {
        this.score = 0;
        this.player.hp = 3;
        this.player.x = this.canvas.width / 2 - 16;
        this.player.y = this.canvas.height - 100;
        this.enemies = [];
        this.bullets = [];
        this.items = [];
        this.boss = null;
        this.bossSpawned = false;
        this.gameTime = 0;
        this.enemySpawnTimer = 0;
    }
}
