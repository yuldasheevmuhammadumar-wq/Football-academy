import { Edit, Trash2, Users, Calendar } from 'lucide-react';

const GroupCard = ({ group, studentCount, onEdit, onDelete }) => {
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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl hover:border-green-200 transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20 group-hover:scale-110 transition-transform">
            <Users className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-xl">{group.name}</h3>
            <p className="text-sm text-gray-500 font-medium mt-1">
              <span className="text-green-600 font-semibold">{studentCount}</span> ta o'quvchi
            </p>
          </div>
        </div>
        
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(group)}
            className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(group._id)}
            className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Yaratilgan sana */}
      {group.createdAt && (
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-500">
            Yaratilgan: {formatDate(group.createdAt)}
          </span>
        </div>
      )}
    </div>
  );
};

export default GroupCard;
