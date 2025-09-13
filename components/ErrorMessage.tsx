
import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  return (
    <div className="bg-red-500/30 border border-red-500 text-red-200 p-4 rounded-lg flex items-center space-x-3">
      <AlertTriangle className="w-6 h-6 flex-shrink-0" />
      <div>
        <p className="font-semibold">Error</p>
        <p>{message}</p>
      </div>
    </div>
  );
};

export default ErrorMessage;