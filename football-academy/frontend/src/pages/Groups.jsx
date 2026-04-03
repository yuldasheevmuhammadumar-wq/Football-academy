import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Folder, Plus, Search, Users, UserPlus, UserMinus } from 'lucide-react';
import { getGroups, createGroup, updateGroup, deleteGroup, getStudents, updateStudent } from '../services/api';

const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [editingGroup, setEditingGroup] = useState(null);
  const [formData, setFormData] = useState({ name: '' });
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [assignSearchTerm, setAssignSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [groupsRes, studentsRes] = await Promise.all([
        getGroups(),
        getStudents()
      ]);
      setGroups(groupsRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      console.error('Xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStudentCount = (groupId) => {
    return students.filter(s => {
      const studentGroupId = s.group?._id || s.group;
      return String(studentGroupId) === String(groupId);
    }).length;
  };

  const getGroupStudents = (groupId) => {
    return students.filter(s => {
      const studentGroupId = s.group?._id || s.group;
      return String(studentGroupId) === String(groupId);
    });
  };

  const getAvailableStudents = (groupId) => {
    const groupStudentIds = getGroupStudents(groupId).map(s => s._id);
    return students.filter(s => !groupStudentIds.includes(s._id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGroup) {
        await updateGroup(editingGroup._id, formData);
      } else {
        await createGroup(formData);
      }
      setShowModal(false);
      setEditingGroup(null);
      setFormData({ name: '' });
      fetchData();
    } catch (error) {
      console.error('Xatolik:', error);
    }
  };

  const handleEdit = (group) => {
    setEditingGroup(group);
    setFormData({ name: group.name });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Haqiqatan ham guruhni o\'chirmoqchimisiz?')) {
      try {
        await deleteGroup(id);
        fetchData();
      } catch (error) {
        console.error('Xatolik:', error);
      }
    }
  };

  const openAssignModal = (group) => {
    setSelectedGroup(group);
    const groupStudents = getGroupStudents(group._id).map(s => s._id);
    setSelectedStudents(groupStudents);
    setAssignSearchTerm('');
    setShowAssignModal(true);
  };

  // Assign modalda qidirish
  const getFilteredGroupStudents = (groupId) => {
    const filtered = getGroupStudents(groupId).filter(s => 
      s.name.toLowerCase().includes(assignSearchTerm.toLowerCase()) ||
      (s.phone && s.phone.includes(assignSearchTerm))
    );
    return filtered;
  };

  const getFilteredAvailableStudents = (groupId) => {
    const filtered = getAvailableStudents(groupId).filter(s => 
      s.name.toLowerCase().includes(assignSearchTerm.toLowerCase()) ||
      (s.phone && s.phone.includes(assignSearchTerm))
    );
    return filtered;
  };

  // Sana formatlash
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const handleAssignStudents = async () => {
    try {
      // Hamma o'quvchilarni guruhdan chiqaramiz
      const currentGroupStudents = getGroupStudents(selectedGroup._id);
      for (const student of currentGroupStudents) {
        if (!selectedStudents.includes(student._id)) {
          await updateStudent(student._id, { group: null });
        }
      }
      
      // Tanlangan o'quvchilarni guruhga qo'shamiz
      for (const studentId of selectedStudents) {
        await updateStudent(studentId, { group: selectedGroup._id });
      }
      
      setShowAssignModal(false);
      fetchData();
    } catch (error) {
      console.error('Xatolik:', error);
    }
  };

  const toggleStudent = (studentId) => {
    setSelectedStudents(prev => 
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30">
            <Folder className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Guruhlar</h1>
            <p className="text-gray-500 font-medium">{groups.length} ta guruh</p>
          </div>
        </div>
        <button
          onClick={() => {
            setEditingGroup(null);
            setFormData({ name: '' });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-5 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/30 hover:shadow-green-500/40"
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">Yangi guruh</span>
        </button>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Guruh nomi bilan qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm text-gray-700 placeholder-gray-400"
          />
        </div>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredGroups.map((group) => (
          <div
            key={group._id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl hover:border-green-200 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div 
                className="flex items-center gap-4 flex-1 cursor-pointer"
                onClick={() => navigate(`/groups/${encodeURIComponent(group.name)}`)}
              >
                <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20 group-hover:scale-110 transition-transform">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-xl">{group.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    <span className="bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 px-3 py-1 rounded-full font-semibold border border-green-200">
                      {getStudentCount(group._id)} ta o'quvchi
                    </span>
                  </p>
                </div>
              </div>
              
              <div className="flex gap-1">
                <button
                  onClick={() => handleEdit(group)}
                  className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200"
                  title="Tahrirlash"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  onClick={() => handleDelete(group._id)}
                  className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
                  title="O'chirish"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
            
            {/* O'quvchilarni boshqarish tugmalari */}
            <div className="flex gap-2 mt-5">
              <button
                onClick={() => openAssignModal(group)}
                className="flex-1 py-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-xl hover:from-blue-100 hover:to-indigo-100 transition-all flex items-center justify-center gap-2 text-sm font-semibold border border-blue-200"
              >
                <UserPlus className="w-4 h-4" />
                <span>O'quvchi qo'shish</span>
              </button>
              <button
                onClick={() => navigate(`/groups/${encodeURIComponent(group.name)}`)}
                className="flex-1 py-2.5 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-xl hover:from-green-100 hover:to-emerald-100 transition-all flex items-center justify-center gap-2 text-sm font-semibold border border-green-200"
              >
                <Users className="w-4 h-4" />
                <span>Davomat</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredGroups.length === 0 && (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Folder className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-xl text-gray-500 font-medium">Guruhlar topilmadi</p>
          <p className="text-gray-400 mt-1">Yangi guruh qo'shing</p>
        </div>
      )}

      {/* Yangi guruh qo'shish/tahrirlash modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl transform transition-all">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingGroup ? 'Guruhni tahrirlash' : 'Yangi guruh'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Guruh nomi</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Masalan: U-10, U-12, Fullstack"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 font-semibold text-gray-600 transition-all"
                >
                  Bekor
                </button>
                <button
                  type="submit"
                  className="flex-1 px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 font-semibold shadow-lg shadow-green-500/30 transition-all"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* O'quvchi biriktirish modal */}
      {showAssignModal && selectedGroup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md mx-4 max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  {selectedGroup.name}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {selectedStudents.length} ta o'quvchi tanlangan
                </p>
              </div>
              <button
                onClick={() => setShowAssignModal(false)}
                className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>
            
            {/* Search in modal */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Ism yoki telefon bilan qidirish..."
                  value={assignSearchTerm}
                  onChange={(e) => setAssignSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white text-sm"
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto border border-gray-200 rounded-2xl p-2 max-h-[350px]">
              {getFilteredAvailableStudents(selectedGroup._id).length === 0 && getFilteredGroupStudents(selectedGroup._id).length === 0 ? (
                <p className="text-center py-8 text-gray-400">O'quvchilar topilmadi</p>
              ) : (
                <>
                  {/* Guruhdagi o'quvchilar */}
                  {getFilteredGroupStudents(selectedGroup._id).map(student => (
                    <label 
                      key={student._id} 
                      className="flex items-center gap-3 p-3 hover:bg-green-50 rounded-xl cursor-pointer transition"
                    >
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student._id)}
                        onChange={() => toggleStudent(student._id)}
                        className="w-5 h-5 text-green-600 rounded-lg"
                      />
                      <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow">
                        {student.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.age} yosh {student.phone && `• ${student.phone.replace('+996 ', '')}`}</p>
                      </div>
                    </label>
                  ))}
                  
                  {/* Guruhsiz o'quvchilar */}
                  {getFilteredAvailableStudents(selectedGroup._id).map(student => (
                    <label 
                      key={student._id} 
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition"
                    >
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student._id)}
                        onChange={() => toggleStudent(student._id)}
                        className="w-5 h-5 text-green-600 rounded-lg"
                      />
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow">
                        {student.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.age} yosh {student.phone && `• ${student.phone.replace('+996 ', '')}`}</p>
                      </div>
                    </label>
                  ))}
                </>
              )}
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="flex-1 px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 font-semibold text-gray-600 transition-all"
              >
                Bekor
              </button>
              <button
                type="button"
                onClick={handleAssignStudents}
                className="flex-1 px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 font-semibold shadow-lg shadow-green-500/30 transition-all"
              >
                Saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;
