/* MoodTune — main application script. Loaded as text/babel. */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* =========================================================
   CONSTANTS
   ========================================================= */
const MOODS = [
  { id: "happy",    label: "Happy",     emoji: "😄", color: "from-amber-400 to-pink-500",    desc: "upbeat, energetic" },
  { id: "sad",      label: "Sad",       emoji: "😔", color: "from-sky-500 to-indigo-600",    desc: "calm, reflective" },
  { id: "stressed", label: "Stressed",  emoji: "😣", color: "from-emerald-400 to-teal-600",  desc: "anxious, overwhelmed" },
  { id: "angry",    label: "Angry",     emoji: "😠", color: "from-red-500 to-orange-500",    desc: "frustrated, heated" },
  { id: "neutral",  label: "Neutral",   emoji: "😌", color: "from-violet-500 to-fuchsia-500", desc: "balanced, focused" },
];

const GENRES = [
  { id: "hollywood", label: "Hollywood",       icon: "🎬" },
  { id: "bollywood", label: "Bollywood",       icon: "🪔" },
  { id: "rap",       label: "Rap / Hip-Hop",   icon: "🎤" },
  { id: "phonk",     label: "Phonk",           icon: "🏁" },
  { id: "pop",       label: "Pop",             icon: "🎧" },
  { id: "kpop",      label: "K-Pop",           icon: "🌸" },
  { id: "punjabi",   label: "Punjabi",         icon: "🥁" },
  { id: "classical", label: "Classical / Lo-fi", icon: "🎻" },
];

const LANGUAGES = [
  { id: "any", label: "Any" },
  { id: "english", label: "English" },
  { id: "hindi", label: "Hindi" },
  { id: "punjabi", label: "Punjabi" },
  { id: "korean", label: "Korean" },
];

const MOOD_LEXICON = {
  happy:    ["happy","joy","joyful","great","awesome","amazing","excited","love","good","fun","glad","smile","cheerful","fantastic","wonderful","yay","celebrate","content","pleased","delighted","blessed","grateful","thrilled","ecstatic"],
  sad:      ["sad","down","depressed","cry","lonely","alone","miss","broken","heartbroken","gloomy","blue","hurt","hopeless","empty","tired","lost","unloved","numb","melancholy","grief","mourning","weep","sorrow"],
  stressed: ["stress","stressed","overwhelmed","anxious","anxiety","worried","pressure","burnout","panic","nervous","tense","exam","deadline","workload","busy","insomnia","sleepless","restless","on edge"],
  angry:    ["angry","mad","furious","rage","irritated","annoyed","hate","frustrated","pissed","upset","resent","bitter","fed up","livid","enraged"],
  neutral:  ["okay","ok","fine","normal","alright","meh","average","so-so","whatever","nothing","usual"],
};

