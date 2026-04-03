const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// Barcha davomat yozuvlarini olish (sana va guruh bo'yicha filter)
router.get('/', async (req, res) => {
  try {
    const { date, groupId } = req.query;
    let query = {};
    
    if (date) {
      // date 2026-04 yoki 2026-04-15 formatida bo'lishi mumkin
      const dateParts = date.split('-');
      const year = parseInt(dateParts[0]);
      const month = parseInt(dateParts[1]) - 1;
      
      if (dateParts.length === 3 && dateParts[2]) {
        // To'liq sana: 2026-04-15
        const day = parseInt(dateParts[2]);
        const startOfDay = new Date(year, month, day, 0, 0, 0, 0);
        const endOfDay = new Date(year, month, day, 23, 59, 59, 999);
        query.date = { $gte: startOfDay, $lte: endOfDay };
      } else {
        // Faqat oy: 2026-04
        const startOfMonth = new Date(year, month, 1, 0, 0, 0, 0);
        const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);
        query.date = { $gte: startOfMonth, $lte: endOfMonth };
      }
    }
    
    if (groupId) {
      // groupId ni ObjectId ga aylantirish
      const mongoose = require('mongoose');
      if (mongoose.Types.ObjectId.isValid(groupId)) {
        query.group = new mongoose.Types.ObjectId(groupId);
      } else {
        query.group = groupId;
      }
    }
    
    const attendance = await Attendance.find(query)
      .populate('student', 'name age')
      .populate('group', 'name')
      .sort({ date: -1 });
    
    res.json(attendance);
  } catch (error) {
    console.error('Attendance get error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Kunlik davomat (barcha o'quvchilar uchun)
router.get('/daily/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const dateParts = date.split('-');
    const year = parseInt(dateParts[0]);
    const month = parseInt(dateParts[1]) - 1;
    const day = parseInt(dateParts[2]);
    
    const selectedDate = new Date(year, month, day, 0, 0, 0, 0);
    const nextDate = new Date(selectedDate);
    nextDate.setDate(nextDate.getDate() + 1);
    
    const attendance = await Attendance.find({
      date: { $gte: selectedDate, $lt: nextDate }
    }).populate('student', 'name age group');
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Davomat belgilash
router.post('/', async (req, res) => {
  try {
    console.log('Attendance request:', req.body);
    let { studentId, date, status, groupId } = req.body;
    
    // studentId yoki student qabul qilish
    let student = studentId;
    if (typeof student === 'object' && student !== null) {
      student = student._id || student;
    }
    
    // groupId yoki group qabul qilish
    let group = groupId;
    if (typeof group === 'object' && group !== null) {
      group = group._id || group;
    }
    
    if (!student || !date || !status) {
      console.log('Missing fields:', { student, date, status });
      return res.status(400).json({ message: 'studentId, date, status kerak' });
    }
    
    // Sanani to'liq datetime ga aylantirish
    let attendanceDate;
    if (typeof date === 'string' && date.includes('-')) {
      const dateParts = date.split('-');
      const year = parseInt(dateParts[0]);
      const month = parseInt(dateParts[1]) - 1;
      const day = parseInt(dateParts[2]);
      attendanceDate = new Date(year, month, day, 0, 0, 0, 0);
    } else {
      attendanceDate = new Date(date);
      attendanceDate.setHours(0, 0, 0, 0);
    }
    
    // Mavjud yozuvni tekshirish
    let attendance = await Attendance.findOne({
      student: student,
      date: attendanceDate
    });
    
    if (attendance) {
      attendance.status = status;
      if (group) attendance.group = group;
      await attendance.save();
    } else {
      attendance = new Attendance({
        student: student,
        date: attendanceDate,
        status,
        group: group || null
      });
      await attendance.save();
    }
    
    const populatedAttendance = await Attendance.findById(attendance._id)
      .populate('student', 'name age')
      .populate('group', 'name');
    
    res.json(populatedAttendance);
  } catch (error) {
    console.error('Attendance error:', error);
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
