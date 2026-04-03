import { useState, useEffect } from 'react';
import { CreditCard, Plus, Search, User, X, Check } from 'lucide-react';
import { getPayments, getStudents, createPayment, updatePayment } from '../services/api';
import PaymentRow from '../components/PaymentRow';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [showStudentList, setShowStudentList] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({
    studentId: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    paid: false,
    amount: 500000
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsRes, studentsRes] = await Promise.all([
        getPayments(),
        getStudents()
      ]);
      setPayments(paymentsRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      console.error('Xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  // Qidiruv natijalari
  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(studentSearch.toLowerCase())
  );

  // Student tanlash
  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
    setFormData({ ...formData, studentId: student._id });
    setStudentSearch(student.name);
    setShowStudentList(false);
    setErrorMessage('');
  };

  // Qidiruv input o'zgartirish
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setStudentSearch(value);
    setShowStudentList(true);
    setErrorMessage('');
    
    // Agar tanlangan student nomi o'zgarsa, tanlashni bekor qilish
    if (selectedStudent && selectedStudent.name !== value) {
      setSelectedStudent(null);
      setFormData({ ...formData, studentId: '' });
    }
  };

  // Formani yuborish
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Student tanlanganligini tekshirish
    if (!selectedStudent) {
      setErrorMessage("Iltimos, ro'yxatdan o'quvchi tanlang!");
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    try {
      await createPayment(formData);
      setShowModal(false);
      setFormData({
        studentId: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        paid: false,
        amount: 500000
      });
      setStudentSearch('');
      setSelectedStudent(null);
      fetchData();
    } catch (error) {
      console.error('Xatolik:', error);
    }
  };

  // Modalni yopish
  const handleCloseModal = () => {
    setShowModal(false);
    setStudentSearch('');
    setSelectedStudent(null);
    setErrorMessage('');
    setFormData({
      studentId: '',
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      paid: false,
      amount: 500000
    });
  };

  const handleUpdate = async (id, paid) => {
    try {
      await updatePayment(id, { paid });
      fetchData();
    } catch (error) {
      console.error('Xatolik:', error);
    }
  };

  const monthNames = [
    'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
    'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'
  ];

  const paidCount = payments.filter(p => p.paid).length;
  const unpaidCount = payments.length - paidCount;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <CreditCard className="w-8 h-8 text-yellow-600" />
          <h1 className="text-2xl font-bold text-gray-800">To'lovlar</h1>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Yangi to'lov</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="text-2xl font-bold text-green-600">{paidCount}</div>
          <div className="text-sm text-green-700">To'lagan</div>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <div className="text-2xl font-bold text-red-600">{unpaidCount}</div>
          <div className="text-sm text-red-700">To'lamagan</div>
        </div>
      </div>

      {/* Payments List */}
      <div className="space-y-3">
        {payments.map((payment) => (
          <PaymentRow
            key={payment._id}
            payment={payment}
            onUpdate={handleUpdate}
          />
        ))}
      </div>

      {payments.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          To'lovlar topilmadi
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Yangi to'lov qo'shish</h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                {/* Student qidiruv */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">O'quvchi</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={handleSearchChange}
                      onFocus={() => setShowStudentList(true)}
                      placeholder="O'quvchi ismini yozing..."
                      className="w-full pl-10 pr-10 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    {selectedStudent && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <Check className="w-5 h-5 text-green-500" />
                      </div>
                    )}
                  </div>
                  
                  {/* Studentlar ro'yxati */}
                  {showStudentList && studentSearch && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {filteredStudents.length > 0 ? (
                        filteredStudents.map((student) => (
                          <button
                            key={student._id}
                            type="button"
                            onClick={() => handleSelectStudent(student)}
                            className="w-full px-4 py-2 text-left hover:bg-yellow-50 flex items-center space-x-2"
                          >
                            <User className="w-4 h-4 text-gray-400" />
                            <span>{student.name}</span>
                            <span className="text-gray-400 text-sm">({student.age} yosh)</span>
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-red-500 text-sm">
                          Bunday o'quvchi yo'q
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Xatolik xabari */}
                {errorMessage && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm">
                    {errorMessage}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Oy</label>
                    <select
                      value={formData.month}
                      onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      {monthNames.map((month, index) => (
                        <option key={index + 1} value={index + 1}>{month}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Yil</label>
                    <select
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value={2024}>2024</option>
                      <option value={2025}>2025</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Summa</label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
