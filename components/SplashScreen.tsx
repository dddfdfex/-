
import React, { useState, useEffect } from 'react';
import { Dumbbell, Zap } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 800);
          return 100;
        }
        return prev + 2;
      });
    }, 40);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[999] bg-stone-950 flex flex-col items-center justify-center p-6">
      <div className="relative">
        {/* Glow Effect */}
        <div className="absolute inset-0 bg-yellow-500/20 blur-[100px] rounded-full animate-pulse"></div>
        
        <div className="relative w-40 h-40 bg-stone-900 border-4 border-yellow-500/30 rounded-[3rem] flex items-center justify-center mb-12 splash-animate shadow-[0_0_50px_rgba(234,179,8,0.2)]">
          <Dumbbell size={80} className="text-yellow-500 transform -rotate-45" />
          <Zap size={32} className="absolute -top-4 -right-4 text-yellow-500 fill-yellow-500 animate-bounce" />
        </div>
      </div>

      <h1 className="text-6xl font-black text-white italic tracking-tighter mb-4">
        ALZOZ <span className="text-yellow-500">FIT</span>
      </h1>
      
      <p className="text-stone-400 text-xl font-bold mb-16 tracking-widest uppercase">
        مرحبًا بك في نظام Alzoz Fit لإدارة الصالات الرياضية
      </p>

      <div className="w-full max-w-md bg-stone-900 h-2 rounded-full overflow-hidden border border-stone-800 p-[1px]">
        <div 
          className="h-full bg-yellow-500 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(234,179,8,0.5)]"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      
      <div className="mt-4 text-yellow-500 font-black italic tracking-widest text-sm">
        {progress}% جارٍ تحميل البيانات
      </div>

      <div className="absolute bottom-10 opacity-20">
        <p className="text-xs font-black tracking-[0.5em] text-white uppercase italic">Powered by Alzoz OS</p>
      </div>
    </div>
  );
};

export default SplashScreen;
