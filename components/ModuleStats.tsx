import React, { useState, useMemo, ChangeEvent } from 'react';
import { MODULES } from '../constants';
import { getSchoolById } from '../services/schoolService';
import type { School } from '../types';

// Chevron Icon for collapse/expand
const ChevronDownIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
);

// New simple stat card for this component
const StatDisplayCard: React.FC<{ title: string; value: string | number }> = ({ title, value }) => (
    <div className="bg-white p-4 rounded-lg shadow border border-gray-100 flex flex-col justify-between h-full">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-3xl font-bold text-brand-primary mt-2 self-end">{typeof value === 'number' ? value.toLocaleString('vi-VN') : value}</p>
    </div>
);

// Mock data for Kho hoc lieu stats
const mockTeachers = [
    { name: 'Nguyễn Thị Mai', subject: 'Toán' },
    { name: 'Trần Văn Long', subject: 'Vật lý' },
    { name: 'Lê Thị Hoa', subject: 'Hóa học' },
    { name: 'Phạm Văn An', subject: 'Ngữ văn' },
    { name: 'Hoàng Thị Thu', subject: 'Lịch sử' },
    { name: 'Vũ Văn Dũng', subject: 'Địa lý' },
    { name: 'Đỗ Thị Lan', subject: 'Sinh học' },
    { name: 'Bùi Văn Hùng', subject: 'Tiếng Anh' },
    { name: 'Đặng Thị Nga', subject: 'Giáo dục công dân' },
    { name: 'Ngô Văn Nam', subject: 'Thể dục' },
];


