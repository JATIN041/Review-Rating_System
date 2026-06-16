import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
  // Close on Escape key press and manage body overflow
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-center items-center z-[9999] p-4"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-3xl w-full ${maxWidth} p-8 shadow-2xl animate-scale-up relative max-h-[95vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 cursor-pointer transition-colors bg-transparent border-none p-1 rounded-full hover:bg-slate-100"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {title && (
          <h2 className="text-2xl font-extrabold mb-6 text-slate-900 pr-6">
            {title}
          </h2>
        )}

        <div>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