function detectMoodFromText(text) {
  if (!text || !text.trim()) return { mood: "neutral", confidence: 0, matched: [] };
  const t = text.toLowerCase();
  const scores = {}; const matched = {};
  for (const [mood, words] of Object.entries(MOOD_LEXICON)) {
    let s = 0; matched[mood] = [];
    for (const w of words) { if (t.includes(w)) { s++; matched[mood].push(w); } }
    scores[mood] = s;
  }
  if (/\bnot\s+(happy|good|great|fine|okay)\b/.test(t)) { scores.sad += 1; scores.happy = Math.max(0, scores.happy - 1); }
  if (/\b(can't|cannot)\s+(sleep|relax|focus)\b/.test(t)) { scores.stressed += 2; }
  let best = "neutral", bestScore = 0;
  for (const [m, s] of Object.entries(scores)) { if (s > bestScore) { best = m; bestScore = s; } }
  const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
  return { mood: best, confidence: Math.min(1, bestScore / Math.max(1, total) + 0.2), matched: matched[best] || [] };
}

function mapExpressionsToMood(expr) {
  const moodScore = {
    happy: expr.happy || 0,
    sad: expr.sad || 0,
    angry: expr.angry || 0,
    stressed: (expr.fearful || 0) + (expr.disgusted || 0),
    neutral: (expr.neutral || 0) + (expr.surprised || 0) * 0.5,
  };
  let best = "neutral", bestVal = 0;
  for (const [m, v] of Object.entries(moodScore)) { if (v > bestVal) { best = m; bestVal = v; } }
  return { mood: best, confidence: bestVal, raw: expr };
}

const SONGS = {
  happy: {
    hollywood: [["Happy","Pharrell Williams"],["Can't Stop the Feeling!","Justin Timberlake"],["Uptown Funk","Mark Ronson ft. Bruno Mars"],["Good as Hell","Lizzo"],["Walking on Sunshine","Katrina & The Waves"]],
    bollywood: [["Badtameez Dil","Benny Dayal"],["Gallan Goodiyaan","Yashita Sharma"],["Kar Gayi Chull","Badshah"],["Ilahi","Arijit Singh"],["London Thumakda","Labh Janjua"]],
    rap:       [["Sunflower","Post Malone & Swae Lee"],["Good Days","SZA"],["Best Friend","Saweetie"],["Ric Flair Drip","Offset"],["Mood","24kGoldn"]],
    phonk:     [["Sahara","Hensonn"],["Close Eyes","DVRST"],["Murder in My Mind","Kordhell"],["Neon Blade","MoonDeity"],["Metamorphosis","INTERWORLD"]],
    pop:       [["Levitating","Dua Lipa"],["As It Was","Harry Styles"],["Blinding Lights","The Weeknd"],["Flowers","Miley Cyrus"],["Shut Up and Dance","Walk the Moon"]],
    kpop:      [["Dynamite","BTS"],["Next Level","aespa"],["How You Like That","BLACKPINK"],["Cupid","FIFTY FIFTY"],["Hype Boy","NewJeans"]],
    punjabi:   [["Lahore","Guru Randhawa"],["Laembadgini","Diljit Dosanjh"],["Brown Munde","AP Dhillon"],["Excuses","AP Dhillon"],["Proper Patola","Diljit Dosanjh"]],
    classical: [["Spring — Four Seasons","Vivaldi"],["Clair de Lune","Debussy"],["Canon in D","Pachelbel"],["Lofi Happy Beats","Lofi Girl"],["Eine kleine Nachtmusik","Mozart"]],
  },
  sad: {
    hollywood: [["Someone Like You","Adele"],["Fix You","Coldplay"],["Skinny Love","Bon Iver"],["Let Her Go","Passenger"],["Hurt","Johnny Cash"]],
    bollywood: [["Channa Mereya","Arijit Singh"],["Agar Tum Saath Ho","Arijit Singh"],["Tujhe Bhula Diya","Mohit Chauhan"],["Tum Hi Ho","Arijit Singh"],["Judaai","Arijit Singh"]],
    rap:       [["Lucid Dreams","Juice WRLD"],["Marvin's Room","Drake"],["Love Yourz","J. Cole"],["SAD!","XXXTENTACION"],["Circles","Post Malone"]],
    phonk:     [["Shadow","Phonk Killer"],["Midnight Crystal","Kordhell"],["Tokyo Drift (Phonk Remix)","Various"],["LXST CXNTURY — Sad Phonk","LXST CXNTURY"],["Sahara (slowed)","Hensonn"]],
    pop:       [["drivers license","Olivia Rodrigo"],["when the party's over","Billie Eilish"],["Stay","Rihanna ft. Mikky Ekko"],["All I Want","Kodaline"],["Someone You Loved","Lewis Capaldi"]],
    kpop:      [["Spring Day","BTS"],["Eight","IU ft. Suga"],["Through the Night","IU"],["Love Scenario","iKON"],["Wine","Suran"]],
    punjabi:   [["Pachtaoge","Arijit Singh"],["Filhall","B Praak"],["Qismat","Ammy Virk"],["Tera Yaar Hoon Main","Arijit Singh"],["Dil Diyan Gallan","Atif Aslam"]],
    classical: [["Nocturne Op.9 No.2","Chopin"],["Adagio for Strings","Samuel Barber"],["Gymnopédie No.1","Satie"],["Rainy Lofi","Lofi Girl"],["Arvo Pärt — Spiegel im Spiegel","Arvo Pärt"]],
  },
  stressed: {
    hollywood: [["Weightless","Marconi Union"],["Breathe Me","Sia"],["Holocene","Bon Iver"],["River Flows in You","Yiruma"],["Electra","Airstream"]],
    bollywood: [["Phir Se Ud Chala","Mohit Chauhan"],["Iktara","Kavita Seth"],["Naina","Arijit Singh"],["Kun Faya Kun","A.R. Rahman"],["Rasiya","Rekha Bhardwaj"]],
    rap:       [["Alright","Kendrick Lamar"],["No Role Modelz","J. Cole"],["HUMBLE.","Kendrick Lamar"],["Still D.R.E.","Dr. Dre"],["Electric Feel","MGMT"]],
    phonk:     [["Chill Phonk Mix","Various"],["Lavander","DVRST (slowed)"],["Moonlight Phonk","Various"],["Night Drive Phonk","Various"],["Slow Drift","Various"]],
    pop:       [["Breathin","Ariana Grande"],["Unwell","Matchbox Twenty"],["Heavy","Linkin Park"],["Stressed Out","Twenty One Pilots"],["Anti-Hero","Taylor Swift"]],
    kpop:      [["Zero O'Clock","BTS"],["Blue & Grey","BTS"],["Palette","IU"],["Answer: Love Myself","BTS"],["Lullaby","GOT7"]],
    punjabi:   [["Jind Mahi","Diljit Dosanjh"],["Suit","Guru Randhawa"],["Lahore","Guru Randhawa"],["Kya Baat Ay","Harrdy Sandhu"],["Jee Karda","Divine"]],
    classical: [["Moonlight Sonata","Beethoven"],["Meditation from Thaïs","Massenet"],["Lofi Study Beats","Lofi Girl"],["Deep Focus","Ambient"],["Prelude in C","Bach"]],
  },
  angry: {
    hollywood: [["In the End","Linkin Park"],["Stronger","Kanye West"],["Killing in the Name","RATM"],["Numb","Linkin Park"],["Chop Suey","System of a Down"]],
    bollywood: [["Zinda","Siddharth Mahadevan"],["Bhaag DK Bose","Ram Sampath"],["Sadda Haq","Mohit Chauhan"],["Malhari","Vishal Dadlani"],["Apna Time Aayega","Divine"]],
    rap:       [["DNA.","Kendrick Lamar"],["Till I Collapse","Eminem"],["X Gon' Give It To Ya","DMX"],["SICKO MODE","Travis Scott"],["Lose Yourself","Eminem"]],
    phonk:     [["Murder in My Mind","Kordhell"],["Close Eyes","DVRST"],["Why Not","Ghostface Playa"],["Sahara","Hensonn"],["I'm Gone","MoonDeity"]],
    pop:       [["Bad Guy","Billie Eilish"],["Break Stuff","Limp Bizkit"],["rockstar","Post Malone"],["Bring Me to Life","Evanescence"],["Seven Nation Army","The White Stripes"]],
    kpop:      [["FEARLESS","LE SSERAFIM"],["God's Menu","Stray Kids"],["Thunderous","Stray Kids"],["MIC Drop","BTS"],["Kill This Love","BLACKPINK"]],
    punjabi:   [["Warning","Sidhu Moose Wala"],["295","Sidhu Moose Wala"],["The Last Ride","Sidhu Moose Wala"],["So High","Sidhu Moose Wala"],["Bambiha Bole","Sidhu Moose Wala"]],
    classical: [["O Fortuna","Carl Orff"],["Mars — The Planets","Holst"],["Night on Bald Mountain","Mussorgsky"],["Dies Irae","Verdi"],["Toccata and Fugue","Bach"]],
  },
  neutral: {
    hollywood: [["Viva La Vida","Coldplay"],["Dreams","Fleetwood Mac"],["Pumped Up Kicks","Foster the People"],["Ho Hey","The Lumineers"],["Chasing Cars","Snow Patrol"]],
    bollywood: [["Kabira","Pritam"],["Phir Le Aaya Dil","Arijit Singh"],["Tum Se Hi","Mohit Chauhan"],["Saibo","Shreya Ghoshal"],["Safarnama","A.R. Rahman"]],
    rap:       [["No Role Modelz","J. Cole"],["Lost","Frank Ocean"],["Money Trees","Kendrick Lamar"],["Redbone","Childish Gambino"],["Nights","Frank Ocean"]],
    phonk:     [["Smooth Phonk","Various"],["Chill Drift","Various"],["LXST CXNTURY Lounge","LXST CXNTURY"],["Cruise Phonk","Various"],["Night Shift","Various"]],
    pop:       [["Watermelon Sugar","Harry Styles"],["Circles","Post Malone"],["Cheap Thrills","Sia"],["Peaches","Justin Bieber"],["Golden Hour","JVKE"]],
    kpop:      [["Butter","BTS"],["Ditto","NewJeans"],["Love Dive","IVE"],["Feel Special","TWICE"],["Eleven","IVE"]],
    punjabi:   [["High Rated Gabru","Guru Randhawa"],["Pani Pani","Badshah"],["Patola","Guru Randhawa"],["Naah","Harrdy Sandhu"],["Tareefan","Badshah"]],
    classical: [["Arabesque No.1","Debussy"],["Gnossienne No.1","Satie"],["Lofi Chill Beats","Lofi Girl"],["Jazz Cafe","Various"],["Clair de Lune","Debussy"]],
  },
};

const WATCH = {
  happy:    [["The Grand Budapest Hotel","2014","movie","hollywood"],["Paddington 2","2017","movie","hollywood"],["Zindagi Na Milegi Dobara","2011","movie","bollywood"],["Ted Lasso","2020","series","hollywood"],["Schitt's Creek","2015","series","hollywood"],["The Good Place","2016","series","hollywood"],["3 Idiots","2009","movie","bollywood"],["Yeh Jawaani Hai Deewani","2013","movie","bollywood"]],
  sad:      [["The Pursuit of Happyness","2006","movie","hollywood"],["A Star Is Born","2018","movie","hollywood"],["Kal Ho Naa Ho","2003","movie","bollywood"],["BoJack Horseman","2014","series","hollywood"],["This Is Us","2016","series","hollywood"],["Manchester by the Sea","2016","movie","hollywood"],["Masaan","2015","movie","bollywood"],["Rockstar","2011","movie","bollywood"]],
  stressed: [["Soul","2020","movie","hollywood"],["Spirited Away","2001","movie","hollywood"],["My Neighbor Totoro","1988","movie","hollywood"],["Midnight Diner","2016","series","hollywood"],["Great British Bake Off","2010","series","hollywood"],["Our Planet","2019","series","hollywood"],["Piku","2015","movie","bollywood"],["Wake Up Sid","2009","movie","bollywood"]],
  angry:    [["John Wick","2014","movie","hollywood"],["Mad Max: Fury Road","2015","movie","hollywood"],["Gangs of Wasseypur","2012","movie","bollywood"],["Breaking Bad","2008","series","hollywood"],["Peaky Blinders","2013","series","hollywood"],["Mirzapur","2018","series","bollywood"],["Kill Bill","2003","movie","hollywood"],["The Dark Knight","2008","movie","hollywood"]],
  neutral:  [["Inception","2010","movie","hollywood"],["Interstellar","2014","movie","hollywood"],["Dangal","2016","movie","bollywood"],["Stranger Things","2016","series","hollywood"],["Money Heist","2017","series","hollywood"],["Sacred Games","2018","series","bollywood"],["Queen","2013","movie","bollywood"],["Drishyam","2015","movie","bollywood"]],
};

const SPOTIFY_PLAYLISTS = {
  happy:    "37i9dQZF1DXdPec7aLusmQ",
  sad:      "37i9dQZF1DX7qK8ma5wgG1",
  stressed: "37i9dQZF1DWZqd5JICZI0u",
  angry:    "37i9dQZF1DWXRqgorJj26U",
  neutral:  "37i9dQZF1DXcBWIGoYBM5M",
};

const QUOTES = {
  happy:    ["Happiness is not something ready made. It comes from your own actions. — Dalai Lama","The most wasted of all days is one without laughter. — E.E. Cummings"],
  sad:      ["Tears are words the heart can't express. — Unknown","Even the darkest night will end and the sun will rise. — Victor Hugo"],
  stressed: ["You don't have to control your thoughts. You just have to stop letting them control you. — Dan Millman","Almost everything will work again if you unplug it for a few minutes — including you. — Anne Lamott"],
  angry:    ["For every minute you remain angry, you give up sixty seconds of peace of mind. — Emerson","Holding onto anger is like drinking poison and expecting the other person to die. — Buddha"],
  neutral:  ["The journey of a thousand miles begins with one step. — Lao Tzu","Do what you can, with what you have, where you are. — Theodore Roosevelt"],
};

const ACTIVITIES = {
  happy:    [{ emoji:"💃", label:"Dance break — 2 min" },{ emoji:"📞", label:"Call someone you love" },{ emoji:"📸", label:"Capture a moment" }],
  sad:      [{ emoji:"🫂", label:"Reach out to a friend" },{ emoji:"📝", label:"Journal 3 lines" },{ emoji:"☀️", label:"5 min outside" }],
  stressed: [{ emoji:"🌬️", label:"4-7-8 breathing" },{ emoji:"⏱️", label:"Pomodoro focus" },{ emoji:"💧", label:"Drink water" }],
  angry:    [{ emoji:"🏃", label:"Quick 5-min walk" },{ emoji:"🥊", label:"Shadow-box 60s" },{ emoji:"📝", label:"Write it down" }],
  neutral:  [{ emoji:"📚", label:"Learn 10 min" },{ emoji:"🧘", label:"Short meditation" },{ emoji:"🧹", label:"Tidy one thing" }],
};

const yt       = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const spotifyWeb = (q) => `https://open.spotify.com/search/${encodeURIComponent(q)}`;
const spotifyApp = (q) => `spotify:search:${encodeURIComponent(q)}`;
const tmdb     = (q) => `https://www.themoviedb.org/search?query=${encodeURIComponent(q)}`;
const netflix  = (q) => `https://www.netflix.com/search?q=${encodeURIComponent(q)}`;
const prime    = (q) => `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(q)}`;
const spotifyPlaylistEmbed = (id) => `https://open.spotify.com/embed/playlist/${id}?utm_source=generator&theme=0`;
/* Free / legal streaming + public-domain sources */
const tubi     = (q) => `https://tubitv.com/search/${encodeURIComponent(q)}`;
const plutoTv  = (q) => `https://pluto.tv/en/search/details?query=${encodeURIComponent(q)}`;
const ytMovies = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q + " full movie")}&sp=EgIYAw%253D%253D`;
const archiveOrg = (q) => `https://archive.org/search?query=${encodeURIComponent(q)}&and[]=mediatype%3A%22movies%22`;

