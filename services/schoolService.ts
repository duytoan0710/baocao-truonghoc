import { MODULES } from '../constants';
import type { School, User, ActivityLogEntry, DataSyncStatus, UserRole, ActivityStatus, GetSchoolsParams, SortOrder, DashboardData, RecentActivity, ModuleStatus, EducationLevel, Class, TeachingAssignment } from '../types';

// New, more diverse data for generating random school names
const schoolPrefixes: { prefix: string; level: EducationLevel }[] = [
    { prefix: 'Mầm non', level: 'Mầm non' },
    { prefix: 'Tiểu học', level: 'Tiểu học' },
    { prefix: 'THCS', level: 'THCS' },
    { prefix: 'THPT', level: 'THPT' },
    { prefix: 'Tiểu học & THCS', level: 'Liên cấp' },
    { prefix: 'THCS & THPT', level: 'Liên cấp' },
    { prefix: 'Liên cấp', level: 'Liên cấp' },
];

const properNames = [
    'Nguyễn Trãi', 'Lê Quý Đôn', 'Chu Văn An', 'Nguyễn Du', 'Hồ Xuân Hương', 'Quang Trung',
    'Lý Thường Kiệt', 'Trần Hưng Đạo', 'Võ Thị Sáu', 'Kim Đồng', 'Thăng Long', 'Đoàn Kết',
    'Thống Nhất', 'Hòa Bình', 'Sao Mai', 'Tuổi Trẻ', 'Việt Đức', 'Sao Mai', 'Marie Curie',
    'Lomonosov', 'Newton', 'Einstein', 'Bình Minh', 'Tương Lai', 'Hoa Phượng', 'Lê Lợi', 'Lý Tự Trọng',
    'Phan Bội Châu', 'Phan Chu Trinh', 'Tôn Đức Thắng', 'Ngô Quyền', 'Hai Bà Trưng', 'Vinschool',
    'Nguyễn Siêu', 'Đoàn Thị Điểm', 'Lương Thế Vinh'
]; // 36 names

const userNames = ["Nguyễn Văn An", "Trần Thị Bình", "Lê Văn Cường", "Phạm Thị Dung", "Hoàng Văn Em", "Vũ Thị Giang", "Đỗ Văn Hùng", "Bùi Thị Lan", "Đặng Văn Minh", "Ngô Thị Nguyệt"];
// Define other roles for random user generation. The main roles are created deterministically.
const otherRoles: UserRole[] = ['Admin', 'Giáo viên'];

const actionsByRole: { [key in UserRole]?: string[] } = {
    'Hiệu trưởng': ['Ký số sổ đăng bộ', 'Ký số học bạ', 'Phê duyệt kế hoạch năm học', 'Gửi báo cáo cho Sở GD&ĐT'],
    'Học vụ': ['Khởi tạo sổ đăng bộ', 'Khởi tạo học bạ', 'Cập nhật thông tin học sinh', 'Xếp thời khóa biểu'],
    'Văn thư': ['Đóng dấu sổ đăng bộ', 'Đóng dấu học bạ', 'Phát hành công văn', 'Lưu trữ hồ sơ'],
    'Giáo viên': ['Tạo học liệu', 'Nhập điểm', 'Đánh giá học sinh', 'Tạo bài giảng LMS'],
    'Admin': ['Phân quyền người dùng', 'Liên kết CSDL ngành', 'Sao lưu dữ liệu'],
    'Phụ huynh': ['Xem điểm của con', 'Xin nghỉ phép cho con', 'Xem thông báo'],
    'Học sinh': ['Nộp bài tập', 'Xem tài liệu học tập', 'Tra cứu điểm'],
    'NV y tế': ['Cập nhật sổ sức khỏe', 'Ghi nhận lịch tiêm chủng'],
};

const genericActions = [ // Fallback actions
    "Đăng nhập hệ thống",
    "Xem trang tổng quan",
    "Đổi mật khẩu",
];
const statuses: ActivityStatus[] = ['Success', 'Failed', 'In Progress'];
const syncStatuses: DataSyncStatus[] = ['Linked', 'Linked', 'Linked', 'Not Linked', 'Error', 'Linked', 'Linked'];
const subjects = ['Toán', 'Vật lý', 'Hóa học', 'Sinh học', 'Ngữ văn', 'Lịch sử', 'Địa lý', 'Tiếng Anh', 'GDCD', 'Thể dục', 'Tin học'];


