import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Plus, ArrowLeft, Share2, ThumbsUp, ArrowUpDown, Check } from 'lucide-react';
import StarRating from '../components/StarRating';
import AddReviewModal from '../components/AddReviewModal';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import AuthModal from '../components/AuthModal';
import { getInitials } from '../utils/string';
import Select, { components } from 'react-select';
import { useCompanyDetails, useReviews, useLikeReview, useMinimumLoading } from '../hooks/api';
import { ReviewItemSkeleton, DetailHeaderSkeleton } from '../components/Skeletons';

const SortDropdownIndicator = (props) => (
  <components.DropdownIndicator {...props}>
    <ArrowUpDown size={12} className="text-slate-400" />
  </components.DropdownIndicator>
);

const CompanyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const [sortBy, setSortBy] = useState('Date'); // Default to newest

  // Modals
  const [addReviewOpen, setAddReviewOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  // Share notification
  const [sharedId, setSharedId] = useState(null);

  // Use custom hooks for API calls
  const { company, loading: rawLoading, error, refetch: refetchCompanyDetails } = useCompanyDetails(id);
  const {
    reviews,
    loading: rawReviewsLoading,
    refetch: refetchReviews,
    setReviews
  } = useReviews(id, { sort: sortBy });

  const loading = useMinimumLoading(rawLoading);
  const reviewsLoading = useMinimumLoading(rawReviewsLoading);

  const { likeReview } = useLikeReview();

  const handleAddReviewClick = () => {
    if (!user) {
      setAuthOpen(true);
    } else {
      setAddReviewOpen(true);
    }
  };

  const handleReviewSuccess = () => {
    refetchCompanyDetails(); // update averages
    refetchReviews(); // reload reviews
  };

  const handleLike = async (reviewId) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }

    try {
      const data = await likeReview(reviewId, user.token);
      // Update review likes locally
      setReviews(prevReviews => prevReviews.map(r => {
        if (r._id === reviewId) {
          return { ...r, likes: data.likes, likedBy: data.likedBy };
        }
        return r;
      }));
    } catch (err) {
      console.error('Error liking review:', err);
    }
  };

  const handleShare = (review) => {
    const shareText = `Check out this review for ${company.name}: "${review.subject}" - ${review.rating} Stars. Read more at ${window.location.href}`;
    navigator.clipboard.writeText(shareText);
    setSharedId(review._id);
    showToast('Review details copied to clipboard!', 'success');
    setTimeout(() => {
      setSharedId(null);
    }, 2000);
  };

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-6 py-8 animate-fade-in">
        <div className="mb-6">
          <button
            onClick={() => navigate('/')}
            className="text-slate-500 hover:text-purple-600 font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Directory</span>
          </button>
        </div>
        <DetailHeaderSkeleton />
      </main>
    );
  }

  if (error || !company) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12 text-center">
        <p className="text-red-500 font-semibold text-lg mb-6">Error: {error || 'Company not found'}</p>
        <button onClick={() => navigate('/')} className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer mx-auto">
          <ArrowLeft size={16} />
          <span>Back to Directory</span>
        </button>
      </div>
    );
  }

  const serverUrl = import.meta.env.VITE_SERVER_URL || (import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000');
  const displayLogo = company.logo.startsWith('/')
    ? `${serverUrl}${company.logo}`
    : company.logo;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-6">
        <button
          onClick={() => navigate('/')}
          className="text-slate-500 hover:text-purple-600 font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Directory</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 relative w-full">
        {/* Detail Header Section */}
        <section className="flex flex-col md:flex-row md:items-stretch justify-between gap-6 pb-6 border-b border-slate-200 relative">
          <div className="flex flex-col sm:flex-row items-center sm:items-start md:items-center gap-6 flex-1">
            <img
              src={displayLogo}
              alt={company.name}
              className="w-20 h-20 rounded-2xl object-cover border border-slate-100 bg-slate-50 shrink-0"
              onError={(e) => {
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name.substring(0, 2))}&background=random&color=fff&size=128`;
              }}
            />
            <div className="flex flex-col gap-1 w-full text-center sm:text-left">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                {company.name}
              </h1>
              <p className="text-xs text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                <MapPin size={14} className="text-slate-400" />
                <span>{company.location}</span>
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                <span className="font-extrabold text-sm text-slate-800">{company.averageRating}</span>
                <StarRating rating={company.averageRating} size={16} />
                <span className="text-xs text-slate-400 font-semibold ml-1">
                  ({company.totalReviews} Reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Right Side: Founded date + Add Review button */}
          <div className="flex flex-col items-center md:items-end justify-between gap-6 md:absolute md:right-0 md:top-0 md:h-full pb-1">
            <span className="text-[10px] text-slate-400 font-semibold whitespace-nowrap">
              Founded on {new Date(company.foundedOn).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-')}
            </span>
            <button
              onClick={handleAddReviewClick}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors cursor-pointer text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 active:scale-98"
            >
              <Plus size={14} />
              <span>Add Review</span>
            </button>
          </div>
        </section>

        {/* Result Found and Sort Options */}
        <div className="my-6 flex items-center justify-between border-t border-slate-100 pt-6">
          <span className="text-xs font-semibold text-slate-400">
            Result Found: {reviews.length}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500">Sort:</span>
            <Select
              options={[
                { value: 'Date', label: 'Date' },
                { value: 'Rating', label: 'Rating' },
                { value: 'Relevance', label: 'Relevance' },
              ]}
              value={{ value: sortBy, label: sortBy }}
              onChange={(selected) => setSortBy(selected ? selected.value : 'Date')}
              className="sort-select-detail"
              classNamePrefix="react-select"
              components={{ DropdownIndicator: SortDropdownIndicator }}
              isSearchable={false}
            />
          </div>
        </div>

        {/* Reviews list */}
        <section className="flex flex-col gap-8">
          {reviewsLoading ? (
            <div className="flex flex-col gap-8">
              <ReviewItemSkeleton />
              <ReviewItemSkeleton />
              <ReviewItemSkeleton />
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12 px-6 bg-slate-50 rounded-2xl text-slate-500 font-medium">
              No reviews posted yet. Be the first to share your thoughts!
            </div>
          ) : (
            reviews.map((review) => {
              const dateObj = new Date(review.createdAt);
              const formattedDate = dateObj.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              }).replace(/\//g, '-');
              const formattedTime = dateObj.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              });

              return (
                <div
                  key={review._id}
                  className="flex items-start gap-4 text-left animate-fade-in"
                >
                  <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-extrabold text-sm shrink-0 border border-purple-200 select-none">
                    {getInitials(review.reviewerName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-sm text-slate-900 truncate">
                        {review.reviewerName}
                      </h4>
                      <StarRating rating={review.rating} size={14} />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium mt-0.5 block">
                      {formattedDate}, {formattedTime}
                    </span>
                    {review.subject && !review.reviewText.startsWith(review.subject) && (
                      <h5 className="font-extrabold text-xs text-slate-800 mt-3">
                        {review.subject}
                      </h5>
                    )}
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1 whitespace-pre-line">
                      {review.reviewText}
                    </p>

                    {/* Like & Share interaction buttons */}
                    <div className="flex items-center gap-4 mt-3">
                      <button
                        onClick={() => handleLike(review._id)}
                        className={`flex items-center gap-1.5 text-[11px] font-semibold transition-colors cursor-pointer border-none bg-transparent ${
                          user && review.likedBy.includes(user._id)
                            ? 'text-purple-600 hover:text-purple-700'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <ThumbsUp size={12} fill={user && review.likedBy.includes(user._id) ? 'currentColor' : 'none'} />
                        <span>{review.likes || 0} Likes</span>
                      </button>

                      <button
                        onClick={() => handleShare(review)}
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition-colors cursor-pointer border-none bg-transparent"
                      >
                        <Share2 size={12} />
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>

      {/* Modals */}
      <AddReviewModal
        isOpen={addReviewOpen}
        onClose={() => setAddReviewOpen(false)}
        companyId={company._id}
        companyName={company.name}
        onSuccess={handleReviewSuccess}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode="login"
      />
    </main>
  );
};

export default CompanyDetail;
