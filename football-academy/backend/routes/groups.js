const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const Student = require('../models/Student');

// Barcha guruhlarni olish
router.get('/', async (req, res) => {
  try {
    const groups = await Group.find().sort({ createdAt: -1 });
    res.json(groups);
  } catch (error) {
    res
    status(500).json({ message: error.message });
  }
});

// Bitta guruhni olish (ID bo'yicha)
router.get('/by-id/:id', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Guruh topilmadi' });
    }
    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bitta guruhni olish (nom bo'yicha)
router.get('/name/:name', async (req, res) => {
  try {
    const group = await Group.findOne({ name: req.params.name });
    if (!group) {
      return res.status(404).json({ message: 'Guruh topilmadi' });
    }
    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Yangi guruh qo'shish
router.post('/', async (req, res) => {
  try {
    console.log('Received data:', req.body); // Debug uchun
    
    if (!req.body.name || req.body.name.trim() === '') {
      return res.status(400).json({ message: 'Guruh nomi kiritilishi shart' });
    }
    
    const group = new Group({
      name: req.body.name.trim(),
      description: req.body.description || ''
    });
    
    const newGroup = await group.save();
    console.log('Group created:', newGroup); // Debug uchun
    res.status(201).json(newGroup);
  } catch (error) {
    console.error('Group create error:', error); // Terminalda chiqadi
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Bunday guruh allaqachon mavjud' });
    }
    res.status(400).json({ message: error.message });
  }
});

// Guruhni tahrirlash
router.put('/:id', async (req, res) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!group) {
      return res.status(404).json({ message: 'Guruh topilmadi' });
    }
    res.json(group);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Guruhni o'chirish
router.delete('/:id', async (req, res) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Guruh topilmadi' });
    }
    
    // Guruhdagi barcha o'quvchilarning group ni null qilish
    await Student.updateMany(
      { group: req.params.id },
      { $set: { group: null } }
    );
    
    res.json({ message: 'Guruh o\'chirildi' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
