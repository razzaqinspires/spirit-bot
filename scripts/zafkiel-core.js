/** * ZafkielCore Superior EX – Multi-Manusia Interaktif, Mood Dinamis, Trust, Traits & Moralitas Kompleks
 * Author: Arifi Razzaq (Enhanced by Gemini)
 * Version: Superior Extreme 2.0
 */

class ZafkielCore {
    /**
     * @param {string} name Nama instance Zafkiel
     * @param {CanvasRenderingContext2D} ctx Konteks canvas untuk rendering
     */
    constructor(name, ctx) {
        this.name = name;
        this.ctx = ctx;

        // --- State Internal Superior ---
        this.x = 300; this.y = 200; // Posisi
        this.vx = 0; this.vy = 0;   // Kecepatan (untuk gerakan lebih halus)
        this.radius = 30;
        this.energy = 100.0;
        this.sleeping = false;

        // --- Sistem Mood Kompleks ---
        this.moods = {
            tenang: { intensity: 1.0 }, ceria: { intensity: 0.0 }, senang: { intensity: 0.0 },
            penasaran: { intensity: 0.0 }, waspada: { intensity: 0.0 }, takut: { intensity: 0.0 },
            stres: { intensity: 0.0 }, marah: { intensity: 0.0 }
        };
        this.currentDominantMood = "tenang";

        // --- Sistem Memori & Pengetahuan ---
        this.memory = [];
        this.knownHumans = {}; // { humanName: { reputasi, trust, mood, traits, lastInteraction } }
        
        // --- Sistem Misi & Tujuan ---
        this.mission = "observasi";
    }

    /**
     * Inisialisasi state awal Zafkiel dan manusia yang dikenal.
     */
    initializeSuperior() {
        const defaultHumans = {
            "Arifi": { reputasi: 10, trust: 5, traits: ["GENEROUS", "PREDICTABLE"] },
            "Lyra": { reputasi: 5, trust: 0, traits: ["UNPREDICTABLE"] },
            "Musuh": { reputasi: -20, trust: -10, traits: ["HOSTILE"] }
        };
        for (const human in defaultHumans) {
            this.knownHumans[human] = { ...defaultHumans[human], mood: "tenang", lastInteraction: null, x: Math.random() * 600, y: Math.random() * 400 };
        }
        console.log(`[INIT] ${this.name} telah bangkit. Manusia yang terpantau: ${Object.keys(this.knownHumans).join(", ")}`);
    }

    /**
     * Loop utama yang mengelola logika internal Zafkiel setiap frame.
     */
    updateSuperior() {
        this.decayMoods();
        this.updateEnergy();
        this.autonomousDecisionMaking();
        this.updateMovement();
    }

    /**
     * Mengelola penurunan dan peningkatan energi secara dinamis.
     */
    updateEnergy() {
        if (this.sleeping) {
            this.energy += 0.2; // Recharge saat tidur lebih lambat tapi pasti
            if (this.energy >= 95) {
                this.sleeping = false;
                this.setMood("tenang", 1.0);
                console.log(`[WAKE] ${this.name} merasa pulih dan terbangun. Energi: ${this.energy.toFixed(1)}`);
            }
        } else {
            // Pengurangan energi berdasarkan mood
            let drainRate = 0.03; // Base drain
            if (this.currentDominantMood === 'stres') drainRate *= 3;
            if (this.currentDominantMood === 'takut' || this.currentDominantMood === 'marah') drainRate *= 4;
            if (this.currentDominantMood === 'ceria') drainRate *= 0.5;
            this.energy -= drainRate;
        }

        // Validasi energi
        if (this.energy < 0) this.energy = 0;
        if (this.energy > 100) this.energy = 100;

        if (this.energy < 15 && !this.sleeping) {
            this.sleeping = true;
            this.setMood("stres", 1.0);
            console.log(`[SLEEP] Energi kritis. ${this.name} terpaksa masuk mode hibernasi.`);
        }
    }
    
    /**
     * Mengatur mood Zafkiel dengan intensitas dan memastikan hanya satu mood dominan.
     * @param {string} newMood Mood yang akan diaktifkan.
     * @param {number} intensity Tingkat intensitas mood (0.0 - 1.0).
     */
    setMood(newMood, intensity) {
        if (!this.moods.hasOwnProperty(newMood)) return;
        // Reset semua intensitas lain
        for (const mood in this.moods) {
            this.moods[mood].intensity = 0.0;
        }
        this.moods[newMood].intensity = intensity;
        this.currentDominantMood = newMood;
    }

    /**
     * Intensitas mood akan berkurang secara perlahan menuju 'tenang'.
     */
    decayMoods() {
        for (const mood in this.moods) {
            if (mood !== 'tenang' && this.moods[mood].intensity > 0) {
                this.moods[mood].intensity -= 0.001; // Laju peluruhan
            }
        }
        // Jika semua mood rendah, kembali ke tenang
        const nonCalmMoods = Object.values(this.moods).slice(1).every(m => m.intensity < 0.1);
        if(nonCalmMoods) {
            this.setMood('tenang', 1.0);
        } else {
            // Tentukan mood dominan baru
            this.currentDominantMood = Object.keys(this.moods).reduce((a, b) => this.moods[a].intensity > this.moods[b].intensity ? a : b);
        }
    }
    
