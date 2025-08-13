// Configuración para la generación del idioma alienígena
const alienConfig = {
    // Símbolos para reemplazar vocales
    vowelSymbols: ['ᚠ', 'ᛉ', 'ᚢ', 'ᛖ', 'ᚩ', 'ᛇ', 'ᚫ', 'ᛠ', 'ᚦ', 'ᚣ'],
    
    // Símbolos para reemplazar consonantes
    consonantSymbols: ['ᛏ', 'ᚻ', 'ᛋ', 'ᚾ', 'ᛈ', 'ᚱ', 'ᛗ', 'ᛚ', 'ᚳ', 'ᛞ', 'ᚷ', 'ᛒ', 'ᚹ', 'ᛟ', 'ᚪ', 'ᛡ', 'ᛵ', 'ᛰ'],
    
    // Caracteres especiales alienígenas
    specialChars: ['᛫', '᛬', '᛭', '⌖', '⍟', '⌘', '⌓', '⍜', '⎔', '⌬', '⍙', '⌀'],
    
    // Espaciador alienígena (reemplaza espacios)
    spacer: '·',
    
    // Probabilidad de añadir un símbolo extra (0-1)
    extraSymbolProb: 0.2,
    
    // Palabras de ejemplo para texto aleatorio
    randomWords: [
        "galaxia", "cosmos", "estrella", "planeta", "nebulosa", "agujero", "negro", 
        "alienígena", "nave", "espacio", "tiempo", "dimensión", "interestelar", "código",
        "mensaje", "comunicación", "universal", "civilización", "avanzada", "tecnología",
        "quásar", "pulsar", "exoplaneta", "terraformar", "colonia", "criogénico", "inteligencia",
        "teletransporte", "gravitón", "antimateria", "supernova", "wormhole", "radiación"
    ],
    
    // Frecuencias de audio para sonidos alienígenas (Hz)
    audioFrequencies: [180, 220, 320, 440, 520, 660, 880, 1040],
    
    // Duración de los sonidos (ms)
    audioDurations: [50, 100, 150, 200],
    
    // Tipos de onda para los osciladores
    waveTypes: ['sine', 'triangle', 'sawtooth', 'square']
};

// Elementos del DOM
const inputText = document.getElementById('inputText');
const outputText = document.getElementById('outputText');
const translateBtn = document.getElementById('translateBtn');
const randomBtn = document.getElementById('randomBtn');
const copyBtn = document.getElementById('copyBtn');
const audioBtn = document.getElementById('audioBtn');
const animateTextCheckbox = document.getElementById('animateText');
const playSoundCheckbox = document.getElementById('playSound');
const animationSpeedSlider = document.getElementById('animationSpeed');
const toggleInfoBtn = document.getElementById('toggleInfo');
const infoPanel = document.getElementById('infoPanel');
const audioVisualizer = document.getElementById('audioVisualizer');
const audioStatus = document.querySelector('.audio-status');

// Variables globales
let audioContext = null;
let audioEnabled = false;
let isPlaying = false;
let oscillators = [];
let gainNodes = [];
let animationSpeed = parseInt(animationSpeedSlider.value);
let translationInProgress = false;

// Inicialización
document.addEventListener('DOMContentLoaded', init);

function init() {
    // Inicializar eventos
    translateBtn.addEventListener('click', handleTranslate);
    randomBtn.addEventListener('click', handleRandomText);
    copyBtn.addEventListener('click', handleCopy);
    audioBtn.addEventListener('click', toggleAudio);
    animationSpeedSlider.addEventListener('input', updateAnimationSpeed);
    toggleInfoBtn.addEventListener('click', toggleInfoPanel);
    
    // Añadir manejo de teclas
    inputText.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' && event.ctrlKey) {
            event.preventDefault();
            handleTranslate();
        }
    });
    
    // Inicializar audio si está disponible
    try {
        window.AudioContext = window.AudioContext || window.webkitAudioContext;
    } catch (e) {
        console.warn('Audio API no soportada en este navegador');
        playSoundCheckbox.disabled = true;
        audioBtn.disabled = true;
    }
    
    // Efectos visuales al cargar
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 1s ease-in-out';
        document.body.style.opacity = '1';
    }, 200);
}

// Función para verificar si un carácter es una vocal
function isVowel(char) {
    return 'aeiouáéíóúäëïöüàèìòùâêîôûAEIOUÁÉÍÓÚÄËÏÖÜÀÈÌÒÙÂÊÎÔÛ'.includes(char);
}

