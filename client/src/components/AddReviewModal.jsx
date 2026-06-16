import React, { useState, useContext, useEffect } from 'react';
import { MessageSquare, Tag, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import StarRating from './StarRating';
import Modal from './Modal';
import { useCreateReview } from '../hooks/api';

const AddReviewModal = ({ isOpen, onClose, companyId, companyName, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [fullName, setFullName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [errors, setErrors] = useState({});

  const { user } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const { createReview, loading } = useCreateReview();

  useEffect(() => {
    if (isOpen && user && !fullName) {
      setFullName(user.fullName);
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full Name is required';
    } else if (fullName.trim().length < 3) {
      newErrors.fullName = 'Name must be at least 3 characters long';
    }

    if (rating === 0) {
      newErrors.rating = 'Please select a rating of at least 1 star';
    }

    if (!reviewText.trim()) {
      newErrors.reviewText = 'Review description is required';
    } else if (reviewText.trim().length < 15) {
      newErrors.reviewText = 'Review details are too short (minimum 15 characters)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!user) {
      showToast('You must be logged in to post a review', 'error');
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      const reviewPayload = {
        rating,
        subject: reviewText.trim().slice(0, 50) || 'Company Review',
        reviewText: reviewText.trim(),
        reviewerName: fullName.trim()
      };

      const data = await createReview(companyId, reviewPayload, user.token);

      showToast('Review submitted successfully!', 'success', {
        onClose: () => {
          onSuccess(data);
          onClose();
          // Reset form
          setRating(0);
          setFullName(user ? user.fullName : '');
          setReviewText('');
          setErrors({});
        }
      });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Write a Review"
      maxWidth="max-w-md"
    >
      <p className="text-xs font-semibold text-slate-500 -mt-4 mb-6">
        For <strong className="text-primary">{companyName}</strong>
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-2 my-2 animate-none">
          <label className="font-semibold text-xs text-slate-500">Select Star Rating</label>
          <StarRating
            rating={rating}
            interactive={true}
            onRatingChange={(val) => {
              setRating(val);
              if (errors.rating) setErrors(prev => ({ ...prev, rating: null }));
            }}
            size={36}
          />
          {errors.rating && (
            <span className="text-[10px] text-red-500 font-semibold mt-1">{errors.rating}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5 animate-none">
          <label className="font-semibold text-xs text-slate-500">Full Name</label>
          <div className="relative">
            <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Enter your full name"
              className={`w-full py-2.5 pl-10 pr-4 border rounded-2xl text-sm focus:ring-3 transition-all text-slate-800 outline-hidden bg-white ${
                errors.fullName ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : 'border-slate-200 focus:border-primary-light focus:ring-purple-500/15'
              }`}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors(prev => ({ ...prev, fullName: null }));
              }}
            />
          </div>
          {errors.fullName && (
            <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.fullName}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5 animate-none">
          <label className="font-semibold text-xs text-slate-500">Review Details</label>
          <div className="relative">
            <MessageSquare size={18} className="absolute left-3.5 top-3 text-slate-400" />
            <textarea
              placeholder="Share your experience working with or using this company..."
              className={`w-full py-2.5 pl-10 pr-4 border rounded-2xl text-sm focus:ring-3 transition-all text-slate-800 outline-hidden bg-white min-h-[120px] resize-y ${
                errors.reviewText ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : 'border-slate-200 focus:border-primary-light focus:ring-purple-500/15'
              }`}
              value={reviewText}
              onChange={(e) => {
                setReviewText(e.target.value);
                if (errors.reviewText) setErrors(prev => ({ ...prev, reviewText: null }));
              }}
            />
          </div>
          {errors.reviewText && (
            <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.reviewText}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 mt-2 text-white font-bold rounded-2xl transition-all shadow-lg bg-gradient-to-r from-purple-600 to-indigo-600 shadow-purple-500/20 hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-500/35 active:scale-100 disabled:opacity-50 cursor-pointer flex items-center justify-center"
        >
          {loading ? 'Submitting Review...' : 'Submit Review'}
        </button>
      </form>
    </Modal>
  );
};

export default AddReviewModal;
