/**
 * Zafkiel Visual Superior EX – Animasi 2D Interaktif, Partikel, Aura & Indikator Manusia Kompleks
 * Author: Arifi Razzaq (Enhanced by Gemini)
 * Version: Superior Extreme 2.0
 */

class ZafkielVisual {
    /**
     * @param {ZafkielCore} zafkielCore Instance dari ZafkielCore.
     */
    constructor(zafkielCore) {
        this.zafkiel = zafkielCore;
        this.ctx = zafkielCore.ctx;
        this.particles = [];
        this.maxParticles = 100;
        this.screenShake = 0;
    }

    /**
     * Loop render utama.
     */
    updateAndDraw() {
        const { ctx } = this;
        // Terapkan screen shake jika aktif
        if (this.screenShake > 0) {
            const shakeX = (Math.random() - 0.5) * this.screenShake;
            const shakeY = (Math.random() - 0.5) * this.screenShake;
            ctx.save();
            ctx.translate(shakeX, shakeY);
            this.screenShake *= 0.9; // Redam getaran
        }

        // Bersihkan canvas
        ctx.fillStyle = 'rgba(10, 10, 15, 0.4)'; // Efek motion blur
        ctx.fillRect(0, 0, 600, 400);

        this.drawHumans();
        this.drawAura();
        this.drawZafkiel();
        this.drawEnergyBar();
        this.drawName();
        this.updateAndDrawParticles();

        if (this.screenShake > 0) {
            ctx.restore();
        }
    }

    /**
     * Menggambar Zafkiel dengan warna berdasarkan mood dominan.
     */
    drawZafkiel() {
        const { ctx, zafkiel } = this;
        const color = this.getMoodColor(zafkiel.currentDominantMood);
        ctx.beginPath();
        ctx.arc(zafkiel.x, zafkiel.y, zafkiel.radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 25;
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow
    }

    /**
     * Menggambar aura dinamis di sekitar Zafkiel.
     */
    drawAura() {
        const { ctx, zafkiel } = this;
        const auraSize = zafkiel.radius + 15 + Math.sin(Date.now() / 500) * 5 * (zafkiel.energy / 100);
        const color = this.getMoodColor(zafkiel.currentDominantMood);
        
        ctx.beginPath();
        ctx.arc(zafkiel.x, zafkiel.y, auraSize, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(zafkiel.x, zafkiel.y, zafkiel.radius, zafkiel.x, zafkiel.y, auraSize);
        gradient.addColorStop(0, 'rgba(255,255,255,0)');
        gradient.addColorStop(1, `${color}33`); // Transparansi rendah
        ctx.fillStyle = gradient;
        ctx.fill();
    }
    
    /**
     * Menggambar semua manusia yang dikenal di canvas beserta indikatornya.
     */
    drawHumans() {
        const { ctx, zafkiel } = this;
        for (const name in zafkiel.knownHumans) {
            const human = zafkiel.knownHumans[name];
            
            // Reputasi (lingkaran luar)
            const repColor = human.reputasi > 0 ? `rgba(0, 255, 128, ${Math.min(human.reputasi/50, 0.8)})` : `rgba(255, 0, 64, ${Math.min(Math.abs(human.reputasi)/50, 0.8)})`;
            ctx.beginPath();
            ctx.arc(human.x, human.y, 15, 0, 2 * Math.PI);
            ctx.strokeStyle = repColor;
            ctx.lineWidth = 4;
            ctx.stroke();

            // Trust (lingkaran dalam)
            const trustColor = `rgba(0, 191, 255, ${Math.min(Math.abs(human.trust)/20, 1)})`;
            ctx.beginPath();
            ctx.arc(human.x, human.y, 8, 0, 2 * Math.PI);
            ctx.fillStyle = trustColor;
            ctx.fill();

            // Nama
            ctx.fillStyle = "#fff";
            ctx.font = "12px Consolas";
            ctx.textAlign = "center";
            ctx.fillText(name, human.x, human.y - 20);
        }
    }

    /**
     * Menggambar energy bar di bawah Zafkiel.
     */
    drawEnergyBar() {
        const { ctx, zafkiel } = this;
        const barWidth = zafkiel.radius * 2;
        ctx.fillStyle = "#333";
        ctx.fillRect(zafkiel.x - zafkiel.radius, zafkiel.y + zafkiel.radius + 10, barWidth, 8);
        const energyColor = zafkiel.energy < 20 ? "#f00" : "#0af";
        ctx.fillStyle = energyColor;
        ctx.fillRect(zafkiel.x - zafkiel.radius, zafkiel.y + zafkiel.radius + 10, (zafkiel.energy / 100) * barWidth, 8);
    }
    
    /**
     * Menulis nama Zafkiel.
     */
    drawName() {
        const { ctx, zafkiel } = this;
        ctx.fillStyle = "white";
        ctx.font = "14px Consolas";
        ctx.textAlign = "center";
        ctx.fillText(zafkiel.name, zafkiel.x, zafkiel.y - zafkiel.radius - 10);
    }
    
    /**
     * Membuat partikel untuk sebuah event.
     * @param {number} x Posisi x
     * @param {number} y Posisi y
     * @param {string} type Tipe event ('energy', 'danger', 'happy')
     */
    createParticles(x, y, type) {
        const count = 20;
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) return;
            let color;
            switch(type) {
                case 'energy': color = '0, 170, 255'; break;
                case 'danger': color = '255, 0, 64'; break;
                case 'happy': color = '255, 255, 0'; break;
                default: color = '255, 255, 255';
            }
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 50 + Math.random() * 50,
                color
            });
        }
    }
    
    /**
     * Update dan render semua partikel.
     */
    updateAndDrawParticles() {
        const { ctx } = this;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.05; // gravity
            p.life--;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(0, p.life/20), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.color}, ${p.life/100})`;
            ctx.fill();
        }
    }
    
    /**
     * Mendapatkan warna hex berdasarkan mood.
     * @param {string} mood Nama mood
     * @returns {string} Kode warna hex
     */
    getMoodColor(mood) {
        switch (mood) {
            case "ceria": return "#ffd700";
            case "senang": return "#00ff7f";
            case "takut": return "#9400d3";
            case "waspada": return "#ffa500";
            case "stres": return "#ff4500";
            case "marah": return "#dc143c";
            case "penasaran": return "#87ceeb";
            case "tenang": default: return "#00bfff";
        }
    }
    
    /**
     * Memicu efek layar bergetar.
     * @param {number} intensity Kekuatan getaran.
     */
    triggerScreenShake(intensity) {
        this.screenShake = intensity;
    }
}
