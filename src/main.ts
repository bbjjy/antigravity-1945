import './style.css'
import { Game } from './Game'

window.addEventListener('load', () => {
  const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement
  if (canvas) {
    // Set canvas size to fit window but maintain aspect ratio if needed,
    // or just full screen for mobile feel.
    // For now, let's make it fixed width for mobile emulation if desktop, or full if mobile.

    const resize = () => {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

      if (isMobile) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      } else {
        // Desktop: Fixed aspect ratio (e.g. 9:16)
        const aspect = 9 / 16;
        const h = window.innerHeight;
        const w = h * aspect;
        canvas.width = w;
        canvas.height = h;
      }
    }

    resize();
    window.addEventListener('resize', resize);

    const game = new Game(canvas);
    game.start();
  } else {
    console.error('Canvas element not found');
  }
})
