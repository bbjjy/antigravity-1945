import { Entity } from './Entity';

export enum EnemyType {
    BASIC = 'enemy_basic',
    ZIGZAG = 'enemy_zigzag',
    FORMATION = 'enemy_formation'
}

export class Enemy extends Entity {
    enemyType: EnemyType;
    timeAlive: number = 0;
    initialX: number;

    constructor(x: number, y: number, type: EnemyType) {
        super(x, y, 32, 32, type);
        this.enemyType = type;
        this.initialX = x;

        if (type === EnemyType.BASIC) {
            this.vy = 150;
        } else if (type === EnemyType.ZIGZAG) {
            this.vy = 200;
            this.width = 24;
            this.height = 24;
        } else if (type === EnemyType.FORMATION) {
            this.vy = 180;
        }

        this.hp = type === EnemyType.BASIC ? 1 : 2;
    }

    update(dt: number) {
        this.timeAlive += dt;

        if (this.enemyType === EnemyType.ZIGZAG) {
            this.vx = Math.sin(this.timeAlive * 3) * 150;
        }

        super.update(dt);
    }
}
