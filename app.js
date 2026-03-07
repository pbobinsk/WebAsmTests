let ctx = null;
let workletNode = null;

const startBtn = document.getElementById('startBtn');
const statusDiv = document.getElementById('status');

// Dodajemy słowo kluczowe 'async' przed funkcją!
startBtn.onclick = async () => {
    
    // 1. Inicjalizacja Kontekstu (robimy to tylko raz)
    if (!ctx) {
        ctx = new AudioContext();
        
        // Ładowanie modułu procesora
        // To jest moment, który wywoływał Twój błąd.
        // Dzięki 'async' w pierwszej linii, teraz 'await' zadziała.
        try {
            await ctx.audioWorklet.addModule('processor.js');
        } catch (e) {
            console.error("Nie udało się załadować modułu AudioWorklet. Czy używasz serwera lokalnego?", e);
            return;
        }
    }

    // Wznawianie kontekstu (wymagane przez przeglądarki)
    if (ctx.state === 'suspended') {
        await ctx.resume();
    }

    // 2. Logika Start / Stop (Toggle)
    if (workletNode) {
        // --- STOP ---
        workletNode.disconnect();
        workletNode = null; // Usuwamy referencję, Garbage Collector posprząta
        
        statusDiv.innerText = "Status: Silent";
    } else {
        // --- START ---
        // Tworzymy węzeł na podstawie nazwy zarejestrowanej w processor.js
        workletNode = new AudioWorkletNode(ctx, 'noise-harmonics');
        
        // Obsługa błędów z samego procesora (przydatne przy debugowaniu WASM/JS)
        workletNode.onprocessorerror = (err) => {
            console.error('Błąd w procesorze audio:', err);
        };

        workletNode.connect(ctx.destination);
        statusDiv.innerText = "Status: Playing (AudioWorklet)";
    }
};