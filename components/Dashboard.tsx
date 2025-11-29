import React, { useEffect, useState } from 'react';
import { getDashboardData } from '../services/schoolService';
import type { DashboardData, DataSyncStatus } from '../types';
import StatCard from './StatCard';
import { MODULES } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// --- TYPES ---
interface DashboardProps {
  onSelectSchool: (id: number) => void;
}

// --- ICONS ---
const UsersIcon: React.FC<{ className?: string }> = ({ className }) => ( <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197m0 0A5.975 5.975 0 0112 13a5.975 5.975 0 013 1.803" /></svg>);
const LinkIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>);
const ExclamationCircleIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const BellIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>);
const CheckCircleIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const ShieldCheckIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.955a11.955 11.955 0 0018 0c0-1.74-.24-3.41-.686-5.016a12.02 12.02 0 00-4.698-6.045z" /></svg>);
const InformationCircleIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);


// --- HELPER FUNCTIONS ---
const getStatusBadge = (status: DataSyncStatus) => {
    switch(status) {
        case 'Not Linked': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Chưa liên kết</span>;
        case 'Error': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Lỗi</span>;
        default: return null;
    }
}

// --- SKELETON LOADERS ---
const SkeletonCard: React.FC = () => (
    <div className="bg-white p-6 rounded-lg shadow-md relative min-h-[140px] animate-pulse">
        <div className="flex items-start">
            <div className="p-3 rounded-full mr-4 bg-gray-200 h-14 w-14 flex-shrink-0"></div>
            <div>
                <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
            </div>
        </div>
        <div className="absolute bottom-6 right-6 h-9 bg-gray-300 rounded w-20"></div>
    </div>
);
const SkeletonList: React.FC = () => (<div className="bg-white p-6 rounded-lg shadow-md animate-pulse"><div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div><div className="space-y-4">{[...Array(5)].map((_, i) => (<div key={i} className="flex items-center"><div className="h-8 w-8 rounded-full bg-gray-200 mr-3"></div><div className="w-full"><div className="h-4 bg-gray-300 rounded w-3/4"></div></div></div>))}</div></div>);
const SkeletonChart: React.FC<{className?: string}> = ({className}) => (<div className={`bg-white p-6 rounded-lg shadow-md animate-pulse ${className}`}><div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div><div className="w-full h-full bg-gray-200 rounded-lg"></div></div>);


