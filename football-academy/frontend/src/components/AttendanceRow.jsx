import { Check, X } from 'lucide-react';

const AttendanceRow = ({ student, attendance, onMark }) => {
  // attendance mavjud bolsa va present true bolsa, aks holda false
  const isPresent = attendance && attendance.present === true;
  const hasAttendance = attendance !== undefined;

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {/* Rang belgilash: green - keldi, red - kelmadi, gray - belgilanmagan */}
          <div className={`w-3 h-3 rounded-full ${
            isPresent ? 'bg-green-500' : hasAttendance ? 'bg-red-500' : 'bg-gray-300'
          }`} />
          <span className="font-medium text-gray-800">{student.name}</span>
          <span className="text-sm text-gray-500">({student.age} yosh)</span>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => onMark(student._id, true)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-colors ${
              isPresent
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-green-100'
            }`}
          >
            <Check className="w-4 h-4" />
            <span className="text-sm">Keldi</span>
          </button>
          <button
            onClick={() => onMark(student._id, false)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-colors ${
              hasAttendance && !isPresent
                ? 'bg-red-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-red-100'
            }`}
          >
            <X className="w-4 h-4" />
            <span className="text-sm">Kelmadi</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AttendanceRow;
