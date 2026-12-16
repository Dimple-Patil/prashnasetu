import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Trash2,
  KeyRound,
  Landmark,
  ShieldCheck,
  BookOpenCheck,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  Filter,
} from 'lucide-react';
import { UserProfile, UserRole, ROLE_METADATA } from '../types/auth';
import {
  getSchoolDatabase,
  addFacultyMember,
  removeFacultyMember,
} from '../utils/schoolDatabase';
import { SCHOOL_SUBJECTS } from '../data/schoolCurriculumPresets';

interface PrincipalFacultyManagerProps {
  currentPrincipal: UserProfile;
  onShowToast: (msg: string) => void;
  onFacultyUpdated?: () => void;
}

export const PrincipalFacultyManager: React.FC<PrincipalFacultyManagerProps> = ({
  currentPrincipal,
  onShowToast,
  onFacultyUpdated,
}) => {
  const [db, setDb] = useState(() => getSchoolDatabase());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [filterRole, setFilterRole] = useState<'all' | UserRole>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // New faculty form state
  const [name, setName] = useState('');
  const [nativeName, setNativeName] = useState('');
  const [role, setRole] = useState<'vice_principal' | 'hod' | 'teacher'>('teacher');
  const [department, setDepartment] = useState('Marathi');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('school2026');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');

  const refreshRoster = () => {
    const updatedDb = getSchoolDatabase();
    setDb(updatedDb);
    if (onFacultyUpdated) onFacultyUpdated();
  };

  const handleOpenAddModal = (presetRole: 'vice_principal' | 'hod' | 'teacher' = 'teacher') => {
    setRole(presetRole);
    setName('');
    setNativeName('');
    setEmail('');
    setPassword('school2026');
    setPhone('');
    setErrorMessage(null);

    if (presetRole === 'vice_principal') {
      setDepartment('Academic Supervision');
      setDesignation('Vice Principal (Academics & Examination Controller)');
    } else if (presetRole === 'hod') {
      setDepartment('Marathi');
      setDesignation('Head of Department - Marathi & Indian Languages');
    } else {
      setDepartment('Mathematics');
      setDesignation('Subject Teacher - Mathematics');
    }

    setIsAddModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim() || !email.trim()) {
      setErrorMessage('Name and Login Email are required.');
      return;
    }

    try {
      const result = addFacultyMember({
        name,
        nativeName,
        role,
        department,
        email,
        password,
        designation,
        phone,
      });

      if (result.success) {
        onShowToast(`✅ Added ${result.user.name} (${ROLE_METADATA[result.user.role].title}) to school roster!`);
        refreshRoster();
        setIsAddModalOpen(false);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to add faculty member.');
    }
  };

  const handleDelete = (id: string, userName: string) => {
    if (confirm(`Are you sure you want to remove "${userName}" from the faculty roster?`)) {
      try {
        removeFacultyMember(id);
        onShowToast(`Removed ${userName} from school roster.`);
        refreshRoster();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const filteredUsers = db.users.filter((u) => {
    if (filterRole !== 'all' && u.role !== filterRole) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department && u.department.toLowerCase().includes(q)) ||
        (u.staffCode && u.staffCode.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6">
      {/* Top Banner with Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-800 border border-amber-400/30 flex items-center justify-center font-bold">
              <Users className="w-4 h-4 text-amber-700" />
            </div>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-slate-900">
              Principal&apos;s Faculty Administration &amp; Roster
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              Principal Authority
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            As School Principal, you can onboard Vice Principals, HODs, and Teachers. All added staff members can immediately log in with their assigned Login IDs.
          </p>
        </div>

        {/* Add Faculty CTA Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleOpenAddModal('vice_principal')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-50 text-sky-900 hover:bg-sky-100 border border-sky-300 transition flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-sky-700" />
            <span>+ Add Vice Principal</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAddModal('hod')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-50 text-purple-900 hover:bg-purple-100 border border-purple-300 transition flex items-center gap-1.5"
          >
            <BookOpenCheck className="w-3.5 h-3.5 text-purple-700" />
            <span>+ Add HOD</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAddModal('teacher')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-sm flex items-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5 text-slate-950" />
            <span>+ Add Teacher</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-stone-50 p-3 rounded-2xl border border-stone-200">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-stone-400" />
          <span className="text-xs font-bold text-stone-600">Filter Role:</span>
          <div className="flex items-center gap-1 overflow-x-auto">
            {(['all', 'principal', 'vice_principal', 'hod', 'teacher'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setFilterRole(r)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition shrink-0 ${
                  filterRole === r
                    ? 'bg-slate-900 text-white shadow-xs font-bold'
                    : 'bg-white text-stone-600 hover:bg-stone-200/70 border border-stone-200'
                }`}
              >
                {r === 'all' ? 'All Roles' : r.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search faculty name, ID, or subject..."
            className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Faculty Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-100 text-stone-700 font-bold uppercase text-[10px] tracking-wider border-b border-stone-200">
            <tr>
              <th className="py-3 px-4">Faculty Member</th>
              <th className="py-3 px-4">Institutional Role</th>
              <th className="py-3 px-4">Department / Subject</th>
              <th className="py-3 px-4">Login ID / Email</th>
              <th className="py-3 px-4">Password</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredUsers.map((user) => {
              const meta = ROLE_METADATA[user.role];
              const isPrincipal = user.role === 'principal';
              return (
                <tr key={user.id} className="hover:bg-amber-50/30 transition">
                  {/* Name and avatar */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${meta.badgeBg} ${meta.badgeText}`}
                      >
                        {user.avatarInitials}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{user.name}</span>
                          {isPrincipal && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold border border-amber-300">
                              You
                            </span>
                          )}
                        </div>
                        {user.nativeName && (
                          <div className="text-[11px] text-stone-500">{user.nativeName}</div>
                        )}
                        <div className="text-[10px] text-stone-400 font-mono mt-0.5">
                          ID: {user.staffCode || user.id}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Role Badge */}
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                    >
                      {meta.title}
                    </span>
                    <div className="text-[10px] text-stone-500 mt-0.5">{meta.marathiTitle}</div>
                  </td>

                  {/* Department */}
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-800">
                      {user.department || 'General'}
                    </div>
                    <div className="text-[10px] text-stone-500">{user.designation}</div>
                  </td>

                  {/* Login ID */}
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-800">
                    {user.email}
                  </td>

                  {/* Password */}
                  <td className="py-3 px-4 font-mono text-[11px] text-stone-600">
                    <span className="bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                      {user.password || '••••••'}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    {!isPrincipal ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(user.id, user.name)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        title="Remove faculty member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-[10px] text-stone-400 font-medium">Primary Head</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Faculty Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-lg overflow-hidden flex flex-col">
            <div className="bg-gradient-to-r from-stone-900 via-slate-900 to-amber-950 px-6 py-4 text-white flex items-center justify-between border-b border-amber-500/20">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-400" />
                <h3 className="font-serif font-bold text-base text-amber-200">
                  Add Faculty to {db.institution.schoolName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-stone-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMessage && (
              <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Role *</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('vice_principal');
                      setDesignation('Vice Principal (Academics)');
                    }}
                    className={`py-2 px-2 rounded-xl border text-center font-bold transition ${
                      role === 'vice_principal'
                        ? 'border-sky-600 bg-sky-50 text-sky-900'
                        : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    Vice Principal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('hod');
                      setDesignation('Head of Department');
                    }}
                    className={`py-2 px-2 rounded-xl border text-center font-bold transition ${
                      role === 'hod'
                        ? 'border-purple-600 bg-purple-50 text-purple-900'
                        : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    HOD
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('teacher');
                      setDesignation('Subject Teacher');
                    }}
                    className={`py-2 px-2 rounded-xl border text-center font-bold transition ${
                      role === 'teacher'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    Teacher
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter faculty full name"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Native Name (Optional)</label>
                  <input
                    type="text"
                    value={nativeName}
                    onChange={(e) => setNativeName(e.target.value)}
                    placeholder="e.g. Marathi / Hindi script"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department / Subject *</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                  >
                    {SCHOOL_SUBJECTS.map((sub) => (
                      <option key={sub.id} value={sub.name.split(' ')[0]}>
                        {sub.name}
                      </option>
                    ))}
                    <option value="Academic Supervision">Academic Supervision (VP)</option>
                    <option value="Examinations">Examinations Committee</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Senior Faculty, Subject Head"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Login ID / Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. faculty.name@school.edu.in"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Initial Password *</label>
                  <input
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter login password"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-sm"
                >
                  Save to School Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
