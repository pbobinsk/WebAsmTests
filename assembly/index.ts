// The entry file of your WebAssembly module.

export function add(a: i32, b: i32): i32 {
  return a + b;
}

// assembly/index.ts

// 1. Zmienne globalne (stan pamiętany między wywołaniami)
let phase: f32 = 0.0;
const PI_2: f32 = 6.2831853;

// 2. Eksportujemy funkcję, którą wywoła JS
// ptr - wskaźnik do pamięci, gdzie JS chce dostać dane
// length - ile próbek wygenerować (zazwyczaj 128)
// sampleRate - częstotliwość próbkowania (np. 44100.0)
export function process(ptr: i32, length: i32, sampleRate: f32): void {
  
  // Obliczamy przyrost fazy dla 440Hz (A4)
  let freq: f32 = 440.0;
  let phaseIncrement: f32 = (freq * PI_2) / sampleRate;

  for (let i = 0; i < length; i++) {
    // A. Szum (używamy wbudowanego w AS Math.random)
    // Rzutujemy na <f32>, bo Math w AS zwraca f64 (double)
    let noise = <f32>((Math.random() * 2.0) - 1.0);
    
    // B. Sinus
    phase += phaseIncrement;
    if (phase > PI_2) phase -= PI_2;
    
    let sine = <f32>Math.sin(phase);

    // C. Miks
    let outputSample = (noise * 0.1) + (sine * 0.2);

    // D. Zapis do pamięci
    // i * 4, ponieważ typ f32 zajmuje 4 bajty
    store<f32>(ptr + (i * 4), outputSample);
  }
}
export const offset = __heap_base;