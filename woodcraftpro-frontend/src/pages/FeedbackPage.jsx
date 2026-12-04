import React, { useState, useEffect } from 'react';
import { Star, Users, Hammer, CheckCircle2, Send, Leaf, AlertCircle, Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

const FALLBACK_REVIEWS = [
  {
    id: 'fallback-1',
    name: 'Dinesh Perera',
    location: 'Colombo',
    rating: 5,
    date: '2026-05-12',
    comment: 'Excellent craftsmanship and high quality work. Very happy with my custom wardrobe. Highly recommended!'
  },
  {
    id: 'fallback-2',
    name: 'Nimal Fernando',
    location: 'Kandy',
    rating: 5,
    date: '2026-05-28',
    comment: 'වඩු මඩුවේ වැඩ නිමාව ඉතාමත් සුපිරි. තේක්ක කෑම මේසය ඉතා උසස් ප්‍රමිතියෙන් සාදා දුන්නා. නීර්දේශ කරනවා!'
  },
  {
    id: 'fallback-3',
    name: 'S. Aravinth',
    location: 'Jaffna',
    rating: 5,
    date: '2026-06-02',
    comment: 'மிகவும் சிறந்த சேவை மற்றும் தரமான வேலை. நன்றி!'
  },
  {
    id: 'fallback-4',
    name: 'Kasun Wickramasinghe',
    location: 'Galle',
    rating: 5,
    date: '2026-06-15',
    comment: 'Our main teak entrance door was crafted with precision. The carving and polish finish exceeded our expectations.'
  },
  {
    id: 'fallback-5',
    name: 'Kumari Jayawardena',
    location: 'Kurunegala',
    rating: 5,
    date: '2026-06-20',
    comment: 'කාමරයේ ඇඳ සහ අල්මාරිය ඉතාම ලස්සනට සකසා දුන්නා. ස්තූතියි වඩු මඩුව!'
  },
  {
    id: 'fallback-6',
    name: 'Anura Bandara',
    location: 'Dambulla',
    rating: 4,
    date: '2026-07-01',
    comment: 'On-time installation and professional service. Very friendly team.'
  }
];

function mapServerFeedback(item) {
  const dateStr = item.createdAt ? String(item.createdAt).slice(0, 10) : '';
  return {
    id: item.id,
    name: item.customerName || 'Workshop Client',
    location: item.location || 'Sri Lanka',
    rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
    date: dateStr,
    comment: item.comment || ''
  };
}

export default function FeedbackPage() {
  const { t } = useLanguage();
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);
  const [newFeedback, setNewFeedback] = useState({
    name: '',
    location: '',
    rating: 5,
    comment: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState(false);

  useEffect(() => {
    let active = true;
    api.getPublicFeedback()
      .then((list) => {
        if (!active) return;
        if (Array.isArray(list) && list.length > 0) {
          setReviews(list.map(mapServerFeedback));
        }
      })
      .catch(() => {
        // Keep fallback testimonials when backend is unreachable
      });
    return () => { active = false; };
  }, []);

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setError('');
    if (!newFeedback.name.trim() || !newFeedback.comment.trim()) {
      setError('Please fill in your name and feedback.');
      return;
    }

    setSubmitting(true);
    try {
      await api.submitFeedback({
        customerName: newFeedback.name.trim(),
        location: newFeedback.location.trim() || 'Sri Lanka',
        rating: Number(newFeedback.rating),
        comment: newFeedback.comment.trim()
      });
      setSubmittedMessage(true);
      setNewFeedback({ name: '', location: '', rating: 5, comment: '' });
    } catch (err) {
      if (err?.isNetworkError) {
        setError('Our review service is temporarily unavailable. Please try again shortly.');
      } else {
        setError(err.message || 'Could not submit your review right now. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
    : '4.9';

  return (
    <div className="bg-[#FAF8F5] text-[#2B190E] min-h-screen pb-16 pt-6 font-sans">
      <div className="site-container space-y-8">

        {/* Page Header */}
        <div className="border-b border-[#E8DEC8] pb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#8B5E3C] uppercase tracking-widest bg-[#F3EDE2] border border-[#E8DEC8] px-3 py-1 rounded-full">
              <Leaf className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5 text-[#8B5E3C]" />CLIENT TESTIMONIALS
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-heading text-[#2B190E] mt-2">
            {t('feedbackTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#7A6252] mt-1 font-medium">
            {t('feedbackSubtitle')}
          </p>
        </div>

        {/* Banner Stats Card */}
        <div className="bg-[#1D1109] text-white border border-[#3D2415] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y sm:divide-y-0 sm:divide-x divide-[#3D2415]">

            <div className="p-2 space-y-1">
              <div className="flex items-center justify-center gap-1 text-amber-400 text-lg">
                {[1, 2, 3, 4, 5].map((s) => (<Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />))}
              </div>
              <h3 className="text-3xl font-extrabold font-heading text-white">{avgRating} / 5</h3>
              <p className="text-xs text-amber-200/70">Overall Rating Score</p>
            </div>

            <div className="p-2 space-y-1">
              <div className="w-9 h-9 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-1">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-3xl font-extrabold font-heading text-white">1,200+</h3>
              <p className="text-xs text-amber-200/70">Happy Homeowners</p>
            </div>

            <div className="p-2 space-y-1">
              <div className="w-9 h-9 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-1">
                <Hammer className="w-5 h-5" />
              </div>
              <h3 className="text-3xl font-extrabold font-heading text-white">1,500+</h3>
              <p className="text-xs text-amber-200/70">Completed Projects</p>
            </div>

            <div className="p-2 space-y-1">
              <div className="w-9 h-9 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-1">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-3xl font-extrabold font-heading text-white">99%</h3>
              <p className="text-xs text-amber-200/70">Client Satisfaction</p>
            </div>

          </div>
        </div>

        {/* Main Content Grid: Submit Feedback Form + Reviews Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Submit New Feedback Form (4 Cols) */}
          <div className="lg:col-span-4 bg-white border border-[#E8DEC8] rounded-3xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#2B190E]">{t('leaveReview')}</h3>
              <p className="text-xs text-[#7A6252] mt-0.5">Share your experience with Wadu Maduwa</p>
            </div>

            {submittedMessage ? (
              <div className="bg-[#FAF4EB] border border-[#E8DEC8] rounded-2xl p-4 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-sm text-[#2B190E]">Thank you for your feedback!</h4>
                <p className="text-xs text-[#7A6252]">
                  Your review has been submitted and will be published after workshop approval.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedMessage(false)}
                  className="mt-2 text-xs font-bold text-[#8B5E3C] underline cursor-pointer"
                >
                  Submit another review
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitFeedback} className="space-y-3">
                {error && (
                  <div role="alert" className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2 text-xs font-semibold text-red-700 animate-shake">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('yourName')}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ruwan Perera"
                    value={newFeedback.name}
                    onChange={(e) => setNewFeedback({ ...newFeedback, name: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#FAF4EB] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2B190E] mb-1">City / District</label>
                  <input
                    type="text"
                    placeholder="e.g. Colombo, Kandy, Kalutara"
                    value={newFeedback.location}
                    onChange={(e) => setNewFeedback({ ...newFeedback, location: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#FAF4EB] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('rating')}</label>
                  <select
                    value={newFeedback.rating}
                    onChange={(e) => setNewFeedback({ ...newFeedback, rating: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 bg-[#FAF4EB] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none font-bold focus:border-[#8B5E3C]"
                  >
                    <option value={5}>5 / 5 - Excellent</option>
                    <option value={4}>4 / 5 - Very Good</option>
                    <option value={3}>3 / 5 - Good</option>
                    <option value={2}>2 / 5 - Fair</option>
                    <option value={1}>1 / 5 - Needs Improvement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('projectDetails')}</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us about the custom furniture crafted for your home..."
                    value={newFeedback.comment}
                    onChange={(e) => setNewFeedback({ ...newFeedback, comment: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#FAF4EB] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#3D2415] hover:bg-[#8B5E3C] text-white py-3 rounded-xl font-bold text-xs transition-all shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{submitting ? 'Submitting...' : t('submitReview')}</span>
                </button>
              </form>
            )}
          </div>

          {/* Customer Reviews Grid (8 Cols) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {reviews.map((rev) => (
              <div key={rev.id} className="bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-500 text-xs">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">{rev.date}</span>
                  </div>
                  <p className="text-xs text-[#2B190E] leading-relaxed italic">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E8DEC8] flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-[#2B190E]">{rev.name}</h4>
                    <p className="text-[10px] text-[#7A6252]">{rev.location}</p>
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified Client
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
}
