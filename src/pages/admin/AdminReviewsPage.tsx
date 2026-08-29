import React, { useState, useEffect } from 'react';
import { 
  Star, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  User, 
  Building, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  ChevronDown,
  Smile,
  Meh,
  Frown,
  Quote
} from 'lucide-react';
import { Review, SentimentType, Client } from '../../types';
import { getReviews, createReview, updateReview, deleteReview, getClients } from '../../services/api';

export const AdminReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [formData, setFormData] = useState({
    client_id: '',
    client_name: '',
    rating: 5,
    sentiment: 'positive' as SentimentType,
    comment: '',
  });
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [revData, clientData] = await Promise.all([getReviews(), getClients()]);
      setReviews(revData);
      setClients(clientData);
    } catch (err) {
      console.error('Error loading reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Reviews & Satisfaction | Admin Console';
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingReview(null);
    setFormData({
      client_id: clients[0]?.id || '',
      client_name: clients[0]?.name || '',
      rating: 5,
      sentiment: 'positive',
      comment: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (review: Review) => {
    setEditingReview(review);
    setFormData({
      client_id: review.client_id || '',
      client_name: review.client_name || '',
      rating: review.rating,
      sentiment: review.sentiment,
      comment: review.comment,
    });
    setIsModalOpen(true);
  };

  const handleRatingChange = (rating: number) => {
    const sentiment: SentimentType = rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative';
    setFormData({ ...formData, rating, sentiment });
  };

  const handleClientSelect = (clientId: string) => {
    const selected = clients.find((c) => c.id === clientId);
    setFormData({
      ...formData,
      client_id: clientId,
      client_name: selected ? `${selected.name}${selected.company ? ` (${selected.company})` : ''}` : '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_name || !formData.comment) return;

    setSaving(true);
    try {
      if (editingReview) {
        await updateReview(editingReview.id, {
          client_id: formData.client_id,
          client_name: formData.client_name,
          rating: formData.rating,
          sentiment: formData.sentiment,
          comment: formData.comment,
        });
      } else {
        await createReview({
          client_id: formData.client_id,
          client_name: formData.client_name,
          rating: formData.rating,
          comment: formData.comment,
        });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Error saving review:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteReview(id);
      setDeleteConfirmId(null);
      loadData();
    } catch (err) {
      console.error('Error deleting review:', err);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    const matchesSearch = 
      r.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.client_name && r.client_name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesSentiment = sentimentFilter === 'all' || r.sentiment === sentimentFilter;
    return matchesSearch && matchesSentiment;
  });

  const getSentimentBadge = (sentiment: SentimentType) => {
    switch (sentiment) {
      case 'positive':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] uppercase font-mono font-bold">
            <Smile className="w-3 h-3" /> Positive
          </span>
        );
      case 'neutral':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] uppercase font-mono font-bold">
            <Meh className="w-3 h-3" /> Neutral
          </span>
        );
      case 'negative':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] uppercase font-mono font-bold">
            <Frown className="w-3 h-3" /> Negative
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-yellow-400" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-yellow-400">
              Customer Feedback
            </span>
          </div>
          <h1 className="text-3xl font-display font-black uppercase text-white tracking-tight">
            Client Reviews & Satisfaction
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Track customer happiness, testimonial sentiment, and performance ratings.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-3 bg-[#0066FF] text-white text-xs font-mono uppercase tracking-wider font-bold hover:bg-blue-600 transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Review Record</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#111111] p-4 border border-white/10">
        <div className="sm:col-span-2 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by client name or feedback text..."
            className="w-full pl-9 pr-4 py-2.5 bg-black border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] font-mono"
          />
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
            className="w-full px-4 py-2.5 bg-black border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#0066FF] font-mono appearance-none pr-8 cursor-pointer"
          >
            <option value="all">All Sentiment Types</option>
            <option value="positive">Positive (4-5 Stars)</option>
            <option value="neutral">Neutral (3 Stars)</option>
            <option value="negative">Negative (1-2 Stars)</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-3.5 pointer-events-none" />
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-[#111111] border border-white/10 overflow-x-auto">
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-black/50 text-[10px] uppercase text-zinc-400">
              <th className="p-4">Client</th>
              <th className="p-4">Rating</th>
              <th className="p-4">Sentiment</th>
              <th className="p-4">Comment / Feedback</th>
              <th className="p-4">Recorded Date</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  Loading client reviews...
                </td>
              </tr>
            ) : filteredReviews.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  No review records found.
                </td>
              </tr>
            ) : (
              filteredReviews.map((rev) => (
                <tr key={rev.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-white text-sm">{rev.client_name || 'Client'}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1 text-yellow-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-700'}`} 
                        />
                      ))}
                      <span className="text-zinc-400 text-xs ml-1 font-bold">{rev.rating}.0</span>
                    </div>
                  </td>
                  <td className="p-4">
                    {getSentimentBadge(rev.sentiment)}
                  </td>
                  <td className="p-4 text-zinc-300 max-w-md">
                    <div className="line-clamp-2 italic text-[11px]">
                      "{rev.comment}"
                    </div>
                  </td>
                  <td className="p-4 text-zinc-400 text-[11px]">
                    {new Date(rev.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(rev)}
                        className="p-1.5 bg-zinc-900 hover:bg-blue-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Edit Review"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(rev.id)}
                        className="p-1.5 bg-zinc-900 hover:bg-red-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Delete Review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-white/20 p-6 sm:p-8 w-full max-w-lg shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6 border-b border-white/10 pb-4">
              <h2 className="text-xl font-display font-black uppercase text-white">
                {editingReview ? 'Edit Client Review' : 'Record Client Review'}
              </h2>
              <p className="text-xs text-zinc-400 font-mono mt-1">
                Select rating score, sentiment evaluation, and testimonial text.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Client / Company Source
                </label>
                <select
                  value={formData.client_id}
                  onChange={(e) => handleClientSelect(e.target.value)}
                  className="w-full px-3 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                >
                  <option value="">-- Custom / Direct Client --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.company ? `(${c.company})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Client Display Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  placeholder="Marcus Lindqvist, Apex Wealth"
                  className="w-full px-3 py-2.5 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Rating Score (1 - 5 Stars)
                </label>
                <div className="flex items-center gap-2 p-3 bg-black border border-white/10">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingChange(star)}
                      className="p-1 text-zinc-600 hover:text-yellow-400 cursor-pointer"
                    >
                      <Star 
                        className={`w-6 h-6 transition-colors ${
                          star <= formData.rating 
                            ? 'fill-yellow-400 text-yellow-400' 
                            : 'text-zinc-700'
                        }`} 
                      />
                    </button>
                  ))}
                  <span className="text-white font-bold ml-3 text-sm">
                    {formData.rating}.0 / 5.0
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Feedback & Review Text *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  placeholder="Ashish delivered our financial dashboard ahead of schedule with zero regressions and stunning performance..."
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#0066FF] hover:bg-blue-600 text-white font-bold uppercase tracking-wider"
                >
                  {saving ? 'Saving...' : editingReview ? 'Update Review' : 'Create Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-red-500/30 p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center gap-2 text-red-400 font-bold font-mono text-sm uppercase">
              <AlertCircle className="w-4 h-4" />
              <span>Confirm Deletion</span>
            </div>
            <p className="text-xs text-zinc-300 font-mono">
              Are you sure you want to delete this review record? This action will adjust customer satisfaction telemetry.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-2 bg-zinc-900 border border-white/10 text-xs font-mono text-zinc-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-xs font-mono font-bold uppercase text-white"
              >
                Delete Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
