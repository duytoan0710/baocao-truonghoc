
import React from 'react';
import type { View } from '../App';

const ChartBarIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const ViewListIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
);

const PuzzleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 011-1h1a2 2 0 100-4H7a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
    </svg>
);

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  setSelectedSchoolId: (id: number | null) => void;
  // Fix: Add selectedSchoolId to props to resolve 'Cannot find name' error.
  selectedSchoolId: number | null;
}

// Fix: Destructure selectedSchoolId from props.
const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, setSelectedSchoolId, selectedSchoolId }) => {
    const handleNavigation = (view: View) => {
        setView(view);
        setSelectedSchoolId(null);
    };

  return (
    <aside className="w-64 bg-white shadow-md flex-shrink-0">
      <div className="pt-12 px-6 pb-6 bg-brand-primary text-white flex items-center justify-center">
        <h1 className="text-xl font-bold tracking-tight uppercase">Báo cáo tổng quan</h1>
      </div>
      <nav className="mt-6">
        <button
          onClick={() => handleNavigation('dashboard')}
          className={`w-full text-left flex items-center py-3 px-6 transition-colors duration-200 ${
            currentView === 'dashboard' && !selectedSchoolId
              ? 'bg-brand-light text-brand-primary border-r-4 border-brand-primary'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <ChartBarIcon className="h-6 w-6 mr-3" />
          <span>Tổng quan</span>
        </button>
        <button
          onClick={() => handleNavigation('moduleStats')}
          className={`w-full text-left flex items-center py-3 px-6 transition-colors duration-200 ${
            currentView === 'moduleStats' && !selectedSchoolId
              ? 'bg-brand-light text-brand-primary border-r-4 border-brand-primary'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <PuzzleIcon className="h-6 w-6 mr-3" />
          <span>Thống kê theo module</span>
        </button>
        <button
          onClick={() => handleNavigation('schoolList')}
          className={`w-full text-left flex items-center py-3 px-6 transition-colors duration-200 ${
            currentView === 'schoolList' && !selectedSchoolId
              ? 'bg-brand-light text-brand-primary border-r-4 border-brand-primary'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <ViewListIcon className="h-6 w-6 mr-3" />
          <span>Danh sách trường</span>
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;
