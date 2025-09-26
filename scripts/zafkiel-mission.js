/**
 * Zafkiel Mission Ultimate EX – Multi-Misi Simultan, Objective Jangka Panjang & Mini-Game Interaktif
 * Author: Arifi Razzaq (Enhanced by Gemini)
 * Version: Superior Extreme 2.0
 */

class ZafkielMission {
    /**
     * @param {ZafkielCore} zafkielCore Instance dari ZafkielCore.
     */
    constructor(zafkielCore) {
        this.zafkiel = zafkielCore;
        this.activeMissions = [];
        this.missionLog = [];
        this.possibleMissions = [
            { name: "observasi", difficulty: 1, type: "passive" },
            { name: "interaksi_sosial", difficulty: 2, type: "active" },
            { name: "patroli_waspada", difficulty: 2, type: "defensive" },
            { name: "analisis_manusia", difficulty: 3, type: "intel" },
            { name: "pemulihan_aura", difficulty: 1, type: "recovery" },
        ];
        this.objectives = [
            { id: "TRUST_ARIFI", description: "Capai 20 Trust dengan Arifi", completed: false, check: () => this.zafkiel.knownHumans.Arifi.trust >= 20 },
            { id: "EXPLORE_ALL", description: "Berinteraksi dengan semua manusia", completed: false, check: () => Object.values(this.zafkiel.knownHumans).every(h => h.lastInteraction !== null) },
        ];
        this.lastMissionTime = Date.now();
    }

    /**
     * Loop utama untuk manajemen misi dan objective.
     */
    autoMissionSuperior() {
        const now = Date.now();
        if (now - this.lastMissionTime > 5000) { // Cek & pilih misi tiap 5 detik
            this.chooseMissionsUltimate();
            this.runMissionsUltimate();
            this.lastMissionTime = now;
        }
        this.checkObjectives();
    }

    /**
     * Memilih misi baru berdasarkan kondisi Zafkiel saat ini.
     */
    chooseMissionsUltimate() {
        if (this.zafkiel.sleeping) return;
        const { energy, currentDominantMood } = this.zafkiel;
        let candidates = [];

        if (energy < 40) candidates.push(this.findMission("pemulihan_aura"));
        if (["ceria", "senang"].includes(currentDominantMood) && energy > 60) candidates.push(this.findMission("interaksi_sosial"));
        if (["takut", "waspada"].includes(currentDominantMood)) candidates.push(this.findMission("patroli_waspada"));
        if (currentDominantMood === "penasaran") candidates.push(this.findMission("analisis_manusia"));
        
        // Misi default
        if (candidates.length === 0) candidates.push(this.findMission("observasi"));
        
        this.activeMissions = [...new Set(candidates)].slice(0, 2); // Maksimal 2 misi simultan
    }

    /**
     * Menjalankan semua misi aktif.
     */
    runMissionsUltimate() {
        if (this.activeMissions.length === 0) return;

        this.activeMissions.forEach(mission => {
            const { energy, currentDominantMood } = this.zafkiel;
            let successRate = (energy / 100) - (mission.difficulty * 0.15); // Base success rate

            // Pengaruh mood terhadap keberhasilan
            if (["stres", "takut"].includes(currentDominantMood)) successRate -= 0.2;
            if (["ceria", "tenang"].includes(currentDominantMood)) successRate += 0.1;
            
            const outcome = Math.random() < successRate ? "sukses" : "gagal";
            
            this.processMissionOutcome(mission, outcome);
        });
        
        this.activeMissions = []; // Reset setelah dijalankan
    }
    
    /**
     * Memproses hasil dari sebuah misi (sukses/gagal).
     * @param {object} mission Objek misi yang dijalankan.
     * @param {string} outcome Hasil misi ('sukses' atau 'gagal').
     */
    processMissionOutcome(mission, outcome) {
        let logMessage = `[MISI] ${mission.name} -> ${outcome.toUpperCase()}.`;
        if (outcome === "sukses") {
            this.zafkiel.energy += mission.difficulty * 5;
            this.zafkiel.setMood("senang", 0.7);
            if(mission.name === 'analisis_manusia') {
                const target = this.zafkiel.findNearestHuman();
                if(target) logMessage += ` Sifat ${target.name} terungkap: ${this.zafkiel.knownHumans[target.name].traits.join(', ')}.`;
            }
        } else {
            this.zafkiel.energy -= mission.difficulty * 8;
            this.zafkiel.setMood("stres", 0.6);
        }
        
        this.zafkiel.energy = Math.min(100, Math.max(0, this.zafkiel.energy));
        logMessage += ` | Energi: ${this.zafkiel.energy.toFixed(1)}`;
        log(logMessage); // Panggil fungsi log global
    }

    /**
     * Memeriksa dan meng-update status objective jangka panjang.
     */
    checkObjectives() {
        this.objectives.forEach(obj => {
            if (!obj.completed && obj.check()) {
                obj.completed = true;
                log(`[OBJECTIVE COMPLETE] ${obj.description}`);
                this.zafkiel.energy = 100; // Reward
                this.zafkiel.setMood("ceria", 1.0);
            }
        });
    }

    /**
     * Helper untuk mencari misi dari daftar.
     * @param {string} name Nama misi
     * @returns {object} Objek misi
     */
    findMission(name) {
        return this.possibleMissions.find(m => m.name === name);
    }
}
