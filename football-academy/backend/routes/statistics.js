const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');
const Student = require('../models/Student');
const Group = require('../models/Group');

// Umumiy statistika
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate, days = 7 } = req.query;
    
    // Sana oralig'i
    let dateQuery = {};
    const today = new Date();
    let start, end;
    
    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      start = new Date(today);
      start.setDate(start.getDate() - parseInt(days));
      end = today;
    }
    
    dateQuery = { date: { $gte: start, $lte: end } };
    
    // Davomat statistikasi
    const attendanceStats = await Attendance.aggregate([
      { $match: dateQuery },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          present: { $sum: { $cond: ['$present', 1, 0] } },
          absent: { $sum: { $cond: ['$present', 0, 1] } }
        }
      }
    ]);
    
    // Kunlik davomat
    const dailyAttendance = await Attendance.aggregate([
      { $match: dateQuery },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          present: { $sum: { $cond: ['$present', 1, 0] } },
          absent: { $sum: { $cond: ['$present', 0, 1] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Jami o'quvchilar soni
    const totalStudents = await Student.countDocuments();
    
    // Guruhlar bo'yicha statistika (guruh nomi bilan)
    const groups = await Group.find();
    const groupStats = await Student.aggregate([
      {
        $group: {
          _id: '$groupId',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Guruh statistikasini nomi bilan
    const groupsWithStats = groups.map(group => {
      const stat = groupStats.find(g => String(g._id) === String(group._id));
      return {
        _id: group._id,
        name: group.name,
        count: stat ? stat.count : 0
      };
    });
    
    // To'lov statistikasi (jami)
    const allPaymentStats = await Payment.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          paid: { $sum: { $cond: ['$paid', 1, 0] } },
          unpaid: { $sum: { $cond: ['$paid', 0, 1] } },
          totalAmount: { $sum: '$amount' },
          paidAmount: { $sum: { $cond: ['$paid', '$amount', 0] } }
        }
      }
    ]);
    
    // Oylik to'lovlar (oxirgi 6 oy)
    const monthlyPayments = await Payment.aggregate([
      {
        $match: {
          year: { $gte: new Date().getFullYear() - 1 }
        }
      },
      {
        $group: {
          _id: { month: '$month', year: '$year' },
          paid: { $sum: { $cond: ['$paid', 1, 0] } },
          unpaid: { $sum: { $cond: ['$paid', 0, 1] } }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);
    
    // Aktivlik statistikasi (oxirgi 30 kun)
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Faol o'quvchilar (kamida 1 marta kelgan)
    const activeStudents = await Attendance.distinct('studentId', {
      date: { $gte: thirtyDaysAgo },
      present: true
    });
    
    // Noaktiv o'quvchilar
    const allStudents = await Student.find();
    const inactiveStudents = allStudents.filter(s => 
      !activeStudents.includes(s._id)
    );
    
    // Har bir o'quvchining kelgan kunlari soni
    const studentAttendance = await Attendance.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo }, present: true } },
      {
        $group: {
          _id: '$studentId',
          daysPresent: { $sum: 1 }
        }
      },
      { $sort: { daysPresent: -1 } },
      { $limit: 5 }
    ]);
    
    // Top 5 faol o'quvchilar
    const topActiveStudents = await Promise.all(
      studentAttendance.map(async (item) => {
        const student = await Student.findById(item._id);
        return {
          name: student?.name || 'Noma\'lum',
          daysPresent: item.daysPresent
        };
      })
    );
    
    res.json({
      attendance: attendanceStats[0] || { total: 0, present: 0, absent: 0 },
      dailyAttendance,
      payments: allPaymentStats[0] || { total: 0, paid: 0, unpaid: 0, totalAmount: 0, paidAmount: 0 },
      monthlyPayments,
      totalStudents,
      groupsWithStats,
      activity: {
        totalStudents: allStudents.length,
        activeStudents: activeStudents.length,
        inactiveStudents: inactiveStudents.length,
        topActiveStudents
      }
    });
  } catch (error) {
    console.error('Statistics error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