    /**
     * Otak Zafkiel: membuat keputusan kecil berdasarkan kondisi internal & eksternal.
     */
    autonomousDecisionMaking() {
        if (this.sleeping) return;

        const target = this.findNearestHuman();
        if (!target) return;

        const humanData = this.knownHumans[target.name];
        const distance = target.distance;

        // Reaksi berdasarkan reputasi & trust
        if (humanData.reputasi < -10 && distance < 150) {
            this.vx += (this.x - humanData.x) * 0.01; // Menjauh
            this.vy += (this.y - humanData.y) * 0.01;
            this.setMood("waspada", 0.8);
        } else if (humanData.reputasi > 10 && humanData.trust > 5 && distance < 200) {
            this.vx += (humanData.x - this.x) * 0.005; // Mendekat perlahan
            this.vy += (humanData.y - this.y) * 0.005;
            if(this.currentDominantMood === 'tenang') this.setMood("penasaran", 0.6);
        }
    }

    /**
     * Memperbarui posisi Zafkiel berdasarkan kecepatannya.
     */
    updateMovement() {
        // Gerakan ambient acak
        this.vx += Math.random() * 0.1 - 0.05;
        this.vy += Math.random() * 0.1 - 0.05;

        // Damping (perlambatan)
        this.vx *= 0.95;
        this.vy *= 0.95;
        
        this.x += this.vx;
        this.y += this.vy;

        // Batasan layar
        if (this.x < this.radius || this.x > 600 - this.radius) this.vx *= -1;
        if (this.y < this.radius || this.y > 400 - this.radius) this.vy *= -1;
        this.x = Math.max(this.radius, Math.min(this.x, 600 - this.radius));
        this.y = Math.max(this.radius, Math.min(this.y, 400 - this.radius));
    }

    /**
     * Merespon event eksternal dari manusia.
     * @param {string} human Nama manusia pemicu event.
     * @param {string} event Tipe event ('ramah', 'bahaya', 'aman', 'provokasi').
     */
    respondSuperior(human, event) {
        if (this.sleeping) return;
        if (!this.knownHumans[human]) {
            this.knownHumans[human] = { reputasi: 0, trust: 0, mood: "tenang", traits: ["UNPREDICTABLE"], lastInteraction: null, x: Math.random()*600, y: Math.random()*400 };
        }
        
        let data = this.knownHumans[human];
        this.memory.push({ human, event, timestamp: Date.now(), energyBefore: this.energy, moodBefore: this.currentDominantMood });
        
        switch (event) {
            case "ramah":
                this.setMood("ceria", 1.0); this.energy += 15; data.reputasi += 10; data.trust += 5; break;
            case "bahaya":
                this.setMood("takut", 1.0); this.energy -= 25; data.reputasi -= 20; data.trust -= 10; break;
            case "aman":
                this.setMood("senang", 0.8); this.energy += 10; data.trust += 2; break;
            case "provokasi":
                 this.setMood("marah", 0.9); this.energy -= 10; data.reputasi -= 5; data.trust -= 5; break;
            default:
                this.setMood("penasaran", 0.7); this.energy -= 2;
        }

        data.lastInteraction = Date.now();
        this.energy = Math.min(100, Math.max(0, this.energy)); // Clamp energy
        console.log(`[RESPOND] ${human} memicu "${event}". Mood -> ${this.currentDominantMood}, Energi -> ${this.energy.toFixed(1)}`);
    }

    /**
     * Menambah energi dari manusia, dipengaruhi oleh trust.
     * @param {string} human Nama manusia yang memberi energi.
     * @param {number} amount Jumlah energi.
     */
    addEnergySuperior(human, amount) {
        if (this.sleeping) { // Bisa dibangunkan oleh energi positif
            this.sleeping = false;
        }
        let data = this.knownHumans[human];
        let bonus = amount * (data.trust / 20); // Trust memberi bonus energi
        let total = amount + bonus;

        this.energy += total;
        this.setMood("senang", 1.0);
        data.reputasi += 5;
        data.trust += 2;

        console.log(`[ENERGY] ${human} memberi ${amount} energi (+${bonus.toFixed(1)} bonus trust). Total energi: ${this.energy.toFixed(1)}`);
    }

    /**
     * Mencari manusia terdekat dari posisi Zafkiel.
     * @returns {object|null} Objek berisi nama, data, dan jarak manusia terdekat, atau null.
     */
    findNearestHuman() {
        let closest = null;
        let minDistance = Infinity;

        for (const name in this.knownHumans) {
            const human = this.knownHumans[name];
            const dx = human.x - this.x;
            const dy = human.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < minDistance) {
                minDistance = distance;
                closest = { name, data: human, distance };
            }
        }
        return closest;
    }
}
