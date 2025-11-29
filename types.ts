import React from 'react';

export type DataSyncStatus = 'Linked' | 'Not Linked' | 'Error';
export type UserRole = 'Hiệu trưởng' | 'Admin' | 'Giáo viên' | 'Phụ huynh' | 'Học sinh' | 'Học vụ' | 'Văn thư' | 'NV y tế';
export type ActivityStatus = 'Success' | 'Failed' | 'In Progress';
export type SortOrder = 'asc' | 'desc';
export type EducationLevel = 'Mầm non' | 'Tiểu học' | 'THCS' | 'THPT' | 'Liên cấp';


export interface Module {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface User {
  id: number;
  name: string;
  role: UserRole;
  lastLogin: Date;
}

export interface ActivityLogEntry {
  id: number;
  timestamp: Date;
  user: string;
  userRole: UserRole;
  action: string;
  status: ActivityStatus;
  details: string;
}

export interface ModuleStatus {
  moduleId: string;
  isUsed: boolean;
  contractSigned: boolean;
}

// --- New types for Class and Staff assignment ---
export interface Student {
  id: number;
  studentCode: string;
  name: string;
}

export interface Class {
  id: number;
  name: string;
  grade: number;
  homeroomTeacher: { id: number; name: string } | null;
  students: Student[];
}

export interface TeachingAssignment {
  teacher: { id: number; name: string };
  subject: string;
  class: { id: number; name: string };
}


export interface School {
  id: number;
  name: string;
  address: string;
  dataSyncStatus: DataSyncStatus;
  lastSync: Date | null;
  modules: ModuleStatus[];
  users: User[];
  activityLog: ActivityLogEntry[];
  // New fields for detailed info
  schoolCode: string;
  establishmentDate: Date;
  educationLevel: EducationLevel;
  phoneNumber: string;
  email: string;
  principalName: string;
  customDomain: string;
  // SSO fields
  ssoOtp: string;
  ssoHaskey: string;
  ssoInitialSyncDate: Date;
  ssoLastUpdateDate: Date;
  // New fields for assignment checking
  classes: Class[];
  teachingAssignments: TeachingAssignment[];
}

export interface GetSchoolsParams {
    page?: number;
    limit?: number;
    query?: string;
    sortBy?: keyof School;
    sortOrder?: SortOrder;
}

// --- New types for the enhanced dashboard ---

export interface RecentActivity extends ActivityLogEntry {
  schoolName: string;
}

export interface SchoolNeedingAttention {
  id: number;
  name: string;
  status: DataSyncStatus;
}

export interface DashboardData {
  stats: {
    errorSchools: number;
    linkedSuccessNoContact: number;
    linkedSuccessWithContact: number;
    grantedAccess: number;
    totalSchools: number;
  };
  syncStatusData: { name: DataSyncStatus; value: number }[];
  moduleAdoptionData: { name: string; 'Số trường sử dụng': number }[];
  recentActivities: RecentActivity[];
  schoolsNeedingAttention: SchoolNeedingAttention[];
  contractedAdoptionData: { name: string; 'Số trường sử dụng': number }[];
}