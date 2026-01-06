import { Entity } from './Entity';

export class Bullet extends Entity {
    isPlayerBullet: boolean;

    constructor(x: number, y: number, isPlayerBullet: boolean) {
        super(x, y, isPlayerBullet ? 8 : 8, isPlayerBullet ? 16 : 8, 'bullet');
        this.isPlayerBullet = isPlayerBullet;
        this.vy = isPlayerBullet ? -500 : 300; // Speed pix/sec
    }

    update(dt: number) {
        super.update(dt);
        // Deactivate if out of bounds (handled by manager typically, but check here too)
        if (this.y < -50 || this.y > 1000) { // arbitrary bounds, will check canvas height in manager
            this.active = false;
        }
    }
}
