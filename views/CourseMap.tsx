import React from 'react';
import { Star, Trophy, Lock } from 'lucide-react';
import { UserProgress } from '../types';

interface CourseMapProps {
  progress: UserProgress;
  startLesson: (level: string, topic: string) => void;
}

const CourseMap: React.FC<CourseMapProps> = ({ progress, startLesson }) => {
  const units = [
    {
      level: 'A0',
      title: 'بنیادی تعارف', // Basic Intro
      color: 'bg-green-500',
      lessons: [
        { id: 'l1', topic: 'Greetings', label: 'سلام دعا', icon: '👋' },
        { id: 'l2', topic: 'Numbers 1-10', label: 'گنتی', icon: '🔢' },
        { id: 'l3', topic: 'Common Phrases', label: 'عام جملے', icon: '💬' },
      ]
    },
    {
      level: 'A1',
      title: 'ابتدائی گفتگو', // Beginner convo
      color: 'bg-blue-500',
      lessons: [
        { id: 'l4', topic: 'Family', label: 'خاندان', icon: '👨‍👩‍👧‍👦' },
        { id: 'l5', topic: 'Food', label: 'کھانا', icon: '🍕' },
        { id: 'l6', topic: 'Colors', label: 'رنگ', icon: '🎨' },
      ]
    },
    {
      level: 'A2',
      title: 'روزمرہ زندگی', // Daily Life
      color: 'bg-purple-500',
      lessons: [
        { id: 'l7', topic: 'Travel', label: 'سفر', icon: '✈️' },
        { id: 'l8', topic: 'Weather', label: 'موسم', icon: '☀️' },
      ]
    }
  ];

  return (
    <div className="flex flex-col bg-slate-50 min-h-full pb-24">
      {/* Top Stats Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 p-3 px-6 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2 text-yellow-500 font-bold">
            <Trophy size={20} fill="currentColor" />
            <span>{progress.xp} XP</span>
        </div>
        <div className="flex items-center gap-2 text-red-500 font-bold">
            <span className="text-xl">🔥</span>
            <span>{progress.streak}</span>
        </div>
        <div className="flex items-center gap-2 text-rose-500 font-bold">
            <Star size={20} fill="currentColor" />
            <span>{progress.hearts}</span>
        </div>
      </div>

      {/* Map Content */}
      <div className="flex flex-col items-center py-8 space-y-8 w-full max-w-md mx-auto">
        {units.map((unit, unitIdx) => (
          <div key={unit.level} className="w-full flex flex-col items-center">
            
            {/* Unit Header */}
            <div className={`w-11/12 rounded-2xl p-4 mb-6 text-white shadow-lg ${unit.color} flex justify-between items-center`}>
                <div>
                    <h3 className="font-bold text-xl">{unit.title}</h3>
                    <p className="text-white/80 text-sm">Level {unit.level}</p>
                </div>
                <button className="bg-white/20 p-2 rounded-lg hover:bg-white/30 transition">
                    📖 گائیڈ بک
                </button>
            </div>

            {/* Path */}
            <div className="flex flex-col items-center space-y-6 relative w-full px-10">
                {unit.lessons.map((lesson, lessonIdx) => {
                   // Create a subtle zigzag pattern
                   const offset = lessonIdx % 2 === 0 ? 'translate-x-0' : (lessonIdx % 4 === 1 ? 'translate-x-8' : '-translate-x-8');
                   const isLocked = unitIdx > 0 && progress.level === 'A0'; // Simplified locking logic

                   return (
                       <div key={lesson.id} className={`relative z-10 ${offset}`}>
                           <button
                             onClick={() => !isLocked && startLesson(unit.level, lesson.topic)}
                             className={`w-20 h-20 rounded-full border-b-8 active:border-b-0 active:translate-y-2 transition-all flex items-center justify-center text-3xl shadow-lg relative
                                ${isLocked 
                                    ? 'bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed' 
                                    : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-800'
                                }`}
                           >
                               {isLocked ? <Lock size={24} /> : lesson.icon}
                               
                               {/* Progress Ring (Simulated) */}
                               {!isLocked && (
                                   <div className="absolute inset-0 rounded-full border-4 border-yellow-400 opacity-30"></div>
                               )}
                           </button>
                           <p className="text-center mt-2 font-bold text-gray-600 text-sm">{lesson.label}</p>
                       </div>
                   );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseMap;