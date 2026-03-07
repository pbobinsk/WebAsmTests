// processor.js
class WasmProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    
    // 1. Pobieramy skompilowany moduł WASM (przekazany z głównego wątku)
    const wasmBytes = options.processorOptions.wasmBytes;
    
    // 2. Kompilujemy/Instancjonujemy go synchronicznie
    const mod = new WebAssembly.Instance(new WebAssembly.Module(wasmBytes), {
      env: {
        seed: () => Math.random(), 
        abort: () => console.log("Abort!") // Obsługa błędów AS
      }
    });

    this.wasm = mod.exports;
    
    // 3. Tworzymy widok na pamięć WASM (Shared Memory)
    // Dzięki temu JS może czytać to, co WASM tam wpisze.
    this.float32Ram = new Float32Array(this.wasm.memory.buffer);
    
    // 4. Ustalamy adres, pod którym WASM ma pisać (np. początek pamięci = 0)
    this.outputPtr = this.wasm.offset.value;
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const outputChannel = output[0]; // Tablica Float32Array (zwykle 128 el.)
    
    // Zabezpieczenie: jeśli nie ma kanału wyjściowego, nic nie rób
    if (!outputChannel) return true;

    // A. Wywołujemy funkcję w WASM ("Polityka Obliczeń")
    // Przekazujemy: adres bufora, długość bufora, sampleRate
    this.wasm.process(this.outputPtr, outputChannel.length, sampleRate);

    // B. Kopiujemy wyniki z pamięci WASM do bufora Audio ("Polityka Transportu")
    // .subarray(start, end) tworzy tymczasowy widok
    // .set() kopiuje dane
    // Dzielimy outputPtr przez 4, bo Float32Array indeksuje co 4 bajty
    const wasmResult = this.float32Ram.subarray(
        this.outputPtr / 4, 
        (this.outputPtr / 4) + outputChannel.length
    );
    
    outputChannel.set(wasmResult);

    return true;
  }
}

registerProcessor('wasm-processor', WasmProcessor);