
const canvas = document.getElementById("networkBackground");
const ctx = canvas.getContext("2d");

let particles = [];
let width;
let height;
let animationFrame;

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width < 600 ? 35 : 85;

    particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 1.8 + 1
    }));
}

function drawBackground() {
    ctx.clearRect(0, 0, width, height);

    // Draw moving network particles
    particles.forEach((particle, index) => {

        if (!reducedMotion) {
            particle.x += particle.vx;
            particle.y += particle.vy;
        }

        // Keep particles inside the screen
        if (particle.x < 0 || particle.x > width) {
            particle.vx *= -1;
        }

        if (particle.y < 0 || particle.y > height) {
            particle.vy *= -1;
        }

        // Draw connections between nearby particles
        for (let j = index + 1; j < particles.length; j++) {

            const other = particles[j];

            const dx = particle.x - other.x;
            const dy = particle.y - other.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 150) {

                const opacity = 1 - distance / 150;

                ctx.beginPath();
                ctx.moveTo(particle.x, particle.y);
                ctx.lineTo(other.x, other.y);

                ctx.strokeStyle =
                    `rgba(32, 201, 151, ${opacity * 0.22})`;

                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }

        // Draw glowing nodes
        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "rgba(32, 201, 151, 0.75)";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#20c997";
        ctx.fill();

        ctx.shadowBlur = 0;
    });

    if (!reducedMotion) {
        animationFrame = requestAnimationFrame(drawBackground);
    }
}

resizeCanvas();
drawBackground();

window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    drawBackground();
});