const LS = {
  get: (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

/* =========================================================
   TOAST
   ========================================================= */
const ToastContext = React.createContext(null);
function ToastHost({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (<div key={t.id} className="toast glass px-4 py-2 rounded-xl text-sm pointer-events-auto">{t.msg}</div>))}
      </div>
    </ToastContext.Provider>
  );
}
const useToast = () => React.useContext(ToastContext);

/* =========================================================
   HEADER
   ========================================================= */
function Header({ theme, setTheme, isPremium, setIsPremium, onOpenAssistant, onOpenProfile, profile, onSearch }) {
  const [q, setQ] = useState("");
  return (
    <header className="sticky top-0 z-30 glass">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-500 to-sky-500 flex items-center justify-center font-black">M</div>
          <div className="hidden sm:block">
            <div className="font-bold tracking-tight text-base leading-4">MoodTune</div>
            <div className="text-[10px] opacity-60 leading-3">Mood-Based Recommender</div>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSearch(q); }}
          className="flex-1 max-w-md flex items-center gap-2 glass rounded-full px-3 py-1.5">
          <span className="opacity-60 text-sm">🔍</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search songs, artists, movies…" className="bg-transparent outline-none text-sm w-full" />
        </form>
        <div className="flex items-center gap-2">
          <button onClick={onOpenAssistant} title="Jarvis assistant" className="btn btn-ghost hidden sm:inline-flex items-center gap-2 text-sm">🤖</button>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title="Toggle theme" className="btn btn-ghost text-sm">{theme === "dark" ? "🌙" : "☀️"}</button>
          {isPremium ? (<span className="chip bg-gradient-to-r from-amber-400 to-pink-500 text-black">✨ Premium</span>)
            : (<button onClick={() => setIsPremium(true)} className="btn btn-primary text-sm">Upgrade</button>)}
          <button onClick={onOpenProfile} title="Profile" className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center font-bold text-sm">
            {(profile.name || "U").slice(0, 1).toUpperCase()}
          </button>
        </div>
      </div>
    </header>
  );
}

/* =========================================================
   MOOD DETECTOR
   ========================================================= */
