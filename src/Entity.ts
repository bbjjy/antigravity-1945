export class Entity {
    x: number;
    y: number;
    width: number;
    height: number;
    vx: number = 0;
    vy: number = 0;
    type: string;
    active: boolean = true;
    hp: number = 1;

    constructor(x: number, y: number, width: number, height: number, type: string) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
    }

    update(dt: number) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }

    draw(ctx: CanvasRenderingContext2D, img: HTMLImageElement | HTMLCanvasElement | null) {
        if (img) {
            ctx.drawImage(img, this.x, this.y, this.width, this.height);
        } else {
            ctx.fillStyle = 'white';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }

    getBounds() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }
}
