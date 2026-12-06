import React from 'react';
import { X, CheckCircle2, Star } from 'lucide-react';
import { PilotFeedback } from '../types';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  fbRating: number;
  setFbRating: (val: number) => void;
  fbReuse: 'Yes, definitely' | 'Maybe' | 'No';
  setFbReuse: (val: 'Yes, definitely' | 'Maybe' | 'No') => void;
  fbComment: string;
  setFbComment: (val: string) => void;
  fbSubmitted: boolean;
  onSubmit: (e: React.FormEvent) => void;
  feedbackList: PilotFeedback[];
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  fbRating,
  setFbRating,
  fbReuse,
  setFbReuse,
  fbComment,
  setFbComment,
  fbSubmitted,
  onSubmit,
  feedbackList,
}) => {
  if (!isOpen) return null;

  const reuseOptions: Array<'Yes, definitely' | 'Maybe' | 'No'> = [
    'Yes, definitely',
    'Maybe',
    'No',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pilot-feedback-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="pilot-feedback-title" className="font-display text-xl font-bold text-slate-900">
              Campus Pilot Feedback
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Help improve PlayGrid DGU before the full semester rollout.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {fbSubmitted ? (
          <div className="mt-6 py-8 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
              Feedback recorded
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Thanks for sharing your experience with the DGU campus sports pilot.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
            >
              Return to Matches
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                How easy was it to find or host a match?
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFbRating(star)}
                    className={`p-2 rounded-lg border transition-colors ${
                      fbRating >= star
                        ? 'border-amber-300 bg-amber-50 text-amber-600'
                        : 'border-slate-200 text-slate-400 hover:text-slate-600'
                    }`}
                    aria-label={`Rate ${star} out of 5`}
                  >
                    <Star
                      className="w-5 h-5"
                      fill={fbRating >= star ? 'currentColor' : 'none'}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-mono tabular-nums text-slate-500">
                  {fbRating}/5
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Would you use this next week for campus games?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {reuseOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFbReuse(opt)}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      fbReuse === opt
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="pilot-comment"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Suggestions or missing campus venues
              </label>
              <textarea
                id="pilot-comment"
                rows={3}
                value={fbComment}
                onChange={(e) => setFbComment(e.target.value)}
                placeholder="e.g. Add court booking status for Hostel B..."
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Submit Feedback
              </button>
            </div>
          </form>
        )}

        {feedbackList.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Recent Pilot Notes ({feedbackList.length})
            </h4>
            <ul className="mt-3 space-y-2.5 max-h-36 overflow-y-auto pr-1">
              {feedbackList.slice(0, 5).map((item) => (
                <li key={item.id} className="text-xs text-slate-600 pb-2 border-b border-slate-100 last:border-b-0">
                  <div className="flex items-center justify-between text-slate-800 font-medium">
                    <span>{item.userEmail}</span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {item.rating}/5 · {item.wouldUseAgain}
                    </span>
                  </div>
                  {item.comment && <p className="mt-1 text-slate-600">{item.comment}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
