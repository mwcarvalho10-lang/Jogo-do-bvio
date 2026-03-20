/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Sparkles, 
  BookOpen, 
  MapPin,
  Loader2,
  AlertCircle,
  Sun,
  Waves,
  Palmtree,
  Lock
} from 'lucide-react';
import { Level, Card } from './types';
import { generateCards } from './services/geminiService';

const PIXAR_LEVEL_COLORS = {
  Fácil: 'bg-pixar-grass',
  Médio: 'bg-pixar-sun',
  Difícil: 'bg-pixar-coral'
};

const SOUNDS = {
  flip: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  next: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  success: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'
};

export default function App() {
  const [level, setLevel] = useState<Level | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unlockedLevels, setUnlockedLevels] = useState<Level[]>(() => {
    const saved = localStorage.getItem('unlockedLevels');
    return saved ? JSON.parse(saved) : ['Fácil'];
  });

  const playSound = useCallback((type: keyof typeof SOUNDS) => {
    const audio = new Audio(SOUNDS[type]);
    audio.volume = 0.5;
    audio.play().catch(() => {});
  }, []);

  const unlockNextLevel = useCallback((currentLevel: Level) => {
    let next: Level | null = null;
    if (currentLevel === 'Fácil') next = 'Médio';
    if (currentLevel === 'Médio') next = 'Difícil';

    if (next && !unlockedLevels.includes(next)) {
      const newUnlocked = [...unlockedLevels, next];
      setUnlockedLevels(newUnlocked);
      localStorage.setItem('unlockedLevels', JSON.stringify(newUnlocked));
      return true;
    }
    return false;
  }, [unlockedLevels]);

  const loadCards = useCallback(async (selectedLevel: Level) => {
    setIsLoading(true);
    setError(null);
    try {
      const newCards = await generateCards(selectedLevel, 15);
      if (newCards.length === 0) {
        throw new Error("Não foi possível carregar as cartas. Verifique sua conexão.");
      }
      setCards(newCards);
      setLevel(selectedLevel);
      setCurrentIndex(0);
      setIsFlipped(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
      playSound('next');
    } else {
      const wasUnlocked = level ? unlockNextLevel(level) : false;
      
      if (wasUnlocked) {
        playSound('success');
        alert(`Parabéns! Você completou o nível ${level} e desbloqueou o próximo nível! 🌟`);
      } else {
        alert("Você completou este lote! Vamos buscar mais aventuras em Salvador?");
      }
      
      if (level) loadCards(level);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsFlipped(false);
      playSound('next');
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    playSound('flip');
  };

  if (!level) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center p-6 overflow-hidden">
        <div className="pelourinho-bg" />
        
        {/* Pixar-style Sun */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 w-64 h-64 bg-pixar-sun rounded-full sun-glow flex items-center justify-center"
        >
          <Sun className="w-32 h-32 text-white/50" />
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-12 z-10"
        >
          <div className="relative inline-block mb-6">
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="p-6 bg-white rounded-[40px] shadow-2xl border-4 border-pixar-sky"
            >
              <Sparkles className="w-16 h-16 text-pixar-sun" />
            </motion.div>
            <div className="absolute -bottom-4 -right-4 p-3 bg-pixar-coral rounded-full shadow-lg">
              <MapPin className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <h1 className="text-6xl font-display font-bold text-white pixar-title mb-4">
            O Óbvio em Salvador
          </h1>
          <p className="text-2xl text-white font-medium bg-pixar-soft-dark/30 backdrop-blur-md px-6 py-2 rounded-full inline-flex items-center gap-2">
            <Waves className="w-6 h-6" /> Desafio de Leitura Explícita
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl z-10">
          {(['Fácil', 'Médio', 'Difícil'] as Level[]).map((l, i) => {
            const isUnlocked = unlockedLevels.includes(l);
            return (
              <motion.button
                key={l}
                whileHover={isUnlocked ? { scale: 1.1, rotate: i % 2 === 0 ? 2 : -2 } : {}}
                whileTap={isUnlocked ? { scale: 0.9 } : {}}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, type: 'spring' }}
                onClick={() => isUnlocked && loadCards(l)}
                disabled={!isUnlocked}
                className={`${isUnlocked ? PIXAR_LEVEL_COLORS[l] : 'bg-gray-400 cursor-not-allowed'} p-10 rounded-[40px] shadow-[0_15px_0_rgba(0,0,0,0.2)] text-white font-display font-bold text-3xl flex flex-col items-center gap-6 border-8 border-white/30 transition-colors`}
              >
                <div className="bg-white/20 p-4 rounded-3xl">
                  {isUnlocked ? <BookOpen className="w-12 h-12" /> : <Lock className="w-12 h-12" />}
                </div>
                {l}
                {!isUnlocked && <span className="text-sm font-sans opacity-80">Bloqueado</span>}
              </motion.button>
            );
          })}
        </div>

        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-16 flex flex-col items-center gap-4 z-10"
          >
            <Loader2 className="w-12 h-12 animate-spin text-white" />
            <p className="text-white font-bold text-xl pixar-title">Subindo o Elevador Lacerda...</p>
          </motion.div>
        )}

        {error && (
          <div className="mt-8 p-6 bg-white/90 backdrop-blur-md text-pixar-coral rounded-[30px] border-4 border-pixar-coral flex items-center gap-3 font-bold shadow-xl z-10">
            <AlertCircle className="w-6 h-6" />
            {error}
          </div>
        )}

        {/* Decorative elements */}
        <div className="absolute bottom-10 left-10 text-white/20">
          <Palmtree className="w-32 h-32" />
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="min-h-screen relative flex flex-col items-center p-6 overflow-hidden">
      <div className="pelourinho-bg" />
      
      {/* Header */}
      <div className="w-full max-w-3xl flex justify-between items-center mb-8 z-10">
        <motion.button 
          whileHover={{ x: -5 }}
          onClick={() => setLevel(null)}
          className="pixar-button px-6 py-3 flex items-center gap-2 text-pixar-soft-dark font-bold text-lg"
        >
          <ChevronLeft className="w-6 h-6" /> Sair do Jogo
        </motion.button>
        
        <div className="flex items-center gap-4">
          <div className={`${PIXAR_LEVEL_COLORS[level]} px-6 py-2 rounded-full text-white font-display font-bold shadow-lg border-4 border-white/30`}>
            {level}
          </div>
          <div className="bg-white px-6 py-2 rounded-full text-pixar-soft-dark font-bold shadow-lg border-4 border-pixar-sky">
            {currentIndex + 1} / {cards.length}
          </div>
        </div>
      </div>

      {/* Card Area */}
      <div className="flex-1 flex items-center justify-center w-full max-w-2xl perspective-1000 z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCard?.id}
            initial={{ opacity: 0, scale: 0.5, rotateY: -180 }}
            animate={{ opacity: 1, scale: 1, rotateY: isFlipped ? 180 : 0 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.8, type: 'spring', bounce: 0.4 }}
            className="relative w-full aspect-[4/5] md:aspect-[16/10] cursor-pointer preserve-3d"
            onClick={handleFlip}
          >
            {/* Front: Texto + Pergunta */}
            <div className="absolute inset-0 backface-hidden pixar-card p-10 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="flex flex-col gap-2">
                  <span className="bg-pixar-sky/20 text-pixar-soft-dark px-4 py-1 rounded-full font-bold text-sm uppercase tracking-wider">
                    {currentCard?.genre}
                  </span>
                  <div className="flex items-center gap-1 px-3 py-1 bg-white/50 rounded-full border border-pixar-sky/20 w-fit">
                    <div className={`w-2 h-2 rounded-full ${PIXAR_LEVEL_COLORS[level!]}`} />
                    <span className="text-[10px] font-bold text-pixar-soft-dark/60 uppercase tracking-tighter">
                      Nível {level}
                    </span>
                  </div>
                </div>
                <Sparkles className="w-8 h-8 text-pixar-sun" />
              </div>
              
              <div className="flex-1 flex flex-col justify-center gap-8">
                <div className="bg-pixar-sky/5 p-6 rounded-[30px] border-2 border-dashed border-pixar-sky/30">
                  <p className="text-xl md:text-2xl text-pixar-soft-dark font-medium leading-relaxed italic">
                    "{currentCard?.text}"
                  </p>
                </div>
                
                <div className="text-center">
                  <h2 className="text-2xl md:text-3xl font-display font-bold text-pixar-coral leading-tight">
                    {currentCard?.question}
                  </h2>
                </div>
              </div>

              <div className="mt-6 text-center">
                <p className="text-pixar-sky font-bold animate-bounce">
                  Toque para descobrir! ✨
                </p>
              </div>
            </div>

            {/* Back: Resposta */}
            <div className="absolute inset-0 backface-hidden bg-pixar-sun rounded-[40px] shadow-2xl border-[12px] border-white p-10 flex flex-col items-center justify-center text-center rotate-y-180 overflow-hidden">
              {/* Success Glow Effect */}
              <motion.div 
                animate={{ 
                  scale: [1, 1.5, 1],
                  opacity: [0.2, 0.5, 0.2]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-white rounded-full blur-3xl"
              />

              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="relative z-10"
              >
                <Trophy className="w-24 h-24 text-white mb-6 drop-shadow-lg" />
              </motion.div>
              <h3 className="relative z-10 text-pixar-soft-dark font-display font-bold text-2xl uppercase tracking-widest mb-4">
                Resposta Explícita:
              </h3>
              <p className="relative z-10 text-5xl md:text-6xl font-display font-bold text-white drop-shadow-md">
                {currentCard?.answer}
              </p>
              
              <div className="relative z-10 mt-12 bg-white/30 px-8 py-3 rounded-full text-white font-bold">
                Incrível! Você é um mestre da leitura! 🌟
              </div>

              {/* Level indicator on back */}
              <div className="absolute bottom-4 right-6 opacity-40 flex items-center gap-2">
                <span className="text-xs font-bold text-pixar-soft-dark uppercase tracking-widest">{level}</span>
                <div className={`w-3 h-3 rounded-full ${PIXAR_LEVEL_COLORS[level!]}`} />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="w-full max-w-2xl flex justify-between items-center mt-12 gap-6 z-10">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={prevCard}
          disabled={currentIndex === 0}
          className="pixar-button p-5 text-pixar-soft-dark disabled:opacity-30"
        >
          <ChevronLeft className="w-10 h-10" />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleFlip}
          className="flex-1 bg-pixar-coral py-5 rounded-[30px] shadow-[0_10px_0_#b91c1c] text-white font-display font-bold text-2xl flex items-center justify-center gap-3 hover:brightness-110 transition-all"
        >
          <RotateCcw className="w-6 h-6" /> Revelar Óbvio
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={nextCard}
          className="pixar-button p-5 text-pixar-soft-dark"
        >
          <ChevronRight className="w-10 h-10" />
        </motion.button>
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
