import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import CourseMap from './views/CourseMap';
import ChatTutor from './views/ChatTutor';
import Profile from './views/Profile';
import LessonView from './views/LessonView';
import { UserProgress } from './types';
import { checkApiKey } from './services/geminiService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('learn'); // learn, chat, profile
  const [activeLesson, setActiveLesson] = useState<{level: string, topic: string} | null>(null);
  const [hasApiKey, setHasApiKey] = useState(true);

  // Mock initial state - in real app, load from localStorage/Backend
  const [userProgress, setUserProgress] = useState<UserProgress>({
    xp: 1240,
    streak: 5,
    completedLessons: ['l1', 'l2'],
    hearts: 5,
    level: 'A1'
  });

  useEffect(() => {
    setHasApiKey(checkApiKey());
  }, []);

  const handleLessonStart = (level: string, topic: string) => {
    setActiveLesson({ level, topic });
  };

  const handleLessonComplete = (xpEarned: number) => {
    setUserProgress(prev => ({
      ...prev,
      xp: prev.xp + xpEarned,
      completedLessons: [...prev.completedLessons, activeLesson?.topic || ''] // simple tracking
    }));
    setActiveLesson(null);
  };

  if (!hasApiKey) {
    return (
       <div className="flex h-screen items-center justify-center bg-red-50 p-6 text-center" dir="rtl">
         <div>
            <h1 className="text-2xl font-bold text-red-600 mb-2">API Key Missing</h1>
            <p className="text-gray-700">براہ کرم ایپ کو چلانے کے لیے environment variable میں API Key شامل کریں۔</p>
         </div>
       </div>
    )
  }

  // If a lesson is active, it takes over the full screen
  if (activeLesson) {
    return (
      <LessonView 
        level={activeLesson.level} 
        topic={activeLesson.topic} 
        onExit={() => setActiveLesson(null)}
        onComplete={handleLessonComplete}
      />
    );
  }

  return (
    <div className="h-screen w-full bg-slate-50 overflow-hidden flex flex-col font-sans">
      <main className="flex-1 overflow-y-auto scrollbar-hide">
        {currentView === 'learn' && (
          <CourseMap progress={userProgress} startLesson={handleLessonStart} />
        )}
        {currentView === 'chat' && (
          <ChatTutor />
        )}
        {currentView === 'profile' && (
          <Profile progress={userProgress} />
        )}
      </main>
      
      <Navigation currentView={currentView} setView={setCurrentView} />
    </div>
  );
};

export default App;