import React, { useState } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  colorClass: string;
  subtitle?: string;
  subtitleColorClass?: string;
  annotation?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, colorClass, subtitle, subtitleColorClass = 'text-gray-400', annotation }) => {
  const [showAnnotation, setShowAnnotation] = useState(false);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md relative min-h-[140px]">
      <div className="flex items-start">
        <div className={`p-3 rounded-full mr-4 flex-shrink-0 ${colorClass}`}>
          {icon}
        </div>
        <div>
          <p className="text-base font-bold text-gray-900">{title}</p>
          {subtitle && <p className={`text-xs mt-1 ${subtitleColorClass}`}>{subtitle}</p>}
        </div>
      </div>
      <button 
        type="button"
        onClick={annotation ? () => setShowAnnotation(prev => !prev) : undefined}
        disabled={!annotation}
        aria-expanded={showAnnotation}
        className="absolute bottom-6 left-6 text-sm text-gray-700 bg-gray-200 hover:bg-gray-300 border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Chú thích
      </button>
      <p className="absolute bottom-6 right-6 text-3xl font-bold text-gray-800">{value}</p>

      {/* Annotation popover */}
      {showAnnotation && annotation && (
        <div 
          role="tooltip"
          className="absolute bottom-[4.5rem] left-6 w-64 bg-gray-800 text-white text-sm rounded-lg shadow-lg p-3 z-10"
        >
          <p>{annotation}</p>
          {/* Arrow */}
          <div className="absolute left-4 -bottom-2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-gray-800"></div>
        </div>
      )}
    </div>
  );
};

export default StatCard;