const ModuleStats: React.FC = () => {
    const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
    const [selectedYear, setSelectedYear] = useState('2025-2026');
    
    // State for Kho Hoc Lieu
    const [schoolSearchQuery, setSchoolSearchQuery] = useState('');
    const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);

    // State for Thu Vien So
    const [thuVienSchoolSearchQuery, setThuVienSchoolSearchQuery] = useState('');
    const [selectedThuVienSchool, setSelectedThuVienSchool] = useState<School | null>(null);
    const [isSearchingThuVien, setIsSearchingThuVien] = useState(false);
    const [searchErrorThuVien, setSearchErrorThuVien] = useState<string | null>(null);


    // Simulate fetching different data per year
    const statsData = useMemo(() => {
        // Use a simple seed based on the year and school to make data appear consistent
        const yearSeed = selectedYear.split('-').reduce((acc, val) => acc + parseInt(val, 10), 0);
        const khoHocLieuSeed = yearSeed + (selectedSchool?.id || 0);
        const thuVienSeed = yearSeed + (selectedThuVienSchool?.id || 0);
        
        const seededRandom = (max: number, min = 0, seed: number) => {
            const a = 1103515245;
            const c = 12345;
            const m = Math.pow(2, 31);
            let state = seed;
            state = (a * state + c) % m;
            return Math.floor((state / m) * (max - min + 1)) + min;
        };

        const khoHocLieuTeacherStats = selectedSchool ? mockTeachers.map((teacher, index) => ({
            ...teacher,
            materialsCreated: seededRandom(50, 5, khoHocLieuSeed + index * 10),
        })).sort((a, b) => b.materialsCreated - a.materialsCreated) : [];

        const thuVienSoTeacherStats = selectedThuVienSchool ? mockTeachers.map((teacher, index) => ({
            ...teacher,
            booksViewed: seededRandom(200, 20, thuVienSeed + index * 10),
        })).sort((a, b) => b.booksViewed - a.booksViewed) : [];

        return {
            phanQuyen: seededRandom(4500, 3000, yearSeed),
            khoiTaoHocBa: seededRandom(3000, 2000, yearSeed + 1),
            kyDuyet: seededRandom(2500, 1500, yearSeed + 2),
            dongDau: seededRandom(2000, 1000, yearSeed + 3),
            dongBo: seededRandom(1500, 800, yearSeed + 4),
            kySoCuoiNam: seededRandom(1000, 500, yearSeed + 5),
            dongDauCuoiNam: seededRandom(800, 300, yearSeed + 6),
            khoHocLieu: {
                teacherStats: khoHocLieuTeacherStats
            },
            thuVienSo: {
                teacherStats: thuVienSoTeacherStats
            }
        };
    }, [selectedYear, selectedSchool, selectedThuVienSchool]);

    const toggleModule = (moduleId: string) => {
        setExpandedModules(prev => {
            const newSet = new Set(prev);
            if (newSet.has(moduleId)) {
                newSet.delete(moduleId);
            } else {
                newSet.add(moduleId);
            }
            return newSet;
        });
        if (!expandedModules.has(moduleId)) {
             if (moduleId === 'm1') { // Thư viện số
                setSelectedThuVienSchool(null);
                setThuVienSchoolSearchQuery('');
                setSearchErrorThuVien(null);
             } else if (moduleId === 'm2') { // Kho học liệu
                setSelectedSchool(null);
                setSchoolSearchQuery('');
                setSearchError(null);
             }
        }
    };

    const handleSchoolSearch = async () => {
        const schoolId = parseInt(schoolSearchQuery, 10);
        if (isNaN(schoolId)) {
            setSearchError('Vui lòng nhập mã trường hợp lệ (số).');
            return;
        }

        setIsSearching(true);
        setSearchError(null);
        setSelectedSchool(null);

        try {
            const school = await getSchoolById(schoolId);
            if (school) {
                setSelectedSchool(school);
            } else {
                setSearchError(`Không tìm thấy trường với mã "${schoolId}".`);
            }
        } catch (error) {
            setSearchError('Đã có lỗi xảy ra khi tìm kiếm.');
        } finally {
            setIsSearching(false);
        }
    };

    const handleQueryChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSchoolSearchQuery(e.target.value);
        if (selectedSchool || searchError) {
            setSelectedSchool(null);
            setSearchError(null);
        }
    };

    const handleThuVienSchoolSearch = async () => {
        const schoolId = parseInt(thuVienSchoolSearchQuery, 10);
        if (isNaN(schoolId)) {
            setSearchErrorThuVien('Vui lòng nhập mã trường hợp lệ (số).');
            return;
        }
        setIsSearchingThuVien(true);
        setSearchErrorThuVien(null);
        setSelectedThuVienSchool(null);

        try {
            const school = await getSchoolById(schoolId);
            if(school) {
                setSelectedThuVienSchool(school);
            } else {
                setSearchErrorThuVien(`Không tìm thấy trường với mã "${schoolId}".`);
            }
        } catch (error) {
            setSearchErrorThuVien('Đã có lỗi xảy ra khi tìm kiếm.');
        } finally {
            setIsSearchingThuVien(false);
        }
    };

    const handleThuVienQueryChange = (e: ChangeEvent<HTMLInputElement>) => {
        setThuVienSchoolSearchQuery(e.target.value);
        if (selectedThuVienSchool || searchErrorThuVien) {
            setSelectedThuVienSchool(null);
            setSearchErrorThuVien(null);
        }
    };


    const renderRegisterStats = () => (
        <div className="space-y-6">
            <div className="flex items-center space-x-4">
                <label htmlFor="year-select" className="font-semibold text-gray-700">Thống kê theo năm:</label>
                <select
                    id="year-select"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="p-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary"
                >
                    <option value="2025-2026">2025-2026</option>
                    <option value="2024-2025">2024-2025</option>
                    <option value="2023-2024">2023-2024</option>
                </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                 <StatDisplayCard title="Số trường đã thực hiện phân quyền" value={statsData.phanQuyen} />
                 <StatDisplayCard title="Số trường đang ở bước khởi tạo học bạ" value={statsData.khoiTaoHocBa} />
                 <StatDisplayCard title="Số trường đang ở bước ký duyệt khởi tạo" value={statsData.kyDuyet} />
                 <StatDisplayCard title="Số trường đang ở bước đóng dấu ban hành" value={statsData.dongDau} />
                 <StatDisplayCard title="Số trường đang ở bước đồng bộ dữ liệu (sau ngày 31/05)" value={statsData.dongBo} />
                 <StatDisplayCard title="Số trường đang ở bước ký số cuối năm" value={statsData.kySoCuoiNam} />
                 <StatDisplayCard title="Số trường đang ở bước đóng dấu cuối năm" value={statsData.dongDauCuoiNam} />
            </div>
        </div>
    );
    
    const renderKhoHocLieuStats = () => (
        <div className="space-y-4">
            <div className="p-4 bg-gray-100 rounded-lg border">
                 <label htmlFor="school-search-input" className="block text-sm font-medium text-gray-700 mb-2">Nhập mã trường để xem thống kê chi tiết:</label>
                <div className="flex items-center space-x-2">
                    <input
                        id="school-search-input"
                        type="text"
                        value={schoolSearchQuery}
                        onChange={handleQueryChange}
                        placeholder="Nhập mã trường (VD: 123)"
                        className="flex-grow p-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary"
                        onKeyDown={(e) => e.key === 'Enter' && handleSchoolSearch()}
                    />
                    <button
                        onClick={handleSchoolSearch}
                        disabled={isSearching || !schoolSearchQuery}
                        className="px-4 py-2 bg-brand-primary text-white font-semibold rounded-md hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isSearching ? 'Đang tìm...' : 'Tìm kiếm'}
                    </button>
                </div>
                {searchError && <p className="text-red-600 text-sm mt-2">{searchError}</p>}
            </div>

            {selectedSchool && (
                <div className="mt-6 animate-fade-in">
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg mb-4">
                        <p className="font-semibold text-green-800">
                            Đang xem thống kê cho trường: <span className="font-bold">{selectedSchool.name}</span>
                        </p>
                    </div>
                    <div className="overflow-x-auto">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4">Thống kê học liệu theo giáo viên</h4>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Tên giáo viên</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Bộ môn phụ trách</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase tracking-wider">Số học liệu đã tạo</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {statsData.khoHocLieu.teacherStats.map((teacher) => (
                                    <tr key={teacher.name} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{teacher.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{teacher.subject}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-semibold text-right">{teacher.materialsCreated}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
    
    const renderThuVienSoStats = () => (
        <div className="space-y-4">
            <div className="p-4 bg-gray-100 rounded-lg border">
                <label htmlFor="thu-vien-search-input" className="block text-sm font-medium text-gray-700 mb-2">Nhập mã trường để xem thống kê chi tiết:</label>
                <div className="flex items-center space-x-2">
                    <input
                        id="thu-vien-search-input"
                        type="text"
                        value={thuVienSchoolSearchQuery}
                        onChange={handleThuVienQueryChange}
                        placeholder="Nhập mã trường (VD: 456)"
                        className="flex-grow p-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary"
                        onKeyDown={(e) => e.key === 'Enter' && handleThuVienSchoolSearch()}
                    />
                    <button
                        onClick={handleThuVienSchoolSearch}
                        disabled={isSearchingThuVien || !thuVienSchoolSearchQuery}
                        className="px-4 py-2 bg-brand-primary text-white font-semibold rounded-md hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isSearchingThuVien ? 'Đang tìm...' : 'Tìm kiếm'}
                    </button>
                </div>
                {searchErrorThuVien && <p className="text-red-600 text-sm mt-2">{searchErrorThuVien}</p>}
            </div>

            {selectedThuVienSchool && (
                <div className="mt-6 animate-fade-in">
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg mb-4">
                        <p className="font-semibold text-green-800">
                            Đang xem thống kê cho trường: <span className="font-bold">{selectedThuVienSchool.name}</span>
                        </p>
                    </div>
                    <div className="overflow-x-auto">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4">Thống kê lượt xem sách theo giáo viên</h4>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Tên giáo viên</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Bộ môn phụ trách</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase tracking-wider">Số sách đã xem</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {statsData.thuVienSo.teacherStats.map((teacher) => (
                                    <tr key={teacher.name} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{teacher.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{teacher.subject}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-semibold text-right">{teacher.booksViewed}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );

  return (
    <div className="p-8">
      <div className="space-y-4">
        {MODULES.map((module) => {
            const isExpanded = expandedModules.has(module.id);
            const showRegisterBookStats = module.id === 'm6' || module.id === 'm7'; // Sổ đăng bộ học sinh & giáo viên
            const showKhoHocLieuStats = module.id === 'm2'; // Kho học liệu
            const showThuVienSoStats = module.id === 'm1'; // Thư viện số

            return (
                <div key={module.id} className="bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300">
                    <button
                        type="button"
                        className="w-full flex justify-between items-center p-4 text-left hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-primary"
                        onClick={() => toggleModule(module.id)}
                        aria-expanded={isExpanded}
                        aria-controls={`module-content-${module.id}`}
                    >
                        <div className="flex items-center">
                            <div className="p-2 bg-brand-light rounded-full mr-4">
                                <module.icon className="h-6 w-6 text-brand-primary" />
                            </div>
                            <span className="text-lg font-semibold text-gray-700">{module.name}</span>
                        </div>
                        <ChevronDownIcon
                            className={`h-6 w-6 text-gray-500 transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                        />
                    </button>
                    {isExpanded && (
                        <div
                            id={`module-content-${module.id}`}
                            className="p-6 border-t border-gray-200 bg-gray-50"
                        >
                            {showRegisterBookStats ? (
                                renderRegisterStats()
                            ) : showKhoHocLieuStats ? (
                                renderKhoHocLieuStats()
                            ) : showThuVienSoStats ? (
                                renderThuVienSoStats()
                            ) : (
                                <p className="text-gray-600 italic">Nội dung thống kê cho module này sẽ được bổ sung sớm.</p>
                            )}
                        </div>
                    )}
                </div>
            );
        })}
      </div>
    </div>
  );
};

export default ModuleStats;