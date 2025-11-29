import React, { useEffect, useState, useMemo } from 'react';
import { getSchools } from '../services/schoolService';
import type { School, DataSyncStatus, GetSchoolsParams, SortOrder } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import Pagination from './Pagination';
// Fix: Import MODULES to resolve 'Cannot find name' error.
import { MODULES } from '../constants';

interface SchoolListProps {
  onSelectSchool: (id: number) => void;
}

const getStatusBadge = (status: DataSyncStatus) => {
    switch(status) {
        case 'Linked': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Đã liên kết</span>;
        case 'Not Linked': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Chưa liên kết</span>;
        case 'Error': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Lỗi</span>;
    }
}

const SortableHeader: React.FC<{
    title: string;
    field: keyof School;
    sortConfig: { key: keyof School; order: SortOrder };
    onSort: (key: keyof School) => void;
    align?: 'left' | 'center' | 'right';
}> = ({ title, field, sortConfig, onSort, align = 'left' }) => {
    const isSorted = sortConfig.key === field;
    return (
        <th 
            className={`px-6 py-3 text-${align} text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100`}
            onClick={() => onSort(field)}
        >
            <div className="inline-flex items-center">
                <span>{title}</span>
                {isSorted && (
                    <span className="ml-2">
                        {sortConfig.order === 'asc' ? '▲' : '▼'}
                    </span>
                )}
            </div>
        </th>
    );
};


const SchoolList: React.FC<SchoolListProps> = ({ onSelectSchool }) => {
  const [schools, setSchools] = useState<School[]>([]);
  const [totalSchools, setTotalSchools] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{key: keyof School, order: SortOrder}>({ key: 'name', order: 'asc' });

  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const PAGE_SIZE = 20;

  useEffect(() => {
    const fetchSchools = async () => {
      setLoading(true);
      const params: GetSchoolsParams = {
        page: currentPage,
        limit: PAGE_SIZE,
        query: debouncedSearchTerm,
        sortBy: sortConfig.key,
        sortOrder: sortConfig.order,
      };
      const { schools: data, totalCount } = await getSchools(params);
      setSchools(data);
      setTotalSchools(totalCount);
      setLoading(false);
    };
    fetchSchools();
  }, [currentPage, debouncedSearchTerm, sortConfig]);
  
  const handleSort = (key: keyof School) => {
    setSortConfig(prevConfig => {
        const isAsc = prevConfig.key === key && prevConfig.order === 'asc';
        return { key, order: isAsc ? 'desc' : 'asc' };
    });
     setCurrentPage(1); // Reset to first page on sort
  };


  return (
    <div className="p-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="mb-4">
          <input
            type="text"
            placeholder="Tìm kiếm trường..."
            className="w-full md:w-1/2 p-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary"
            value={searchTerm}
            onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to first page on new search
            }}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <SortableHeader title="Tên trường" field="name" sortConfig={sortConfig} onSort={handleSort} />
                <SortableHeader title="Trạng thái CSDL" field="dataSyncStatus" sortConfig={sortConfig} onSort={handleSort} />
                <SortableHeader title="Số module ký hợp đồng" field="modules" sortConfig={sortConfig} onSort={handleSort} align="center" />
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Hành động</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 relative">
              {loading && (
                 <tr className="h-96">
                    <td colSpan={4} className="text-center">
                        <div className="inline-flex items-center">
                             <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-brand-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Đang tải dữ liệu...
                        </div>
                    </td>
                </tr>
              )}
              {!loading && schools.length === 0 && (
                <tr className="h-96">
                    <td colSpan={4} className="text-center text-gray-500">
                        Không tìm thấy trường nào.
                    </td>
                </tr>
              )}
              {!loading && schools.map((school) => (
                <tr key={school.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{school.name}</div>
                    <div className="text-sm text-gray-500">{school.address}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap align-middle">
                    {getStatusBadge(school.dataSyncStatus)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center align-middle">{school.modules.filter(m => m.contractSigned).length} / {MODULES.length}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium align-middle">
                    <button
                      onClick={() => onSelectSchool(school.id)}
                      className="text-brand-primary hover:text-brand-dark"
                    >
                      Xem chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
         {!loading && totalSchools > 0 && (
            <Pagination
                currentPage={currentPage}
                totalCount={totalSchools}
                pageSize={PAGE_SIZE}
                onPageChange={page => setCurrentPage(page)}
            />
        )}
      </div>
    </div>
  );
};

export default SchoolList;