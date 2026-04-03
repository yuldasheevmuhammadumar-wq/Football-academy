import { useState, useEffect } from 'react';
import { CheckCircle, Calendar } from 'lucide-react';
import { getStudents, getGroups, getAttendance, getAttendanceByGroup, markAttendance } from '../services/api';
import AttendanceRow from '../components/AttendanceRow';

const Attendance = () => {
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate, selectedGroup]);

  const fetchData = async () => {
    try {
      const [studentsRes, groupsRes] = await Promise.all([
        getStudents(),
        getGroups()
      ]);
      setStudents(studentsRes.data);
      setGroups(groupsRes.data);
    } catch (error) {
      console.error('Xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    try {
      let response;
      if (selectedGroup) {
        response = await getAttendanceByGroup(selectedGroup, selectedDate);
      } else {
        response = await getAttendance(selectedDate);
      }
      
      console.log('Attendance data:', response.data);
      
      const data = response.data;
      if (!Array.isArray(data)) {
        console.error('Not an array:', data);
        setAttendance({});
        return;
      }
      
      const attendanceMap = {};
      data.forEach(record => {
        // studentId object yoki string bolishi mumkin
        const studentId = record.studentId?._id || record.studentId;
        attendanceMap[String(studentId)] = record;
      });
      setAttendance(attendanceMap);
    } catch (error) {
      console.error('Xatolik fetchAttendance:', error);
      console.error('Response:', error.response?.data);
      setAttendance({});
    }
  };

  const handleMark = async (studentId, present) => {
    try {
      // studentId ni string ga aylantirish
      const studentIdStr = String(studentId);
      await markAttendance({
        studentId: studentIdStr,
        date: selectedDate,
        present
      });
      fetchAttendance();
    } catch (error) {
      console.error('Xatolik:', error);
    }
  };

  const filteredStudents = selectedGroup
    ? students.filter(s => {
        const studentGroupId = s.group?._id || s.group;
        return String(studentGroupId) === String(selectedGroup);
      })
    : students;

  const presentCount = Object.values(attendance).filter(a => a.present).length;
  // To'g'ri hisoblash: jami o'quvchilar - kelganlar
  const absentCount = filteredStudents.length - presentCount;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <CheckCircle className="w-8 h-8 text-purple-600" />
          <h1 className="text-2xl font-bold text-gray-800">Davomat</h1>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">Barcha guruhlar</option>
            {groups.map((group) => (
              <option key={group._id} value={group._id}>{group.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="text-2xl font-bold text-green-600">{presentCount}</div>
          <div className="text-sm text-green-700">Keldi</div>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <div className="text-2xl font-bold text-red-600">{absentCount}</div>
          <div className="text-sm text-red-700">Kelmadi</div>
        </div>
      </div>

      {/* Students List */}
      <div className="space-y-3">
        {filteredStudents.map((student) => (
          <AttendanceRow
            key={student._id}
            student={student}
            attendance={attendance[String(student._id)]}
            onMark={handleMark}
          />
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          O'quvchilar topilmadi
        </div>
      )}
    </div>
  );
};

export default Attendance;
