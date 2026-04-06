import React, { useState, useRef, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { vocService, type Comment as BaseComment } from '../services/vocService';
import { 
  MessageSquare, 
  Send, 
  Image as ImageIcon, 
  Video, 
  HelpCircle, 
  Heart,
  Share2,
  MoreVertical,
  X,
  CheckCircle2,
  User
} from 'lucide-react';

interface Comment extends BaseComment {
  hasLiked: boolean;
  timestamp: string;
}

const VoiceOfCustomer: React.FC = () => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});
  const [showReplyInput, setShowReplyInput] = useState<{ [key: string]: boolean }>({});
  const [feedback, setFeedback] = useState({ subject: '', message: '', type: 'Feedback' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Backend URL for media
  const BACKEND_URL = 'http://localhost:5000';

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const data = await vocService.getComments();
        
        // Safety check: ensure data is an array
        if (!Array.isArray(data)) {
          console.error('Expected array from getComments, got:', data);
          setComments([]);
          return;
        }

        // Convert the backend data to our local state format
        const formattedComments: Comment[] = data.map((c: BaseComment) => ({
          ...c,
          hasLiked: c.likedBy?.includes(user?._id || '') || false,
          timestamp: c.createdAt ? new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ago' : 'Unknown time',
          replies: Array.isArray(c.replies) ? c.replies : [],
          media: (c.media || []).map((m) => ({
            ...m,
            url: m.url ? (m.url.startsWith('http') ? m.url : `${BACKEND_URL}${m.url}`) : ''
          }))
        }));
        setComments(formattedComments);
      } catch (error) {
        console.error('Error loading comments:', error);
        setComments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [user?._id]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const formData = new FormData();
      formData.append('text', newComment);
      const fullName = (user?.firstName && user?.lastName) 
        ? `${user.firstName} ${user.lastName}` 
        : (user?.name || user?.username || user?.email || 'Guest User');
      formData.append('userName', fullName);
      uploadedFiles.forEach(file => {
        formData.append('media', file);
      });

      const savedComment = await vocService.postComment(formData);
      
      const formattedNewComment: Comment = {
        ...savedComment,
        media: (savedComment.media || []).map((m: any) => ({
          ...m,
          url: m.url.startsWith('http') ? m.url : `${BACKEND_URL}${m.url}`
        })),
        hasLiked: false,
        timestamp: 'Just now',
        replies: savedComment.replies || []
      };

      setComments((prevComments) => [formattedNewComment, ...prevComments]);
      setNewComment('');
      setUploadedFiles([]);
    } catch (error) {
      console.error('Error posting comment:', error);
    }
  };

  const handleAddReply = async (commentId: string) => {
    const text = replyText[commentId];
    if (!text?.trim()) return;

    try {
      const fullName = (user?.firstName && user?.lastName) 
        ? `${user.firstName} ${user.lastName}` 
        : (user?.name || user?.username || user?.email || 'Guest User');
      const updatedComment = await vocService.addReply(commentId, text, fullName);
      
      setComments((prevComments) => prevComments.map(c => c._id === commentId ? {
        ...c,
        replies: updatedComment.replies
      } : c));

      setReplyText({ ...replyText, [commentId]: '' });
      setShowReplyInput({ ...showReplyInput, [commentId]: false });
    } catch (error: any) {
      console.error('Error adding reply:', error);
      alert(`Failed to add reply: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleShare = async (commentId: string) => {
    try {
      const { shareCount } = await vocService.shareComment(commentId);
      setComments(comments.map(c => c._id === commentId ? { ...c, shareCount } : c));
      
      // Basic share feedback (could use a toast)
      alert("Comment shared successfully!");
    } catch (error) {
      console.error('Error sharing comment:', error);
    }
  };

  const toggleLike = async (id: string) => {
    try {
      const res = await vocService.toggleLike(id);
      setComments(comments.map(c => {
        if (c._id === id) {
          return {
            ...c,
            likes: res.likes,
            hasLiked: res.hasLiked
          };
        }
        return c;
      }));
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.subject.trim() || !feedback.message.trim()) return;

    try {
      await vocService.submitFeedback(feedback);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFeedback({ subject: '', message: '', type: 'Feedback' });
      }, 3000);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert("Failed to submit feedback. Please check if backend is running.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedFiles([...uploadedFiles, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 py-12 w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4 bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Voice of Customer
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your feedback drives our innovation. Share your thoughts, report issues, or suggest new features to help us make ShopSmart better for everyone.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Community Discussions */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              <div className="p-6 bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-6 h-6" />
                  <h2 className="text-xl font-bold">Community Discussions</h2>
                </div>
              </div>

              <div className="p-6">
                {/* Comment Input Area */}
                <form onSubmit={handleAddComment} className="mb-10 bg-gray-50 p-6 rounded-xl border-2 border-dashed border-gray-200">
                  <div className="flex space-x-4">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 shrink-0">
                      <User className="w-6 h-6" />
                    </div>
                    <div className="flex-grow space-y-4">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="What's on your mind? Share your ShopSmart experience..."
                        className="w-full bg-white border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none h-28"
                      />
                      
                      <div className="flex items-center justify-between">
                        <div className="flex space-x-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center space-x-1 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                          >
                            <ImageIcon className="w-4 h-4 text-primary-500" />
                            <span>Photo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center space-x-1 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                          >
                            <Video className="w-4 h-4 text-secondary-500" />
                            <span>Video</span>
                          </button>
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            multiple
                            accept="image/*,video/*"
                            className="hidden"
                          />
                        </div>
                        <button
                          type="submit"
                          className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-lg font-bold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transform hover:-translate-y-0.5 transition-all"
                        >
                          <Send className="w-4 h-4" />
                          <span>Post Comment</span>
                        </button>
                      </div>

                      {/* Uploaded Files Preview */}
                      {uploadedFiles.length > 0 && (
                        <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
                          {uploadedFiles.map((file, idx) => (
                            <div key={idx} className="relative group w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                              <img
                                src={URL.createObjectURL(file)}
                                alt="preview"
                                className="w-full h-full object-cover"
                              />
                              <button
                                onClick={() => removeFile(idx)}
                                className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </form>

                {/* Comments List */}
                <div className="space-y-8">
                  {loading ? (
                    <div className="text-center py-10">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mx-auto mb-4"></div>
                      <p className="text-gray-500">Loading community discussions...</p>
                    </div>
                  ) : comments.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                      No discussions yet. Be the first to start one!
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment._id} className="group relative">
                        <div className="flex space-x-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full flex items-center justify-center text-primary-600 shrink-0 font-bold">
                            {comment.userName.charAt(0)}
                          </div>
                          <div className="flex-grow">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-bold text-gray-900">{comment.userName}</h4>
                              <span className="text-xs text-gray-400">{comment.timestamp}</span>
                            </div>
                            <p className="text-gray-700 leading-relaxed mb-4">{comment.text}</p>
                            
                            {comment.media && comment.media.length > 0 && (
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                                {comment.media.map((m, i) => (
                                  <div key={i} className="rounded-xl overflow-hidden border border-gray-100 aspect-square">
                                    {m.type === 'image' ? (
                                      <img src={m.url} alt="User upload" className="w-full h-full object-cover" />
                                    ) : (
                                      <video src={m.url} className="w-full h-full object-cover" controls />
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center space-x-6">
                            <button
                              onClick={() => toggleLike(comment._id)}
                              className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${
                                comment.hasLiked ? 'text-primary-600' : 'text-gray-500 hover:text-primary-600'
                              }`}
                            >
                              <Heart className={`w-4 h-4 ${comment.hasLiked ? 'fill-current' : ''}`} />
                              <span>{comment.likes}</span>
                            </button>
                            <button 
                              onClick={() => setShowReplyInput({ ...showReplyInput, [comment._id]: !showReplyInput[comment._id] })}
                              className="flex items-center space-x-1.5 text-sm font-medium text-gray-500 hover:text-secondary-600 transition-colors"
                            >
                              <MessageSquare className="w-4 h-4" />
                              <span>{comment.replies.length} Replies</span>
                            </button>
                            <button 
                              onClick={() => handleShare(comment._id)}
                              className="flex items-center space-x-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                            >
                              <Share2 className="w-4 h-4" />
                              <span>{comment.shareCount || 0}</span>
                            </button>
                          </div>

                          {/* Replies Section */}
                          {comment.replies.length > 0 && (
                            <div className="mt-4 space-y-4 pl-6 border-l-2 border-gray-100">
                              {comment.replies.map((reply, idx) => (
                                <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="font-bold text-sm text-gray-900">{reply.userName}</span>
                                    <span className="text-[10px] text-gray-400">{new Date(reply.createdAt).toLocaleDateString()}</span>
                                  </div>
                                  <p className="text-sm text-gray-700">{reply.text}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Reply Input */}
                          {showReplyInput[comment._id] && (
                            <div className="mt-4 flex space-x-2">
                              <input 
                                type="text"
                                value={replyText[comment._id] || ''}
                                onChange={(e) => setReplyText({ ...replyText, [comment._id]: e.target.value })}
                                placeholder="Write a reply..."
                                className="flex-grow bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                              />
                              <button 
                                onClick={() => handleAddReply(comment._id)}
                                className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors"
                              >
                                Reply
                              </button>
                            </div>
                          )}
                        </div>
                          <button className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Feedback & Support */}
          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              <div className="p-6 bg-gradient-to-r from-secondary-600 to-primary-600 text-white">
                <div className="flex items-center space-x-2">
                  <HelpCircle className="w-6 h-6" />
                  <h2 className="text-xl font-bold">Feedback & Support</h2>
                </div>
              </div>

              <div className="p-6">
                {submitted ? (
                  <div className="text-center py-12 animate-in fade-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="w-12 h-12" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h3>
                    <p className="text-gray-600">Your feedback has been received. Our team will look into it shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Issue Type</label>
                      <select
                        value={feedback.type}
                        onChange={(e) => setFeedback({ ...feedback, type: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary-500 outline-none transition-all"
                      >
                        <option>Feedback</option>
                        <option>Technical Issue</option>
                        <option>Feature Request</option>
                        <option>Pricing Concern</option>
                        <option>Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
                      <input
                        type="text"
                        required
                        value={feedback.subject}
                        onChange={(e) => setFeedback({ ...feedback, subject: e.target.value })}
                        placeholder="Short summary of your concern"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary-500 outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Detailed Message</label>
                      <textarea
                        required
                        value={feedback.message}
                        onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
                        placeholder="Tell us more about your experience or the issue you encountered..."
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary-500 outline-none transition-all h-40 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 bg-gradient-to-r from-secondary-600 to-primary-600 text-white rounded-xl font-bold shadow-lg shadow-secondary-500/30 hover:shadow-secondary-500/50 transform hover:-translate-y-1 transition-all flex items-center justify-center space-x-2"
                    >
                      <Send className="w-5 h-5" />
                      <span>Submit Feedback</span>
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Quick Support Card */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-white/20 transition-all duration-500"></div>
              <h3 className="text-xl font-bold mb-4 relative z-10">Need Instant Help?</h3>
              <p className="text-gray-300 text-sm mb-6 relative z-10">Our support team is available 24/7 to help you with any queries.</p>
              <button className="w-full py-3 bg-white text-gray-900 rounded-xl font-bold hover:bg-gray-100 transition-colors relative z-10">
                Chat with Support
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VoiceOfCustomer;
