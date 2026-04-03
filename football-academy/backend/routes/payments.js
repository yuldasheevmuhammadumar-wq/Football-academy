const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Payment = require('../models/Payment');

// Indexni to'g'ri yaratish
async function ensureIndex() {
  try {
    await Payment.createIndexes();
    console.log('✅ Payment indexes ready');
  } catch (error) {
    console.error('❌ Index error:', error.message);
  }
}
ensureIndex();

// Barcha to'lovlarni olish
router.get('/', async (req, res) => {
  try {
    const { studentId, month, year } = req.query;
    let query = {};
    
    if (studentId && mongoose.Types.ObjectId.isValid(studentId)) {
      query.student = new mongoose.Types.ObjectId(studentId);
    }
    if (month) query.month = month;
    if (year) query.year = parseInt(year);
    
    const payments = await Payment.find(query)
      .populate('student', 'name age')
      .sort({ year: -1, month: -1 });
    
    res.json(payments);
  } catch (error) {
    console.error('Payment GET error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Yangi to'lov qo'shish yoki yangilash
router.post('/', async (req, res) => {
  try {
    console.log('========== PAYMENT POST ==========');
    console.log('req.body:', req.body);
    
    let { studentId, month, year, amount, status } = req.body;
    
    // VALIDATION
    if (!studentId) return res.status(400).json({ message: 'studentId kerak' });
    if (!month) return res.status(400).json({ message: 'month kerak' });
    if (!year) return res.status(400).json({ message: 'year kerak' });
    
    // studentId ni to'g'ri olish
    let finalStudentId = studentId;
    if (typeof studentId === 'object' && studentId !== null) {
      finalStudentId = studentId._id || studentId.id || String(studentId);
    }
    finalStudentId = String(finalStudentId).trim();
    
    // ObjectId tekshirish
    if (!mongoose.Types.ObjectId.isValid(finalStudentId)) {
      return res.status(400).json({ message: 'Noto\'g\'ri studentId' });
    }
    
    const studentObjectId = new mongoose.Types.ObjectId(finalStudentId);
    const yearNum = parseInt(year);
    
    console.log('studentObjectId:', studentObjectId);
    console.log('month:', month, 'year:', yearNum);
    
    // AVVAL mavjud to'lovni topish
    let payment = await Payment.findOne({ 
      student: studentObjectId, 
      month: month, 
      year: yearNum 
    });
    
    console.log('Existing payment:', payment);
    
    if (payment) {
      // YANGILASH
      payment.status = status || payment.status;
      payment.amount = amount || payment.amount;
      if (status === 'paid') {
        payment.paidAt = new Date();
      } else {
        payment.paidAt = null;
      }
      await payment.save();
      console.log('Payment updated');
    } else {
      // YARATISH
      payment = new Payment({
        student: studentObjectId,
        month: month,
        year: yearNum,
        status: status || 'unpaid',
        amount: amount || 150000,
        paidAt: status === 'paid' ? new Date() : null
      });
      await payment.save();
      console.log('New payment created:', payment._id);
    }
    
    // Natijani olish
    const result = await Payment.findById(payment._id).populate('student', 'name age');
    
    console.log('========== SUCCESS ==========');
    res.json(result);
    
  } catch (error) {
    console.error('========== ERROR ==========');
    console.error('Error:', error.message);
    
    // Duplicate key xatosini maxsus ishlash
    if (error.code === 11000) {
      console.log('Duplicate key error! Trying to fix...');
      
      // Eski yozuvni topib o'chirish
      let { studentId, month, year, amount, status } = req.body;
      let finalStudentId = String(studentId).trim();
      const studentObjectId = new mongoose.Types.ObjectId(finalStudentId);
      const yearNum = parseInt(year);
      
      await Payment.deleteOne({ 
        student: studentObjectId, 
        month: month, 
        year: yearNum 
      });
      
      console.log('Old payment deleted, creating new one...');
      
      // Yangi yozuv yaratish
      const payment = new Payment({
        student: studentObjectId,
        month: month,
        year: yearNum,
        status: status || 'unpaid',
        amount: amount || 150000,
        paidAt: status === 'paid' ? new Date() : null
      });
      await payment.save();
      
      const result = await Payment.findById(payment._id).populate('student', 'name age');
      return res.json(result);
    }
    
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
