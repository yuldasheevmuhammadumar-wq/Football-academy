import { useState, useEffect } from 'react';
import { getStudents, getGroups, getAttendance, markAttendance, createPayment, getPayments } from '../services/api';

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [attendanceData, setAttendanceData] = useState({});
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('attendance');

  const months = [
    { value: 1, name: 'Yanvar' },
    { value: 2, name: 'Fevral' },
    { value: 3, name: 'Mart' },
    { value: 4, name: 'Aprel' },
    { value: 5, name: 'May' },
    { value: 6, name: 'Iyun' },
    { value: 7, name: 'Iyul' },
    { value: 8, name: 'Avgust' },
    { value: 9, name: 'Sentyabr' },
    { value: 10, name: 'Oktyabr' },
    { value: 11, name: 'Noyabr' },
    { value: 12, name: 'Dekabr' }
  ];

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedGroup) {
      fetchAttendance();
    }
  }, [selectedGroup, selectedMonth, selectedYear]);

  const fetchInitialData = async () => {
    try {
      const [studentsRes, groupsRes] = await Promise.all([
        getStudents(),
        getGroups()
      ]);
      setStudents(studentsRes.data);
      setGroups(groupsRes.data);
      
      // Avtomatik birinchi guruhni tanlash
      if (groupsRes.data.length > 0) {
        setSelectedGroup(groupsRes.data[0]._id);
      }
    } catch (error) {
      console.error('Xato:', error);
    }
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
      const attendanceMap = {};

      // Har bir kun uchun davomat olish
      for (let day = 1; day <= daysInMonth; day++) {
        const date = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        try {
          const res = await getAttendance({ date, groupId: selectedGroup });
          
          // Har bir o'quvchi uchun davomatni saqlash
          res.data.forEach(record => {
            if (!attendanceMap[record.student?._id]) {
              attendanceMap[record.student?._id] = {};
            }
            attendanceMap[record.student?._id][day] = record.status;
          });
        } catch (e) {
          console.error(`Kun ${date} bo'yicha xato:`, e);
        }
      }

      setAttendanceData(attendanceMap);
    } catch (error) {
      console.error('Xato:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMark = async (studentId, day) => {
    const date = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    const student = students.find(s => s._id === studentId);
    const currentStatus = attendanceData[studentId]?.[day];
    const newStatus = currentStatus === 'present' ? 'absent' : 'present';

    try {
      await markAttendance({
        studentId,
        date,
        status: newStatus,
        groupId: selectedGroup
      });

      setAttendanceData(prev => ({
        ...prev,
        [studentId]: {
          ...(prev[studentId] || {}),
          [day]: newStatus
        }
      }));
    } catch (error) {
      console.error('Xato:', error);
    }
  };

  const filteredStudents = selectedGroup 
    ? students.filter(s => s.group?._id === selectedGroup)
    : students;

  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Statistika hisoblash
  const getStudentStats = (studentId) => {
    const studentAttendance = attendanceData[studentId] || {};
    const present = Object.values(studentAttendance).filter(s => s === 'present').length;
    const absent = Object.values(studentAttendance).filter(s => s === 'absent').length;
    return { present, absent, total: present + absent };
  };

  const getGroupStats = () => {
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalDays = 0;

    filteredStudents.forEach(student => {
      const stats = getStudentStats(student._id);
      totalPresent += stats.present;
      totalAbsent += stats.absent;
    });

    // Har bir kun uchun jami
    filteredStudents.forEach(student => {
      const studentAttendance = attendanceData[student._id] || {};
      days.forEach(day => {
        if (studentAttendance[day]) {
          totalDays++;
        }
      });
    });

    return { totalPresent, totalAbsent };
  };

  const groupStats = getGroupStats();

  // To'lovlar uchun
  const currentMonthName = months.find(m => m.value === selectedMonth)?.name;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">✅ Davomat</h2>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Guruh</label>
            <select
              value={selectedGroup}
              onChange={e => setSelectedGroup(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 min-w-[200px]"
            >
              {groups.map(group => (
                <option key={group._id} value={group._id}>{group.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Oy</label>
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(parseInt(e.target.value))}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
            >
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Yil</label>
            <select
              value={selectedYear}
              onChange={e => setSelectedYear(parseInt(e.target.value))}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
            >
              {[2024, 2025, 2026].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div className="ml-auto flex gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Kelgan</p>
              <p className="text-xl font-bold text-green-600">{groupStats.totalPresent}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Kelmagan</p>
              <p className="text-xl font-bold text-red-600">{groupStats.totalAbsent}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'attendance' 
              ? 'bg-green-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          ✅ Davomat
        </button>
        <button
          onClick={() => setActiveTab('payment')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'payment' 
              ? 'bg-green-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          💰 To'lovlar
        </button>
      </div>

      {activeTab === 'attendance' ? (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {loading ? (
            <div className="text-center py-10">Yuklanmoqda...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <p className="text-4xl mb-2">📭</p>
              <p>Bu guruhda o'quvchilar yo'q</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-2 py-3 text-center text-sm font-medium text-gray-700 w-12">№</th>
                    <th className="px-3 py-3 text-left text-sm font-medium text-gray-700 min-w-[180px]">O'quvchi</th>
                    <th className="px-2 py-3 text-center text-sm font-medium text-gray-700 w-20">Yosh</th>
                    {days.map(day => (
                      <th key={day} className="px-1 py-3 text-center text-xs font-medium text-gray-600 w-8">
                        {day}
                      </th>
                    ))}
                    <th className="px-2 py-3 text-center text-sm font-medium text-green-600 w-16">✅</th>
                    <th className="px-2 py-3 text-center text-sm font-medium text-red-600 w-16">❌</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredStudents.map((student, index) => {
                    const stats = getStudentStats(student._id);
                    return (
                      <tr key={student._id} className="hover:bg-gray-50">
                        <td className="px-2 py-2 text-center text-sm text-gray-500">
                          {index + 1}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-sm">
                              {student.name.charAt(0)}
                            </div>
                            <span className="font-medium text-gray-800">{student.name}</span>
                          </div>
                        </td>
                        <td className="px-2 py-2 text-center text-sm text-gray-600">
                          {student.age}
                        </td>
                        {days.map(day => {
                          const status = attendanceData[student._id]?.[day];
                          return (
                            <td key={day} className="px-1 py-2 text-center">
                              <button
                                onClick={() => handleMark(student._id, day)}
                                className={`w-7 h-7 rounded text-sm font-medium transition ${
                                  status === 'present' 
                                    ? 'bg-green-500 text-white' 
                                    : status === 'absent'
                                      ? 'bg-red-500 text-white'
                                      : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                }`}
                                title={`${day}-${selectedMonth}-${selectedYear}`}
                              >
                                {status === 'present' ? '✓' : status === 'absent' ? '✗' : ''}
                              </button>
                            </td>
                          );
                        })}
                        <td className="px-2 py-2 text-center">
                          <span className="text-green-600 font-bold">{stats.present}</span>
                        </td>
                        <td className="px-2 py-2 text-center">
                          <span className="text-red-600 font-bold">{stats.absent}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <PaymentList 
          students={filteredStudents} 
          month={currentMonthName} 
          year={selectedYear} 
        />
      )}
    </div>
  );
}

function PaymentList({ students, month, year }) {
  const [payments, setPayments] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, [students, month, year]);

  const fetchPayments = async () => {
    setLoading(true);
    const paymentData = {};
    
    for (const student of students) {
      try {
        const res = await getPayments({ 
          studentId: student._id, 
          month: month.substring(0, 3), 
          year: year 
        });
        paymentData[student._id] = res.data[0]?.status || 'unpaid';
      } catch {
        paymentData[student._id] = 'unpaid';
      }
    }
    
    setPayments(paymentData);
    setLoading(false);
  };

  const handlePayment = async (studentId, status) => {
    try {
      await createPayment({
        studentId,
        month: month.substring(0, 3),
        year: year,
        amount: 150000,
        status
      });
      setPayments({ ...payments, [studentId]: status });
    } catch (error) {
      console.error('Xato:', error);
    }
  };

  const paidCount = Object.values(payments).filter(p => p === 'paid').length;
  const unpaidCount = students.length - paidCount;

  if (loading) {
    return <div className="text-center py-10">Yuklanmoqda...</div>;
  }

  return (
    <div>
      {/* Summary */}
      <div className="flex gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-md p-4 flex items-center gap-3">
          <span className="text-2xl">✅</span>
          <div>
            <p className="text-sm text-gray-500">To'langan</p>
            <p className="text-xl font-bold text-green-600">{paidCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 flex items-center gap-3">
          <span className="text-2xl">❌</span>
          <div>
            <p className="text-sm text-gray-500">To'lanmagan</p>
            <p className="text-xl font-bold text-red-600">{unpaidCount}</p>
          </div>
        </div>
      </div>

      {/* Payment Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700 w-12">№</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">O'quvchi</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Guruh</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Oy</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Holat</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Amal</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {students.map((student, index) => (
              <tr key={student._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-center text-sm text-gray-500">
                  {index + 1}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-sm">
                      {student.name.charAt(0)}
                    </div>
                    <span className="font-medium text-gray-800">{student.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                    {student.group?.name || 'Guruhsiz'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center text-gray-600">
                  {month} {year}
                </td>
                <td className="px-4 py-3 text-center">
                  {payments[student._id] === 'paid' ? (
                    <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                      ✅ To'langan
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                      ❌ To'lanmagan
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => handlePayment(student._id, 'paid')}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                        payments[student._id] === 'paid'
                          ? 'bg-green-600 text-white'
                          : 'bg-green-50 text-green-600 hover:bg-green-100'
                      }`}
                    >
                      ✅ To'lash
                    </button>
                    <button
                      onClick={() => handlePayment(student._id, 'unpaid')}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                        payments[student._id] === 'unpaid'
                          ? 'bg-red-600 text-white'
                          : 'bg-red-50 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      ❌ Bekor
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
