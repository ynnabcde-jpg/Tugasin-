import React from 'react';

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'blue' | 'lavender' | 'yellow' | 'peach' | 'green' | 'red' | 'gray';
  className?: string;
}> = ({ children, tone = 'blue', className = '' }) => {
  const styles: Record<string, string> = {
    blue: 'bg-[#E5F2FF] text-[#1D4E89] dark:bg-[#233963] dark:text-[#A2D6FD]',
    lavender: 'bg-[#ECEEFF] text-[#394287] dark:bg-[#2E3461] dark:text-[#CDCFF6]',
    yellow: 'bg-[#FFF3DC] text-[#8B590F] dark:bg-[#493A22] dark:text-[#FCCE8E]',
    peach: 'bg-[#FCECE5] text-[#8F422D] dark:bg-[#4A2E2B] dark:text-[#F6BDA9]',
    green: 'bg-[#E3F6EE] text-[#1C6B4D] dark:bg-[#1D4438] dark:text-[#7CD7B3]',
    red: 'bg-[#FDE6E8] text-[#9A2A35] dark:bg-[#4F252F] dark:text-[#FFA6AF]',
    gray: 'bg-[#EEF1F8] text-[#535E85] dark:bg-[#2B3354] dark:text-[#B5BFE0]',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${styles[tone]} ${className}`}>
      {children}
    </span>
  );
};
