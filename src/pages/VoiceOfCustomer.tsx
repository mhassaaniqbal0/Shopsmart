import React, { useState, useRef, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { API_URL, errorMessage } from '../lib/api';
import { vocService, type Comment as BaseComment } from '../services/vocService';
import { Heart, ImagePlus, MessageSquare, Share2, X } from 'lucide-react';

const ICON = { className: 'h-4 w-4', strokeWidth: 1.5 };

interface Comment extends BaseComment {
  hasLiked: boolean;
  timestamp: string;
}

const VoiceOfCustomer: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});
  const [showReplyInput, setShowReplyInput] = useState<{ [key: string]: boolean }>({});
  const [feedback, setFeedback] = useState({ subject: '', message: '', type: 'Feedback' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
          timestamp: c.createdAt ? new Date(c.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '',
          replies: Array.isArray(c.replies) ? c.replies : [],
          media: (c.media || []).map((m) => ({
            ...m,
            url: m.url ? (m.url.startsWith('http') ? m.url : `${API_URL}${m.url}`) : ''
          }))
        }));
        setComments(formattedComments);
      } catch (error) {
        toast.error(errorMessage(error, "Couldn't load the discussions."));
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
    if (!isAuthenticated) return void toast.error('Please log in to post.');
    if (uploadedFiles.reduce((sum, f) => sum + f.size, 0) > 4 * 1024 * 1024)
      return void toast.error('Photos and videos can be up to 4 MB per post.');

    try {
      const formData = new FormData();
      formData.append('text', newComment);
      uploadedFiles.forEach(file => {
        formData.append('media', file);
      });

      const savedComment = await vocService.postComment(formData);
      
      const formattedNewComment: Comment = {
        ...savedComment,
        media: (savedComment.media || []).map((m) => ({
          ...m,
          url: m.url.startsWith('http') ? m.url : `${API_URL}${m.url}`
        })),
        hasLiked: false,
        timestamp: 'Just now',
        replies: savedComment.replies || []
      };

      setComments((prevComments) => [formattedNewComment, ...prevComments]);
      setNewComment('');
      setUploadedFiles([]);
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't post your comment."));
    }
  };

  const handleAddReply = async (commentId: string) => {
    const text = replyText[commentId];
    if (!text?.trim()) return;
    if (!isAuthenticated) return void toast.error('Please log in to reply.');

    try {
      const updatedComment = await vocService.addReply(commentId, text);
      
      setComments((prevComments) => prevComments.map(c => c._id === commentId ? {
        ...c,
        replies: updatedComment.replies
      } : c));

      setReplyText({ ...replyText, [commentId]: '' });
      setShowReplyInput({ ...showReplyInput, [commentId]: false });
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't post your reply."));
    }
  };

  const handleShare = async (commentId: string) => {
    if (!isAuthenticated) return void toast.error('Please log in to share.');
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/voice-of-customer`);
      const { shareCount } = await vocService.shareComment(commentId);
      setComments(comments.map(c => c._id === commentId ? { ...c, shareCount } : c));
      toast.success('Link copied');
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't share this."));
    }
  };

  const toggleLike = async (id: string) => {
    if (!isAuthenticated) return void toast.error('Please log in to like posts.');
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
      toast.error(errorMessage(error, "Couldn't save your like."));
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.subject.trim() || !feedback.message.trim()) return;
    if (!isAuthenticated) return void toast.error('Please log in to send feedback.');

    try {
      await vocService.submitFeedback(feedback);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFeedback({ subject: '', message: '', type: 'Feedback' });
      }, 3000);
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't send your feedback."));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedFiles([...uploadedFiles, ...Array.from(e.target.files)].slice(0, 4));
      e.target.value = '';
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const action = 'inline-flex items-center gap-2 h-8 text-sm transition-colors duration-150';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-4xl font-medium">Community and feedback</h1>
        <p className="mt-3 max-w-xl text-lg text-ink-2">
          Found a wrong price, a good deal or a store worth adding? Tell other shoppers, or tell us
        </p>

        <div className="mt-12 grid lg:grid-cols-[1fr_320px] gap-12 items-start">
          <section>
            <form onSubmit={handleAddComment} className="panel p-4">
              <label htmlFor="post" className="sr-only">Write a post</label>
              <textarea
                id="post"
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a post"
                className="field"
              />
              {uploadedFiles.length > 0 && (
                <ul className="flex flex-wrap gap-2 mt-3">
                  {uploadedFiles.map((file, idx) => (
                    <li key={idx} className="flex items-center gap-1 h-8 pl-3 rounded-lg bg-raised text-sm">
                      <span className="max-w-40 truncate">{file.name}</span>
                      <button type="button" aria-label={`Remove ${file.name}`} onClick={() => removeFile(idx)} className="h-8 w-8 flex items-center justify-center text-ink-2 hover:text-ink">
                        <X {...ICON} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex items-center justify-between gap-3 mt-3">
                <button type="button" onClick={() => fileInputRef.current?.click()} className="btn -ml-2 px-2 text-ink-2 hover:text-ink">
                  <ImagePlus className="h-[18px] w-[18px]" strokeWidth={1.5} /> Add photo or video
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                  className="hidden"
                />
                <button type="submit" className="btn-primary">Post</button>
              </div>
            </form>

            {loading ? (
              <p role="status" className="py-12 text-ink-2">Loading posts</p>
            ) : comments.length === 0 ? (
              <p className="py-12 text-ink-2">No posts yet</p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {comments.map((comment) => (
                  <li key={comment._id} className="py-6">
                    <p className="text-sm">
                      <span className="font-medium">{comment.userName}</span>
                      <span className="ml-2 text-ink-3">{comment.timestamp}</span>
                    </p>
                    <p className="mt-2 leading-6 whitespace-pre-line break-words">{comment.text}</p>

                    {comment.media.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                        {comment.media.map((m, i) =>
                          m.type === 'image' ? (
                            <img key={i} src={m.url} alt={`Posted by ${comment.userName}`} loading="lazy" className="aspect-square w-full object-cover rounded-lg" />
                          ) : (
                            <video key={i} src={m.url} controls className="aspect-square w-full object-cover rounded-lg bg-ink" />
                          )
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-6 mt-3 text-ink-2 tabular-nums">
                      <button
                        onClick={() => toggleLike(comment._id)}
                        aria-pressed={comment.hasLiked}
                        aria-label={`Like, ${comment.likes}`}
                        className={`${action} ${comment.hasLiked ? 'text-bottle font-medium' : 'hover:text-ink'}`}
                      >
                        <Heart {...ICON} fill={comment.hasLiked ? 'currentColor' : 'none'} /> {comment.likes}
                      </button>
                      <button
                        onClick={() => setShowReplyInput({ ...showReplyInput, [comment._id]: !showReplyInput[comment._id] })}
                        className={`${action} hover:text-ink`}
                      >
                        <MessageSquare {...ICON} /> Reply
                      </button>
                      <button onClick={() => handleShare(comment._id)} className={`${action} hover:text-ink`}>
                        <Share2 {...ICON} /> Share{comment.shareCount ? ` (${comment.shareCount})` : ''}
                      </button>
                    </div>

                    {comment.replies.length > 0 && (
                      <ul className="mt-4 pl-4 border-l border-line space-y-4">
                        {comment.replies.map((reply, idx) => (
                          <li key={idx} className="text-sm">
                            <span className="font-medium">{reply.userName}</span>
                            <span className="ml-2 text-ink-3">{new Date(reply.createdAt).toLocaleDateString([], { dateStyle: 'medium' })}</span>
                            <p className="mt-1 leading-5 break-words">{reply.text}</p>
                          </li>
                        ))}
                      </ul>
                    )}

                    {showReplyInput[comment._id] && (
                      <form
                        className="mt-4 flex gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleAddReply(comment._id);
                        }}
                      >
                        <input
                          aria-label={`Reply to ${comment.userName}`}
                          autoFocus
                          value={replyText[comment._id] || ''}
                          onChange={(e) => setReplyText({ ...replyText, [comment._id]: e.target.value })}
                          className="field h-10"
                        />
                        <button type="submit" className="btn-primary">Reply</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside>
            <h2 className="text-xl font-medium">Write to us privately</h2>
            {submitted ? (
              <p role="status" className="mt-4 text-good font-medium">Feedback sent</p>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="fb-type" className="label">Topic</label>
                  <select id="fb-type" value={feedback.type} onChange={(e) => setFeedback({ ...feedback, type: e.target.value })} className="field">
                    <option>Feedback</option>
                    <option value="Technical Issue">Technical issue</option>
                    <option value="Feature Request">Feature request</option>
                    <option value="Pricing Concern">Pricing concern</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="fb-subject" className="label">Subject</label>
                  <input id="fb-subject" required value={feedback.subject} onChange={(e) => setFeedback({ ...feedback, subject: e.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor="fb-message" className="label">Message</label>
                  <textarea id="fb-message" required rows={5} value={feedback.message} onChange={(e) => setFeedback({ ...feedback, message: e.target.value })} className="field" />
                </div>
                <button type="submit" className="btn-quiet w-full">Send feedback</button>
              </form>
            )}
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VoiceOfCustomer;
