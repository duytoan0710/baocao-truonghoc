
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import SchoolList from './components/SchoolList';
import SchoolDetail from './components/SchoolDetail';
import ModuleStats from './components/ModuleStats';

export type View = 'dashboard' | 'schoolList' | 'moduleStats';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedSchoolId, setSelectedSchoolId] = useState<number | null>(null);

  const handleSelectSchool = (id: number) => {
    setCurrentView('schoolList'); // Keep the view context
    setSelectedSchoolId(id);
  };

  const handleBackToList = () => {
    setSelectedSchoolId(null);
  };
  
  const getTitle = () => {
    if (selectedSchoolId) return 'Chi tiết trường';
    if (currentView === 'dashboard') return 'Bảng điều khiển tổng quan';
    if (currentView === 'schoolList') return 'Danh sách trường triển khai';
    if (currentView === 'moduleStats') return 'Thống kê theo module';
    return 'Dashboard';
  }

  // The header should not be displayed on the main dashboard or module stats view.
  const showHeader = !(currentView === 'dashboard' && !selectedSchoolId) && currentView !== 'moduleStats';

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Fix: Pass selectedSchoolId to Sidebar for correct active state highlighting */}
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView}
        setSelectedSchoolId={setSelectedSchoolId}
        selectedSchoolId={selectedSchoolId}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        {showHeader && <Header title={getTitle()} />}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          {selectedSchoolId ? (
            <SchoolDetail schoolId={selectedSchoolId} onBack={handleBackToList} />
          ) : currentView === 'dashboard' ? (
            <Dashboard onSelectSchool={handleSelectSchool} />
          ) : currentView === 'moduleStats' ? (
            <ModuleStats />
          ) : (
            <SchoolList onSelectSchool={handleSelectSchool} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;