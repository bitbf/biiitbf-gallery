// The original Framer cover uses the Unicorn Studio “Folds” scene.
// A single canvas moves between routes so navigation never stacks WebGL contexts.
(() => {
  'use strict';

  const layer = document.createElement('span');
  layer.className = 'cover-effect';
  layer.setAttribute('aria-hidden', 'true');
  let started = false;
  let scene = null;

  function fit() {
    if (!scene || !layer.isConnected) return;
    const wasVisible = scene.isInView;
    scene.setVisibilityState();
    if (scene.canvasWidth !== layer.offsetWidth || scene.canvasHeight !== layer.offsetHeight) {
      scene.resize();
    }
    // Wake the animation after jumping from a scrolled page to the next cover.
    if (!wasVisible && scene.isInView) window.dispatchEvent(new Event('scroll'));
  }

  async function start() {
    // file:// pages cannot fetch a sibling JSON or use a file:// image as a WebGL texture.
    // The packed scene has its PNG embedded. The loader reads the JSON via a data URL.
    const engine = window.UnicornStudio;
    if (!engine || !window.biiitbfFolds || !document.createElement('canvas').getContext('webgl2')) {
      useCanvasFallback();
      return;
    }
    try {
      scene = await engine.addScene({
        element: layer,
        projectId: 'YnADGzDD7LGB9cUocyyN',
        filePath: 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(window.biiitbfFolds)),
        dpi: 1,
        scale: 1,
        fps: 60
      });
      layer.dataset.renderer = 'folds';
      fit();
      new ResizeObserver(fit).observe(layer);
    } catch (error) {
      console.warn('Folds 加载失败，已切换到二维绘制。', error);
      engine.destroy();
      useCanvasFallback();
    }
  }

  window.mountCoverEffect = cover => {
    if (!cover) return;
    cover.append(layer);
    if (!started) {
      started = true;
      start();
    } else {
      fit();
    }
  };

  // Approximate the fading diagonal highlights in browsers without WebGL 2.
  // Render only while the pointer has recently moved.
  function useCanvasFallback() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    layer.replaceChildren(canvas);
    layer.dataset.renderer = 'canvas2d';
    let trail = [];
    let frame = 0;
    const life = 920;
    const tilt = .11 * 2 * Math.PI;
    function move(e) {
      const r = layer.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      if (canvas.width !== layer.clientWidth || canvas.height !== layer.clientHeight) {
        canvas.width = layer.clientWidth;
        canvas.height = layer.clientHeight;
        trail = [];
      }
      const prev = trail.at(-1);
      const t = performance.now();
      if (prev && Math.hypot(x - prev.x, y - prev.y) < 4 && t - prev.t < 30) return;
      trail.push({x,y,t});
      if (trail.length > 75) trail.shift();
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function draw(now) {
      const {width:w, height:h} = canvas;
      ctx.clearRect(0,0,w,h);
      trail = trail.filter(p => now - p.t < life);
      const step = Math.min(w,h) / 16;
      for (let i=0; i<trail.length; i+=2) {
        const p = trail[i], age = Math.max(0, (now - p.t) / life);
        const fade = (1-age)**2;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(tilt);
        const phase = (p.y * Math.cos(tilt) - p.x * Math.sin(tilt)) % step;
        for (let n=-2; n<=2; n++) {
          const y = n*step - phase;
          const strength = Math.exp(-.35*(y/step)**2);
          const half = step*(3.5 - age)*strength;
          const height = step*.55*strength;
          const shine = ctx.createLinearGradient(0,y-height,0,y+height);
          shine.addColorStop(0,'rgba(255,255,255,0)');
          shine.addColorStop(.39,'rgba(250,233,206,.45)');
          shine.addColorStop(.49,'rgba(150,213,255,.8)');
          shine.addColorStop(.51,'rgba(12,22,50,.52)');
          shine.addColorStop(1,'rgba(13,22,41,0)');
          ctx.fillStyle = shine;
          ctx.globalAlpha = .32*fade*strength;
          ctx.beginPath();
          ctx.moveTo(-half,y);
          ctx.quadraticCurveTo(0,y-height*1.8,half,y);
          ctx.quadraticCurveTo(0,y+height*1.8,-half,y);
          ctx.fill();
        }
        ctx.restore();
      }
      frame = trail.length ? requestAnimationFrame(draw) : 0;
    }
    window.addEventListener('pointermove', move, {passive:true});
  }
})();
