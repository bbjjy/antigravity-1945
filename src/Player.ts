import { Entity } from './Entity';
import { Bullet } from './Bullet';
import { Utils } from './utils';

export class Player extends Entity {
    speed: number = 500;
    fireTimer: number = 0;
    fireRate: number = 0.15; // Seconds between shots
    canvasWidth: number;
    canvasHeight: number;

    constructor(canvasWidth: number, canvasHeight: number) {
        super(canvasWidth / 2 - 16, canvasHeight - 100, 32, 32, 'player');
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.hp = 3;
    }

    updateInput(dt: number, inputVector: { x: number, y: number }) {
        this.vx = inputVector.x * this.speed;
        this.vy = inputVector.y * this.speed;

        this.update(dt);
    }

    update(dt: number) {
        super.update(dt);

        // Clamp to screen
        this.x = Utils.clamp(this.x, 0, this.canvasWidth - this.width);

        // Limit vertical movement to bottom 1/3
        const minY = this.canvasHeight * 0.66;
        const maxY = this.canvasHeight - this.height;
        this.y = Utils.clamp(this.y, minY, maxY);

        // Auto fire handled in Game loop or here? 
        // Let's return bullets to spawn
        this.fireTimer -= dt;
    }

    shoot(): Bullet | null {
        if (this.fireTimer <= 0) {
            this.fireTimer = this.fireRate;
            return new Bullet(this.x + this.width / 2 - 4, this.y, true);
        }
        return null;
    }
}
