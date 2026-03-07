class NoiseHarmonicsProcessor extends AudioWorkletProcessor {
    constructor() {
        super();
        this.phase = 0;
    }

    process(inputs, outputs, parameters) {
        const output = outputs[0];
        const channel = output[0];
        
        // To samo co w ScriptProcessor, ale w bezpiecznym wątku
        for (let i = 0; i < channel.length; i++) {
            const noise = (Math.random() * 2) - 1;
            
            this.phase += (440 * 2 * Math.PI) / sampleRate;
            const sine = Math.sin(this.phase);
            
            channel[i] = (noise * 0.1) + (sine * 0.2);
        }
        
        if (this.phase > 2 * Math.PI) this.phase -= 2 * Math.PI;
        return true;
    }
}
registerProcessor('noise-harmonics', NoiseHarmonicsProcessor);