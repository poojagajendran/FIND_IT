import { useState, useEffect } from 'react';
import API from '../api/axios';
import AuthImage from '../components/AuthImage';
import ImageModal from '../components/ImageModal';
import { StatusBadge, AIScoreBadge } from '../components/StatusBadge';
import { ClipboardCheck, CheckCircle2, Star, X } from 'lucide-react';

export default function FounderClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackClaim, setFeedbackClaim] = useState(null);
  const [zoomSrc, setZoomSrc] = useState(null);
  const [feedback, setFeedback] = useState({
    photoMatches: false,
    visibleMarksConsistent: false,
    descriptionMatches: false,
    evidenceConvincing: false,
    rating: 5,
    founderComments: '',
  });
  const [msg, setMsg] = useState('');

  const loadClaims = () => {
    API.get('/founder/claims')
      .then((r) => setClaims(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const openModal = (claimId) => {
    setFeedback({
      photoMatches: false,
      visibleMarksConsistent: false,
      descriptionMatches: false,
      evidenceConvincing: false,
      rating: 5,
      founderComments: '',
    });
    setFeedbackClaim(claimId);
  };

  const submitFeedback = async () => {
    try {
      await API.post(`/founder/claims/${feedbackClaim}/feedback`, feedback);
      setMsg('Feedback submitted! AI verification score has been updated.');
      setFeedbackClaim(null);
      loadClaims();
    } catch (err) {
      setMsg(typeof err.response?.data === 'string' ? err.response.data : 'Error submitting feedback');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-64" />
        {[1, 2].map((n) => <div key={n} className="h-40 bg-white rounded-2xl border" />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Founder Claim Review</h1>
        <p className="text-sm text-slate-500 mt-1">Inspect claimant evidence and submit structured verification ratings</p>
      </div>

      {msg && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 p-3.5 rounded-xl mb-5 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {claims.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 text-center py-16 px-4">
          <ClipboardCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-semibold text-slate-700">No claims filed on your items yet</p>
          <p className="text-sm text-slate-400 mt-1">When someone claims a found item you registered, it will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-lg text-slate-900">{c.item?.itemName}</h3>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm text-slate-500 mt-1">
                    Claimant: <span className="font-medium text-slate-700">{c.claimant?.name}</span>
                  </p>
                  <p className="text-sm text-slate-600 mt-2">{c.explanation}</p>
                </div>
              </div>

              {(c.privateClueAnswer || c.evidences?.length > 0) && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm space-y-1.5">
                  {c.privateClueAnswer && (
                    <div>
                      <span className="font-semibold text-slate-800">Clue Answer: </span>
                      <span className="text-slate-600">{c.privateClueAnswer}</span>
                    </div>
                  )}
                  {c.evidences?.map((ev, idx) => (
                    <div key={idx} className="text-xs text-slate-600">
                      <span className="font-semibold">{ev.evidenceType}:</span> {ev.evidenceDetails}
                    </div>
                  ))}
                </div>
              )}

              <AIScoreBadge
                score={c.aiScore}
                recommendation={c.aiRecommendation}
                clueMatchPercentage={c.clueMatchPercentage}
              />

              {c.proofPhotos?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-2">Restricted Claimant Proof Photos</div>
                  <div className="flex flex-wrap gap-2">
                    {c.proofPhotos.map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setZoomSrc(p.fileUrl)}
                        className="rounded-xl overflow-hidden border border-slate-200 hover:ring-2 hover:ring-sky-400 transition"
                      >
                        <AuthImage src={p.fileUrl} alt="Proof" className="w-24 h-24 object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!c.founderFeedback && c.status === 'PENDING' && (
                <button
                  onClick={() => openModal(c.id)}
                  className="inline-flex items-center gap-2 bg-sky-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-sky-700 transition shadow-sm"
                >
                  <Star className="w-4 h-4" /> Review &amp; Submit Rating
                </button>
              )}

              {c.founderFeedback && (
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-3.5 text-sm text-sky-900">
                  <div className="font-semibold">Your Rating: {c.founderFeedback.rating}/10</div>
                  <div className="text-xs text-sky-700 mt-1">
                    Photo: {c.founderFeedback.photoMatches ? 'Yes' : 'No'} · Marks:{' '}
                    {c.founderFeedback.visibleMarksConsistent ? 'Yes' : 'No'} · Description:{' '}
                    {c.founderFeedback.descriptionMatches ? 'Yes' : 'No'} · Evidence:{' '}
                    {c.founderFeedback.evidenceConvincing ? 'Yes' : 'No'}
                  </div>
                  {c.founderFeedback.founderComments && (
                    <p className="mt-1.5 text-xs text-sky-800">{c.founderFeedback.founderComments}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {feedbackClaim && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Founder Verification Review</h2>
              <button type="button" onClick={() => setFeedbackClaim(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {[
                ['photoMatches', 'Claimant proof photo matches the item'],
                ['visibleMarksConsistent', 'Visible marks and clues are consistent'],
                ['descriptionMatches', 'Ownership description matches'],
                ['evidenceConvincing', 'Overall evidence is convincing'],
              ].map(([k, label]) => (
                <label key={k} className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={feedback[k]}
                    onChange={(e) => setFeedback({ ...feedback, [k]: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-600"
                  />
                  <span className="text-slate-700">{label}</span>
                </label>
              ))}

              <div className="pt-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-slate-700">Confidence Rating</label>
                  <span className="text-sm font-bold text-sky-700">{feedback.rating}/10</span>
                </div>
                <div className="grid grid-cols-10 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setFeedback({ ...feedback, rating: num })}
                      className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                        feedback.rating === num
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Comments</label>
                <textarea
                  value={feedback.founderComments}
                  onChange={(e) => setFeedback({ ...feedback, founderComments: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm h-20"
                  placeholder="Share notes for the Admin..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={submitFeedback}
                className="flex-1 bg-sky-600 text-white py-2.5 rounded-xl font-semibold hover:bg-sky-700 transition"
              >
                Submit Review
              </button>
              <button
                onClick={() => setFeedbackClaim(null)}
                className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-medium hover:bg-slate-200 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <ImageModal src={zoomSrc} isAuth alt="Claimant proof" onClose={() => setZoomSrc(null)} />
    </div>
  );
}
