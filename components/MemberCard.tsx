
import React from 'react';
import { Member, Package } from '../types';
import { formatDate } from '../utils/storage';

interface MemberCardProps {
  member: Member;
  pkg?: Package;
  gymName: string;
}

const MemberCard: React.FC<MemberCardProps> = ({ member, pkg, gymName }) => {
  return (
    <div className="w-[450px] h-[280px] bg-[#141211] rounded-[2.5rem] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] relative border border-stone-800 text-stone-100 font-sans p-8 flex flex-col justify-between print:border-2 print:border-black print:text-black print:bg-white">
      {/* Background patterns */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-yellow-500/5 rounded-full blur-[80px] -mr-24 -mt-24 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-stone-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

      <div className="flex gap-8 relative z-10 h-full">
        {/* Member Photo */}
        <div className="w-[130px] flex flex-col items-center gap-4">
          <div className="w-full aspect-square bg-stone-900 rounded-3xl border-2 border-stone-800 overflow-hidden print:border-black shadow-xl">
            <img 
              src={member.photoUrl || 'https://ui-avatars.com/api/?background=1c1917&color=eab308&bold=true&size=512'} 
              alt={member.fullName} 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-[10px] text-stone-500 text-center uppercase tracking-[0.3em] font-black italic">
            ID: {member.barcode}
          </div>
        </div>

        {/* Member Details */}
        <div className="flex-1 flex flex-col gap-4" dir="rtl">
          <div className="flex justify-between items-start">
             <div className="border-r-4 border-yellow-500 pr-4">
               <h2 className="text-yellow-500 font-black text-2xl leading-none italic uppercase tracking-tighter">{gymName}</h2>
               <p className="text-[10px] text-stone-600 font-black uppercase tracking-[0.2em] mt-1">Athlete Membership</p>
             </div>
          </div>

          <div className="mt-2 flex flex-col gap-4">
            <div>
              <p className="text-[8px] text-stone-600 font-black uppercase tracking-widest mb-1">Full Name</p>
              <h3 className="text-xl font-black leading-none italic uppercase text-stone-100">{member.fullName}</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[8px] text-stone-600 font-black uppercase tracking-widest mb-1">Plan</p>
                <p className="text-xs font-black italic text-yellow-500 uppercase">{pkg?.name || 'Standard'}</p>
              </div>
              <div>
                <p className="text-[8px] text-stone-600 font-black uppercase tracking-widest mb-1">Expires</p>
                <p className="text-xs font-black italic text-stone-300">{member.expiryDate ? new Date(member.expiryDate).toLocaleDateString('ar-EG') : '-'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-end relative z-10">
        <div className="bg-white/5 p-2 rounded-xl border border-stone-800 w-32 backdrop-blur-md">
           <div className="h-8 flex items-center gap-0.5 justify-center overflow-hidden">
              {[...Array(25)].map((_, i) => (
                <div key={i} className={`h-full w-0.5 bg-stone-600`} style={{ opacity: Math.random() > 0.3 ? 1 : 0.2, width: Math.random() > 0.7 ? '3px' : '1px' }}></div>
              ))}
           </div>
        </div>
        <p className="text-[9px] text-stone-600 font-black tracking-[0.4em] uppercase">Powered by <span className="text-yellow-500">Alzoz OS</span></p>
      </div>
    </div>
  );
};

export default MemberCard;