function MoodDetectorPanel({ onDetect }) {
  const [tab, setTab] = useState("text");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);
  const [camOn, setCamOn] = useState(false);
  const [faceModelsLoaded, setFaceModelsLoaded] = useState(false);
  const [faceLoadingMsg, setFaceLoadingMsg] = useState("");
  const [faceResult, setFaceResult] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectionRef = useRef(null);
  const toast = useToast();

  async function loadFaceModels() {
    if (faceModelsLoaded) return true;
    if (!window.faceapi) { toast("Face library not ready — check internet."); return false; }
    try {
      setFaceLoadingMsg("Loading face models…");
      const URL = "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights";
      await window.faceapi.nets.tinyFaceDetector.loadFromUri(URL);
      await window.faceapi.nets.faceExpressionNet.loadFromUri(URL);
      setFaceModelsLoaded(true); setFaceLoadingMsg(""); return true;
    } catch (e) { setFaceLoadingMsg("Could not load models. Offline?"); return false; }
  }

  async function toggleCam() {
    if (camOn) {
      streamRef.current && streamRef.current.getTracks().forEach(t => t.stop());
      detectionRef.current && clearInterval(detectionRef.current);
      setCamOn(false); setFaceResult(null); return;
    }
    const ok = await loadFaceModels();
    if (!ok) { toast("Face models unavailable. Try text or voice."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 } });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setCamOn(true);
      detectionRef.current = setInterval(async () => {
        if (!videoRef.current) return;
        try {
          const det = await window.faceapi
            .detectSingleFace(videoRef.current, new window.faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
            .withFaceExpressions();
          if (det && det.expressions) setFaceResult(mapExpressionsToMood(det.expressions));
        } catch (e) {}
      }, 1200);
    } catch (e) { toast("Camera access denied."); }
  }

  function commitFace() {
    if (!faceResult) return;
    onDetect({ mood: faceResult.mood, confidence: faceResult.confidence, method: "face", input: "(webcam)" });
    toast(`Detected ${faceResult.mood} ✔`);
  }

  function submitText(overrideText) {
    const src = overrideText ?? text;
    const r = detectMoodFromText(src);
    onDetect({ ...r, method: "text", input: src });
    toast(`Detected ${r.mood}`);
  }

  function toggleMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast("Voice not supported. Use Chrome/Edge."); return; }
    if (listening) { recognitionRef.current && recognitionRef.current.stop(); setListening(false); return; }
    const rec = new SR();
    rec.continuous = false; rec.interimResults = true; rec.lang = "en-US";
    let finalText = "";
    rec.onresult = (e) => {
      let interim = ""; finalText = "";
      for (const r of e.results) { if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript; }
      setTranscript(finalText || interim);
    };
    rec.onend = () => { setListening(false); const t = finalText || transcript; if (t && t.trim()) submitText(t); };
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec; setTranscript(""); rec.start(); setListening(true);
  }

  useEffect(() => () => {
    streamRef.current && streamRef.current.getTracks().forEach(t => t.stop());
    detectionRef.current && clearInterval(detectionRef.current);
    recognitionRef.current && recognitionRef.current.stop && recognitionRef.current.stop();
  }, []);

  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold">How are you feeling right now?</h2>
          <p className="text-sm opacity-70">Detect your mood with text, voice, or real facial expression scan.</p>
        </div>
        <div className="flex gap-2">
          {[["text","📝 Text"],["voice","🎙️ Voice"],["face","📷 Face"]].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`chip ${tab === id ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white" : "btn-ghost"}`}>{label}</button>
          ))}
        </div>
      </div>
      <div className="mt-5">
        {tab === "text" && (
          <div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. I'm feeling overwhelmed with exams this week…"
              className="w-full h-28 rounded-xl p-3 outline-none border border-white/10" />
            <div className="flex flex-wrap gap-2 mt-3">
              {MOODS.map(m => (
                <button key={m.id} onClick={() => { onDetect({ mood: m.id, confidence: 1, matched: [], method: "manual", input: m.label }); toast(`Set mood to ${m.label}`); }}
                  className="chip btn-ghost">{m.emoji} {m.label}</button>
              ))}
              <div className="flex-1" />
              <button onClick={() => submitText()} className="btn btn-primary">Detect Mood</button>
            </div>
          </div>
        )}
        {tab === "voice" && (
          <div className="flex flex-col items-center gap-4 py-4">
            <button onClick={toggleMic} className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl transition-all ${listening ? "bg-gradient-to-br from-pink-500 to-red-500 animate-pulse" : "bg-gradient-to-br from-violet-600 to-fuchsia-600"}`}>🎙️</button>
            <div className="text-sm opacity-80">{listening ? "Listening… say how you feel" : "Tap mic to start speaking"}</div>
            {transcript && <div className="glass rounded-xl px-4 py-2 text-sm">“{transcript}”</div>}
          </div>
        )}
        {tab === "face" && (
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="relative w-full max-w-md aspect-video rounded-xl overflow-hidden bg-black/40 border border-white/10">
              <video ref={videoRef} muted playsInline className="w-full h-full object-cover"></video>
              {faceLoadingMsg && <div className="absolute inset-0 flex items-center justify-center"><div className="chip bg-black/60 text-white">{faceLoadingMsg}</div></div>}
              {camOn && faceResult && (
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                  <div className="chip bg-white text-black">
                    {MOODS.find(m => m.id === faceResult.mood)?.emoji} {MOODS.find(m => m.id === faceResult.mood)?.label} ({Math.round((faceResult.confidence || 0) * 100)}%)
                  </div>
                  <button onClick={commitFace} className="btn btn-primary text-xs">Use this mood</button>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={toggleCam} className="btn btn-primary">{camOn ? "Stop Camera" : "Start Camera"}</button>
              <span className="text-xs opacity-60 self-center max-w-xs">Powered by face-api.js · Frames processed locally.</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================================================
   PREFERENCES
   ========================================================= */
function Preferences({ genres, onToggleGenre, language, setLanguage }) {
  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold">Pick your vibes</h2>
          <p className="text-sm opacity-70">Select genres. Language filter applies to music only.</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <label className="opacity-70">Language</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="rounded-lg px-3 py-1.5 border border-white/10">
            {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {GENRES.map(g => {
          const active = genres.includes(g.id);
          return (
            <button key={g.id} onClick={() => onToggleGenre(g.id)}
              className={`chip flex items-center gap-2 ${active ? "bg-gradient-to-r from-sky-500 to-violet-500 text-white" : "btn-ghost"}`}>
              <span>{g.icon}</span><span>{g.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* =========================================================
   FEATURED PLAYER
   ========================================================= */
function FeaturedPlayer({ mood, paused }) {
  const id = SPOTIFY_PLAYLISTS[mood] || SPOTIFY_PLAYLISTS.neutral;
  const moodObj = MOODS.find(m => m.id === mood) || MOODS[4];
  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-bold">🎧 Now playing for your mood</h2>
          <p className="text-sm opacity-70">Featured Spotify playlist for {moodObj.label.toLowerCase()} vibes.</p>
        </div>
        <a href={spotifyApp(`${moodObj.label} mood`)} className="btn btn-primary text-sm">Open in Spotify app</a>
      </div>
      {paused ? (
        <div className="rounded-xl bg-black/40 text-center py-12 text-sm opacity-70">⏸ Paused for sleep mode</div>
      ) : (
        <iframe title="Spotify Player" src={spotifyPlaylistEmbed(id)} width="100%" height="232" frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" className="rounded-xl"></iframe>
      )}
    </section>
  );
}

/* =========================================================
   CARDS
   ========================================================= */
function SongCard({ title, artist, genre, isPremium, onSave, saved, onLike, liked, onSkip }) {
  const q = `${title} ${artist}`;
  return (
    <div className="glass rounded-xl p-4 min-w-[280px] max-w-[280px] card-hover flex flex-col">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs opacity-60 truncate">{genre}</div>
          <div className="font-semibold truncate">{title}</div>
          <div className="text-sm opacity-80 truncate">{artist}</div>
        </div>
        <div className="flex flex-col gap-1">
          <button onClick={onLike} title="Like" className="btn-ghost rounded-lg p-1.5 text-sm leading-none">{liked ? "💜" : "🤍"}</button>
          <button onClick={onSave} title="Save" className="btn-ghost rounded-lg p-1.5 text-sm leading-none">{saved ? "♥" : "♡"}</button>
          <button onClick={onSkip} title="Hide" className="btn-ghost rounded-lg p-1.5 text-sm leading-none">⤵</button>
        </div>
      </div>
      <div className="flex gap-2 mt-3 flex-wrap">
        <a href={spotifyApp(q)} className="btn btn-primary text-xs py-2 px-3" title="Open in Spotify app">▶ Spotify</a>
        <a href={yt(q)} target="_blank" rel="noreferrer" className="btn btn-ghost text-xs py-2 px-3">YouTube</a>
        <a href={spotifyWeb(q)} target="_blank" rel="noreferrer" className="btn btn-ghost text-xs py-2 px-3">Web</a>
      </div>
      {!isPremium && <div className="mt-2 text-[11px] opacity-50">Free tier · ads may appear on external sites</div>}
    </div>
  );
}

function WatchCard({ title, year, kind, mood, isPremium, onSave, saved }) {
  const [showFree, setShowFree] = useState(false);
  return (
    <div className="glass rounded-xl p-4 min-w-[280px] max-w-[280px] card-hover">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs opacity-60 uppercase tracking-wide">{kind} · {year}</div>
          <div className="font-semibold truncate">{title}</div>
          <div className="text-sm opacity-80 truncate capitalize">for {mood} mood</div>
        </div>
        <button onClick={onSave} title="Save" className="btn-ghost rounded-lg p-1.5 text-sm leading-none">{saved ? "🔖" : "📑"}</button>
      </div>
      <div className="flex gap-2 mt-3 flex-wrap">
        <a href={tmdb(title)} target="_blank" rel="noreferrer" className="btn btn-primary text-xs py-2 px-3">TMDB</a>
        <a href={netflix(title)} target="_blank" rel="noreferrer" className="btn btn-ghost text-xs py-2 px-3">Netflix</a>
        {isPremium && <a href={prime(title)} target="_blank" rel="noreferrer" className="btn btn-ghost text-xs py-2 px-3">Prime</a>}
        <button onClick={() => setShowFree(s => !s)} className="btn btn-ghost text-xs py-2 px-3" title="Free / legal sources">
          {showFree ? "Hide free ▲" : "Free ▾"}
        </button>
      </div>
      {showFree && (
        <div className="mt-2 pt-2 border-t border-white/10">
          <div className="text-[11px] opacity-60 mb-1.5">Free & legal sources</div>
          <div className="flex gap-1.5 flex-wrap">
            <a href={tubi(title)} target="_blank" rel="noreferrer" className="chip btn-ghost" title="Tubi — free with ads">📺 Tubi</a>
            <a href={plutoTv(title)} target="_blank" rel="noreferrer" className="chip btn-ghost" title="Pluto TV — free streaming">🪐 Pluto</a>
            <a href={ytMovies(title)} target="_blank" rel="noreferrer" className="chip btn-ghost" title="YouTube — Movies category">▶ YT Movies</a>
            <a href={archiveOrg(title)} target="_blank" rel="noreferrer" className="chip btn-ghost" title="Internet Archive — public domain (downloadable)">📚 Archive</a>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   RECOMMENDATIONS
   ========================================================= */
function Recommendations({ mood, comboMood, genres, language, isPremium, saved, toggleSave, liked, toggleLike, skipped, skipSong, weights }) {
  const picks = useMemo(() => {
    const gList = genres.length ? genres : ["hollywood", "bollywood", "rap", "phonk", "pop"];
    const moodList = comboMood && comboMood !== mood ? [mood, comboMood] : [mood];
    const seen = new Set();
    const out = [];
    for (const mx of moodList) {
      for (const g of gList) {
        if (language === "hindi" && !["bollywood", "punjabi"].includes(g)) continue;
        if (language === "punjabi" && g !== "punjabi") continue;
        if (language === "korean" && g !== "kpop") continue;
        if (language === "english" && ["bollywood", "punjabi", "kpop"].includes(g)) continue;
        const items = (SONGS[mx] && SONGS[mx][g]) || [];
        items.forEach(([t, a]) => {
          const k = `${t}::${a}`;
          if (seen.has(k)) return;
          seen.add(k);
          out.push({ title: t, artist: a, genre: GENRES.find(x => x.id === g)?.label || g });
        });
      }
    }
    const filtered = out.filter(p => !skipped.includes(`song:${p.title}:${p.artist}`));
    // Learning engine: sort descending by stored weight
    filtered.sort((a, b) => {
      const wa = (weights && weights[`song:${a.title}:${a.artist}`]) || 0;
      const wb = (weights && weights[`song:${b.title}:${b.artist}`]) || 0;
      return wb - wa;
    });
    return filtered;
  }, [mood, comboMood, genres, language, skipped, weights]);
  const watchAll = [...(WATCH[mood] || []), ...(comboMood && comboMood !== mood ? (WATCH[comboMood] || []) : [])];
  const watchSeen = new Set();
  const watchPicks = watchAll.filter(w => { const k = `${w[0]}::${w[1]}`; if (watchSeen.has(k)) return false; watchSeen.add(k); return true; });
  const filteredWatch = watchPicks.filter(([, , , origin]) => {
    if (language === "hindi") return origin === "bollywood";
    if (language === "english") return origin === "hollywood";
    return true;
  }).slice().sort((a, b) => {
    const wa = (weights && weights[`watch:${a[0]}:${a[1]}`]) || 0;
    const wb = (weights && weights[`watch:${b[0]}:${b[1]}`]) || 0;
    return wb - wa;
  });
  const limitSongs = isPremium ? picks.length : Math.min(6, picks.length);
  const limitWatch = isPremium ? filteredWatch.length : Math.min(4, filteredWatch.length);

  return (
    <section className="space-y-6">
      <div className="glass rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <h2 className="text-xl font-bold">🎵 Songs for your mood</h2>
          <span className="text-xs opacity-60">Showing {limitSongs} of {picks.length} {!isPremium && "· Upgrade for full list"}</span>
        </div>
        <div className="flex gap-3 scroll-x no-scrollbar pb-1">
          {picks.slice(0, limitSongs).map((p, i) => {
            const key = `song:${p.title}:${p.artist}`;
            return <SongCard key={key + i} {...p} isPremium={isPremium}
              saved={saved.includes(key)} onSave={() => toggleSave(key)}
              liked={liked.includes(key)} onLike={() => toggleLike(key)}
              onSkip={() => skipSong(key)} />;
          })}
          {picks.length === 0 && <div className="opacity-60 text-sm">No matches — try a different genre or language.</div>}
        </div>
      </div>
      <div className="glass rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <h2 className="text-xl font-bold">🎬 Movies & Web Series</h2>
          <span className="text-xs opacity-60">Showing {limitWatch} of {filteredWatch.length} {!isPremium && "· Upgrade for priority picks"}</span>
        </div>
        <div className="flex gap-3 scroll-x no-scrollbar pb-1">
          {filteredWatch.slice(0, limitWatch).map(([t, y, k], i) => {
            const key = `watch:${t}:${y}`;
            return <WatchCard key={key + i} title={t} year={y} kind={k} mood={mood}
              isPremium={isPremium} saved={saved.includes(key)} onSave={() => toggleSave(key)} />;
          })}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   QUOTE + ACTIVITIES
   ========================================================= */
function QuoteCard({ mood }) {
  const list = QUOTES[mood] || QUOTES.neutral;
  const [i, setI] = useState(0);
  useEffect(() => { setI(0); }, [mood]);
  const q = list[i % list.length];
  return (
    <div className="glass rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-3 flex-wrap">
      <div className="text-sm italic opacity-90 flex-1">“{q}”</div>
      <button onClick={() => setI(i + 1)} className="btn btn-ghost text-xs">Next →</button>
    </div>
  );
}

function ActivitiesRow({ mood }) {
  const items = ACTIVITIES[mood] || [];
  return (
    <div className="glass rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-bold mb-3">🧘 Suggested activities</h2>
      <div className="grid sm:grid-cols-3 gap-3">
        {items.map((a, i) => (
          <div key={i} className="glass rounded-xl p-3 flex items-center gap-3 text-sm">
            <span className="text-2xl">{a.emoji}</span><span>{a.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   TIMERS
   ========================================================= */
function BreathingExercise() {
  const PATTERNS = {
    "4-7-8":  { label: "4-7-8 (calm)",   desc: "Inhale 4s · Hold 7s · Exhale 8s.",        steps: [{ p: "inhale", s: 4 }, { p: "hold", s: 7 }, { p: "exhale", s: 8 }] },
    "box":    { label: "Box 4-4-4-4",    desc: "Inhale 4s · Hold 4s · Exhale 4s · Hold 4s.", steps: [{ p: "inhale", s: 4 }, { p: "hold", s: 4 }, { p: "exhale", s: 4 }, { p: "hold2", s: 4 }] },
  };
  const [patternId, setPatternId] = useState("4-7-8");
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState("idle");
  const [count, setCount] = useState(0);
  const [cycle, setCycle] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    const pattern = PATTERNS[patternId].steps;
    let idx = 0, secIn = 0; let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000; last = now; secIn += dt;
      if (secIn >= pattern[idx].s) { secIn = 0; idx = (idx + 1) % pattern.length; if (idx === 0) setCycle(c => c + 1); }
      setPhase(pattern[idx].p);
      setCount(Math.max(1, Math.ceil(pattern[idx].s - secIn)));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [running, patternId]);

  const scale = phase === "inhale" ? 1 : phase === "exhale" ? 0.6 : phase === "idle" ? 0.8 : 0.9;
  const colors = { inhale: "from-emerald-400 to-teal-500", hold: "from-sky-400 to-indigo-500", hold2: "from-amber-400 to-orange-500", exhale: "from-fuchsia-500 to-violet-500", idle: "from-violet-500 to-fuchsia-500" };
  const phaseLabel = phase === "hold2" ? "hold" : phase;

  return (
    <div className="glass rounded-2xl p-5 sm:p-6 flex flex-col items-center">
      <h2 className="text-xl font-bold mb-2">🌬️ Breathing</h2>
      <div className="flex gap-1 mb-2 flex-wrap justify-center">
        {Object.entries(PATTERNS).map(([id, p]) => (
          <button key={id} onClick={() => { setPatternId(id); setRunning(false); setPhase("idle"); setCount(0); setCycle(0); }}
            className={`chip ${patternId === id ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white" : "btn-ghost"}`}>{p.label}</button>
        ))}
      </div>
      <p className="text-sm opacity-70 mb-3 text-center">{PATTERNS[patternId].desc}</p>
      <div className="relative h-40 w-40 flex items-center justify-center">
        <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${colors[phase]} transition-transform duration-1000 ease-in-out`} style={{ transform: `scale(${scale})`, opacity: 0.7 }}></div>
        <div className="relative text-center">
          <div className="text-xs uppercase opacity-70">{phase === "idle" ? "Ready" : phaseLabel}</div>
          <div className="text-3xl font-bold">{running ? count : "—"}</div>
        </div>
      </div>
      <div className="mt-3 text-sm opacity-70">Cycles: {cycle}</div>
      <div className="mt-3 flex gap-2">
        {!running ? <button onClick={() => { setRunning(true); setCycle(0); }} className="btn btn-primary">Start</button>
          : <button onClick={() => { setRunning(false); setPhase("idle"); setCount(0); }} className="btn btn-ghost">Stop</button>}
      </div>
    </div>
  );
}

function Pomodoro() {
  const [sec, setSec] = useState(25 * 60);
  const [total, setTotal] = useState(25 * 60);
  const [mode, setMode] = useState("focus");
  const [running, setRunning] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSec(s => {
        if (s <= 1) {
          clearInterval(id); setRunning(false);
          if (mode === "focus") { toast("Focus done! Break time 🎉"); setMode("break"); setSec(5 * 60); setTotal(5 * 60); }
          else { toast("Break over — back to focus?"); setMode("focus"); setSec(25 * 60); setTotal(25 * 60); }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode]);

  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  const pct = total ? (1 - sec / total) * 100 : 0;

  return (
    <div className="glass rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-bold mb-3">⏱️ Pomodoro</h2>
      <div className="flex gap-2 mb-3">
        <button onClick={() => { setMode("focus"); setSec(25 * 60); setTotal(25 * 60); setRunning(false); }}
          className={`chip ${mode === "focus" ? "bg-gradient-to-r from-rose-500 to-orange-500 text-white" : "btn-ghost"}`}>Focus 25m</button>
        <button onClick={() => { setMode("break"); setSec(5 * 60); setTotal(5 * 60); setRunning(false); }}
          className={`chip ${mode === "break" ? "bg-gradient-to-r from-emerald-500 to-sky-500 text-white" : "btn-ghost"}`}>Break 5m</button>
      </div>
      <div className="text-5xl font-black tracking-tight text-center">{mm}:{ss}</div>
      <div className="h-2 bg-white/10 rounded-full mt-3 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-fuchsia-500 to-violet-500" style={{ width: `${pct}%` }}></div>
      </div>
      <div className="mt-3 flex gap-2 justify-center">
        {!running ? <button onClick={() => setRunning(true)} className="btn btn-primary">Start</button>
          : <button onClick={() => setRunning(false)} className="btn btn-ghost">Pause</button>}
        <button onClick={() => { setRunning(false); setSec(total); }} className="btn btn-ghost">Reset</button>
      </div>
    </div>
  );
}

function MeditationTimer() {
  const [minutes, setMinutes] = useState(5);
  const [sec, setSec] = useState(300);
  const [running, setRunning] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSec(s => { if (s <= 1) { clearInterval(id); setRunning(false); toast("Meditation complete 🙏"); return 0; } return s - 1; });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => { setSec(minutes * 60); }, [minutes]);

  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");

  return (
    <div className="glass rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-bold mb-3">🧘 Meditation</h2>
      <div className="flex gap-2 mb-3">
        {[3, 5, 10, 15].map(m => (
          <button key={m} onClick={() => { setMinutes(m); setRunning(false); }}
            className={`chip ${minutes === m ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-white" : "btn-ghost"}`}>{m} min</button>
        ))}
      </div>
      <div className="text-5xl font-black tracking-tight text-center">{mm}:{ss}</div>
      <div className="mt-3 flex gap-2 justify-center">
        {!running ? <button onClick={() => setRunning(true)} className="btn btn-primary">Start</button>
          : <button onClick={() => setRunning(false)} className="btn btn-ghost">Pause</button>}
        <button onClick={() => { setRunning(false); setSec(minutes * 60); }} className="btn btn-ghost">Reset</button>
      </div>
    </div>
  );
}

