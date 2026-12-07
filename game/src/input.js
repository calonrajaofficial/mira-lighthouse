// Pointer and keyboard input, translated into logical 1280x720 coordinates.
// Pointer events cover mouse and touch; the canvas scales to the window,
// so every event is mapped back through its bounding rectangle.
export function createInput(canvas, onClick, onHover, onKey) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    onHover(toLogical(event));
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    onClick(toLogical(event));
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    onKey(event.key.toLowerCase());
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}
