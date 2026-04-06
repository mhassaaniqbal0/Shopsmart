import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { wishlistService, type Wishlist, type WishlistItem } from '../services/wishlistService';
import { 
  Heart, 
  Plus, 
  Trash2, 
  Share2, 
  ShoppingBag, 
  MoreVertical,
  ChevronRight,
  Globe,
  Lock,
  X,
  Copy,
  CheckCircle2,
  Folder
} from 'lucide-react';

const WishlistPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [activeWishlist, setActiveWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWishlist, setNewWishlist] = useState({ name: '', description: '', isPublic: false });
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    // Only fetch if authenticated and we have a user
    if (isAuthenticated) {
      fetchWishlists();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchWishlists = async () => {
    try {
      const data = await wishlistService.getUserWishlists();
      console.log("Fetched wishlists:", data);
      const safeData = Array.isArray(data) ? data : [];
      setWishlists(safeData);
      
      if (safeData.length > 0) {
        if (!activeWishlist) {
          setActiveWishlist(safeData[0]);
        } else {
          const updated = safeData.find((w: Wishlist) => w._id === activeWishlist._id);
          if (updated) setActiveWishlist(updated);
        }
      }
    } catch (error) {
      console.error('Error fetching wishlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await wishlistService.createWishlist(newWishlist);
      setWishlists([created, ...wishlists]);
      setActiveWishlist(created);
      setShowCreateModal(false);
      setNewWishlist({ name: '', description: '', isPublic: false });
    } catch (error) {
      alert('Error creating wishlist');
    }
  };

  const handleDeleteWishlist = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this wishlist?')) return;
    try {
      await wishlistService.deleteWishlist(id);
      const updated = wishlists.filter(w => w._id !== id);
      setWishlists(updated);
      if (activeWishlist?._id === id) {
        setActiveWishlist(updated.length > 0 ? updated[0] : null);
      }
    } catch (error) {
      alert('Error deleting wishlist');
    }
  };

  const handleRemoveProduct = async (wishlistId: string, productId: string) => {
    try {
      const updated = await wishlistService.removeProduct(wishlistId, productId);
      setWishlists(wishlists.map(w => w._id === wishlistId ? updated : w));
      if (activeWishlist?._id === wishlistId) {
        setActiveWishlist(updated);
      }
    } catch (error) {
      alert('Error removing product');
    }
  };

  const copyShareLink = (token?: string) => {
    if (!token) return;
    const link = `${window.location.origin}/wishlist/shared/${token}`;
    navigator.clipboard.writeText(link);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <main className="flex-grow flex items-center justify-center p-4 text-center">
          <div className="max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
            <Heart className="w-16 h-16 text-primary-500 mx-auto mb-6 opacity-20" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h2>
            <p className="text-gray-600 mb-8">Login to your ShopSmart account to start creating and managing your wishlists.</p>
            <a href="/login" className="block w-full py-3 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-xl font-bold shadow-lg shadow-primary-500/30">
              Log In Now
            </a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 py-12 w-full">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar: Wishlist Management */}
          <div className="w-full md:w-80 shrink-0">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 bg-gradient-to-r from-primary-600 to-secondary-600 text-white flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Folder className="w-5 h-5" />
                  <h2 className="text-lg font-bold">My Lists</h2>
                </div>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="p-1.5 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
                {wishlists.map((w) => (
                  <button
                    key={w._id}
                    onClick={() => setActiveWishlist(w)}
                    className={`w-full p-4 rounded-xl flex items-center justify-between transition-all group ${
                      activeWishlist?._id === w._id 
                        ? 'bg-primary-50 border-2 border-primary-500 text-primary-700' 
                        : 'bg-gray-50 border-2 border-transparent text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3 text-left">
                      <div className={`p-2 rounded-lg ${activeWishlist?._id === w._id ? 'bg-primary-100' : 'bg-white'}`}>
                        {w.isPublic ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm truncate max-w-[120px]">{w.name}</h3>
                        <p className="text-[10px] opacity-70">{w.products?.length || 0} products</p>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform ${activeWishlist?._id === w._id ? 'rotate-90' : 'group-hover:translate-x-1'}`} />
                  </button>
                ))}
                
                {wishlists.length === 0 && !loading && (
                  <div className="text-center py-10 opacity-40">
                    <Heart className="w-10 h-10 mx-auto mb-2" />
                    <p className="text-xs">No wishlists yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content: Wishlist Details */}
          <div className="flex-grow space-y-8">
            {activeWishlist ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Wishlist Header */}
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-500"></div>
                  
                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <h1 className="text-3xl font-black text-gray-900">{activeWishlist.name}</h1>
                          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            activeWishlist.isPublic ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {activeWishlist.isPublic ? 'Public List' : 'Private List'}
                          </div>
                        </div>
                        <p className="text-gray-500">{activeWishlist.description || 'No description provided'}</p>
                      </div>
                      
                      <div className="flex space-x-2">
                        {activeWishlist.isPublic && (
                          <button 
                            onClick={() => copyShareLink(activeWishlist.shareToken)}
                            className="p-3 bg-primary-100 text-primary-600 rounded-2xl hover:bg-primary-600 hover:text-white transition-all transform hover:-translate-y-1"
                            title="Copy Share Link"
                          >
                            {copySuccess ? <CheckCircle2 className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
                          </button>
                        )}
                        <button 
                          onClick={() => handleDeleteWishlist(activeWishlist._id)}
                          className="p-3 bg-red-100 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all transform hover:-translate-y-1"
                          title="Delete Wishlist"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(activeWishlist.products || []).map((p) => (
                    <div key={p.productId} className="bg-white rounded-3xl p-5 shadow-lg border border-gray-100 group hover:shadow-2xl transition-all duration-300 relative">
                      <button 
                        onClick={() => handleRemoveProduct(activeWishlist._id, p.productId)}
                        className="absolute top-4 right-4 p-2 bg-red-50 text-red-500 rounded-xl opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all z-10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="aspect-square bg-gray-50 rounded-2xl mb-4 overflow-hidden p-4 relative group-hover:scale-[1.02] transition-transform">
                        <img src={p.image} alt={p.productName} className="w-full h-full object-contain" />
                        <div className="absolute bottom-3 right-3">
                          <span className={`px-3 py-1 rounded-lg text-[10px] font-bold text-white uppercase shadow-lg ${
                            p.platform === 'daraz' ? 'bg-orange-500' : 'bg-primary-600'
                          }`}>
                            {p.platform}
                          </span>
                        </div>
                      </div>

                      <h4 className="font-bold text-gray-900 mb-2 line-clamp-2 min-h-[2.5rem]">{p.productName}</h4>
                      <div className="flex items-center justify-between">
                        <span className="text-xl font-black text-primary-600">{p.price}</span>
                        <a 
                          href="#" 
                          className="p-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-primary-600 hover:text-white transition-all"
                        >
                          <ShoppingBag className="w-5 h-5" />
                        </a>
                      </div>
                    </div>
                  ))}

                  {activeWishlist.products.length === 0 && (
                    <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
                      <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-gray-400">Your wishlist is empty</h3>
                      <p className="text-gray-400">Add products from Daraz or Alibaba to save them here!</p>
                      <a href="/" className="inline-block mt-6 px-8 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors">
                        Browse Products
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-xl border border-gray-100">
                <Folder className="w-24 h-24 text-primary-100 mb-6 animate-bounce" />
                <h2 className="text-2xl font-bold text-gray-400">Select a wishlist to view items</h2>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Create Wishlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 bg-gradient-to-r from-primary-600 to-secondary-600 text-white flex items-center justify-between">
              <h2 className="text-xl font-bold">Create New Wishlist</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-1 hover:bg-white/20 rounded-lg">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleCreateWishlist} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Wishlist Name</label>
                <input
                  type="text"
                  required
                  value={newWishlist.name}
                  onChange={(e) => setNewWishlist({ ...newWishlist, name: e.target.value })}
                  placeholder="e.g. Birthday Wishlist, Office Gear"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description (Optional)</label>
                <textarea
                  value={newWishlist.description}
                  onChange={(e) => setNewWishlist({ ...newWishlist, description: e.target.value })}
                  placeholder="What's this list for?"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary-500 outline-none transition-all h-24 resize-none"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${newWishlist.isPublic ? 'bg-green-100 text-green-600' : 'bg-primary-100 text-primary-600'}`}>
                    {newWishlist.isPublic ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">Public Wishlist</h4>
                    <p className="text-[10px] text-gray-500">Allow sharing via link</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setNewWishlist({ ...newWishlist, isPublic: !newWishlist.isPublic })}
                  className={`w-12 h-6 rounded-full transition-colors relative ${newWishlist.isPublic ? 'bg-primary-600' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${newWishlist.isPublic ? 'right-1' : 'left-1'}`}></div>
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-xl font-bold shadow-lg shadow-primary-500/30 transform hover:-translate-y-1 transition-all"
              >
                Create Wishlist
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default WishlistPage;