/* =========================================================
   SLEEP TIMER
   ========================================================= */
function SleepTimer({ onDim, onWake }) {
  const [minutes, setMinutes] = useState(30);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const toast = useToast();
  const WIND_DOWN = [
    "Let the day settle. Your breath is the only thing that has to happen now.",
    "Sleep isn't the absence of activity — it's the start of repair.",
    "Quiet mind, quiet body. You've done enough for today.",
    "Every exhale is permission to release what today carried.",
  ];
  const [quote] = useState(() => WIND_DOWN[Math.floor(Math.random() * WIND_DOWN.length)]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(id); setRunning(false); onWake && onWake(); toast("Sleep timer finished 💤");
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  function start(min) {
    setMinutes(min); setRemaining(min * 60); setRunning(true); onDim && onDim();
    toast(`Sleep timer: ${min} min · screen dimmed`);
  }
  function cancel() { setRunning(false); setRemaining(0); onWake && onWake(); }

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="glass rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-bold mb-3">💤 Sleep timer</h2>
      <p className="text-sm opacity-70 mb-3">Dims the screen and eases you into rest. Featured player pauses at the end.</p>
      <div className="flex gap-2 mb-3 flex-wrap">
        {[15, 30, 60].map(m => (
          <button key={m} onClick={() => start(m)} disabled={running}
            className={`chip ${running && minutes === m ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white" : "btn-ghost"}`}>
            {m} min
          </button>
        ))}
      </div>
      <div className="text-5xl font-black tracking-tight text-center">{running ? `${mm}:${ss}` : "—:—"}</div>
      {running && <div className="text-xs opacity-70 italic text-center mt-3">“{quote}”</div>}
      <div className="mt-3 flex gap-2 justify-center">
        {running && <button onClick={cancel} className="btn btn-ghost">Cancel</button>}
      </div>
    </div>
  );
}

/* =========================================================
   GRATITUDE PROMPT
   ========================================================= */