// Función para verificar si un carácter es una consonante
function isConsonant(char) {
    return 'bcdfghjklmnñpqrstvwxyzBCDFGHJKLMNÑPQRSTVWXYZ'.includes(char);
}

// Función para traducir texto a idioma alienígena
function translateToAlien(text) {
    if (!text) return '';
    
    let alienText = '';
    
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        
        // Manejar espacios
        if (char === ' ') {
            alienText += alienConfig.spacer;
            continue;
        }
        
        // Manejar saltos de línea
        if (char === '\n') {
            alienText += '\n';
            continue;
        }
        
        // Manejar números
        if ('0123456789'.includes(char)) {
            // Mantener números pero añadir un símbolo especial antes o después
            if (Math.random() > 0.5) {
                alienText += char + alienConfig.specialChars[Math.floor(Math.random() * alienConfig.specialChars.length)];
            } else {
                alienText += alienConfig.specialChars[Math.floor(Math.random() * alienConfig.specialChars.length)] + char;
            }
            continue;
        }
        
        // Manejar signos de puntuación
        if ('.,;:!?¡¿()[]{}-_+=*&^%$#@~`"\'\\|/<>'.includes(char)) {
            const randomSpecialChar = alienConfig.specialChars[Math.floor(Math.random() * alienConfig.specialChars.length)];
            alienText += randomSpecialChar;
            continue;
        }
        
        // Manejar vocales
        if (isVowel(char)) {
            const randomVowelSymbol = alienConfig.vowelSymbols[Math.floor(Math.random() * alienConfig.vowelSymbols.length)];
            alienText += randomVowelSymbol;
            continue;
        }
        
        // Manejar consonantes
        if (isConsonant(char)) {
            const randomConsonantSymbol = alienConfig.consonantSymbols[Math.floor(Math.random() * alienConfig.consonantSymbols.length)];
            alienText += randomConsonantSymbol;
            continue;
        }
        
        // Si no es ninguno de los anteriores, mantener el carácter original
        alienText += char;
        
        // Ocasionalmente añadir un símbolo extra para más "alienígena"
        if (Math.random() < alienConfig.extraSymbolProb) {
            const extraSymbols = [...alienConfig.vowelSymbols, ...alienConfig.consonantSymbols, ...alienConfig.specialChars];
            const randomExtraSymbol = extraSymbols[Math.floor(Math.random() * extraSymbols.length)];
            alienText += randomExtraSymbol;
        }
    }
    
    return alienText;
}

// Función para generar texto aleatorio
function generateRandomText() {
    const wordCount = Math.floor(Math.random() * 10) + 5; // Entre 5 y 15 palabras
    let randomText = '';
    
    for (let i = 0; i < wordCount; i++) {
        const randomWordIndex = Math.floor(Math.random() * alienConfig.randomWords.length);
        randomText += alienConfig.randomWords[randomWordIndex];
        
        // Añadir signos de puntuación ocasionalmente
        if (i > 0 && Math.random() < 0.15) {
            const punctuation = ['.', ',', '!', '?'];
            randomText += punctuation[Math.floor(Math.random() * punctuation.length)];
        }
        
        // Añadir espacio si no es la última palabra
        if (i < wordCount - 1) {
            randomText += ' ';
        }
    }
    
    // Terminar con un punto si no hay otro signo al final
    if (!'.!?'.includes(randomText[randomText.length - 1])) {
        randomText += '.';
    }
    
    return randomText;
}

// Función para actualizar la velocidad de animación
function updateAnimationSpeed() {
    animationSpeed = parseInt(animationSpeedSlider.value);
}

// Función para animar texto letra por letra usando Promises
function animateTextOutput(text) {
    return new Promise((resolve) => {
        if (!text) {
            resolve();
            return;
        }
        
        // Limpiar contenido previo
        outputText.innerHTML = '';
        
        // Convertir a array de caracteres
        const characters = text.split('');
        let index = 0;
        
        // Función para mostrar un carácter a la vez
        function displayNextChar() {
            if (index >= characters.length) {
                resolve();
                return;
            }
            
            const span = document.createElement('span');
            span.textContent = characters[index];
            span.style.animationDelay = `${index * 30 / animationSpeed}s`;
            outputText.appendChild(span);
            
            // Reproducir sonido si está habilitado
            if (playSoundCheckbox.checked && audioContext && Math.random() > 0.7) {
                playAlienSound(characters[index]);
            }
            
            index++;
            setTimeout(displayNextChar, 1500 / animationSpeed);
        }
        
        displayNextChar();
    });
}

