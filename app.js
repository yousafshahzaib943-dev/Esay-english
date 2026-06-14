const { useState, useEffect, useRef } = React;

// --- DUMMY DATA ---
const WORDS = [
  { id: 1, en: "Hello", ur: "ہیلو", category: "Basic", example: "Hello, how are you?" },
  { id: 2, en: "Thank you", ur: "شکریہ", category: "Basic", example: "Thank you for your help." },
  { id: 3, en: "Job", ur: "نوکری", category: "Job Interview", example: "I am looking for a job." },
  { id: 4, en: "Experience", ur: "تجربہ", category: "Job Interview", example: "I have 3 years of experience." },
  { id: 5, en: "Ticket", ur: "ٹکٹ", category: "Travel", example: "I need a ticket to Lahore." },
  { id: 6, en: "Message", ur: "پیغام", category: "WhatsApp English", example: "Send me a message." },
  { id: 7, en: "Online", ur: "آن لائن", category: "WhatsApp English", example: "Are you online?" },
  { id: 8, en: "Noun", ur: "اسم", category: "Grammar", example: "A noun is a naming word." },
  { id: 9, en: "Verb", ur: "فعل", category: "Grammar", example: "A verb shows action." },
  { id: 10, en: "Beautiful", ur: "خوبصورت", category: "Basic", example: "This is a beautiful place." },
];

// --- ICONS (Lucide via SVG string because lucide-react CDN needs specific setup, or we use icon components) ---
const Icon = ({ name, size = 24, className = "" }) => {
  useEffect(() => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  });
  return <i data-lucide={name} width={size} height={size} className={className}></i>;
};

// --- HOOKS ---
function useProgress() {
  const [progress, setProgress] = useState(() => {
    const saved = localStorage.getItem('easyEnglishProgress');
    return saved ? JSON.parse(saved) : { streak: 0, wordsLearned: 0, level: 1, score: 0 };
  });

  useEffect(() => {
    localStorage.setItem('easyEnglishProgress', JSON.stringify(progress));
  }, [progress]);

  const addScore = (points) => setProgress(p => ({ ...p, score: p.score + points }));
  const learnWords = (count) => setProgress(p => {
    const newWordsLearned = p.wordsLearned + count;
    const newLevel = Math.floor(newWordsLearned / 10) + 1;
    return { ...p, wordsLearned: newWordsLearned, level: newLevel };
  });
  const updateStreak = () => setProgress(p => ({ ...p, streak: p.streak + 1 }));

  return { progress, addScore, learnWords, updateStreak };
}

// --- COMPONENTS ---

const Header = ({ title }) => (
  <header className="sticky top-0 z-10 glass px-6 py-4 flex justify-between items-center shadow-sm">
    <h1 className="text-xl font-bold text-primary">{title}</h1>
    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-primary font-bold">
      E
    </div>
  </header>
);

