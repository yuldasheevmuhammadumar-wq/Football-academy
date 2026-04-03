import { useState, useEffect } from 'react';
import { getStudents, getGroups, getAttendance, getPayments } from '../services/api';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Statistics() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalGroups: 0,
    presentToday: 0,
    absentToday: 0,
    paidThisMonth: 0,
    unpaidThisMonth: 0,
    attendanceByGroup: [],
    paymentByGroup: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const currentMonth = new Date().toLocaleString('default', { month: 'short' });
      const currentYear = new Date().getFullYear();

      const [studentsRes, groupsRes, attendanceRes, paymentsRes] = await Promise.all([
        getStudents(),
        getGroups(),
        getAttendance({ date: today }),
        getPayments({ month: currentMonth, year: currentYear })
      ]);

      const students = studentsRes.data;
      const groups = groupsRes.data;
      const attendance = attendanceRes.data;
      const payments = paymentsRes.data;

      // Today's stats
      const presentToday = attendance.filter(a => a.status === 'present').length;
      const absentToday = attendance.filter(a => a.status === 'absent').length;

      // Payment stats
      const paidThisMonth = payments.filter(p => p.status === 'paid').length;
      const unpaidThisMonth = students.length - paidThisMonth;

      // Attendance by group
      const attendanceByGroup = groups.map(group => {
        const groupStudents = students.filter(s => s.group?._id === group._id);
        const groupAttendance = attendance.filter(a => 
          a.group?._id === group._id && a.status === 'present'
        );
        return {
          name: group.name,
          present: groupAttendance.length,
          total: groupStudents.length
        };
      });

      // Payment by group
      const paymentByGroup = groups.map(group => {
        const groupStudents = students.filter(s => s.group?._id === group._id);
        const groupPayments = payments.filter(p => 
          groupStudents.some(s => s._id === p.student?._id) && p.status === 'paid'
        );
        return {
          name: group.name,
          paid: groupPayments.length,
          total: groupStudents.length
        };
      });

      setStats({
        totalStudents: students.length,
        totalGroups: groups.length,
        presentToday,
        absentToday,
        paidThisMonth,
        unpaidThisMonth,
        attendanceByGroup,
        paymentByGroup
      });
    } catch (error) {
      console.error('Xato:', error);
    } finally {
      setLoading(false);
    }
  };

  // Pie chart for today's attendance
  const attendancePieData = {
    labels: ['Keldi', 'Kelmadi'],
    datasets: [{
      data: [stats.presentToday, stats.absentToday],
      backgroundColor: ['#22c55e', '#ef4444'],
      borderWidth: 0
    }]
  };

  // Pie chart for payments
  const paymentPieData = {
    labels: ['To\'langan', 'To\'lanmagan'],
    datasets: [{
      data: [stats.paidThisMonth, stats.unpaidThisMonth],
      backgroundColor: ['#22c55e', '#ef4444'],
      borderWidth: 0
    }]
  };

  // Bar chart for attendance by group
  const attendanceBarData = {
    labels: stats.attendanceByGroup.map(g => g.name),
    datasets: [{
      label: 'Kelganlar',
      data: stats.attendanceByGroup.map(g => g.present),
      backgroundColor: '#22c55e'
    }, {
      label: 'Jami',
      data: stats.attendanceByGroup.map(g => g.total),
      backgroundColor: '#93c5fd'
    }]
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 Statistika</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-gray-500 text-sm">Jami o'quvchilar</p>
          <p className="text-2xl font-bold text-blue-600">{stats.totalStudents}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-gray-500 text-sm">Jami guruhlar</p>
          <p className="text-2xl font-bold text-purple-600">{stats.totalGroups}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-gray-500 text-sm">Bugun keldi</p>
          <p className="text-2xl font-bold text-green-600">{stats.presentToday}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-gray-500 text-sm">Bugun kelmadi</p>
          <p className="text-2xl font-bold text-red-600">{stats.absentToday}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-gray-500 text-sm">To'langan</p>
          <p className="text-2xl font-bold text-green-600">{stats.paidThisMonth}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-gray-500 text-sm">To'lanmagan</p>
          <p className="text-2xl font-bold text-red-600">{stats.unpaidThisMonth}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Today's Attendance Pie */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Bugungi davomat</h3>
          {stats.presentToday + stats.absentToday > 0 ? (
            <div className="h-64">
              <Pie data={attendancePieData} options={pieOptions} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <p>Bugun hali davomat kiritilmagan</p>
            </div>
          )}
        </div>

        {/* Payment Pie */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Oylik to'lovlar</h3>
          {stats.totalStudents > 0 ? (
            <div className="h-64">
              <Pie data={paymentPieData} options={pieOptions} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <p>O'quvchilar yo'q</p>
            </div>
          )}
        </div>
      </div>

      {/* Bar Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attendance by Group */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Guruhlar bo'yicha davomat</h3>
          {stats.attendanceByGroup.length > 0 ? (
            <div className="h-64">
              <Bar data={attendanceBarData} options={barOptions} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <p>Guruhlar yo'q</p>
            </div>
          )}
        </div>

        {/* Payment by Group */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Guruhlar bo'yicha to'lovlar</h3>
          {stats.paymentByGroup.length > 0 ? (
            <div className="h-64">
              <Bar 
                data={{
                  labels: stats.paymentByGroup.map(g => g.name),
                  datasets: [{
                    label: 'To\'langan',
                    data: stats.paymentByGroup.map(g => g.paid),
                    backgroundColor: '#22c55e'
                  }, {
                    label: 'Jami',
                    data: stats.paymentByGroup.map(g => g.total),
                    backgroundColor: '#93c5fd'
                  }]
                }} 
                options={barOptions} 
              />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <p>Guruhlar yo'q</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
