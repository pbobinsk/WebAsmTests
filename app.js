// app.js
let ctx = null;
let workletNode = null;
const startBtn = document.getElementById('startBtn');
const statusDiv = document.getElementById('status');

startBtn.onclick = async () => {
    if (!ctx) {
        ctx = new AudioContext();
    }

    if (ctx.state === 'suspended') {
        await ctx.resume();
    }

    if (workletNode) {
        // --- STOP ---
        workletNode.disconnect();
        workletNode = null;
        statusDiv.innerText = "Status: Silent";
    } else {
        // --- START ---
        try {
            // 1. Pobierz plik WASM jako surowe bajty
            const response = await fetch('build/release.wasm');
            if (!response.ok) throw new Error("Nie znaleziono pliku build/release.wasm. Czy zrobiłeś 'npm run asbuild'?");
            const wasmBytes = await response.arrayBuffer();

            // 2. Załaduj kod procesora JS
            await ctx.audioWorklet.addModule('processor.js');

            // 3. Stwórz węzeł i wyślij mu bajty WASM w opcjach
            workletNode = new AudioWorkletNode(ctx, 'wasm-processor', {
                processorOptions: { wasmBytes: wasmBytes }
            });

            // 4. Podłącz
            workletNode.connect(ctx.destination);
            statusDiv.innerText = "Status: Playing (WASM Engine)";
            
        } catch (err) {
            console.error(err);
            statusDiv.innerText = "Error: " + err.message;
        }
    }
};