const Dashboard: React.FC<DashboardProps> = ({ onSelectSchool }) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCriteriaModal, setShowCriteriaModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const dashboardData = await getDashboardData();
      setData(dashboardData);
      setLoading(false);
    };
    fetchData();
  }, []);


  if (loading || !data) {
    return (
        <div className="p-8 space-y-8">
            <div>
                <div className="h-9 bg-gray-200 rounded w-3/5 mb-8 animate-pulse"></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(5)].map((_, i) => <SkeletonCard key={i} />)}
                </div>
            </div>
            <SkeletonChart className="h-[520px]" />
            <SkeletonChart className="h-[520px]" />
        </div>
    );
  }

  const { stats, schoolsNeedingAttention, moduleAdoptionData, contractedAdoptionData } = data;
  const chartHeight = moduleAdoptionData.length * 40; // Allocate 40px for each bar to ensure visibility

  return (
    <div className="p-8 space-y-8">
      {/* STATS */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-8 uppercase text-center bg-gradient-to-r from-brand-primary to-brand-secondary py-4 px-6 rounded-lg shadow-lg tracking-wider">
          Thống kê tiến độ liên kết CSDL ngành
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
           <StatCard 
                title="Liên kết CSDL bị lỗi"
                value={stats.errorSchools.toLocaleString('vi-VN')}
                icon={<ExclamationCircleIcon className="h-6 w-6 text-white" />}
                colorClass="bg-status-red"
                annotation="Tại đây, thống kê các trường đã đăng nhập tài khoản admin thành công. Nhưng quá trình liên kết CSDL ngành bị lỗi"
            />
            <StatCard 
                title="Liên kết CSDL thành công"
                subtitle="Chưa có thông tin liên hệ"
                value={stats.linkedSuccessNoContact.toLocaleString('vi-VN')}
                icon={<LinkIcon className="h-6 w-6 text-white" />}
                colorClass="bg-status-yellow"
                subtitleColorClass="text-status-red"
                annotation="Tại đây, thống kê số trường đã liên kết CSDL thành công. Nhưng không để lại thông tin liên hệ của nhà trường"
            />
            <StatCard 
                title="Liên kết CSDL thành công"
                subtitle="Đã có thông tin liên hệ"
                value={stats.linkedSuccessWithContact.toLocaleString('vi-VN')}
                icon={<CheckCircleIcon className="h-6 w-6 text-white" />}
                colorClass="bg-status-green"
                subtitleColorClass="text-status-green"
                annotation="Tại đây, thống kê số lượng trường đã liên kết CSDL thành công, và đã để lại thông tin liên hệ của nhà trường."
            />
            <StatCard 
                title="Đã được cấp quyền sử dụng"
                value={stats.grantedAccess.toLocaleString('vi-VN')}
                icon={<ShieldCheckIcon className="h-6 w-6 text-white" />}
                colorClass="bg-purple-500"
                annotation={`Tại đây, thống kê số trường đã được cấp quyền. Lúc này, trường đã có thể bắt đầu sử dụng các module trong hệ thống. \nĐiều kiện để cấp quyền là:\n1. Liên kết CSDL thành công\n2. Đã để lại thông tin liên hệ`}
            />
            <StatCard 
                title="Tổng số trường"
                value={stats.totalSchools.toLocaleString('vi-VN')}
                icon={<UsersIcon className="h-6 w-6 text-white" />}
                colorClass="bg-blue-500"
                annotation="Tại đây, thống kê tổng số trường đang sử dụng hệ thống. (Bao gồm tất cả trạng thái)"
            />
        </div>
      </div>

      {/* Module Adoption Bar Chart */}
      <div>
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-white uppercase bg-gradient-to-r from-brand-primary to-brand-secondary py-4 px-6 rounded-lg shadow-lg tracking-wider">
            THỐNG KÊ SỐ LƯỢNG TRƯỜNG <span className="font-bold">"ĐANG DÙNG THỬ"</span>
          </h2>
          <button 
            type="button" 
            onClick={() => setShowCriteriaModal(true)} 
            className="inline-flex items-center justify-center text-lg text-status-red font-bold hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-status-red rounded-lg mt-4 px-4 py-2 transition-colors duration-200"
          >
              <InformationCircleIcon className="h-6 w-6 mr-2" />
              <span>Xem tiêu chí để thống kê số lượng</span>
          </button>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div style={{ width: '100%', height: chartHeight }}>
            <ResponsiveContainer>
                <BarChart
                  layout="vertical"
                  data={moduleAdoptionData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={180}
                      tick={{ fontSize: 12, width: 170 }}
                      interval={0}
                    />
                    <Tooltip formatter={(value: number) => value.toLocaleString('vi-VN')} cursor={{fill: '#f3f4f6'}} />
                    <Legend />
                    <Bar dataKey="Số trường sử dụng" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Contracted Schools Bar Chart */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4 uppercase text-center bg-gradient-to-r from-brand-primary to-brand-secondary py-4 px-6 rounded-lg shadow-lg tracking-wider">
          THỐNG KÊ SỐ LƯỢNG TRƯỜNG ĐÃ KÝ HỢP ĐỒNG SỬ DỤNG
        </h2>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div style={{ width: '100%', height: chartHeight }}>
            <ResponsiveContainer>
                <BarChart
                  layout="vertical"
                  data={contractedAdoptionData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={180}
                      tick={{ fontSize: 12, width: 170 }}
                      interval={0}
                    />
                    <Tooltip formatter={(value: number) => value.toLocaleString('vi-VN')} cursor={{fill: '#f3f4f6'}} />
                    <Legend />
                    <Bar dataKey="Số trường sử dụng" fill="#7c3aed" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Criteria Modal */}
      {showCriteriaModal && (
        <div 
            className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
            onClick={() => setShowCriteriaModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="criteria-modal-title"
        >
            <div 
                className="bg-white rounded-lg shadow-xl max-w-3xl w-full transform transition-transform duration-300 scale-95"
                onClick={e => e.stopPropagation()} // Prevent closing modal when clicking inside
            >
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 id="criteria-modal-title" className="text-lg font-bold text-gray-800">Tiêu chí thống kê số lượng trường sử dụng module</h3>
                    <button 
                        onClick={() => setShowCriteriaModal(false)} 
                        className="p-2 rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary"
                        aria-label="Đóng"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button> 
                </div>
                <div className="p-6">
                    <div className="overflow-y-auto max-h-[60vh]">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">Module</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mô tả tiêu chí</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {MODULES.map(module => (
                                    <tr key={module.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{module.name}</td>
                                        <td className="px-6 py-4 whitespace-normal text-sm text-gray-600">
                                            {
                                                module.name === 'Thư viện số'
                                                ? 'Bất kỳ 1 tài khoản giáo viên, học sinh nào click vào bất kỳ học liệu nào thuộc thư viện số => Thì tính đã bắt đầu sử dụng'
                                                : module.name === 'Kho học liệu'
                                                ? 'Bất kỳ 1 giáo viên nào của trường tạo thành công 1 học liệu thì được tính trường bắt đầu sử dụng module này'
                                                : module.name === 'Kế hoạch giáo dục'
                                                ? 'Bất kỳ 1 giáo viên nào của trường tạo thành công 1 kế hoạch giáo dục thì được tính là trường bắt đầu sử dụng'
                                                : module.name === 'LMS (Quản lý khóa học)'
                                                ? 'Bất kỳ 1 giáo viên nào của trường tạo ra "Nội dung khóa học" (Hay còn gọi là mục lục) thì được tính là trường bắt đầu sử dụng.'
                                                : module.name === 'App Học cùng AI'
                                                ? 'Có bất kỳ 1 giáo viên hoặc học sinh nào của trường truy cập thành công App thì tính trường bắt đầu sử dụng.'
                                                : module.name === 'Sổ đăng bộ học sinh' || module.name === 'Sổ đăng bộ giáo viên' || module.name === 'Sổ theo dõi & đánh giá học sinh' || module.name === 'Học bạ số'
                                                ? 'Admin hoàn thành phân quyền cho Học vụ, Hiệu trưởng, văn thư thì bắt đầu tính trường đã sử dụng module'
                                                : module.name === 'Sổ ghi điểm'
                                                ? 'Bất kỳ 1 giáo viên nào của trường có tiến hành nhập điểm trên sổ ghi điểm là bắt đầu tính trường có sử dụng.'
                                                : module.name === 'Sổ chủ nhiệm'
                                                ? 'Bất kỳ 1 giáo viên nào của trường nhập liệu bất kỳ một mục nào trong sổ chủ nhiệm thì bắt đầu tính trường sử dụng.'
                                                : module.name === 'Sổ sức khỏe mầm non' || module.name === 'Sổ bé ngoan'
                                                ? 'Bất kỳ 1 giáo viên nào của trường thao tác nhập bất kỳ mục nào trên module thì tính trường bắt đầu sử dụng.'
                                                : 'Trường đã có ít nhất một tài khoản (giáo viên hoặc admin) thực hiện một thao tác bất kỳ trong module.'
                                            }
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                 <div className="p-4 bg-gray-50 border-t text-right rounded-b-lg">
                    <button 
                        onClick={() => setShowCriteriaModal(false)}
                        className="px-4 py-2 bg-brand-primary text-white text-sm font-medium rounded-md hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary"
                    >
                        Đã hiểu
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;