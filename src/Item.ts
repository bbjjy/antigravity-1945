import { Entity } from './Entity';

export enum ItemType {
    POWER = 'item_power',
    SHIELD = 'item_shield'
}

export class Item extends Entity {
    itemType: ItemType;

    constructor(x: number, y: number, type: ItemType) {
        super(x, y, 16, 16, type);
        this.itemType = type;
        this.vy = 100;
    }

    update(dt: number) {
        super.update(dt);
    }
}