// Manejador de evento para traducir texto
async function handleTranslate() {
    if (translationInProgress) return; // Evitar múltiples traducciones simultáneas
    translationInProgress = true;
    
    const text = inputText.value.trim();
    if (!text) {
        translationInProgress = false;
        return;
    }
    
    // Aplicar efecto pulsante al botón de traducir
    translateBtn.style.animation = 'neon-pulse 0.5s infinite alternate';
    
    // Traducir texto
    const alienText = translateToAlien(text);
    
    // Iniciar audio si está habilitado
    if (audioContext && audioEnabled && playSoundCheckbox.checked) {
        startAlienSequence();
    }
    
    // Animar o mostrar texto de inmediato según la opción
    if (animateTextCheckbox.checked) {
        await animateTextOutput(alienText);
    } else {
        outputText.textContent = alienText;
    }
    
    // Reproducir sonido completado si está habilitado
    if (playSoundCheckbox.checked) {
        playCompletionSound();
    }
    
    // Restaurar el botón
    translateBtn.style.animation = '';
    translationInProgress = false;
}

// Manejador de evento para generar texto aleatorio
async function handleRandomText() {
    if (translationInProgress) return;
    
    const randomText = generateRandomText();
    inputText.value = randomText;
    
    // Aplicar efecto al input
    inputText.style.animation = 'none';
    setTimeout(() => {
        inputText.style.animation = '';
    }, 10);
    
    // Traducir automáticamente
    await handleTranslate();
}

// Manejador de evento para copiar texto
function handleCopy() {
    const alienText = outputText.textContent || outputText.innerText;
    if (!alienText) return;
    
    navigator.clipboard.writeText(alienText)
        .then(() => {
            // Cambiar el texto del botón temporalmente
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copiado!';
            
            // Efecto visual
            copyBtn.style.backgroundColor = 'var(--neon-color)';
            copyBtn.style.color = 'var(--bg-color)';
            
            // Reproducir sonido de copia si está habilitado
            if (playSoundCheckbox.checked && audioContext) {
                playCopySound();
            }
            
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.style.backgroundColor = '';
                copyBtn.style.color = '';
            }, 1500);
        })
        .catch(err => {
            console.error('Error al copiar: ', err);
            alert('No se pudo copiar el texto. Inténtalo manualmente.');
        });
}

// Alternar panel de información
function toggleInfoPanel() {
    infoPanel.classList.toggle('hidden');
    toggleInfoBtn.textContent = infoPanel.classList.contains('hidden') 
        ? 'ℹ️ Mostrar información del traductor' 
        : 'ℹ️ Ocultar información';
}

// Habilitar/deshabilitar audio
function toggleAudio() {
    audioEnabled = !audioEnabled;
    
    if (audioEnabled) {
        try {
            if (!audioContext) {
                audioContext = new AudioContext();
            } else if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
            
            audioStatus.textContent = 'ON';
            audioStatus.style.color = 'var(--alt-neon)';
            audioVisualizer.classList.remove('hidden');
            
            // Efecto de sonido
            playActivationSound();
        } catch (e) {
            console.error('Error al inicializar AudioContext:', e);
            audioEnabled = false;
            audioStatus.textContent = 'ERROR';
        }
    } else {
        if (audioContext && audioContext.state === 'running') {
            stopAllSounds();
        }
        
        audioStatus.textContent = 'OFF';
        audioStatus.style.color = 'var(--text-color)';
        audioVisualizer.classList.add('hidden');
    }
}

// Reproducir sonido alienígena basado en caracteres
function playAlienSound(char) {
    if (!audioContext || !audioEnabled) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    // Diferentes frecuencias según tipo de carácter
    let frequency;
    
    if (isVowel(char)) {
        frequency = alienConfig.audioFrequencies[Math.floor(Math.random() * 4)];
    } else if (isConsonant(char)) {
        frequency = alienConfig.audioFrequencies[Math.floor(Math.random() * 4) + 4];
    } else {
        frequency = alienConfig.audioFrequencies[Math.floor(Math.random() * alienConfig.audioFrequencies.length)];
    }
    
    // Configurar oscilador
    oscillator.type = alienConfig.waveTypes[Math.floor(Math.random() * alienConfig.waveTypes.length)];
    oscillator.frequency.value = frequency;
    
    // Configurar ganancia (volumen)
    gainNode.gain.value = 0.05; // Volumen bajo
    
    // Programar envolvente ADSR
    const now = audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.05, now + 0.01); // Attack
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2); // Decay/Sustain
    gainNode.gain.linearRampToValueAtTime(0, now + 0.3); // Release
    
    // Conectar oscilador
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Iniciar oscilador
    oscillator.start();
    oscillator.stop(now + 0.3);
    
    // Limpiar recursos
    oscillator.onended = () => {
        oscillator.disconnect();
        gainNode.disconnect();
    };
    
    // Actualizar visualizador
    pulseVisualizer();
}

