import { Entity } from './Entity';
import { Bullet } from './Bullet';

export class Boss extends Entity {
    phase: number = 1;
    maxHp: number = 50;
    canvasWidth: number;
    canvasHeight: number;
    fireTimer: number = 0;
    moveTimer: number = 0;
    targetX: number = 0;

    constructor(canvasWidth: number, canvasHeight: number) {
        super(canvasWidth / 2 - 32, -100, 64, 64, 'boss');
        this.hp = this.maxHp;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.targetX = canvasWidth / 2 - 32;
    }

    update(dt: number) {
        this.moveTimer += dt;
        this.fireTimer -= dt;

        // Movement Logic
        // Move into screen
        if (this.y < 50) {
            this.vy = 50;
        } else {
            this.vy = 0;
            // Strafe left/right
            if (Math.abs(this.x - this.targetX) < 5) {
                this.targetX = Math.random() * (this.canvasWidth - this.width);
            }
            this.vx = (this.targetX - this.x) > 0 ? 50 : -50;
            if (this.phase === 2) this.vx *= 1.5;
        }

        super.update(dt);

        // Check Phase
        if (this.hp <= this.maxHp * 0.5 && this.phase === 1) {
            this.phase = 2;
        }
    }

    shoot(): Bullet[] {
        const bullets: Bullet[] = [];

        if (this.fireTimer <= 0 && this.y >= 50) {
            this.fireTimer = this.phase === 1 ? 1.0 : 0.6;

            // 3-way shot
            const b1 = new Bullet(this.x + this.width / 2 - 4, this.y + this.height, false);
            const b2 = new Bullet(this.x + this.width / 2 - 4, this.y + this.height, false);
            const b3 = new Bullet(this.x + this.width / 2 - 4, this.y + this.height, false);

            b1.vx = 0;
            b2.vx = -100;
            b3.vx = 100;

            bullets.push(b1, b2, b3);

            if (this.phase === 2) {
                // Add 2 more
                const b4 = new Bullet(this.x + this.width / 2 - 4, this.y + this.height, false);
                const b5 = new Bullet(this.x + this.width / 2 - 4, this.y + this.height, false);
                b4.vx = -200;
                b5.vx = 200;
                bullets.push(b4, b5);
            }
        }
        return bullets;
    }
}