// Define varying popularity rates for each module to create more realistic data distribution.
// Usage rates are scaled to keep totals under 4000. Contract rates are scaled to keep totals under 1000.
const modulePopularity: { [key: string]: { usage: number, contract: number } } = {
  // Core - Very Popular (Usage < 4000, Contract < 1000)
  'm8': { usage: 0.55, contract: 0.135 }, // Sổ ghi điểm
  'm13': { usage: 0.53, contract: 0.13 },  // Sổ bé ngoan
  'm11': { usage: 0.51, contract: 0.11 },  // Sổ chủ nhiệm

  // Academic Records - Popular
  'm6': { usage: 0.47, contract: 0.10 },  // Sổ đăng bộ học sinh
  'm7': { usage: 0.45, contract: 0.095 }, // Sổ đăng bộ giáo viên
  'm10': { usage: 0.43, contract: 0.09 }, // Học bạ số
  'm9': { usage: 0.42, contract: 0.085 }, // Sổ theo dõi & đánh giá học sinh

  // Supporting - Moderately Popular
  'm3': { usage: 0.33, contract: 0.07 },  // Kế hoạch giáo dục
  'm1': { usage: 0.30, contract: 0.06 },  // Thư viện số
  'm2': { usage: 0.27, contract: 0.05 },  // Kho học liệu

  // Niche/New - Less Popular
  'm4': { usage: 0.21, contract: 0.04 },  // LMS (Quản lý khóa học)
  'm5': { usage: 0.18, contract: 0.03 },  // App Học cùng AI
  'm12': { usage: 0.15, contract: 0.02 },  // Sổ sức khỏe mầm non
};


const generateRandomDate = (start: Date, end: Date): Date => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const generateUsers = (count: number): User[] => {
  const users: User[] = [];
  let userIdCounter = 1;

  // Define the required roles as per user request
  const requiredRoles: UserRole[] = ['Hiệu trưởng', 'Học vụ', 'Văn thư', 'NV y tế'];

  // Use a copy of user names to ensure uniqueness for required roles
  const availableNames = [...userNames];
  
  const getUniqueName = (): string => {
      if (availableNames.length === 0) {
          // Fallback if we run out of unique names by cycling through the original list
          return userNames[userIdCounter % userNames.length];
      }
      const nameIndex = Math.floor(Math.random() * availableNames.length);
      const name = availableNames[nameIndex];
      availableNames.splice(nameIndex, 1); // Remove used name to prevent duplicates for key roles
      return name;
  };

  // Create exactly one user for each required role with a unique name
  for (const role of requiredRoles) {
    users.push({
      id: userIdCounter++,
      name: getUniqueName(),
      role: role,
      lastLogin: generateRandomDate(new Date(2023, 10, 1), new Date()),
    });
  }

  // Generate remaining users with other roles (like teachers, students) to meet the total count
  const remainingCount = Math.max(0, count - requiredRoles.length);
  for (let i = 0; i < remainingCount; i++) {
    users.push({
      id: userIdCounter++,
      // For other roles, names can be repeated from the general pool
      name: userNames[Math.floor(Math.random() * userNames.length)],
      role: otherRoles[Math.floor(Math.random() * otherRoles.length)],
      lastLogin: generateRandomDate(new Date(2023, 10, 1), new Date()),
    });
  }
  return users;
};

