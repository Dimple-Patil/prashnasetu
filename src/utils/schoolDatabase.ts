import { SchoolDatabaseSchema, UserProfile, SchoolInstitution, UserRole } from '../types/auth';
import { PaperPattern, SubjectPaperPattern } from '../types/exam';

export const SCHOOL_DB_STORAGE_KEY = 'prashnasetu_school_db_v1';
export const CURRENT_USER_STORAGE_KEY = 'prashnasetu_current_auth_user';

export const CLEAN_EMPTY_INSTITUTION: SchoolInstitution = {
  id: '',
  schoolName: '',
  board: 'Maharashtra State SSC',
  udiseCode: '',
  address: '',
  principalName: '',
  principalEmail: '',
  createdAt: '',
};

/**
 * Checks whether an account is dummy/demo seed data that should be deleted
 */
export function isDummyUser(user: { id?: string; email?: string }): boolean {
  if (!user) return false;
  const email = (user.email || '').toLowerCase();
  const id = user.id || '';
  return (
    id.startsWith('user-principal-01') ||
    id.startsWith('user-vp-01') ||
    id.startsWith('user-hod-') ||
    id.startsWith('user-teacher-') ||
    email.endsWith('@adarshvidyalaya.edu.in') ||
    email.endsWith('@kvsdelhi.gov.in') ||
    email.endsWith('@saraswatihighschool.ac.in') ||
    email.endsWith('@modernenglish.edu.in') ||
    email.endsWith('@stxaviers.org')
  );
}

/**
 * Initializes and retrieves the School Database from localStorage.
 * Automatically purges any pre-existing dummy users so only the real Principal and
 * added faculty exist.
 */
export function getSchoolDatabase(): SchoolDatabaseSchema {
  if (typeof window === 'undefined') {
    return {
      version: '1.0.0',
      storageEngine: 'HTML5_LocalStorage',
      lastUpdated: new Date().toISOString(),
      institution: CLEAN_EMPTY_INSTITUTION,
      users: [],
      subjectPatterns: [],
    };
  }

  try {
    const raw = localStorage.getItem(SCHOOL_DB_STORAGE_KEY);
    if (raw) {
      const parsed: SchoolDatabaseSchema = JSON.parse(raw);
      if (parsed.users && Array.isArray(parsed.users)) {
        // Filter out any dummy accounts
        const realUsers = parsed.users.filter((u) => !isDummyUser(u));

        // If dummy users were removed, persist the clean array
        if (realUsers.length !== parsed.users.length) {
          parsed.users = realUsers;
          if (parsed.institution && parsed.institution.id === 'inst-adarsh-pune-001') {
            const principal = realUsers.find((u) => u.role === 'principal');
            if (principal) {
              parsed.institution.schoolName = principal.schoolName;
              parsed.institution.principalName = principal.name;
              parsed.institution.principalEmail = principal.email;
            } else {
              parsed.institution = CLEAN_EMPTY_INSTITUTION;
            }
          }
          saveSchoolDatabase(parsed);
        }

        if (!Array.isArray(parsed.subjectPatterns)) {
          parsed.subjectPatterns = [];
        }

        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading school database from localStorage:', err);
  }

  // Start with completely clear database
  const cleanDb: SchoolDatabaseSchema = {
    version: '1.0.0',
    storageEngine: 'HTML5_LocalStorage',
    lastUpdated: new Date().toISOString(),
    institution: CLEAN_EMPTY_INSTITUTION,
    users: [],
    subjectPatterns: [],
  };

  saveSchoolDatabase(cleanDb);
  return cleanDb;
}

/**
 * Persists the school database schema to localStorage
 */
export function saveSchoolDatabase(db: SchoolDatabaseSchema): void {
  if (typeof window === 'undefined') return;
  try {
    db.lastUpdated = new Date().toISOString();
    localStorage.setItem(SCHOOL_DB_STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to persist school database to localStorage:', err);
  }
}

/**
 * Retrieves the currently logged in user profile.
 * Clears session if user was a deleted dummy account.
 */
export function getCurrentAuthUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (raw) {
      const user: UserProfile = JSON.parse(raw);
      if (isDummyUser(user)) {
        localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
        return null;
      }
      return user;
    }
  } catch (err) {
    console.error('Error reading current auth user:', err);
  }
  return null;
}

/**
 * Sets the active authenticated user
 */
export function setCurrentAuthUser(user: UserProfile | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (user && !isDummyUser(user)) {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    }
  } catch (err) {
    console.error('Error setting current auth user:', err);
  }
}