// Reproducir secuencia de sonidos alienígenas
function startAlienSequence() {
    if (!audioContext || !audioEnabled) return;
    
    // Detener cualquier secuencia anterior
    stopAllSounds();
    
    // Crear secuencia de sonidos
    const sequenceLength = Math.floor(Math.random() * 5) + 3; // 3-8 sonidos
    
    for (let i = 0; i < sequenceLength; i++) {
        setTimeout(() => {
            if (audioEnabled) {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                // Seleccionar frecuencia y tipo de onda aleatoriamente
                const freq = alienConfig.audioFrequencies[Math.floor(Math.random() * alienConfig.audioFrequencies.length)];
                oscillator.type = alienConfig.waveTypes[Math.floor(Math.random() * alienConfig.waveTypes.length)];
                oscillator.frequency.value = freq;
                
                // Configurar ganancia
                gainNode.gain.value = 0.1;
                
                // Conectar
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                // Iniciar y detener
                const now = audioContext.currentTime;
                oscillator.start(now);
                oscillator.stop(now + 0.3);
                
                // Guardar referencia para poder detener
                oscillators.push(oscillator);
                gainNodes.push(gainNode);
                
                // Limpiar
                oscillator.onended = () => {
                    const index = oscillators.indexOf(oscillator);
                    if (index !== -1) {
                        oscillators.splice(index, 1);
                        gainNodes.splice(index, 1);
                    }
                    oscillator.disconnect();
                    gainNode.disconnect();
                };
                
                // Actualizar visualizador
                pulseVisualizer();
            }
        }, i * 300);
    }
}

// Reproducir sonido de activación
function playActivationSound() {
    if (!audioContext || !audioEnabled) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 440;
    
    gainNode.gain.value = 0.1;
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    const now = audioContext.currentTime;
    oscillator.start(now);
    oscillator.frequency.setValueAtTime(440, now);
    oscillator.frequency.linearRampToValueAtTime(880, now + 0.2);
    oscillator.stop(now + 0.3);
    
    pulseVisualizer();
}

// Reproducir sonido de completado
function playCompletionSound() {
    if (!audioContext || !audioEnabled) return;
    
    const now = audioContext.currentTime;
    
    // Crear acorde
    const notes = [261.63, 329.63, 392.00]; // C, E, G
    
    notes.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.value = freq;
        
        gainNode.gain.value = 0.05;
        
        // Configurar envolvente
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.05, now + 0.1);
        gainNode.gain.linearRampToValueAtTime(0, now + 1.5);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start(now + index * 0.08);
        oscillator.stop(now + 1.5);
        
        pulseVisualizer();
    });
}

// Reproducir sonido de copia
function playCopySound() {
    if (!audioContext || !audioEnabled) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = 'square';
    
    const now = audioContext.currentTime;
    oscillator.frequency.setValueAtTime(500, now);
    oscillator.frequency.exponentialRampToValueAtTime(900, now + 0.1);
    
    gainNode.gain.setValueAtTime(0.01, now);
    gainNode.gain.linearRampToValueAtTime(0.05, now + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, now + 0.2);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(now);
    oscillator.stop(now + 0.2);
    
    pulseVisualizer();
}

// Detener todos los sonidos
function stopAllSounds() {
    if (!audioContext) return;
    
    oscillators.forEach(osc => {
        try {
            osc.stop();
            osc.disconnect();
        } catch (e) {
            // Ignorar errores si el oscilador ya se detuvo
        }
    });
    
    gainNodes.forEach(node => {
        try {
            node.disconnect();
        } catch (e) {
            // Ignorar errores
        }
    });
    
    oscillators = [];
    gainNodes = [];
}

// Animar visualizador de audio
function pulseVisualizer() {
    if (!audioVisualizer || audioVisualizer.classList.contains('hidden')) return;
    
    audioVisualizer.style.transform = 'scale(1.2)';
    audioVisualizer.style.boxShadow = '0 0 20px var(--neon-color)';
    
    setTimeout(() => {
        audioVisualizer.style.transform = '';
        audioVisualizer.style.boxShadow = '';
    }, 200);
}