import React, { useEffect, useState } from 'react';
import { getSchoolById } from '../services/schoolService';
import type { School, DataSyncStatus, ActivityStatus, UserRole, ModuleStatus } from '../types';
import { MODULES } from '../constants';

interface SchoolDetailProps {
  schoolId: number;
  onBack: () => void;
}

type Tab = 'info' | 'contact' | 'sync' | 'modules' | 'roles' | 'dataCheck' | 'moduleUsage' | 'logs';

// --- ICONS for new components ---
const EyeIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>);
const DocumentTextIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>);
const ClockIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const UserGroupIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.125-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.125-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>);
const ArrowTrendingUpIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-3.75-.625m3.75.625l-6.25 3.75" /></svg>);
const UserCircleIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const ChevronDownIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>);


const getStatusBadge = (status: DataSyncStatus | ActivityStatus | UserRole) => {
    switch(status) {
        case 'Linked': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Đã liên kết</span>;
        case 'Not Linked': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Chưa liên kết</span>;
        case 'Error': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Lỗi</span>;
        case 'Success': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Thành công</span>;
        case 'Failed': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Thất bại</span>;
        case 'In Progress': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">Đang xử lý</span>;
        case 'Hiệu trưởng': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">{status}</span>;
        case 'Admin': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-100 text-indigo-800">{status}</span>;
        case 'Giáo viên': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-sky-100 text-sky-800">{status}</span>;
        case 'Học vụ': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-pink-100 text-pink-800">{status}</span>;
        case 'Văn thư': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-teal-100 text-teal-800">{status}</span>;
        case 'NV y tế': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-orange-100 text-orange-800">{status}</span>;
        default: return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">{status}</span>;
    }
}

