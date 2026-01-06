export class Assets {
    images: { [key: string]: HTMLImageElement | HTMLCanvasElement } = {};
    sounds: { [key: string]: HTMLAudioElement } = {};

    async loadAll() {
        // Generate placeholders
        this.images['player'] = this.createPlaceholder(32, 32, '#00ff00');
        this.images['enemy_basic'] = this.createPlaceholder(32, 32, '#ff0000');
        this.images['enemy_zigzag'] = this.createPlaceholder(24, 24, '#ff00ff');
        this.images['bullet_player'] = this.createPlaceholder(8, 16, '#ffff00');
        this.images['bullet_enemy'] = this.createPlaceholder(8, 8, '#ffaaaa');
        this.images['boss'] = this.createPlaceholder(64, 64, '#aa0000');
        this.images['item_power'] = this.createPlaceholder(16, 16, '#00ffff');
        this.images['item_shield'] = this.createPlaceholder(16, 16, '#ffffff');
    }

    createPlaceholder(w: number, h: number, color: string): HTMLCanvasElement {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, w, h);
        return canvas;
    }

    getImage(key: string) {
        return this.images[key];
    }
}