const generateActivityLog = (count: number, users: User[]): ActivityLogEntry[] => {
    const logs: ActivityLogEntry[] = [];
    for (let i = 1; i <= count; i++) {
        const user = users[Math.floor(Math.random() * users.length)];
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        
        // Select action based on user role
        const roleActions = actionsByRole[user.role] || genericActions;
        const action = roleActions[Math.floor(Math.random() * roleActions.length)];

        logs.push({
            id: i,
            timestamp: generateRandomDate(new Date(2023, 11, 1), new Date()),
            user: user.name,
            userRole: user.role,
            action: action,
            status: status,
            details: status === 'Failed' ? 'Lỗi hệ thống: Không thể kết nối tới CSDL ngành.' : 'Thao tác hoàn thành.'
        });
    }
    return logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

const generateClassesAndAssignments = (users: User[]): { classes: Class[], teachingAssignments: TeachingAssignment[] } => {
    const classes: Class[] = [];
    const teachingAssignments: TeachingAssignment[] = [];
    const teachers = users.filter(u => u.role === 'Giáo viên');
    if (teachers.length === 0) {
        // If no teachers, create a placeholder one for assignment purposes
        const placeholderTeacher = { id: 999, name: 'Cô giáo Tạm', role: 'Giáo viên' as UserRole, lastLogin: new Date() };
        if(!users.find(u => u.role === 'Giáo viên')) {
            users.push(placeholderTeacher);
        }
        teachers.push(placeholderTeacher);
    }

    let classIdCounter = 1;
    let studentIdCounter = 1;
    const grades = [10, 11, 12]; // Assuming THPT for simplicity

    for (const grade of grades) {
        const numClassesInGrade = Math.floor(Math.random() * 3) + 2; // 2-4 classes per grade
        for (let i = 1; i <= numClassesInGrade; i++) {
            const className = `${grade}A${i}`;
            const students = [];
            const numStudents = Math.floor(Math.random() * 10) + 30; // 30-39 students
            for (let j = 1; j <= numStudents; j++) {
                const studentId = (classIdCounter * 100) + j;
                students.push({
                    id: studentId,
                    studentCode: `HS${10000 + studentId}`,
                    name: `Học sinh ${studentId}`,
                });
            }

            const homeroomTeacher = teachers[Math.floor(Math.random() * teachers.length)];
            const newClass: Class = {
                id: classIdCounter,
                name: className,
                grade: grade,
                homeroomTeacher: { id: homeroomTeacher.id, name: homeroomTeacher.name },
                students: students,
            };
            classes.push(newClass);

            // Generate teaching assignments for this class
            const assignedSubjects = new Set<string>();
            const numAssignments = Math.floor(Math.random() * 4) + 5; // 5-8 subjects taught in this class
            for (let k = 0; k < numAssignments; k++) {
                const subject = subjects[Math.floor(Math.random() * subjects.length)];
                if (!assignedSubjects.has(subject)) {
                    assignedSubjects.add(subject);
                    const teacher = teachers[Math.floor(Math.random() * teachers.length)];
                    teachingAssignments.push({
                        teacher: { id: teacher.id, name: teacher.name },
                        subject: subject,
                        class: { id: newClass.id, name: newClass.name },
                    });
                }
            }
            classIdCounter++;
        }
    }
    return { classes, teachingAssignments };
};


let MOCK_SCHOOLS: School[] | null = null;

const generateAllSchools = (): School[] => {
    if (MOCK_SCHOOLS) return MOCK_SCHOOLS;

    const schools: School[] = [];
    const nameCounts = new Map<string, number>();

    for (let i = 1; i <= 7000; i++) {
        const schoolInfo = schoolPrefixes[Math.floor(Math.random() * schoolPrefixes.length)];
        const properName = properNames[Math.floor(Math.random() * properNames.length)];
        const baseSchoolName = `Trường ${schoolInfo.prefix} ${properName}`;

        const count = nameCounts.get(baseSchoolName) || 0;
        const schoolName = count === 0 ? baseSchoolName : `${baseSchoolName} ${count + 1}`;
        nameCounts.set(baseSchoolName, count + 1);
        
        const users = generateUsers(15); // Increased user count to have more teachers
        const principal = users.find(user => user.role === 'Hiệu trưởng');
        const activityLog = generateActivityLog(5, users);
        const dataSyncStatus = syncStatuses[Math.floor(Math.random() * syncStatuses.length)];
        const schoolCode = 79790000 + i;

        const { classes, teachingAssignments } = generateClassesAndAssignments(users);

        const modules: ModuleStatus[] = MODULES.map(m => {
            const popularity = modulePopularity[m.id] || { usage: 0.5, contract: 0.4 }; // Default fallback
            const isUsed = Math.random() < popularity.usage;
            const contractSigned = isUsed && (Math.random() < (popularity.contract / popularity.usage)); 
            return {
                moduleId: m.id,
                isUsed,
                contractSigned
            };
        });
        
        const ssoInitialSyncDate = generateRandomDate(new Date(2024, 4, 1), new Date());

        schools.push({
          id: i,
          name: schoolName,
          address: `Địa chỉ mẫu ${i}, TPHCM`,
          dataSyncStatus: dataSyncStatus,
          lastSync: dataSyncStatus === 'Linked' ? generateRandomDate(new Date(2024, 0, 1), new Date()) : null,
          modules,
          users,
          activityLog,
          classes,
          teachingAssignments,
          schoolCode: schoolCode.toString(),
          establishmentDate: generateRandomDate(new Date(1990, 0, 1), new Date(2020, 0, 1)),
          educationLevel: schoolInfo.level,
          phoneNumber: `028-3${Math.floor(1000000 + Math.random() * 9000000)}`.slice(0, 11),
          email: `vanthu@${schoolName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}.edu.vn`,
          principalName: principal ? principal.name : userNames[i % userNames.length],
          customDomain: `${schoolCode}.aisava.vn`,
          // SSO Fields
          ssoOtp: Math.floor(100000 + Math.random() * 900000).toString(),
          ssoHaskey: [...Array(32)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
          ssoInitialSyncDate: ssoInitialSyncDate,
          ssoLastUpdateDate: generateRandomDate(ssoInitialSyncDate, new Date()),
        });
    }
    MOCK_SCHOOLS = schools;

    // --- Special override for "Trường Liên cấp Bình Minh" as per user request ---
    const binhMinhSchool = MOCK_SCHOOLS.find(s => s.name === 'Trường Liên cấp Bình Minh');
    if (binhMinhSchool) {
        // 1. Set status to "Linked"
        binhMinhSchool.dataSyncStatus = 'Linked';
        
        // 2. Set all modules to used and contracted
        binhMinhSchool.modules = MODULES.map(m => ({
            moduleId: m.id,
            isUsed: true,
            contractSigned: true,
        }));
    }
    // --------------------------------------------------------------------------
    
    return MOCK_SCHOOLS;
}

// Initialize the data on load
generateAllSchools();


export const getSchools = async (params: GetSchoolsParams = {}): Promise<{schools: School[], totalCount: number}> => {
    const { page = 1, limit = 20, query = '', sortBy = 'name', sortOrder = 'asc' } = params;
    
    const allSchools = MOCK_SCHOOLS!;

    // 1. Filter
    const filteredSchools = query
        ? allSchools.filter(s => s.name.toLowerCase().includes(query.toLowerCase()))
        : allSchools;

    // 2. Sort
    const sortedSchools = [...filteredSchools].sort((a, b) => {
        if (sortBy === 'modules') {
            const lengthA = a.modules.filter(m => m.contractSigned).length;
            const lengthB = b.modules.filter(m => m.contractSigned).length;
            if (lengthA < lengthB) return sortOrder === 'asc' ? -1 : 1;
            if (lengthA > lengthB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        }

        const valA = a[sortBy!];
        const valB = b[sortBy!];

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
    });

    // 3. Paginate
    const startIndex = (page - 1) * limit;
    const paginatedSchools = sortedSchools.slice(startIndex, startIndex + limit);
    
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                schools: paginatedSchools,
                totalCount: filteredSchools.length,
            });
        }, 300 + Math.random() * 400); // Simulate network latency
    });
};

