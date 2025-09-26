/**
 * Zafkiel Sound Superior EX – Efek Suara Dinamis, Ambient & Reaktif
 * Author: Arifi Razzaq (Enhanced by Gemini)
 * Version: Superior Extreme 2.0
 */

class ZafkielSound {
    /**
     * @param {ZafkielCore} zafkielCore Instance dari ZafkielCore.
     */
    constructor(zafkielCore) {
        this.zafkiel = zafkielCore;
        this.audioContext = null;
        this.masterGain = null;
        this.ambientTone = null;
        this.isMuted = false;
        
        // Inisialisasi setelah interaksi pengguna
        document.body.addEventListener('click', () => this.initAudioContext(), { once: true });
    }

    /**
     * Inisialisasi AudioContext dan node utama.
     */
    initAudioContext() {
        if (this.audioContext) return;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.setValueAtTime(0.5, this.audioContext.currentTime);
            this.masterGain.connect(this.audioContext.destination);
            this.createAmbientTone();
            console.log("🔊 Audio Engine Initialized.");
        } catch (e) {
            console.error("Web Audio API is not supported in this browser.");
        }
    }

    /**
     * Membuat suara ambient yang frekuensinya berubah sesuai mood.
     */
    createAmbientTone() {
        if (!this.audioContext) return;
        this.ambientTone = this.audioContext.createOscillator();
        this.ambientTone.type = 'sine';
        const ambientGain = this.audioContext.createGain();
        ambientGain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
        
        this.ambientTone.connect(ambientGain);
        ambientGain.connect(this.masterGain);
        
        this.ambientTone.start();
        this.updateAmbientTone();
    }
    
    /**
     * Update frekuensi suara ambient berdasarkan mood Zafkiel.
     */
    updateAmbientTone() {
        if (!this.ambientTone) return;
        let freq = 100; // Base frequency for 'tenang'
        switch(this.zafkiel.currentDominantMood) {
            case 'ceria': case 'senang': freq = 150; break;
            case 'takut': case 'stres': case 'marah': freq = 60; break;
            case 'waspada': freq = 80; break;
        }
        this.ambientTone.frequency.linearRampToValueAtTime(freq, this.audioContext.currentTime + 1.0);
    }
    
    /**
     * Main loop untuk sound.
     */
    updateSuperior() {
        if (!this.audioContext) return;
        this.updateAmbientTone();
    }

    /**
     * Memainkan suara untuk event spesifik.
     * @param {string} event Tipe event ('ramah', 'bahaya', 'aman', 'energy')
     */
    playEventSound(event) {
        if (!this.audioContext) return;
        switch (event) {
            case "ramah": this.playSound({ freq: 880, type: 'triangle', duration: 0.3, vol: 0.4 }); break;
            case "bahaya": this.playSound({ freq: 120, type: 'sawtooth', duration: 0.5, vol: 0.6 }); break;
            case "aman": this.playSound({ freq: 660, type: 'sine', duration: 0.4, vol: 0.3 }); break;
            case "energy": this.playSound({ freq: 1200, type: 'sine', duration: 0.2, vol: 0.5, attack: 0.01, decay: 0.1 }); break;
        }
    }

    /**
     * Generator suara canggih dengan ADSR envelope.
     * @param {object} options Opsi suara: freq, type, duration, vol, attack, decay.
     */
    playSound({ freq = 440, type = 'sine', duration = 0.2, vol = 0.5, attack = 0.05, decay = 0.1 }) {
        if (!this.audioContext) return;
        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(freq, now);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(vol, now + attack); // Attack
        gainNode.gain.linearRampToValueAtTime(0, now + duration - decay); // Decay/Release

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start(now);
        oscillator.stop(now + duration);
    }
}
