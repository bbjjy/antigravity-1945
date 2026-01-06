export class Input {
    keys: { [key: string]: boolean } = {};
    touch: { active: boolean, x: number, y: number, startX: number, startY: number } = {
        active: false, x: 0, y: 0, startX: 0, startY: 0
    };
    joystickVector: { x: number, y: number } = { x: 0, y: 0 };

    constructor() {
        window.addEventListener('keydown', (e) => this.keys[e.code] = true);
        window.addEventListener('keyup', (e) => this.keys[e.code] = false);

        window.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        window.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        window.addEventListener('touchend', () => this.handleTouchEnd());
    }

    private handleTouchStart(e: TouchEvent) {
        // e.preventDefault();
        const touch = e.touches[0];
        this.touch.active = true;
        this.touch.startX = touch.clientX;
        this.touch.startY = touch.clientY;
        this.touch.x = touch.clientX;
        this.touch.y = touch.clientY;
        this.joystickVector = { x: 0, y: 0 };
    }

    private handleTouchMove(e: TouchEvent) {
        // e.preventDefault();
        if (!this.touch.active) return;
        const touch = e.touches[0];
        this.touch.x = touch.clientX;
        this.touch.y = touch.clientY;

        const dx = this.touch.x - this.touch.startX;
        const dy = this.touch.y - this.touch.startY;

        // Normalize vector
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDrag = 50; // Joystick radius

        if (distance > 0) {
            const scale = Math.min(distance, maxDrag) / maxDrag;
            this.joystickVector = {
                x: (dx / distance) * scale,
                y: (dy / distance) * scale
            };
        }
    }

    private handleTouchEnd() {
        this.touch.active = false;
        this.joystickVector = { x: 0, y: 0 };
    }

    getVector(): { x: number, y: number } {
        let x = 0;
        let y = 0;

        if (this.keys['ArrowLeft'] || this.keys['KeyA']) x -= 1;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) x += 1;
        if (this.keys['ArrowUp'] || this.keys['KeyW']) y -= 1;
        if (this.keys['ArrowDown'] || this.keys['KeyS']) y += 1;

        // Normalize keyboard input
        if (x !== 0 || y !== 0) {
            const length = Math.sqrt(x * x + y * y);
            x /= length;
            y /= length;
        }

        // Combine with touch
        if (this.touch.active) {
            x = this.joystickVector.x;
            y = this.joystickVector.y;
        }

        return { x, y };
    }
}