/**
 * Authenticates user by Email/Login ID and password
 */
export function authenticateUser(loginId: string, passwordAttempt: string): { success: boolean; user?: UserProfile; message?: string } {
  const db = getSchoolDatabase();
  const trimmedId = loginId.trim().toLowerCase();

  const user = db.users.find(
    (u) =>
      u.email.toLowerCase() === trimmedId ||
      (u.staffCode && u.staffCode.toLowerCase() === trimmedId)
  );

  if (!user) {
    if (db.users.length === 0) {
      return {
        success: false,
        message: 'No school faculty registered yet. Please click "Sign Up as Principal" to register your school first.',
      };
    }
    return {
      success: false,
      message: `No faculty account found matching "${loginId}". Please check your Login ID or ask your Principal to add you.`,
    };
  }

  // Check password if set
  if (user.password && user.password !== passwordAttempt.trim()) {
    return {
      success: false,
      message: 'Incorrect password for this account.',
    };
  }

  setCurrentAuthUser(user);
  return { success: true, user };
}

/**
 * Registers a new School and Principal (Sign Up workflow).
 * Clears out any prior dummy data and establishes the new school roster with ONLY this Principal.
 */
export function registerPrincipalAndSchool(data: {
  schoolName: string;
  board: 'Maharashtra State SSC' | 'CBSE' | 'ICSE' | 'State Board';
  udiseCode: string;
  principalName: string;
  principalNativeName?: string;
  email: string;
  password: string;
  address?: string;
}): { success: boolean; user: UserProfile } {
  const db = getSchoolDatabase();

  const initials = data.principalName
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'PR';

  const newPrincipal: UserProfile = {
    id: `principal-${Date.now()}`,
    role: 'principal',
    name: data.principalName.trim(),
    nativeName: data.principalNativeName?.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password.trim(),
    schoolName: data.schoolName.trim(),
    designation: 'Principal & Head of School',
    department: 'Administration & Governance',
    board: data.board,
    avatarInitials: initials,
    staffCode: `PRIN-${Math.floor(100 + Math.random() * 900)}`,
    createdAt: new Date().toISOString(),
  };

  const newInstitution: SchoolInstitution = {
    id: `inst-${Date.now()}`,
    schoolName: data.schoolName.trim(),
    board: data.board,
    udiseCode: data.udiseCode.trim() || '27250000000',
    address: data.address?.trim() || 'Maharashtra, India',
    principalName: data.principalName.trim(),
    principalEmail: data.email.trim().toLowerCase(),
    createdAt: new Date().toISOString(),
  };

  // Completely clean slate: Institution is set, and roster has ONLY the real Principal
  db.institution = newInstitution;
  db.users = [newPrincipal];
  db.subjectPatterns = [];

  saveSchoolDatabase(db);
  setCurrentAuthUser(newPrincipal);

  return { success: true, user: newPrincipal };
}

/**
 * Allows the Principal to add a Vice Principal, HOD, or Teacher.
 */