export const getDashboardData = async (): Promise<DashboardData> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const allSchools = MOCK_SCHOOLS!;

            // New stats calculation
            const linkedSchoolsList = allSchools.filter(s => s.dataSyncStatus === 'Linked');
            const errorSchoolsList = allSchools.filter(s => s.dataSyncStatus === 'Error');
            
            const errorSchools = errorSchoolsList.length;

            const linkedSuccessWithContact = Math.floor(linkedSchoolsList.length * 0.8);
            const linkedSuccessNoContact = linkedSchoolsList.length - linkedSuccessWithContact;
            
            const grantedAccess = linkedSuccessWithContact;
            const totalSchools = errorSchools + linkedSuccessNoContact + linkedSuccessWithContact;
            const notLinkedSchools = allSchools.length - linkedSchoolsList.length - errorSchoolsList.length;


            // Module adoption (Trial users)
            const moduleAdoptionData = MODULES.map(module => ({
                name: module.name,
                'Số trường sử dụng': allSchools.filter(school => school.modules.find(m => m.moduleId === module.id && m.isUsed)).length
            }));

            // Contracted adoption data (based on actual mock data)
            const contractedAdoptionData = MODULES.map(module => ({
                name: module.name,
                'Số trường sử dụng': allSchools.filter(school => school.modules.find(m => m.moduleId === module.id && m.contractSigned)).length
            }));

            // Recent activities
            const allActivities: RecentActivity[] = allSchools.flatMap(school =>
                school.activityLog.map(log => ({
                    ...log,
                    schoolName: school.name,
                }))
            );
            const recentActivities = allActivities
                .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                .slice(0, 5);

            // Schools needing attention
            const schoolsNeedingAttention = allSchools
                .filter(s => s.dataSyncStatus === 'Error' || s.dataSyncStatus === 'Not Linked')
                .slice(0, 5)
                .map(s => ({ id: s.id, name: s.name, status: s.dataSyncStatus }));

            const dashboardData: DashboardData = {
                stats: { 
                    errorSchools,
                    linkedSuccessNoContact,
                    linkedSuccessWithContact,
                    grantedAccess,
                    totalSchools 
                },
                syncStatusData: [
                    { name: 'Linked', value: linkedSchoolsList.length },
                    { name: 'Not Linked', value: notLinkedSchools },
                    { name: 'Error', value: errorSchools },
                ],
                moduleAdoptionData,
                recentActivities,
                contractedAdoptionData,
                schoolsNeedingAttention,
            };

            resolve(dashboardData);
        }, 800); // Simulate network latency
    });
};


export const getSchoolById = async (id: number): Promise<School | undefined> => {
    const allSchools = MOCK_SCHOOLS!;
    return new Promise(resolve => setTimeout(() => resolve(allSchools.find(s => s.id === id)), 500));
};