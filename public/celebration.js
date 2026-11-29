// Party effects shown once the countdown is complete. Loaded on demand by
// script.js, so visitors never download it while the countdown is running.
(() => {
  const page = document.querySelector(".countdown-page");
  if (!page || page.querySelector(".celebration")) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const random = (min, max) => min + Math.random() * (max - min);
  const pick = (items) => items[Math.floor(Math.random() * items.length)];

  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    return element;
  };

  const withVars = (element, vars) => {
    for (const [name, value] of Object.entries(vars)) {
      element.style.setProperty(`--${name}`, value);
    }
    return element;
  };

  // ---------------------------------------------------------------- Scenery

  const layer = make("div", "celebration");
  layer.setAttribute("aria-hidden", "true");

  layer.append(make("div", "party-lights"));

  const disco = make("div", "disco");
  disco.append(make("span", "disco-ball", "🪩"));
  layer.append(disco);

  for (let i = 0; i < 18; i += 1) {
    layer.append(
      withVars(make("span", "sparkle", pick(["✨", "⭐", "🌟", "💫"])), {
        x: `${random(3, 95).toFixed(1)}%`,
        y: `${random(4, 90).toFixed(1)}%`,
        size: `${random(0.9, 2).toFixed(2)}rem`,
        duration: `${random(1.6, 3.2).toFixed(2)}s`,
        delay: `${random(-4, 0).toFixed(2)}s`,
      }),
    );
  }

  for (let i = 0; i < 12; i += 1) {
    const balloon = withVars(make("span", "balloon"), {
      x: `${random(2, 94).toFixed(1)}%`,
      size: `${random(2.2, 3.8).toFixed(2)}rem`,
      hue: `${Math.round(random(0, 360))}deg`,
      duration: `${random(11, 19).toFixed(1)}s`,
      delay: `${random(-19, 0).toFixed(1)}s`,
      rest: `${random(20, 80).toFixed(1)}vh`,
    });
    balloon.append(withVars(make("span", "balloon-body", "🎈"), {
      sway: `${random(2.4, 3.6).toFixed(2)}s`,
    }));
    layer.append(balloon);
  }

  const parade = make("div", "unicorn-parade");
  for (let i = 0; i < 5; i += 1) {
    const dancer = withVars(make("span", "dancer"), { delay: `${(i * -0.17).toFixed(2)}s` });
    dancer.append(make("span", "dancer-body", "🦄"));
    parade.append(dancer);
  }
  layer.append(parade);

  const poppers = [make("span", "popper popper-left", "🎉"), make("span", "popper popper-right", "🎉")];
  layer.append(...poppers);

  const galloper = make("div", "galloper");
  galloper.append(make("span", "rainbow-trail"), make("span", "galloper-body", "🦄"));
  layer.append(galloper);

  const canvas = make("canvas", "confetti");
  layer.append(canvas);

  page.append(layer);
  page.classList.add("is-celebrating");

  // --------------------------------------------------------------- Confetti

  const context = canvas.getContext("2d");
  if (!context) return;

  const colors = ["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0", "#b388ff", "#ff9ff3", "#f7f3ea", "#eebd74"];
  const particles = [];
  const maxParticles = 900;
  let width = 0;
  let height = 0;

  const paper = (x, y, vx, vy) => ({
    kind: "paper",
    x,
    y,
    vx,
    vy,
    w: random(6, 11),
    h: random(9, 16),
    rotation: random(0, Math.PI * 2),
    spin: random(-6, 6),
    wobble: random(0, Math.PI * 2),
    wobbleSpeed: random(4, 10),
    color: pick(colors),
  });

  const spark = (x, y, angle, speed, color) => ({
    kind: "spark",
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: random(1.6, 3),
    life: random(0.9, 1.6),
    maxLife: 1.6,
    color,
  });

  const addParticle = (particle) => {
    if (particles.length < maxParticles) particles.push(particle);
  };

  const fireCannon = (side) => {
    const fromLeft = side === "left";
    const x = fromLeft ? 40 : width - 40;
    const y = height - 40;
    for (let i = 0; i < 70; i += 1) {
      const vx = random(180, 720) * (fromLeft ? 1 : -1);
      addParticle(paper(x, y, vx, -random(650, 1150)));
    }
    poppers[fromLeft ? 0 : 1].animate(
      [
        { transform: "scale(1) rotate(0deg)" },
        { transform: "scale(1.4) rotate(-14deg)" },
        { transform: "scale(1) rotate(0deg)" },
      ],
      { duration: 450, easing: "ease-out" },
    );
  };

  const fireFirework = () => {
    const x = random(0.15, 0.85) * width;
    const y = random(0.1, 0.42) * height;
    const color = pick(colors);
    const accent = pick(colors);
    const count = Math.round(random(55, 85));
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + random(-0.05, 0.05);
      addParticle(spark(x, y, angle, random(140, 300), i % 3 === 0 ? accent : color));
    }
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const drawPaper = (p) => {
    context.save();
    context.translate(p.x, p.y);
    context.rotate(p.rotation);
    context.scale(1, Math.cos(p.wobble));
    context.fillStyle = p.color;
    context.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    context.restore();
  };

  const drawSpark = (p) => {
    context.globalAlpha = Math.max(0, p.life / p.maxLife);
    context.fillStyle = p.color;
    context.beginPath();
    context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
  };

  resize();
  new ResizeObserver(() => {
    resize();
    if (reduceMotion) drawStill();
  }).observe(canvas);

  // Without motion, scatter a single still layer of confetti and stop.
  function drawStill() {
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < 90; i += 1) {
      drawPaper(paper(random(0, width), random(0, height), 0, 0));
    }
  }

  if (reduceMotion) {
    drawStill();
    return;
  }

  let last = performance.now();
  let rain = 0;
  let nextBurst = 0.4;
  let burstCount = 0;

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    rain += dt * 18 * Math.max(0.5, width / 1200);
    while (rain >= 1) {
      rain -= 1;
      addParticle(paper(random(0, width), -20, random(-40, 40), random(40, 120)));
    }

    nextBurst -= dt;
    if (nextBurst <= 0) {
      if (burstCount === 0 || Math.random() < 0.35) {
        fireCannon("left");
        fireCannon("right");
      } else {
        fireFirework();
        if (Math.random() < 0.4) fireFirework();
      }
      burstCount += 1;
      nextBurst = random(1.4, 3.2);
    }

    context.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      if (p.kind === "paper") {
        p.vx -= p.vx * 1.6 * dt;
        p.vy += (230 - p.vy * 1.6) * dt;
        p.rotation += p.spin * dt;
        p.wobble += p.wobbleSpeed * dt;
      } else {
        p.vx -= p.vx * 1.3 * dt;
        p.vy += (70 - p.vy * 1.3) * dt;
        p.life -= dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.y > height + 30 || p.x < -60 || p.x > width + 60 || p.life <= 0) {
        particles.splice(i, 1);
      } else if (p.kind === "paper") {
        drawPaper(p);
      } else {
        drawSpark(p);
      }
    }

    window.requestAnimationFrame(frame);
  };

  window.requestAnimationFrame(frame);
})();