export function addFacultyMember(data: {
  name: string;
  nativeName?: string;
  role: 'vice_principal' | 'hod' | 'teacher';
  department: string;
  email: string;
  password?: string;
  designation?: string;
  phone?: string;
}): { success: boolean; user: UserProfile } {
  const db = getSchoolDatabase();

  // Check if email already exists
  const existing = db.users.find((u) => u.email.toLowerCase() === data.email.trim().toLowerCase());
  if (existing) {
    throw new Error(`A faculty member with Login ID "${data.email}" is already registered.`);
  }

  const initials = data.name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'FC';

  let codePrefix = 'TCH';
  if (data.role === 'vice_principal') codePrefix = 'VP';
  else if (data.role === 'hod') codePrefix = 'HOD';

  const newUser: UserProfile = {
    id: `faculty-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    role: data.role,
    name: data.name.trim(),
    nativeName: data.nativeName?.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password?.trim() || 'school2026',
    schoolName: db.institution.schoolName || 'Your School',
    designation:
      data.designation?.trim() ||
      (data.role === 'vice_principal'
        ? 'Vice Principal (Academics)'
        : data.role === 'hod'
        ? `HOD - ${data.department}`
        : `Faculty - ${data.department}`),
    department: data.department,
    board: db.institution.board || 'Maharashtra State SSC',
    avatarInitials: initials,
    staffCode: `${codePrefix}-${Math.floor(100 + Math.random() * 900)}`,
    phone: data.phone?.trim(),
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveSchoolDatabase(db);

  return { success: true, user: newUser };
}

/**
 * Removes a faculty member by ID (Principal only)
 */
export function removeFacultyMember(id: string): { success: boolean } {
  const db = getSchoolDatabase();
  const target = db.users.find((u) => u.id === id);
  if (target?.role === 'principal') {
    throw new Error('The School Principal cannot be deleted from the school roster.');
  }

  db.users = db.users.filter((u) => u.id !== id);
  saveSchoolDatabase(db);
  return { success: true };
}

/**
 * Clears all data completely from the database and session
 */
export function clearAllDatabaseData(): SchoolDatabaseSchema {
  const cleanDb: SchoolDatabaseSchema = {
    version: '1.0.0',
    storageEngine: 'HTML5_LocalStorage',
    lastUpdated: new Date().toISOString(),
    institution: CLEAN_EMPTY_INSTITUTION,
    users: [],
    subjectPatterns: [],
  };
  saveSchoolDatabase(cleanDb);
  setCurrentAuthUser(null);
  return cleanDb;
}

export const resetDatabaseToDefaults = clearAllDatabaseData;

/**
 * Returns database summary statistics for UI inspection
 */
export function getDatabaseMetadata() {
  const db = getSchoolDatabase();
  const rawJson = typeof window !== 'undefined' ? localStorage.getItem(SCHOOL_DB_STORAGE_KEY) || '' : '';
  const byteSize = new Blob([rawJson]).size;

  const roleCounts: Record<UserRole, number> = {
    principal: 0,
    vice_principal: 0,
    hod: 0,
    teacher: 0,
  };

  db.users.forEach((u) => {
    if (roleCounts[u.role] !== undefined) {
      roleCounts[u.role] += 1;
    }
  });

  return {
    storageKey: SCHOOL_DB_STORAGE_KEY,
    storageType: 'Client-Side HTML5 LocalStorage (Browser Persistent Sandboxed Store)',
    byteSize,
    sizeKb: (byteSize / 1024).toFixed(2),
    totalUsers: db.users.length,
    roleCounts,
    schoolName: db.institution.schoolName || 'No School Registered Yet',
    board: db.institution.board,
    lastUpdated: db.lastUpdated,
  };
}

/**
 * Normalizes any subject label, native name, or department string into a canonical key
 * so Principal/VP-assigned patterns reliably match subject-assigned teachers.
 */
export function normalizeSubjectKey(subjectName: string): string {
  const lower = (subjectName || '').trim().toLowerCase();
  if (!lower) return 'general';

  if (lower.includes('marathi') || lower.includes('मराठी') || lower.includes('kumarbharati') || lower.includes('aksharbharati')) {
    return 'marathi';
  }
  if (lower.includes('hindi') || lower.includes('हिंदी') || lower.includes('लोकभारती') || lower.includes('स्पर्श') || lower.includes('क्षितिज')) {
    return 'hindi';
  }
  if (lower.includes('english') || lower.includes('first flight') || lower.includes('literature')) {
    return 'english';
  }
  if (lower.includes('math') || lower.includes('algebra') || lower.includes('geometry') || lower.includes('calculus') || lower.includes('गणित')) {
    return 'mathematics';
  }
  if (lower.includes('computer') || lower.includes('ict') || lower.includes('informatics') || lower.includes('coding') || lower.includes('python')) {
    return 'computer_science';
  }
  if (lower.includes('social') || lower.includes('history') || lower.includes('civics') || lower.includes('geography') || lower.includes('economics')) {
    return 'social_science';
  }
  if (lower.includes('science') || lower.includes('physics') || lower.includes('chemistry') || lower.includes('biology') || lower.includes('विज्ञान')) {
    return 'science';
  }
  if (lower.includes('sanskrit') || lower.includes('संस्कृत') || lower.includes('aamod')) {
    return 'sanskrit';
  }

  return lower.replace(/[^a-z0-9\u0900-\u097f]+/g, '_').replace(/^_|_$/g, '') || 'general';
}

/**
 * Pure helper to find a matching official SubjectPaperPattern from a list
 */
export function findOfficialPatternInList(
  subjectName: string,
  patterns: SubjectPaperPattern[]
): SubjectPaperPattern | null {
  if (!subjectName || !Array.isArray(patterns) || patterns.length === 0) return null;
  const targetKey = normalizeSubjectKey(subjectName);
  return (
    patterns.find(
      (p) =>
        p.subjectKey === targetKey ||
        normalizeSubjectKey(p.subjectName) === targetKey
    ) || null
  );
}

/**
 * Retrieves all official institutional paper patterns defined by Principal / Vice Principal
 */
export function getSubjectPatterns(): SubjectPaperPattern[] {
  const db = getSchoolDatabase();
  return Array.isArray(db.subjectPatterns) ? db.subjectPatterns : [];
}

/**
 * Retrieves the official paper pattern for a given subject/department name
 */
export function getSubjectPatternForSubject(subjectName: string): SubjectPaperPattern | null {
  const patterns = getSubjectPatterns();
  return findOfficialPatternInList(subjectName, patterns);
}

/**
 * Creates or updates an official subject paper pattern.
 * Strictly restricted to Principal and Vice Principal roles.
 */
export function saveSubjectPattern(params: {
  subjectName: string;
  grade?: string;
  pattern: PaperPattern;
  notes?: string;
  sourceFileName?: string;
  sourceFileType?: string;
  actor: Pick<UserProfile, 'role' | 'name'>;
}): SubjectPaperPattern {
  if (params.actor.role !== 'principal' && params.actor.role !== 'vice_principal') {
    throw new Error('Only the Principal or Vice Principal can define official subject paper patterns.');
  }

  const subjectKey = normalizeSubjectKey(params.subjectName);
  const db = getSchoolDatabase();
  const existingList = Array.isArray(db.subjectPatterns) ? [...db.subjectPatterns] : [];
  const existingIdx = existingList.findIndex((p) => p.subjectKey === subjectKey);

  const savedEntry: SubjectPaperPattern = {
    id: existingIdx >= 0 ? existingList[existingIdx].id : `subpat-${subjectKey}-${Date.now()}`,
    subjectKey,
    subjectName: params.subjectName.trim(),
    grade: params.grade?.trim() || 'All Grades',
    pattern: {
      ...params.pattern,
      id: params.pattern.id || `pat-${subjectKey}-${Date.now()}`,
    },
    createdByRole: params.actor.role,
    createdByName: params.actor.name,
    updatedAt: new Date().toISOString(),
    notes: params.notes?.trim() || undefined,
    sourceFileName: params.sourceFileName?.trim() || undefined,
    sourceFileType: params.sourceFileType?.trim() || undefined,
  };

  if (existingIdx >= 0) {
    existingList[existingIdx] = savedEntry;
  } else {
    existingList.push(savedEntry);
  }

  db.subjectPatterns = existingList;
  saveSchoolDatabase(db);
  return savedEntry;
}

/**
 * Removes an official subject paper pattern (Principal or Vice Principal only)
 */
export function deleteSubjectPattern(
  patternId: string,
  actor: Pick<UserProfile, 'role' | 'name'>
): SubjectPaperPattern[] {
  if (actor.role !== 'principal' && actor.role !== 'vice_principal') {
    throw new Error('Only the Principal or Vice Principal can remove official subject paper patterns.');
  }

  const db = getSchoolDatabase();
  const updated = (db.subjectPatterns || []).filter((p) => p.id !== patternId);
  db.subjectPatterns = updated;
  saveSchoolDatabase(db);
  return updated;
}
