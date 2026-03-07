// Tone.js automatycznie obsługuje kontekst i czasy
let isPlaying = false;
let noise, osc1, osc2;

document.getElementById('startBtn').onclick = async () => {
    await Tone.start();
    
    if (!isPlaying) {
        // 1. Szum
        noise = new Tone.Noise("white").toDestination();
        noise.volume.value = -20; // trochę ciszej
        
        // 2. Harmoniczne (Podstawowa 440Hz, druga 880Hz)
        osc1 = new Tone.Oscillator(440, "sine").toDestination();
        osc2 = new Tone.Oscillator(880, "sine").toDestination();
        
        // Uruchomienie
        noise.start();
        osc1.start();
        osc2.start();
        
        isPlaying = true;
    } else {
        // Zatrzymanie
        noise.stop();
        osc1.stop();
        osc2.stop();
        isPlaying = false;
    }
};