function GratitudePrompt({ entries, setEntries }) {
  const today = new Date().toDateString();
  const already = entries.some(e => new Date(e.at).toDateString() === today);
  const [items, setItems] = useState(["", "", ""]);
  const toast = useToast();

  function save() {
    const cleaned = items.map(x => x.trim()).filter(Boolean);
    if (cleaned.length === 0) { toast("Write at least one thing"); return; }
    setEntries(list => [...list, { at: Date.now(), items: cleaned }].slice(-120));
    setItems(["", "", ""]); toast("Gratitude saved 🙏");
  }

  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h2 className="text-xl font-bold">🙏 Gratitude</h2>
        <span className="text-xs opacity-60">{entries.length} days · {already ? "✓ today" : "today open"}</span>
      </div>
      <p className="text-sm opacity-70 mb-3">Three things you're grateful for right now. One line each.</p>
      <div className="space-y-2">
        {items.map((v, i) => (
          <input key={i} value={v} onChange={e => setItems(x => x.map((y, j) => j === i ? e.target.value : y))}
            placeholder={`${i + 1}. …`} className="w-full rounded-xl px-3 py-2 border border-white/10" />
        ))}
      </div>
      <div className="mt-3 flex gap-2 items-center">
        <button onClick={save} className="btn btn-primary text-sm">Save today's gratitude</button>
        {entries.length > 0 && (
          <span className="text-xs opacity-60">Last: {new Date(entries[entries.length - 1].at).toLocaleDateString()}</span>
        )}
      </div>
      {entries.length > 0 && (
        <details className="mt-3">
          <summary className="text-sm opacity-70 cursor-pointer">See past entries ({entries.length})</summary>
          <div className="mt-2 space-y-2 max-h-48 overflow-y-auto pr-1">
            {entries.slice().reverse().map((e, i) => (
              <div key={i} className="glass rounded-xl p-3 text-sm">
                <div className="text-[11px] opacity-60">{new Date(e.at).toLocaleDateString()}</div>
                <ul className="list-disc list-inside">{e.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}

/* =========================================================
   HYDRATION / POSTURE NUDGES
   ========================================================= */
function HydrationNudges({ settings, setSettings, notifEnabled, onEnableNotif }) {
  const toast = useToast();
  useEffect(() => {
    if (!settings.enabled || !notifEnabled) return;
    const ms = Math.max(5, settings.intervalMin) * 60 * 1000;
    const id = setInterval(() => {
      try {
        const msgs = [
          "💧 Sip some water — a few mouthfuls is enough.",
          "🪑 Posture check — shoulders down, back tall.",
          "👀 Look 20 feet away for 20 seconds (20-20-20 rule).",
          "🧘 Roll your shoulders, stretch your neck.",
        ];
        const msg = msgs[Math.floor(Math.random() * msgs.length)];
        new Notification("MoodTune nudge", { body: msg });
      } catch {}
    }, ms);
    return () => clearInterval(id);
  }, [settings.enabled, settings.intervalMin, notifEnabled]);

  return (
    <div className="glass rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-bold mb-3">💧 Hydration & posture</h2>
      <p className="text-sm opacity-70 mb-3">Gentle browser nudges while MoodTune is open.</p>
      <label className="flex items-center gap-2 mb-3">
        <input type="checkbox" checked={settings.enabled} onChange={e => setSettings(s => ({ ...s, enabled: e.target.checked }))} />
        <span className="text-sm">Enable nudges</span>
      </label>
      <div className="flex gap-2 mb-3 flex-wrap">
        {[20, 30, 45, 60].map(m => (
          <button key={m} onClick={() => setSettings(s => ({ ...s, intervalMin: m }))}
            className={`chip ${settings.intervalMin === m ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white" : "btn-ghost"}`}>
            every {m} min
          </button>
        ))}
      </div>
      {!notifEnabled && settings.enabled && (
        <button onClick={onEnableNotif} className="btn btn-ghost text-xs">Grant notification permission</button>
      )}
      {settings.enabled && notifEnabled && <div className="text-xs opacity-60">✓ Active — you'll be nudged every {settings.intervalMin} min.</div>}
    </div>
  );
}

/* =========================================================
   WATCH PARTY SHARE
   ========================================================= */
function WatchPartyShare({ mood, isPremium }) {
  const toast = useToast();
  function pickBundle() {
    const picks = [];
    const songBucket = [];
    const wBucket = WATCH[mood] || [];
    Object.values(SONGS[mood] || {}).forEach(arr => arr.forEach(s => songBucket.push(s)));
    for (let i = 0; i < 2 && songBucket.length; i++) {
      const idx = Math.floor(Math.random() * songBucket.length);
      const [t, a] = songBucket.splice(idx, 1)[0];
      picks.push(`🎵 ${t} — ${a}\n   ${spotifyWeb(`${t} ${a}`)}`);
    }
    if (wBucket.length) {
      const [t, y, k] = wBucket[Math.floor(Math.random() * wBucket.length)];
      picks.push(`🎬 ${t} (${y}, ${k})\n   ${tmdb(t)}`);
    }
    const text = `✨ My MoodTune watch-party picks for a ${mood} vibe:\n\n${picks.join("\n\n")}\n\nJoin me?`;
    if (navigator.share) navigator.share({ title: "MoodTune watch party", text }).catch(() => {});
    else { navigator.clipboard.writeText(text); toast("Picks copied — paste to your friends 📋"); }
  }
  return (
    <section className="glass rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 flex-wrap">
      <div>
        <h2 className="text-xl font-bold">🎉 Watch party</h2>
        <p className="text-sm opacity-70">Share a quick bundle — 2 songs + 1 movie — with a friend.</p>
      </div>
      <button onClick={pickBundle} className="btn btn-primary text-sm">Build bundle {isPremium ? "" : "· free"}</button>
    </section>
  );
}

/* =========================================================
   JOURNAL
   ========================================================= */
function Journal({ mood, entries, setEntries }) {
  const [text, setText] = useState("");
  const toast = useToast();
  function add() {
    if (!text.trim()) return;
    setEntries(e => [...e, { at: Date.now(), mood, text: text.trim() }].slice(-100));
    setText(""); toast("Journal saved");
  }
  function remove(i) { setEntries(e => e.filter((_, idx) => idx !== i)); }
  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-bold mb-3">📓 Mood Journal</h2>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder={`Write how you feel right now (${mood})…`} className="flex-1 rounded-xl px-3 py-2 border border-white/10" />
        <button onClick={add} className="btn btn-primary">Save</button>
      </div>
      <div className="mt-3 space-y-2 max-h-64 overflow-y-auto pr-1">
        {entries.slice().reverse().map((e, i) => (
          <div key={i} className="glass rounded-xl p-3 text-sm flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] opacity-60">{new Date(e.at).toLocaleString()} · {e.mood}</div>
              <div>{e.text}</div>
            </div>
            <button onClick={() => remove(entries.length - 1 - i)} className="opacity-60 hover:opacity-100">✕</button>
          </div>
        ))}
        {entries.length === 0 && <div className="text-sm opacity-60">No journal entries yet.</div>}
      </div>
    </section>
  );
}

/* =========================================================
   MOOD HISTORY
   ========================================================= */
function MoodHistory({ history, onExportCSV, onClear }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    const W = c.width = c.clientWidth * devicePixelRatio;
    const H = c.height = 180 * devicePixelRatio;
    ctx.clearRect(0, 0, W, H);
    if (history.length === 0) {
      ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.font = `${14 * devicePixelRatio}px system-ui`;
      ctx.fillText("No mood logged yet — detect your mood to start tracking.", 16 * devicePixelRatio, H / 2);
      return;
    }
    const moodOrder = ["sad", "stressed", "angry", "neutral", "happy"];
    const pad = 28 * devicePixelRatio;
    const plotW = W - pad * 2, plotH = H - pad * 2;
    ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.lineWidth = 1 * devicePixelRatio;
    ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, H - pad); ctx.lineTo(W - pad, H - pad); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.font = `${10 * devicePixelRatio}px system-ui`;
    moodOrder.forEach((m, i) => { const y = H - pad - (i / (moodOrder.length - 1)) * plotH; ctx.fillText(m, 4 * devicePixelRatio, y + 4 * devicePixelRatio); });
    const grad = ctx.createLinearGradient(pad, 0, W - pad, 0);
    grad.addColorStop(0, "#8b5cf6"); grad.addColorStop(1, "#ec4899");
    ctx.strokeStyle = grad; ctx.lineWidth = 2.5 * devicePixelRatio;
    ctx.beginPath();
    history.forEach((e, i) => {
      const x = pad + (i / Math.max(1, history.length - 1)) * plotW;
      const idx = moodOrder.indexOf(e.mood); const y = H - pad - (Math.max(0, idx) / (moodOrder.length - 1)) * plotH;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    history.forEach((e, i) => {
      const x = pad + (i / Math.max(1, history.length - 1)) * plotW;
      const idx = moodOrder.indexOf(e.mood); const y = H - pad - (Math.max(0, idx) / (moodOrder.length - 1)) * plotH;
      ctx.fillStyle = "#f0abfc"; ctx.beginPath(); ctx.arc(x, y, 3.5 * devicePixelRatio, 0, Math.PI * 2); ctx.fill();
    });
  }, [history]);

  const counts = useMemo(() => { const c = {}; history.forEach(h => c[h.mood] = (c[h.mood] || 0) + 1); return c; }, [history]);
  const streak = useMemo(() => {
    if (history.length === 0) return 0;
    const days = new Set(history.map(h => new Date(h.at).toDateString()));
    let s = 0; let d = new Date();
    while (days.has(d.toDateString())) { s++; d.setDate(d.getDate() - 1); }
    return s;
  }, [history]);

  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h2 className="text-xl font-bold">📊 Mood analytics</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="chip btn-ghost">🔥 Streak: {streak} day{streak === 1 ? "" : "s"}</span>
          <span className="text-xs opacity-60">{history.length} entries</span>
          <button onClick={onExportCSV} className="btn btn-ghost text-xs">Export CSV</button>
          <button onClick={onClear} className="btn btn-ghost text-xs">Clear</button>
        </div>
      </div>
      <canvas ref={ref} style={{ width: "100%", height: "180px" }}></canvas>
      <div className="flex flex-wrap gap-2 mt-3">
        {MOODS.map(m => (<span key={m.id} className="chip btn-ghost">{m.emoji} {m.label}: {counts[m.id] || 0}</span>))}
      </div>
    </section>
  );
}

/* =========================================================
   SAVED + SEARCH
   ========================================================= */
function SavedList({ saved, onRemove, onShare }) {
  if (saved.length === 0) return null;
  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h2 className="text-xl font-bold">📁 Your library</h2>
        <div className="flex gap-2 items-center">
          <span className="text-xs opacity-60">{saved.length} items</span>
          <button onClick={onShare} className="btn btn-ghost text-xs">Share / copy</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {saved.map(key => {
          const [kind, a, b] = key.split(":");
          const label = kind === "song" ? `🎵 ${a} — ${b}` : `🎬 ${a} (${b})`;
          return (
            <span key={key} className="chip btn-ghost flex items-center gap-2">
              {label}<button onClick={() => onRemove(key)} className="opacity-60 hover:opacity-100">✕</button>
            </span>
          );
        })}
      </div>
    </section>
  );
}

function SearchResults({ query, onClose }) {
  if (!query) return null;
  const songHits = []; const watchHits = []; const qLower = query.toLowerCase();
  for (const mood of Object.keys(SONGS)) {
    for (const g of Object.keys(SONGS[mood])) {
      for (const [t, a] of SONGS[mood][g]) {
        if (t.toLowerCase().includes(qLower) || a.toLowerCase().includes(qLower)) {
          songHits.push({ title: t, artist: a, mood, genre: g });
        }
      }
    }
  }
  for (const mood of Object.keys(WATCH)) {
    for (const [t, y, k] of WATCH[mood]) {
      if (t.toLowerCase().includes(qLower)) watchHits.push({ title: t, year: y, kind: k, mood });
    }
  }
  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold">🔍 Results for “{query}”</h2>
        <button onClick={onClose} className="btn btn-ghost text-xs">Clear</button>
      </div>
      <div className="mb-4">
        <div className="text-sm opacity-70 mb-2">Songs · {songHits.length}</div>
        <div className="flex flex-wrap gap-2">
          {songHits.slice(0, 20).map((h, i) => (
            <a key={i} href={spotifyApp(`${h.title} ${h.artist}`)} className="chip btn-ghost">🎵 {h.title} — {h.artist} · <span className="opacity-60">{h.mood}</span></a>
          ))}
          {songHits.length === 0 && <div className="text-sm opacity-60">No song matches.</div>}
        </div>
      </div>
      <div>
        <div className="text-sm opacity-70 mb-2">Movies / Web series · {watchHits.length}</div>
        <div className="flex flex-wrap gap-2">
          {watchHits.slice(0, 20).map((h, i) => (
            <a key={i} href={tmdb(h.title)} target="_blank" rel="noreferrer" className="chip btn-ghost">🎬 {h.title} ({h.year}) · <span className="opacity-60">{h.mood}</span></a>
          ))}
          {watchHits.length === 0 && <div className="text-sm opacity-60">No watch matches.</div>}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   PROFILE MODAL + JARVIS + BANNERS
   ========================================================= */
function ProfileModal({ open, onClose, profile, setProfile, isPremium, setIsPremium, onEnableNotif, notifEnabled, onResetAll }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="glass rounded-2xl p-5 sm:p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">Profile & Settings</h2>
          <button onClick={onClose} className="opacity-60 hover:opacity-100">✕</button>
        </div>
        <label className="text-sm opacity-70">Your name</label>
        <input value={profile.name || ""} onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))}
          className="w-full rounded-xl px-3 py-2 mt-1 border border-white/10" placeholder="e.g. Goku" />
        <label className="text-sm opacity-70 mt-3 block">Daily check-in time</label>
        <input type="time" value={profile.checkin || "09:00"} onChange={(e) => setProfile(p => ({ ...p, checkin: e.target.value }))}
          className="w-full rounded-xl px-3 py-2 mt-1 border border-white/10" />
        <div className="mt-4 flex items-center justify-between glass rounded-xl p-3">
          <div>
            <div className="font-semibold">Browser notifications</div>
            <div className="text-xs opacity-70">Gentle reminders for mood check-ins</div>
          </div>
          <button onClick={onEnableNotif} className={`btn text-xs ${notifEnabled ? "btn-ghost" : "btn-primary"}`}>{notifEnabled ? "Enabled ✔" : "Enable"}</button>
        </div>
        <div className="mt-3 flex items-center justify-between glass rounded-xl p-3">
          <div>
            <div className="font-semibold">Premium tier</div>
            <div className="text-xs opacity-70">Unlimited picks, ad-free, Prime links, Jarvis voice.</div>
          </div>
          <button onClick={() => setIsPremium(!isPremium)} className={`btn text-xs ${isPremium ? "btn-ghost" : "btn-primary"}`}>{isPremium ? "Downgrade" : "Upgrade"}</button>
        </div>
        <button onClick={onResetAll} className="btn btn-ghost text-xs mt-4 w-full">Reset all data</button>
      </div>
    </div>
  );
}

