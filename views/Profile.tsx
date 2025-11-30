import React from 'react';
import { User, Settings, Award, Clock, Flame } from 'lucide-react';
import { UserProgress } from '../types';

interface ProfileProps {
  progress: UserProgress;
}

const Profile: React.FC<ProfileProps> = ({ progress }) => {
  return (
    <div className="flex flex-col bg-slate-50 min-h-full pb-24 p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">پروفائل</h1>
        <button className="text-gray-400 hover:bg-white p-2 rounded-lg transition">
            <Settings size={24} />
        </button>
      </div>

      {/* User Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-4">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-500">
            <User size={32} />
        </div>
        <div>
            <h2 className="font-bold text-xl text-gray-800">طالب علم</h2>
            <p className="text-gray-500 text-sm">شامل ہوئے: نومبر 2023</p>
        </div>
      </div>

      {/* Stats Grid */}
      <h3 className="font-bold text-lg text-gray-700 mt-4">اعداد و شمار</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2 text-yellow-500">
                <Flame size={20} />
                <span className="font-bold">سلسلہ (Streak)</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{progress.streak} دن</p>
        </div>
        
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2 text-green-500">
                <Award size={20} />
                <span className="font-bold">تجربہ (XP)</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{progress.xp}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2 text-purple-500">
                <Clock size={20} />
                <span className="font-bold">وقت</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">2.5 گھنٹے</p>
        </div>
        
         <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2 text-blue-500">
                <Award size={20} />
                <span className="font-bold">لیول</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{progress.level}</p>
        </div>
      </div>
      
      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-center">
        <p className="text-yellow-800 font-bold">پریمیم ممبر بنیں اور بغیر اشتہارات کے سیکھیں!</p>
      </div>

    </div>
  );
};

export default Profile;