const BottomNav = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'home', icon: 'home', label: 'Home' },
    { id: 'learn', icon: 'book-open', label: 'Learn' },
    { id: 'quiz', icon: 'gamepad-2', label: 'Quiz' },
    { id: 'profile', icon: 'user', label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 w-full glass border-t border-gray-200 dark:border-gray-800 pb-safe z-20">
      <div className="flex justify-around items-center h-16">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
              activeTab === tab.id ? 'text-primary' : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <Icon name={tab.icon} size={20} className={activeTab === tab.id ? 'stroke-2' : ''} />
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

// --- SCREENS ---

const HomeScreen = () => {
  const dailyWords = WORDS.slice(0, 5);
  
  const speak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  };

  const shareOnWhatsApp = (word) => {
    const text = `I learned a new word on Easy English!\n\nWord: ${word.en}\nMeaning: ${word.ur}\nExample: ${word.example}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="pb-24 animate-in fade-in duration-500">
      <Header title="Daily Words" />
      <div className="p-4 space-y-4">
        {dailyWords.map((word, idx) => (
          <div key={word.id} className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-700 transform transition duration-300 hover:scale-[1.02]">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{word.en}</h2>
              <button onClick={() => speak(word.en)} className="p-2 bg-blue-50 dark:bg-slate-700 text-primary rounded-full hover:bg-blue-100 transition">
                <Icon name="volume-2" size={20} />
              </button>
            </div>
            <p className="text-xl urdu-text text-gray-700 dark:text-gray-300 mb-4">{word.ur}</p>
            <div className="bg-gray-50 dark:bg-slate-900/50 p-3 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 italic">"{word.example}"</p>
            </div>
            <button 
              onClick={() => shareOnWhatsApp(word)}
              className="mt-4 w-full flex items-center justify-center space-x-2 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium transition"
            >
              <Icon name="share-2" size={18} />
              <span>Share on WhatsApp</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const LearnScreen = () => {
  const categories = ["Basic", "Job Interview", "Travel", "WhatsApp English", "Grammar"];
  const [activeCategory, setActiveCategory] = useState(null);
  const [recording, setRecording] = useState(false);
  
  const handleRecord = () => {
    setRecording(true);
    setTimeout(() => {
      setRecording(false);
      // Mock visual feedback
      alert("Great pronunciation!");
    }, 2000);
  };

  return (
    <div className="pb-24 animate-in fade-in duration-500">
      <Header title="Learn" />
      
      {!activeCategory ? (
        <div className="p-4 grid grid-cols-2 gap-4">
          {categories.map((cat, idx) => (
            <button 
              key={idx} 
              onClick={() => setActiveCategory(cat)}
              className={`p-6 rounded-2xl flex flex-col items-center justify-center space-y-3 shadow-sm transform transition hover:scale-105 ${
                idx % 2 === 0 ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
              }`}
            >
              <Icon name={idx === 0 ? 'star' : idx === 1 ? 'briefcase' : idx === 2 ? 'plane' : idx === 3 ? 'message-circle' : 'book'} size={32} />
              <span className="font-semibold text-center">{cat}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="p-4">
          <button onClick={() => setActiveCategory(null)} className="mb-4 flex items-center text-gray-500 hover:text-primary transition">
            <Icon name="arrow-left" size={20} className="mr-1" /> Back to Categories
          </button>
          
          <h2 className="text-xl font-bold mb-4">{activeCategory}</h2>
          
          <div className="space-y-4">
            {WORDS.filter(w => w.category === activeCategory || activeCategory === "Basic").map(word => (
              <div key={word.id} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-slate-700">
                <h3 className="text-lg font-bold">{word.en}</h3>
                <p className="urdu-text text-gray-600 dark:text-gray-400 my-2 text-lg">{word.ur}</p>
                
                <div className="mt-4 flex justify-between items-center bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-100 dark:border-slate-800">
                  <span className="text-sm font-medium text-gray-500">Practice</span>
                  <button 
                    onClick={handleRecord}
                    className={`p-3 rounded-full flex items-center justify-center transition-all duration-300 ${
                      recording ? 'bg-red-500 text-white animate-pulse' : 'bg-primary text-white hover:bg-blue-600'
                    }`}
                  >
                    <Icon name={recording ? 'square' : 'mic'} size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const QuizScreen = ({ addScore }) => {
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const questions = [
    { type: 'mcq', q: 'What is the Urdu meaning of "Experience"?', options: ['نوکری', 'تجربہ', 'پیغام', 'ٹکٹ'], answer: 'تجربہ' },
    { type: 'mcq', q: 'What is the Urdu meaning of "Job"?', options: ['فعل', 'تجربہ', 'نوکری', 'ٹکٹ'], answer: 'نوکری' },
    { type: 'fill', q: 'I need a ____ to Lahore.', answer: 'ticket', hint: 'ٹکٹ' }
  ];

  const handleAnswer = (ans) => {
    const isCorrect = typeof ans === 'string' 
      ? ans.toLowerCase() === questions[currentQ].answer.toLowerCase()
      : ans === questions[currentQ].answer;
      
    if (isCorrect) {
      setScore(s => s + 10);
      addScore(10);
      if (currentQ < questions.length - 1) {
        setCurrentQ(c => c + 1);
      } else {
        setWon(true);
        setGameOver(true);
        if (window.confetti) {
          window.confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        }
      }
    } else {
      setLives(l => {
        const newLives = l - 1;
        if (newLives === 0) setGameOver(true);
        return newLives;
      });
    }
  };

  const restart = () => {
    setStarted(true);
    setCurrentQ(0);
    setLives(3);
    setScore(0);
    setGameOver(false);
    setWon(false);
  };

  return (
    <div className="pb-24 animate-in fade-in duration-500">
      <Header title="Quiz Time" />
      
      {!started && !gameOver ? (
        <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-32 h-32 bg-blue-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <Icon name="gamepad-2" size={64} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Test Your Skills</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">You have 3 lives. Answer correctly to score points!</p>
          <button 
            onClick={restart}
            className="w-full py-4 bg-primary hover:bg-blue-600 text-white text-lg font-bold rounded-2xl shadow-lg transform transition hover:-translate-y-1"
          >
            Start Quiz
          </button>
        </div>
      ) : gameOver ? (
        <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center animate-in zoom-in duration-500">
          <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 shadow-lg ${won ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
            <Icon name={won ? 'trophy' : 'frown'} size={64} className={won ? 'text-green-500' : 'text-red-500'} />
          </div>
          <h2 className="text-3xl font-bold mb-2">{won ? 'You Won!' : 'Game Over'}</h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">Score: {score}</p>
          <button 
            onClick={restart}
            className="w-full py-4 bg-primary hover:bg-blue-600 text-white text-lg font-bold rounded-2xl shadow-lg transform transition hover:-translate-y-1"
          >
            Play Again
          </button>
        </div>
      ) : (
        <div className="p-6">
          <div className="flex justify-between items-center mb-8">
            <div className="flex space-x-1">
              {[1, 2, 3].map(heart => (
                <Icon key={heart} name="heart" size={24} className={heart <= lives ? 'text-red-500 fill-red-500' : 'text-gray-300 dark:text-gray-600'} />
              ))}
            </div>
            <div className="text-lg font-bold text-primary">Score: {score}</div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">
            <div className="text-sm font-semibold text-gray-400 mb-4 tracking-wider uppercase">Question {currentQ + 1} of {questions.length}</div>
            <h3 className="text-2xl font-bold mb-6">{questions[currentQ].q}</h3>
            
            {questions[currentQ].type === 'mcq' ? (
              <div className="space-y-3">
                {questions[currentQ].options.map((opt, i) => (
                  <button 
                    key={i}
                    onClick={() => handleAnswer(opt)}
                    className="w-full p-4 text-left urdu-text text-xl bg-gray-50 dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-xl border border-gray-200 dark:border-slate-700 transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">Hint: <span className="urdu-text">{questions[currentQ].hint}</span></p>
                <input 
                  type="text" 
                  className="w-full p-4 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-primary dark:text-white"
                  placeholder="Type your answer here..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAnswer(e.target.value);
                      e.target.value = '';
                    }
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ProfileScreen = ({ progress, setDarkMode, isDarkMode }) => {
  return (
    <div className="pb-24 animate-in fade-in duration-500">
      <Header title="My Profile" />
      
      <div className="p-6">
        <div className="flex items-center space-x-4 mb-8 bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
          <div className="w-16 h-16 bg-gradient-to-tr from-primary to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            S
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Student</h2>
            <p className="text-primary font-medium">Level {progress.level} Learner</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col items-center">
            <Icon name="flame" size={32} className="text-orange-500 mb-2" />
            <div className="text-2xl font-bold">{progress.streak}</div>
            <div className="text-sm text-gray-500 text-center">Day Streak</div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col items-center">
            <Icon name="book-open" size={32} className="text-blue-500 mb-2" />
            <div className="text-2xl font-bold">{progress.wordsLearned}</div>
            <div className="text-sm text-gray-500 text-center">Words Learned</div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col items-center col-span-2">
            <Icon name="star" size={32} className="text-yellow-500 mb-2" />
            <div className="text-2xl font-bold">{progress.score}</div>
            <div className="text-sm text-gray-500 text-center">Total Score</div>
          </div>
        </div>

        <h3 className="text-lg font-bold mb-4">Settings</h3>
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
          <div className="p-4 flex justify-between items-center border-b border-gray-100 dark:border-slate-700">
            <div className="flex items-center space-x-3">
              <Icon name={isDarkMode ? 'moon' : 'sun'} size={20} className="text-gray-500" />
              <span className="font-medium">Dark Mode</span>
            </div>
            <button 
              onClick={() => setDarkMode(!isDarkMode)}
              className={`w-12 h-6 rounded-full transition-colors relative ${isDarkMode ? 'bg-primary' : 'bg-gray-300'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div className="p-4 flex justify-between items-center text-red-500 cursor-pointer hover:bg-red-50 dark:hover:bg-slate-700 transition">
            <div className="flex items-center space-x-3">
              <Icon name="log-out" size={20} />
              <span className="font-medium">Sign Out</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- APP CONTAINER ---

const App = () => {
  const [activeTab, setActiveTab] = useState('home');
  const { progress, addScore, learnWords, updateStreak } = useProgress();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Simulate learning words on app load for demo purposes
  useEffect(() => {
    if (progress.wordsLearned === 0) {
      learnWords(15);
      updateStreak();
    }
  }, []);

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen />;
      case 'learn': return <LearnScreen />;
      case 'quiz': return <QuizScreen addScore={addScore} />;
      case 'profile': return <ProfileScreen progress={progress} isDarkMode={isDarkMode} setDarkMode={setIsDarkMode} />;
      default: return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen relative text-slate-900 dark:text-slate-100 max-w-md mx-auto bg-gray-50 dark:bg-slate-900 shadow-2xl">
      {renderScreen()}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
