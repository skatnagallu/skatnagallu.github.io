/**
 * Interactive Cursor Particle Effect
 * Creates a persistent grid of particles.
 * Particles form a 2D sine wave (ripples) centered around the cursor.
 * A central dead-zone exists around the cursor.
 * Particles are limited to 2 periods of the sine wave and colored by distance.
 */

(function () {
    const config = {
        spacing: window.innerWidth < 768 ? 75 : 50, // Sparser on mobile for better performance
        emptyRadius: 120, // Increased empty area around cursor
        waveFrequency: 0.03, // Spatial frequency of the sine wave
        waveSpeed: 0.003, // Temporal speed of the breathing/rippling
        dampingFactor: 0.006, // Exponential decay of the wave's energy
        maxRadius: 3.5, // Reduced max particle size
    };

    // Calculate the distance of two full sine wave periods
    // Period T = 2 * PI / frequency
    const periodDistance = (2 * Math.PI) / config.waveFrequency;
    const maxVisibleDistance = config.emptyRadius + (2 * periodDistance);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '0';
    document.body.appendChild(canvas);

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    // Start mouse off-screen or in center
    let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        // Dynamically adjust density if moving between mobile/desktop modes
        config.spacing = width < 768 ? 75 : 50; 
    });

    // Desktop Mouse Events
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    // Mobile Touch Events
    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            mouse.x = e.touches[0].clientX;
            mouse.y = e.touches[0].clientY;
        }
    }, { passive: true });

    window.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
            mouse.x = e.touches[0].clientX;
            mouse.y = e.touches[0].clientY;
        }
    }, { passive: true });

    // Pseudo-random function based on coordinates to keep offsets static
    function seededRandom(x, y) {
        let n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453123;
        return n - Math.floor(n);
    }

    function animate(time) {
        ctx.clearRect(0, 0, width, height);

        for (let x = 0; x < width; x += config.spacing) {
            for (let y = 0; y < height; y += config.spacing) {
                
                // Add a static organic jitter so it doesn't look like a rigid grid
                const gridOffsetX = (seededRandom(x, y) - 0.5) * config.spacing * 1.2;
                const gridOffsetY = (seededRandom(x + 100, y + 100) - 0.5) * config.spacing * 1.2;
                
                const baseX = x + gridOffsetX;
                const baseY = y + gridOffsetY;

                const dx = baseX - mouse.x;
                const dy = baseY - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // 1. "no particles at certain radius"
                // 2. "limit the particles to just 2 periods"
                if (dist < config.emptyRadius || dist > maxVisibleDistance) {
                    continue;
                }
                
                // Damped Harmonic Oscillator:
                const relDist = dist - config.emptyRadius;
                const wave = Math.sin(dist * config.waveFrequency - time * config.waveSpeed);
                const damping = Math.exp(-relDist * config.dampingFactor);
                
                // Multiply the sine wave by the exponential decay
                const dampedWave = wave * damping;
                
                // Map wave from [-1, 1] to [0, 1]
                const waveNormalized = (dampedWave + 1) / 2;
                
                // Apply to their size (pulsing from 0.5 to maxRadius)
                let radius = 0.5 + waveNormalized * (config.maxRadius - 0.5);

                // Smooth fade in at the inner boundary, and smooth fade out at the outer boundary
                let opacity = 1;
                const fadeMargin = 50;
                if (dist < config.emptyRadius + fadeMargin) {
                    opacity = (dist - config.emptyRadius) / fadeMargin;
                } else if (dist > maxVisibleDistance - fadeMargin) {
                    opacity = (maxVisibleDistance - dist) / fadeMargin;
                }

                // Base color by distance: Cyan (Hue 190) to Violet (Hue 250)
                const distanceProgress = (dist - config.emptyRadius) / (maxVisibleDistance - config.emptyRadius);
                const baseHue = 190 + (distanceProgress * 60); 
                
                // Add a static, subtle random color variation so they don't look uniform
                // Random value between -25 and +25 hue
                const hueJitter = (seededRandom(x * 1.5, y * 1.5) - 0.5) * 50;
                
                const hue = baseHue + hueJitter;
                const color = `hsla(${hue}, 90%, 65%, ${opacity * 0.5})`;

                // Add slight wavy positional offset, damped by distance
                const offsetX = (dx / dist) * dampedWave * 5;
                const offsetY = (dy / dist) * dampedWave * 5;

                ctx.beginPath();
                ctx.arc(baseX + offsetX, baseY + offsetY, radius, 0, Math.PI * 2);
                ctx.fillStyle = color;
                
                if (radius > 2) {
                    ctx.shadowBlur = 4;
                    ctx.shadowColor = color;
                } else {
                    ctx.shadowBlur = 0;
                }
                
                ctx.fill();
            }
        }

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
})();
