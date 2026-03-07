// app.js (Branch: level-2-webaudio-legacy)

const ctx = new AudioContext();
let scriptNode = null;

// Zmienna fazy musi być POZA funkcją onaudioprocess.
// Gdyby była w środku, resetowałaby się co 4096 próbek,
// powodując słyszalne "kliknięcia" (nieciągłość fali).
let phase = 0; 

document.getElementById('startBtn').onclick = async () => {
    // Chrome wymaga wznowienia kontekstu po interakcji użytkownika
    if (ctx.state === 'suspended') {
        await ctx.resume();
    }

    if (scriptNode) {
        // --- LOGIKA STOP ---
        scriptNode.disconnect(); // Odłącz od głośników
        scriptNode.onaudioprocess = null; // Zatrzymaj eventy
        scriptNode = null; // Wyzeruj zmienną
        
        document.getElementById('status').innerText = "Status: Silent";

    } else {
        // --- LOGIKA START ---
        // createScriptProcessor(bufferSize, inputChannels, outputChannels)
        // 4096 to duży bufor = duża latencja, ale bezpieczniej dla JS
        scriptNode = ctx.createScriptProcessor(4096, 0, 1);

        scriptNode.onaudioprocess = (audioProcessingEvent) => {
            const output = audioProcessingEvent.outputBuffer.getChannelData(0);
            
            // Pobieramy sampleRate raz (dla optymalizacji w pętli)
            const sampleRate = ctx.sampleRate;

            for (let i = 0; i < output.length; i++) {
                // 1. Generacja Szumu (White Noise)
                const whiteNoise = Math.random() * 2 - 1;

                // 2. Generacja Sinusa (440Hz)
                // Obliczamy o ile zwiększa się kąt w tej konkretnej próbce
                phase += (2 * Math.PI * 440) / sampleRate;
                
                const sineWave = Math.sin(phase);

                // 3. Miksowanie sygnałów
                // noise * 0.1 (ściszamy szum)
                // sine * 0.2 (trochę głośniejszy sinus)
                output[i] = (whiteNoise * 0.1) + (sineWave * 0.2);
            }
            
            // Opcjonalnie: Reset fazy, żeby liczby nie rosły w nieskończoność
            // (Math.sin działa okresowo, więc 2PI to pełny obrót)
            if (phase > 2 * Math.PI) {
                phase -= 2 * Math.PI;
            }
        };

        scriptNode.connect(ctx.destination);
        document.getElementById('status').innerText = "Status: Playing (Legacy Node)";
    }
};