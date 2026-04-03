import { Edit, Trash2, Folder, Phone, Calendar } from 'lucide-react';

const StudentCard = ({ student, onEdit, onDelete }) => {
  const groupName = student.group?.name || student.group;

  // Avatar uchun ranglar
  const colors = [
    'from-emerald-400 to-teal-600',
    'from-blue-400 to-indigo-600',
    'from-purple-400 to-pink-600',
    'from-orange-400 to-red-600',
    'from-cyan-400 to-blue-600',
    'from-amber-400 to-orange-600',
  ];
  const colorIndex = student.name.charCodeAt(0) % colors.length;

  // Sana formatlash
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-xl hover:border-green-200 transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4 flex-1">
          {/* Avatar */}
          <div className={`w-14 h-14 bg-gradient-to-br ${colors[colorIndex]} rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:scale-110 transition-transform`}>
            {student.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3 className="font-bold text-gray-800 text-lg">{student.name}</h3>
            <p className="text-sm text-gray-500 font-medium">{student.age} yosh</p>

            {/* Telefon raqam */}
            {student.phone && (
              <div className="flex items-center gap-1 mt-1">
                <Phone className="w-3 h-3 text-blue-500" />
                <span className="text-sm text-blue-600 font-medium">{student.phone.replace('+996 ', '')}</span>
              </div>
            )}

            {/* Guruh ko'rsatish */}
            {groupName ? (
              <div className="flex items-center gap-1.5 mt-2">
                <Folder className="w-3.5 h-3.5 text-green-500" />
                <span className="inline-flex items-center bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 text-xs font-semibold px-3 py-1 rounded-full border border-green-200">
                  {groupName}
                </span>
              </div>
            ) : (
              <span className="inline-flex items-center bg-gray-100 text-gray-500 text-xs font-medium px-3 py-1 rounded-full mt-2">
                Guruhsiz
              </span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(student)}
            className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(student._id)}
            className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Yaratilgan sana */}
      {student.createdAt && (
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-500">
            Yaratilgan: {formatDate(student.createdAt)}
          </span>
        </div>
      )}
    </div>
  );
};

export default StudentCard;
