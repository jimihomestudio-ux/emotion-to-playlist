const video = document.getElementById('video');
const emotionText = document.getElementById('current-emotion');
const spotifyWrapper = document.getElementById('spotify-wrapper');
const spotifyPlayer = document.getElementById('spotify-player');
const countdownEl = document.getElementById('countdown');

// SOSTITUISCI CON I TUOI LINK /embed/
const canzoni = [
    { emozione_chiave: "surprised", spotify_url: "https://open.spotify.com/playlist/53Sb3EYC6jJs0m5jCOnMjL?si=a96edbea291c49a1" },
    { emozione_chiave: "fearful", spotify_url: "https://open.spotify.com/playlist/1x3ecNbgq58xxJceJLy99X?si=b349872d114b4dd7" },
    { emozione_chiave: "angry", spotify_url: "https://open.spotify.com/playlist/62WZTSmq6hrBH3QD6f5DBW?si=6bd04120c3e7451b" },
    { emozione_chiave: "disgusted", spotify_url: "https://open.spotify.com/playlist/4oE87x3qTVPVbljOV3ZNzT?si=ef116675827c4a79" },
    { emozione_chiave: "sad", spotify_url: "https://open.spotify.com/playlist/0u4ZELabUhB1GvcIv9DGQo?si=e668d44c5b3a4ead" },
    { emozione_chiave: "happy", spotify_url: "https://open.spotify.com/playlist/3lrAgShopmVkJ4zzgQ9Eot?si=bb558f51a6c340fb" }
];

// 1. CARICAMENTO MODELLI IA E AVVIO IMMEDIATO
async function startApp() {
    try {
        emotionText.innerText = "CARICAMENTO MODELLI IA...";
        await faceapi.nets.tinyFaceDetector.loadFromUri('./models');
        await faceapi.nets.faceExpressionNet.loadFromUri('./models');
        
        startVideo();
    } catch (err) {
        console.error(err);
        emotionText.innerText = "ERRORE: CONTROLLA LA CARTELLA 'MODELS'";
    }
}

// 2. ACCENSIONE WEBCAM
function startVideo() {
    emotionText.innerText = "ACCENSIONE WEBCAM...";
    navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" }
    })
    .then(stream => {
        video.srcObject = stream;
        emotionText.innerText = "ANALISI IN CORSO...";
    })
    .catch(err => {
        console.error("Errore webcam:", err);
        emotionText.innerText = "ERRORE WEBCAM: CONSENTI L'ACCESSO";
    });
}

// 3. TIMER SINGOLO (5 SECONDI)
video.addEventListener('play', () => {
    let tempoRimanente = 5;

    let intervalloTimer = setInterval(() => {
        if (tempoRimanente > 0) {
            countdownEl.innerText = tempoRimanente;
            tempoRimanente--;
        } else {
            countdownEl.innerText = ""; 
            clearInterval(intervalloTimer); 
            analizzaESputaRisultato();
        }
    }, 1000);
});

// 4. ANALISI E TASTO DI SBLOCCO
async function analizzaESputaRisultato() {
    const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();

    let finale = 'angry'; 

    if (detection) {
        const espressioni = detection.expressions;
        let scorePiuAlto = 0;
        for (const espressione in espressioni) {
            if (espressione !== 'neutral' && espressioni[espressione] > scorePiuAlto) {
                scorePiuAlto = espressioni[espressione];
                finale = espressione;
            }
        }
        if (scorePiuAlto < 0.25) finale = 'angry';
    }

    const traduttore = {
        happy: 'FELICITÀ', sad: 'TRISTEZZA', angry: 'RABBIA',
        fearful: 'PAURA', disgusted: 'DISGUSTO', surprised: 'SORPRESA'
    };

    const playlist = canzoni.find(c => c.emozione_chiave === finale);
    
    if (playlist) {
        // Creiamo il testo dell'emozione e aggiungiamo un TASTO per sbloccare i telefoni
        emotionText.innerHTML = `MI TRASMETTI: ${traduttore[finale]} <br><br> 
        <button id="play-btn" style="background: transparent; border: 2px solid #39ff14; color: #39ff14; padding: 10px 20px; font-family: 'Space Mono', monospace; font-size: 16px; cursor: pointer; text-shadow: 0 0 5px #39ff14; box-shadow: 0 0 10px #39ff14; border-radius: 5px;">[ ASCOLTA SU SPOTIFY ]</button>`;

        // Quando l'utente tocca il tasto, Spotify viene caricato legalmente per il browser
        document.getElementById('play-btn').addEventListener('click', () => {
            spotifyPlayer.src = playlist.spotify_url;
            spotifyWrapper.style.display = 'block';
            document.getElementById('play-btn').style.display = 'none'; // Nascondiamo il tasto dopo il tocco
        });
    }
}

// Avvia tutto il sistema subito
startApp();