function JarvisPanel({ open, onClose, onDetect, mood, isPremium }) {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi, I'm Jarvis. Tell me how you're feeling and I'll queue up the perfect vibe." },
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const toast = useToast();

  function speak(text) {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.02; u.pitch = 1; u.lang = "en-US";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function send(text) {
    if (!text.trim()) return;
    const user = { from: "user", text };
    const r = detectMoodFromText(text);
    const m = MOODS.find(x => x.id === r.mood);
    const reply = `Detected ${m.label}. I've updated your recommendations.`;
    setMessages(prev => [...prev, user, { from: "bot", text: reply }]);
    setInput("");
    onDetect({ ...r, method: "jarvis", input: text });
    if (isPremium) speak(reply);
  }

  function mic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast("Voice not supported."); return; }
    if (listening) { recRef.current && recRef.current.stop(); setListening(false); return; }
    const rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
    rec.onresult = (e) => { send(e.results[0][0].transcript); };
    rec.onend = () => setListening(false);
    recRef.current = rec; rec.start(); setListening(true);
  }

  if (!open) return null;
  return (
    <div className="fixed bottom-4 right-4 w-[94vw] sm:w-[380px] h-[500px] glass rounded-2xl p-4 flex flex-col z-40 shadow-2xl">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2"><span className="text-xl">🤖</span><span className="font-bold">Jarvis</span>{isPremium && <span className="chip bg-gradient-to-r from-amber-400 to-pink-500 text-black text-[10px]">✨</span>}</div>
        <button onClick={onClose} className="opacity-60 hover:opacity-100">✕</button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 text-sm pr-1">
        {messages.map((m, i) => (
          <div key={i} className={`rounded-xl px-3 py-2 max-w-[85%] ${m.from === "user" ? "ml-auto bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white" : "btn-ghost"}`}>{m.text}</div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2">
        <button onClick={mic} className={`btn ${listening ? "btn-primary" : "btn-ghost"} text-sm`}>{listening ? "●" : "🎙️"}</button>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Type how you feel…" className="flex-1 rounded-xl px-3 py-2 border border-white/10 outline-none text-sm" />
        <button onClick={() => send(input)} className="btn btn-primary text-sm">Send</button>
      </div>
    </div>
  );
}

function UpgradeBanner({ isPremium, onUpgrade }) {
  if (isPremium) return null;
  return (
    <div className="glass rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 flex-wrap">
      <div>
        <div className="font-bold">✨ Go Premium — ₹149/month</div>
        <div className="text-sm opacity-70">Unlimited real-time mood tracking, Jarvis voice, premium picks, ad-free.</div>
      </div>
      <button onClick={onUpgrade} className="btn btn-primary">Upgrade now</button>
    </div>
  );
}

function AdSlot({ isPremium }) {
  if (isPremium) return null;
  return (
    <div className="rounded-2xl p-4 border border-dashed border-white/15 text-center opacity-70 text-sm">
      <span className="opacity-60">Sponsored · </span>Try Headspace free — meditation that matches your mood. <em className="opacity-60">(Ad shown to free users only)</em>
    </div>
  );
}

function Footer() {
  return (
    <footer className="text-center text-xs opacity-50 py-8 px-4">
      MoodTune · Academic Project Prototype · Uses free APIs (Spotify deep links, YouTube / TMDB / Netflix / Prime Video / Tubi / Pluto TV / Internet Archive search). Facial data processed locally via face-api.js.
    </footer>
  );
}

/* =========================================================
   APP ROOT
   ========================================================= */
function App() {
  const [theme, setTheme] = useState(() => LS.get("mt.theme", "dark"));
  const [isPremium, setIsPremium] = useState(() => LS.get("mt.premium", false));
  const [genres, setGenres] = useState(() => LS.get("mt.genres", ["hollywood", "bollywood"]));
  const [language, setLanguage] = useState(() => LS.get("mt.lang", "any"));
  const [mood, setMood] = useState(() => LS.get("mt.mood", "neutral"));
  const [comboMood, setComboMood] = useState(() => LS.get("mt.combo", null));
  const [history, setHistory] = useState(() => LS.get("mt.history", []));
  const [saved, setSaved] = useState(() => LS.get("mt.saved", []));
  const [liked, setLiked] = useState(() => LS.get("mt.liked", []));
  const [skipped, setSkipped] = useState(() => LS.get("mt.skipped", []));
  const [journal, setJournal] = useState(() => LS.get("mt.journal", []));
  const [gratitude, setGratitude] = useState(() => LS.get("mt.gratitude", []));
  const [weights, setWeights] = useState(() => LS.get("mt.weights", {}));
  const [hydration, setHydration] = useState(() => LS.get("mt.hydration", { enabled: false, intervalMin: 30 }));
  const [profile, setProfile] = useState(() => LS.get("mt.profile", { name: "", checkin: "09:00" }));
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [lastDetect, setLastDetect] = useState(null);
  const [jarvisOpen, setJarvisOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dimmed, setDimmed] = useState(false);

  useEffect(() => { document.documentElement.className = theme; LS.set("mt.theme", theme); }, [theme]);
  useEffect(() => LS.set("mt.premium", isPremium), [isPremium]);
  useEffect(() => LS.set("mt.genres", genres), [genres]);
  useEffect(() => LS.set("mt.lang", language), [language]);
  useEffect(() => LS.set("mt.mood", mood), [mood]);
  useEffect(() => LS.set("mt.combo", comboMood), [comboMood]);
  useEffect(() => LS.set("mt.history", history), [history]);
  useEffect(() => LS.set("mt.saved", saved), [saved]);
  useEffect(() => LS.set("mt.liked", liked), [liked]);
  useEffect(() => LS.set("mt.skipped", skipped), [skipped]);
  useEffect(() => LS.set("mt.journal", journal), [journal]);
  useEffect(() => LS.set("mt.gratitude", gratitude), [gratitude]);
  useEffect(() => LS.set("mt.weights", weights), [weights]);
  useEffect(() => LS.set("mt.hydration", hydration), [hydration]);
  useEffect(() => LS.set("mt.profile", profile), [profile]);
  useEffect(() => { if ("Notification" in window) setNotifEnabled(Notification.permission === "granted"); }, []);

  function onDetect(result) {
    setLastDetect(result);
    setMood(result.mood);
    setHistory(h => [...h, { mood: result.mood, at: Date.now(), method: result.method }].slice(-200));
  }
  const toggleGenre = (id) => setGenres(g => g.includes(id) ? g.filter(x => x !== id) : [...g, id]);
  const toggleSave = (key) => {
    setSaved(s => s.includes(key) ? s.filter(x => x !== key) : [...s, key]);
    setWeights(w => ({ ...w, [key]: (w[key] || 0) + 2 }));
  };
  const toggleLike = (key) => {
    setLiked(s => s.includes(key) ? s.filter(x => x !== key) : [...s, key]);
    setWeights(w => ({ ...w, [key]: (w[key] || 0) + 3 }));
  };
  const skipSong = (key) => {
    setSkipped(s => s.includes(key) ? s : [...s, key]);
    setWeights(w => ({ ...w, [key]: (w[key] || 0) - 4 }));
  };
  const removeSaved = (key) => setSaved(s => s.filter(x => x !== key));
  const toggleCombo = (id) => setComboMood(c => c === id ? null : id);

  async function enableNotif() {
    if (!("Notification" in window)) return;
    const p = await Notification.requestPermission();
    setNotifEnabled(p === "granted");
    if (p === "granted") new Notification("MoodTune", { body: "You'll receive gentle mood check-in reminders." });
  }
  function exportCSV() {
    const rows = [["timestamp", "iso", "mood", "method"]];
    history.forEach(h => rows.push([h.at, new Date(h.at).toISOString(), h.mood, h.method || "manual"]));
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "moodtune_history.csv"; a.click();
    URL.revokeObjectURL(url);
  }
  function clearHistory() { if (confirm("Clear all mood history?")) setHistory([]); }
  function shareSaved() {
    const text = saved.map(k => { const [kind, a, b] = k.split(":"); return kind === "song" ? `🎵 ${a} — ${b}` : `🎬 ${a} (${b})`; }).join("\n");
    if (navigator.share) navigator.share({ title: "My MoodTune library", text });
    else { navigator.clipboard.writeText(text); alert("Copied to clipboard!"); }
  }
  function resetAll() {
    if (!confirm("This will erase ALL your data. Continue?")) return;
    ["mt.theme","mt.premium","mt.genres","mt.lang","mt.mood","mt.combo","mt.history","mt.saved","mt.liked","mt.skipped","mt.journal","mt.gratitude","mt.weights","mt.hydration","mt.profile"].forEach(k => localStorage.removeItem(k));
    location.reload();
  }

  useEffect(() => {
    if (!notifEnabled) return;
    const id = setInterval(() => {
      const now = new Date();
      const [hh, mm] = (profile.checkin || "09:00").split(":").map(Number);
      if (now.getHours() === hh && now.getMinutes() === mm && now.getSeconds() < 30) {
        try { new Notification("MoodTune check-in", { body: "How are you feeling right now?" }); } catch {}
      }
    }, 30000);
    return () => clearInterval(id);
  }, [notifEnabled, profile.checkin]);

  const moodObj = MOODS.find(m => m.id === mood) || MOODS[4];

  return (
    <ToastHost>
      <div className="min-h-screen grad-bg">
        <Header theme={theme} setTheme={setTheme} isPremium={isPremium} setIsPremium={setIsPremium}
          onOpenAssistant={() => setJarvisOpen(true)} onOpenProfile={() => setProfileOpen(true)}
          profile={profile} onSearch={setSearchQuery} />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          <section className={`rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${moodObj.color}`}>
            <div className="text-6xl">{moodObj.emoji}</div>
            <div className="mt-2 text-sm opacity-90 uppercase tracking-widest">{profile.name ? `Hey ${profile.name}` : "Current mood"}</div>
            <h1 className="text-3xl sm:text-4xl font-black">{moodObj.label}</h1>
            <div className="text-sm opacity-90 mt-1">{moodObj.desc}</div>
            {lastDetect && (
              <div className="text-xs opacity-85 mt-1">via {lastDetect.method} · “{lastDetect.input}” · {Math.round((lastDetect.confidence || 0) * 100)}% confidence</div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {MOODS.map(m => (
                <button key={m.id} onClick={() => onDetect({ mood: m.id, confidence: 1, matched: [], method: "manual", input: m.label })}
                  className={`chip ${m.id === mood ? "bg-white text-black" : "bg-black/20 text-white"}`}>{m.emoji} {m.label}</button>
              ))}
            </div>
            <div className="mt-3 text-xs opacity-90">
              <span className="opacity-70">Blend with a second mood:</span>
              <div className="inline-flex flex-wrap gap-1 ml-2">
                {MOODS.filter(m => m.id !== mood).map(m => (
                  <button key={m.id} onClick={() => toggleCombo(m.id)}
                    className={`chip ${comboMood === m.id ? "bg-white text-black" : "bg-black/20 text-white"}`}>
                    + {m.emoji} {m.label}
                  </button>
                ))}
                {comboMood && <button onClick={() => setComboMood(null)} className="chip bg-black/30 text-white">Clear blend ✕</button>}
              </div>
            </div>
          </section>
          {searchQuery && <SearchResults query={searchQuery} onClose={() => setSearchQuery("")} />}
          <UpgradeBanner isPremium={isPremium} onUpgrade={() => setIsPremium(true)} />
          <QuoteCard mood={mood} />
          <MoodDetectorPanel onDetect={onDetect} />
          <Preferences genres={genres} onToggleGenre={toggleGenre} language={language} setLanguage={setLanguage} />
          <FeaturedPlayer mood={mood} paused={dimmed} />
          <Recommendations mood={mood} comboMood={comboMood} genres={genres} language={language} isPremium={isPremium}
            saved={saved} toggleSave={toggleSave} liked={liked} toggleLike={toggleLike} skipped={skipped} skipSong={skipSong} weights={weights} />
          <WatchPartyShare mood={mood} isPremium={isPremium} />
          <ActivitiesRow mood={mood} />
          <div className="grid md:grid-cols-3 gap-4">
            <BreathingExercise />
            <Pomodoro />
            <MeditationTimer />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <SleepTimer onDim={() => setDimmed(true)} onWake={() => setDimmed(false)} />
            <HydrationNudges settings={hydration} setSettings={setHydration} notifEnabled={notifEnabled} onEnableNotif={enableNotif} />
          </div>
          <GratitudePrompt entries={gratitude} setEntries={setGratitude} />
          <Journal mood={mood} entries={journal} setEntries={setJournal} />
          <AdSlot isPremium={isPremium} />
          <SavedList saved={saved} onRemove={removeSaved} onShare={shareSaved} />
          <MoodHistory history={history} onExportCSV={exportCSV} onClear={clearHistory} />
        </main>
        {dimmed && (
          <div className="fixed inset-0 bg-black/70 pointer-events-none z-40 transition-opacity duration-1000"
            style={{ opacity: 0.85 }} aria-hidden="true"></div>
        )}
        <button onClick={() => setJarvisOpen(true)} className="fixed bottom-4 right-4 sm:hidden btn btn-primary rounded-full shadow-lg z-30">🤖 Jarvis</button>
        <JarvisPanel open={jarvisOpen} onClose={() => setJarvisOpen(false)} onDetect={onDetect} mood={mood} isPremium={isPremium} />
        <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} profile={profile} setProfile={setProfile}
          isPremium={isPremium} setIsPremium={setIsPremium} onEnableNotif={enableNotif} notifEnabled={notifEnabled} onResetAll={resetAll} />
        <Footer />
      </div>
    </ToastHost>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
