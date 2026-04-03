import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getGroups, getStudents, getAttendance, markAttendance, getPayments, createPayment } from '../services/api';

export default function GroupDetail() {
  const { name } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [attendanceData, setAttendanceData] = useState({});
  const [paymentData, setPaymentData] = useState({});
  const [loading, setLoading] = useState(true);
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

  // Joriy sanani olish
  const getCurrentDate = () => {
    const now = new Date();
    return {
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear()
    };
  };

  useEffect(() => {
    fetchData();
  }, [name]);

  useEffect(() => {
    if (group && students.length > 0) {
      fetchAttendance();
    }
  }, [selectedMonth, selectedYear, group, students]);

  useEffect(() => {
    if (group && students.length > 0) {
      fetchPayments();
    }
  }, [selectedMonth, selectedYear, group, students]);

  const fetchData = async () => {
    try {
      const decodedName = decodeURIComponent(name);
      const [groupsRes, studentsRes] = await Promise.all([
        getGroups(),
        getStudents()
      ]);
      
      // Guruhni nomi bo'yicha topamiz
      const foundGroup = groupsRes.data.find(g => g.name === decodedName);
      
      if (!foundGroup) {
        setGroup(null);
        setStudents([]);
        setLoading(false);
        return;
      }
      
      setGroup(foundGroup);
      
      // O'quvchilarni group bo'yicha filterlaymiz
      const groupStudents = studentsRes.data.filter(s => {
        const studentGroupName = s.group?.name || s.group;
        return studentGroupName === decodedName;
      });
      
      setStudents(groupStudents);
    } catch (error) {
      console.error('Xato:', error);
      setGroup(null);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    if (!group || !students.length) return;
    
    try {
      const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
      const attendanceMap = {};

      // Barcha o'quvchilar uchun attendance ni olish
      const date = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
      try {
        const res = await getAttendance({ date, groupId: group._id });
        
        if (res.data && Array.isArray(res.data)) {
          res.data.forEach(record => {
            const studentId = record.student?._id || record.student;
            if (!attendanceMap[studentId]) {
              attendanceMap[studentId] = {};
            }
            const day = new Date(record.date).getDate();
            attendanceMap[studentId][day] = record.status;
          });
        }
      } catch (e) {
        // xato bo'lsa, ignore qilamiz
      }

      setAttendanceData(attendanceMap);
    } catch (error) {
      console.error('Xato:', error);
    }
  };

  const fetchPayments = async () => {
    if (!students.length) return;
    
    try {
      const monthName = months.find(m => m.value === selectedMonth)?.name;
      const yearNum = parseInt(selectedYear);
      
      console.log('Fetching payments for:', monthName, yearNum);
      
      const payments = {};
      
      for (const student of students) {
        try {
          const response = await fetch(
            `http://localhost:5000/api/payments?studentId=${student._id}&month=${monthName}&year=${yearNum}`
          );
          const data = await response.json();
          payments[student._id] = data[0]?.status || 'unpaid';
        } catch (e) {
          payments[student._id] = 'unpaid';
        }
      }
      
      console.log('All payments:', payments);
      setPaymentData(payments);
    } catch (error) {
      console.error('Fetch payments error:', error);
    }
  };

  const handleMark = async (studentId, day) => {
    if (!group || !group._id) return;
    
    const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const currentStatus = attendanceData[studentId]?.[day];
    const newStatus = currentStatus === 'present' ? 'absent' : 'present';

    try {
      await markAttendance({
        studentId: String(studentId),
        date: dateStr,
        status: newStatus,
        groupId: String(group._id)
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

  const handlePayment = async (studentId, status) => {
    const monthName = months.find(m => m.value === selectedMonth)?.name;
    const yearNum = parseInt(selectedYear);
    
    // studentId ni to'liq tekshirish
    console.log('=== PAYMENT REQUEST ===');
    console.log('studentId:', studentId, 'type:', typeof studentId);
    console.log('month:', monthName);
    console.log('year:', yearNum);
    console.log('status:', status);
    
    if (!studentId) {
      console.error('XATO: studentId yoq!');
      alert('Xato: studentId yoq');
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: String(studentId),
          month: monthName,
          year: yearNum,
          amount: 150000,
          status: status
        })
      });
      
      const data = await response.json();
      console.log('Payment response:', data);
      
      if (!response.ok) {
        throw new Error(data.message || 'Xato yuz berdi');
      }
      
      setPaymentData(prev => ({ ...prev, [studentId]: status }));
      console.log('Payment updated successfully');
    } catch (error) {
      console.error('Payment error:', error);
      alert('Xato: ' + error.message);
    }
  };

  const getStudentStats = (studentId) => {
    const studentAttendance = attendanceData[studentId] || {};
    const present = Object.values(studentAttendance).filter(s => s === 'present').length;
    const absent = Object.values(studentAttendance).filter(s => s === 'absent').length;
    return { present, absent };
  };

  const getGroupStats = () => {
    let totalPresent = 0;
    let totalAbsent = 0;
    
    students.forEach(student => {
      const stats = getStudentStats(student._id);
      totalPresent += stats.present;
      totalAbsent += stats.absent;
    });

    return { totalPresent, totalAbsent };
  };

  const groupStats = getGroupStats();
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const currentMonthName = months.find(m => m.value === selectedMonth)?.name;

  // Bugungi sana
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === selectedYear && today.getMonth() + 1 === selectedMonth;
  const todayDay = today.getDate();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">😕</p>
          <p className="text-gray-600 mb-4">Guruh topilmadi</p>
          <Link to="/groups" className="text-green-600 hover:underline">
            Guruhlar ro'yxatiga qaytish
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-4">
            <button 
              onClick={() => navigate('/groups')}
              className="w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition text-xl"
            >
              ←
            </button>
            <div>
              <h1 className="text-2xl font-bold">{group.name}</h1>
              <p className="text-green-100">{students.length} ta o'quvchi</p>
            </div>
          </div>
          
          {/* Month/Year Selector */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => {
                if (selectedMonth === 1) {
                  setSelectedMonth(12);
                  setSelectedYear(selectedYear - 1);
                } else {
                  setSelectedMonth(selectedMonth - 1);
                }
              }}
              className="w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition text-xl"
            >
              ‹
            </button>
            
            <div className="flex gap-2">
              <select
                value={selectedMonth}
                onChange={e => setSelectedMonth(parseInt(e.target.value))}
                className="px-4 py-2 rounded-lg bg-white/20 text-white border border-white/30 focus:outline-none"
              >
                {months.map(m => (
                  <option key={m.value} value={m.value} className="text-gray-800">{m.name}</option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(parseInt(e.target.value))}
                className="px-4 py-2 rounded-lg bg-white/20 text-white border border-white/30 focus:outline-none"
              >
                {[2024, 2025, 2026, 2027].map(y => (
                  <option key={y} value={y} className="text-gray-800">{y}</option>
                ))}
              </select>
            </div>
            
            <button
              onClick={() => {
                if (selectedMonth === 12) {
                  setSelectedMonth(1);
                  setSelectedYear(selectedYear + 1);
                } else {
                  setSelectedMonth(selectedMonth + 1);
                }
              }}
              className="w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition text-xl"
            >
              ›
            </button>

            {/* Bugun tugmasi */}
            <button
              onClick={() => {
                const now = new Date();
                setSelectedMonth(now.getMonth() + 1);
                setSelectedYear(now.getFullYear());
              }}
              className="px-4 py-2 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-white font-medium transition"
            >
              🔄 Bugun
            </button>

            <div className="ml-auto flex gap-6">
              <div className="text-center">
                <p className="text-green-200 text-sm">Kelgan</p>
                <p className="text-2xl font-bold">{groupStats.totalPresent}</p>
              </div>
              <div className="text-center">
                <p className="text-green-200 text-sm">Kelmagan</p>
                <p className="text-2xl font-bold">{groupStats.totalAbsent}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-6 py-3 rounded-xl font-medium transition ${
              activeTab === 'attendance' 
                ? 'bg-green-600 text-white shadow-lg' 
                : 'bg-white text-gray-700 hover:bg-gray-50 shadow'
            }`}
          >
            📅 Davomat
          </button>
          <button
            onClick={() => setActiveTab('payment')}
            className={`px-6 py-3 rounded-xl font-medium transition ${
              activeTab === 'payment' 
                ? 'bg-green-600 text-white shadow-lg' 
                : 'bg-white text-gray-700 hover:bg-gray-50 shadow'
            }`}
          >
            💰 To'lovlar
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 pb-8">
        {activeTab === 'attendance' ? (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* Calendar Header */}
            <div className="grid border-b bg-gray-50" style={{ gridTemplateColumns: `200px repeat(${daysInMonth}, minmax(32px, 1fr))` }}>
              <div className="px-4 py-3 font-medium text-gray-700 text-sm sticky left-0 bg-gray-50">
                O'quvchi
              </div>
              {days.map(day => {
                const date = new Date(selectedYear, selectedMonth - 1, day);
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                const isToday = isCurrentMonth && day === todayDay;
                return (
                  <div 
                    key={day} 
                    className={`px-1 py-3 text-center text-xs font-medium ${
                      isToday ? 'bg-yellow-400 text-white' : isWeekend ? 'bg-red-50 text-red-500' : 'text-gray-600'
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>

            {/* Calendar Body */}
            {students.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-4xl mb-2">📭</p>
                <p>Bu guruhda o'quvchilar yo'q</p>
                <Link to="/groups" className="text-green-600 hover:underline mt-2 inline-block">
                  Guruhga o'quvchi biriktiring
                </Link>
              </div>
            ) : (
              students.map((student, index) => {
                const stats = getStudentStats(student._id);
                
                return (
                  <div 
                    key={student._id} 
                    className="grid border-b hover:bg-gray-50 transition"
                    style={{ gridTemplateColumns: `200px repeat(${daysInMonth}, minmax(32px, 1fr))` }}
                  >
                    <div className="px-4 py-3 flex items-center gap-3 sticky left-0 bg-white">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold text-sm">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.age} yosh</p>
                      </div>
                    </div>
                    
                    {days.map(day => {
                      const date = new Date(selectedYear, selectedMonth - 1, day);
                      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                      const isToday = isCurrentMonth && day === todayDay;
                      const status = attendanceData[student._id]?.[day];
                      
                      return (
                        <div 
                          key={day} 
                          className={`px-1 py-2 flex items-center justify-center ${isWeekend ? 'bg-red-50/50' : ''} ${isToday ? 'bg-yellow-50' : ''}`}
                        >
                          <button
                            onClick={() => handleMark(student._id, day)}
                            className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center transition hover:scale-110 ${
                              status === 'present' 
                                ? 'bg-green-500 text-white shadow-sm' 
                                : status === 'absent'
                                  ? 'bg-red-500 text-white shadow-sm'
                                  : isToday
                                    ? 'bg-yellow-400 text-white hover:bg-yellow-500'
                                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                            }`}
                          >
                            {status === 'present' ? '✓' : status === 'absent' ? '✗' : ''}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}

            {/* Stats Footer */}
            {students.length > 0 && (
              <div className="grid bg-gray-50 border-t" style={{ gridTemplateColumns: `200px repeat(${daysInMonth}, minmax(32px, 1fr))` }}>
                <div className="px-4 py-3 font-medium text-gray-700 text-sm text-right">
                  Jami:
                </div>
                {days.map(day => {
                  const dayPresent = students.filter(s => attendanceData[s._id]?.[day] === 'present').length;
                  const dayAbsent = students.filter(s => attendanceData[s._id]?.[day] === 'absent').length;
                  
                  return (
                    <div key={day} className="px-1 py-3 text-center">
                      {dayPresent > 0 || dayAbsent > 0 ? (
                        <div className="text-xs" title={`Keldi: ${dayPresent}, Kelmadi: ${dayAbsent}`}>
                          <span className="text-green-600 font-bold">{dayPresent}</span>
                          <span className="text-gray-400">/</span>
                          <span className="text-red-500 font-bold">{dayAbsent}</span>
                        </div>
                      ) : (
                        <span className="text-gray-300">-</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Payments Tab */
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="grid border-b bg-gray-50" style={{ gridTemplateColumns: '60px 1fr 120px 120px 150px' }}>
              <div className="px-4 py-3 text-center text-sm font-medium text-gray-700">№</div>
              <div className="px-4 py-3 text-sm font-medium text-gray-700">O'quvchi</div>
              <div className="px-4 py-3 text-center text-sm font-medium text-gray-700">Kelgan kun</div>
              <div className="px-4 py-3 text-center text-sm font-medium text-gray-700">Holat</div>
              <div className="px-4 py-3 text-center text-sm font-medium text-gray-700">Amal</div>
            </div>

            {students.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-4xl mb-2">📭</p>
                <p>Bu guruhda o'quvchilar yo'q</p>
              </div>
            ) : (
              students.map((student, index) => {
                const stats = getStudentStats(student._id);
                
                return (
                  <div 
                    key={student._id} 
                    className="grid border-b hover:bg-gray-50 transition"
                    style={{ gridTemplateColumns: '60px 1fr 120px 120px 150px' }}
                  >
                    <div className="px-4 py-4 text-center text-gray-500">
                      {index + 1}
                    </div>
                    <div className="px-4 py-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{student.name}</p>
                        <p className="text-sm text-gray-500">{student.age} yosh</p>
                      </div>
                    </div>
                    <div className="px-4 py-4 text-center">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                        {stats.present} kun
                      </span>
                    </div>
                    <div className="px-4 py-4 text-center">
                      {paymentData[student._id] === 'paid' ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                          ✅ To'langan
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
                          ❌ To'lanmagan
                        </span>
                      )}
                    </div>
                    <div className="px-4 py-4 flex justify-center gap-2">
                      <button
                        onClick={() => handlePayment(student._id, 'paid')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                          paymentData[student._id] === 'paid'
                            ? 'bg-green-600 text-white'
                            : 'bg-green-50 text-green-600 hover:bg-green-100'
                        }`}
                      >
                        ✅ To'lash
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
