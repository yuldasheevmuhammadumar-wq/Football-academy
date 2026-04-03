import { DollarSign, X } from 'lucide-react';

const PaymentRow = ({ payment, onUpdate }) => {
  const isPaid = payment.paid || false;
  const monthNames = [
    'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
    'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'
  ];
  const monthName = monthNames[payment.month - 1] || payment.month;

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            isPaid ? 'bg-green-100' : 'bg-red-100'
          }`}>
            <DollarSign className={`w-5 h-5 ${isPaid ? 'text-green-600' : 'text-red-600'}`} />
          </div>
          <div>
            <span className="font-medium text-gray-800">{payment.studentId?.name}</span>
            <span className="text-gray-400 mx-2">|</span>
            <span className="text-sm text-gray-500">{monthName} {payment.year}</span>
          </div>
        </div>
        
        <button
          onClick={() => onUpdate(payment._id, !isPaid)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            isPaid
              ? 'bg-green-500 text-white hover:bg-green-600'
              : 'bg-red-100 text-red-700 hover:bg-red-200'
          }`}
        >
          {isPaid ? (
            <span className="flex items-center space-x-1">
              <X className="w-4 h-4" />
              <span>To'lagan</span>
            </span>
          ) : (
            <span>To'lamagan</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default PaymentRow;