const Switch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }> = ({ checked, onChange, disabled }) => {
    return (
        <label className="relative inline-flex items-center cursor-pointer">
            <input 
                type="checkbox" 
                checked={checked} 
                onChange={(e) => onChange(e.target.checked)} 
                className="sr-only peer"
                disabled={disabled}
            />
            <div className={`
                w-11 h-6 bg-gray-300 rounded-full peer
                peer-focus:ring-2 peer-focus:ring-brand-light
                peer-checked:bg-brand-primary
                peer-checked:after:translate-x-full peer-checked:after:border-white
                after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}></div>
        </label>
    );
};

const InfoRow: React.FC<{ label: string, value: string | React.ReactNode }> = ({ label, value }) => (
    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
        <dt className="text-sm font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{value}</dd>
    </div>
);


const SchoolDetail: React.FC<SchoolDetailProps> = ({ schoolId, onBack }) => {
  const [school, setSchool] = useState<School | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('info');
  const [isContractEditMode, setIsContractEditMode] = useState(false);
  const [openClassId, setOpenClassId] = useState<number | null>(null);
  const [expandedUsageModules, setExpandedUsageModules] = useState<Set<string>>(new Set());


  useEffect(() => {
    const fetchSchool = async () => {
      setLoading(true);
      const data = await getSchoolById(schoolId);
      setSchool(data || null);
      setLoading(false);
    };
    fetchSchool();
  }, [schoolId]);

  const handleContractChange = (moduleId: string, newStatus: boolean) => {
    if (!school) return;
    const updatedModules = school.modules.map(m => 
      m.moduleId === moduleId ? { ...m, contractSigned: newStatus } : m
    );
    setSchool({ ...school, modules: updatedModules });
  };


  if (loading) {
    return <div className="p-8 text-center">Đang tải chi tiết trường...</div>;
  }

  if (!school) {
    return <div className="p-8 text-center text-status-red">Không tìm thấy thông tin trường.</div>;
  }

  const UsageStat: React.FC<{ label: string; value: string | number; icon: React.ReactNode }> = ({ label, value, icon }) => (
    <div className="flex items-center p-3 bg-white rounded-lg border">
        <div className="p-2 mr-3 text-brand-primary bg-brand-light rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-600">{label}</p>
            <p className="text-lg font-bold text-gray-900">{typeof value === 'number' ? value.toLocaleString('vi-VN') : value}</p>
        </div>
    </div>
);

const renderModuleUsageDetails = (moduleId: string) => {
    const moduleStatus = school.modules.find(m => m.moduleId === moduleId);
    if (!moduleStatus || !moduleStatus.isUsed) {
        return <p className="text-gray-500 italic px-4 py-3">Module chưa được trường này sử dụng.</p>;
    }

    const seed = school.id + moduleId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const seededRandom = (max: number, min = 0, offset = 0) => {
        let state = seed + offset;
        state = (1103515245 * state + 12345) % (2**31);
        return Math.floor((state / (2**31)) * (max - min + 1)) + min;
    };

    const topTeacher = school.users.find(u => u.role === 'Giáo viên')?.name || 'Cô giáo Demo';

    switch (moduleId) {
        case 'm1': { // Thư viện số
            const teachers = school.users.filter(u => u.role === 'Giáo viên');
            const subjects = ['Toán', 'Vật lý', 'Hóa học', 'Sinh học', 'Ngữ văn', 'Lịch sử', 'Địa lý', 'Tiếng Anh'];
            
            const teacherStats = teachers.map((teacher, index) => ({
                name: teacher.name,
                subject: subjects[seededRandom(subjects.length - 1, 0, index)],
                materialsViewed: seededRandom(300, 10, index + 1),
            })).sort((a, b) => b.materialsViewed - a.materialsViewed);

            return (
                <div className="p-4">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Tên giáo viên</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Bộ môn phụ trách</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase tracking-wider">Số học liệu đã xem</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {teacherStats.map((stat, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{stat.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.subject}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-semibold text-right">{stat.materialsViewed}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        }
        case 'm2': { // Kho học liệu
            const teachers = school.users.filter(u => u.role === 'Giáo viên');
            const subjects = ['Toán', 'Vật lý', 'Hóa học', 'Sinh học', 'Ngữ văn', 'Lịch sử', 'Địa lý', 'Tiếng Anh'];
            
            const teacherStats = teachers.map((teacher, index) => ({
                name: teacher.name,
                subject: subjects[seededRandom(subjects.length - 1, 0, index + 50)],
                materialsCreated: seededRandom(50, 2, index + 51),
            })).sort((a, b) => b.materialsCreated - a.materialsCreated);

            return (
                <div className="p-4">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Tên giáo viên</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Bộ môn phụ trách</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase tracking-wider">Số học liệu đã tạo</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {teacherStats.map((stat, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{stat.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.subject}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-semibold text-right">{stat.materialsCreated}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        }
        case 'm8': // Sổ ghi điểm
            return (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4"><UsageStat label="Số lần nhập điểm" value={seededRandom(500, 20)} icon={<DocumentTextIcon className="h-5 w-5"/>} /><UsageStat label="Lớp hoàn thành nhập điểm" value={`${seededRandom(school.classes.length, 5)}/${school.classes.length}`} icon={<UserGroupIcon className="h-5 w-5"/>} /><UsageStat label="Lần nhập điểm cuối" value={`${seededRandom(28,1)}/${seededRandom(12,1)}/2024`} icon={<ClockIcon className="h-5 w-5"/>} /></div>);
        default:
            return (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4"><UsageStat label="Số lượt truy cập" value={seededRandom(1000)} icon={<EyeIcon className="h-5 w-5"/>} /><UsageStat label="Người dùng hoạt động" value={seededRandom(50, 5)} icon={<UserGroupIcon className="h-5 w-5"/>} /><UsageStat label="Lần hoạt động cuối" value={`${seededRandom(28,1)}/05/2024`} icon={<ClockIcon className="h-5 w-5"/>} /></div>);
    }
}

  const renderTabContent = () => {
    switch (activeTab) {
        case 'info':
            return (
                <div>
                    <h3 className="text-lg font-semibold leading-6 text-gray-900 mb-4">Thông tin trường</h3>
                    <dl className="divide-y divide-gray-200">
                        <InfoRow label="Tên trường" value={school.name} />
                        <InfoRow label="Mã trường" value={school.schoolCode} />
                        <InfoRow label="Địa chỉ" value={school.address} />
                         <InfoRow 
                            label="Link riêng" 
                            value={
                                <a 
                                    href={`http://${school.customDomain}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="text-brand-primary hover:underline"
                                >
                                    {school.customDomain}
                                </a>
                            } 
                        />
                        <InfoRow label="Cấp học" value={school.educationLevel} />
                        <InfoRow label="Ngày thành lập" value={school.establishmentDate.toLocaleDateString('vi-VN')} />
                    </dl>
                </div>
            );
        case 'contact':
            return (
                <div>
                    <h3 className="text-lg font-semibold leading-6 text-gray-900 mb-4">Thông tin liên hệ</h3>
                    <dl className="divide-y divide-gray-200">
                        <InfoRow label="Hiệu trưởng" value={school.principalName} />
                        <InfoRow label="Số điện thoại" value={school.phoneNumber} />
                        <InfoRow label="Email" value={<a href={`mailto:${school.email}`} className="text-brand-primary hover:underline">{school.email}</a>} />
                    </dl>
                </div>
            );
        case 'modules': {
            const getModuleStatus = (moduleId: string): ModuleStatus => {
                return school.modules.find(m => m.moduleId === moduleId) || { moduleId, isUsed: false, contractSigned: false };
            };

            return (
                 <div>
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-r-lg">
                        <div className="flex items-center">
                            <input
                                id="edit-mode-toggle"
                                type="checkbox"
                                className="h-4 w-4 text-brand-primary focus:ring-brand-dark border-gray-300 rounded"
                                checked={isContractEditMode}
                                onChange={(e) => setIsContractEditMode(e.target.checked)}
                            />
                            <label htmlFor="edit-mode-toggle" className="ml-3 block text-sm font-bold text-yellow-800">
                                Bật chế độ chỉnh sửa hợp đồng (Admin)
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {MODULES.map(moduleDef => {
                            const moduleStatus = getModuleStatus(moduleDef.id);
                            const isUsed = moduleStatus.isUsed;
                            return (
                                <div key={moduleDef.id} className={`p-4 rounded-lg border flex flex-col justify-between ${isUsed ? 'bg-green-50 border-green-200' : 'bg-gray-50'}`}>
                                    <div className="flex items-start space-x-4">
                                        <div className={`p-2 rounded-full flex-shrink-0 ${isUsed ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}>
                                            <moduleDef.icon className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800">{moduleDef.name}</p>
                                            <p className={`text-sm ${isUsed ? 'text-green-700' : 'text-gray-500'}`}>
                                                {isUsed ? 'Đã kích hoạt' : 'Chưa kích hoạt'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-3 border-t flex items-center justify-between">
                                        <span className={`text-sm font-medium ${isContractEditMode ? 'text-gray-700' : 'text-gray-400'}`}>Đã ký hợp đồng</span>
                                        <Switch 
                                            checked={moduleStatus.contractSigned}
                                            onChange={(newStatus) => handleContractChange(moduleDef.id, newStatus)}
                                            disabled={!isContractEditMode}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        }
        case 'sync':
            return (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Trạng thái liên kết CSDL ngành</h3>
                    <div className="flex items-center space-x-3 mb-4">
                        {getStatusBadge(school.dataSyncStatus)}
                        {school.lastSync && <p className="text-sm text-gray-500">Lần cuối đồng bộ: {school.lastSync.toLocaleString('vi-VN')}</p>}
                    </div>
                    {school.dataSyncStatus === 'Error' && <p className="text-red-600 bg-red-50 p-3 rounded-md">Có lỗi xảy ra trong quá trình đồng bộ dữ liệu. Dữ liệu trên CSDL ngành có thể không chính xác hoặc kết nối đã bị gián đoạn. Vui lòng kiểm tra lại.</p>}
                    {school.dataSyncStatus === 'Not Linked' && <p className="text-yellow-600 bg-yellow-50 p-3 rounded-md">Trường này chưa thực hiện liên kết dữ liệu với CSDL ngành. Các module sẽ không có dữ liệu để hoạt động.</p>}
                
                    <div className="mt-6 border-t border-gray-200 pt-6">
                        <h3 className="text-lg font-semibold leading-6 text-gray-900 mb-4">Thông tin SSO</h3>
                        <dl className="divide-y divide-gray-200">
                           <InfoRow label="OTP" value={school.ssoOtp} />
                           <InfoRow label="Haskey" value={<span className="font-mono break-all">{school.ssoHaskey}</span>} />
                           <InfoRow label="Ngày chuyển dữ liệu từ SSO" value={school.ssoInitialSyncDate.toLocaleString('vi-VN')} />
                           <InfoRow label="Ngày cập nhật dữ liệu từ SSO" value={school.ssoLastUpdateDate.toLocaleString('vi-VN')} />
                        </dl>
                   </div>
                </div>
            );
        case 'roles': {
            const relevantRoles: UserRole[] = ['Học vụ', 'Hiệu trưởng', 'Văn thư', 'NV y tế'];
            const filteredUsers = school.users.filter(user => relevantRoles.includes(user.role));

            return (
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên người dùng</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vai trò</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Đăng nhập lần cuối</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{user.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(user.role)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.lastLogin.toLocaleString('vi-VN')}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={3} className="px-6 py-4 text-center text-gray-500">
                                    Không có người dùng nào với vai trò được chỉ định.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            );
        }
        case 'dataCheck': {
            // Content from previous 'classAssignment' tab
            const classAssignmentContent = (
                <div>
                    <h3 className="text-xl font-bold leading-6 text-gray-900 mb-4"><span className="text-brand-primary">1.</span> Xếp lớp & Danh sách học sinh</h3>
                    {!school.classes || school.classes.length === 0 ? <p>Chưa có dữ liệu xếp lớp cho trường này.</p> : (
                        <div className="space-y-2">
                            {school.classes.sort((a,b) => a.name.localeCompare(b.name)).map(cls => (
                                <div key={cls.id} className="border rounded-md">
                                    <button
                                        className="w-full text-left p-4 flex justify-between items-center bg-gray-50 hover:bg-gray-100 focus:outline-none"
                                        onClick={() => setOpenClassId(openClassId === cls.id ? null : cls.id)}
                                    >
                                        <div>
                                            <p className="font-semibold text-brand-primary">{cls.name}</p>
                                            <p className="text-sm text-gray-600">GVCN: {cls.homeroomTeacher?.name || 'Chưa phân công'}</p>
                                        </div>
                                        <ChevronDownIcon className={`w-5 h-5 transform transition-transform ${openClassId === cls.id ? 'rotate-180' : ''}`} />
                                    </button>
                                    {openClassId === cls.id && (
                                        <div className="p-4 border-t">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">STT</th>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Mã học sinh</th>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Tên học sinh</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {cls.students.map((student, index) => (
                                                        <tr key={student.id}>
                                                            <td className="px-4 py-2 text-sm text-gray-500">{index + 1}</td>
                                                            <td className="px-4 py-2 text-sm text-gray-900">{student.studentCode}</td>
                                                            <td className="px-4 py-2 text-sm text-gray-900 font-medium">{student.name}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );

            // Content from previous 'staffAssignment' tab
            const homeroomAssignments = school.classes
                .filter(c => c.homeroomTeacher)
                .map(c => ({
                    teacherName: c.homeroomTeacher!.name,
                    className: c.name,
                    id: c.id
                }))
                .sort((a, b) => a.teacherName.localeCompare(b.teacherName));
            
            const teachingAssignments = school.teachingAssignments
                .sort((a,b) => a.teacher.name.localeCompare(b.teacher.name) || a.class.name.localeCompare(b.class.name));
            
            const staffAssignmentContent = (
                 <div className="space-y-8">
                    <div className="pl-4 border-l-4 border-brand-secondary">
                        <h4 className="text-lg font-semibold text-gray-800 mb-3">
                            Phân công chủ nhiệm
                        </h4>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên giáo viên</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lớp chủ nhiệm</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {homeroomAssignments.map(assignment => (
                                    <tr key={`hr-${assignment.id}`}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{assignment.teacherName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.className}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="pl-4 border-l-4 border-brand-secondary">
                        <h4 className="text-lg font-semibold text-gray-800 mb-3">
                            Phân công giảng dạy
                        </h4>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên giáo viên</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Môn học</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lớp giảng dạy</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {teachingAssignments.map((assignment, index) => (
                                    <tr key={`ta-${index}`}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{assignment.teacher.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.subject}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.class.name}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            );

            return (
                <div className="space-y-8">
                    {classAssignmentContent}
                    <div className="border-t pt-8">
                         <h3 className="text-xl font-bold leading-6 text-gray-900 mb-4"><span className="text-brand-primary">2.</span> Phân công nhân sự</h3>
                        {staffAssignmentContent}
                    </div>
                </div>
            );
        }
        case 'moduleUsage': {
            return (
                <div className="space-y-3">
                    {MODULES.map(module => {
                        const isExpanded = expandedUsageModules.has(module.id);
                        const moduleStatus = school.modules.find(m => m.moduleId === module.id);
                        
                        return (
                            <div key={module.id} className="border rounded-lg bg-gray-50 overflow-hidden">
                                <button
                                    onClick={() => {
                                        const newSet = new Set(expandedUsageModules);
                                        if (newSet.has(module.id)) newSet.delete(module.id);
                                        else newSet.add(module.id);
                                        setExpandedUsageModules(newSet);
                                    }}
                                    className="w-full text-left p-4 flex justify-between items-center hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-primary"
                                    aria-expanded={isExpanded}
                                    aria-controls={`usage-content-${module.id}`}
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="flex-shrink-0">
                                            <module.icon className="h-6 w-6 text-gray-600" />
                                        </div>
                                        <p className="font-semibold text-gray-800">{module.name}</p>
                                        {moduleStatus?.isUsed 
                                            ? <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Đang sử dụng</span>
                                            : <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-200 text-gray-700">Chưa sử dụng</span>
                                        }
                                    </div>
                                    <ChevronDownIcon className={`h-5 w-5 text-gray-500 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                </button>
                                {isExpanded && (
                                    <div id={`usage-content-${module.id}`} className="bg-white border-t">
                                        {renderModuleUsageDetails(module.id)}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            );
        }
        case 'logs':
             return (
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thời gian</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Người thực hiện</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {school.activityLog.map(log => (
                            <tr key={log.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.timestamp.toLocaleString('vi-VN')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{log.user} ({log.userRole})</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.action}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        default: return null;
    }
  }

  const TabButton: React.FC<{tab: Tab, label: string}> = ({tab, label}) => (
     <button onClick={() => setActiveTab(tab)} className={`px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap ${activeTab === tab ? 'bg-brand-primary text-white' : 'text-gray-600 hover:bg-gray-200'}`}>
        {label}
    </button>
  );

  return (
    <div className="p-8 space-y-6">
       <button onClick={onBack} className="flex items-center text-sm text-brand-primary hover:underline mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Quay lại danh sách
        </button>

      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b border-gray-200 p-4">
             <div className="flex space-x-2 overflow-x-auto">
                <TabButton tab="info" label="Thông tin trường" />
                <TabButton tab="contact" label="Thông tin liên hệ" />
                <TabButton tab="sync" label="Liên kết CSDL" />
                <TabButton tab="modules" label="Trạng thái Module" />
                <TabButton tab="roles" label="Phân quyền" />
                <TabButton tab="dataCheck" label="Kiểm tra dữ liệu" />
                <TabButton tab="moduleUsage" label="Kiểm tra sử dụng Module" />
                <TabButton tab="logs" label="Nhật ký hoạt động" />
            </div>
        </div>
        <div className="p-6">
            {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default SchoolDetail;