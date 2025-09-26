/**
 * Zafkiel Local Server Ultimate EX
 * Menjalankan server lokal canggih dengan hot reload untuk development.
 * Author: Arifi Razzaq (Enhanced by Gemini)
 * Version: Superior Extreme 2.0
 */

const express = require('express');
const path = require('path');
const livereload = require('livereload');
const connectLivereload = require('connect-livereload');

// Konfigurasi path project
const publicDir = path.join(__dirname, '/');
const PORT = process.env.PORT || 3000;

// Inisialisasi LiveReload Server dengan konfigurasi lebih detail
const liveReloadServer = livereload.createServer({
    exts: ['html', 'css', 'js'],
    debug: true
});
liveReloadServer.watch(publicDir);
console.log('👁️  LiveReload server is watching for changes...');

// Inisialisasi Express App
const app = express();

// Middleware untuk LiveReload
app.use(connectLivereload());

// Middleware untuk menyajikan file statis dari direktori project
app.use(express.static(publicDir));

// Jalankan server utama
app.listen(PORT, () => {
    console.log('====================================================');
    console.log('🚀 Zafkiel Ultimate EX Server successfully launched!');
    console.log(`      Listening on: http://localhost:${PORT}`);
    console.log('      Project Root:', publicDir);
    console.log('====================================================');
});

// Event listener untuk koneksi LiveReload
liveReloadServer.server.once("connection", () => {
    console.log('✅ Browser connected to LiveReload. Auto-refresh is active.');
    setTimeout(() => {
        liveReloadServer.refresh("/");
    }, 100);
});
