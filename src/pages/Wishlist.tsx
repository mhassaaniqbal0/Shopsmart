import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../lib/api';
import { wishlistService, type Wishlist } from '../services/wishlistService';
import { ExternalLink, Plus, Share2, Trash2, X } from 'lucide-react';
import ProductImage from '../components/ProductImage';

const ICON = { className: 'h-[18px] w-[18px]', strokeWidth: 1.5 };

const WishlistPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [activeWishlist, setActiveWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const createDialog = useRef<HTMLDialogElement>(null);
  const [newWishlist, setNewWishlist] = useState({ name: '', description: '', isPublic: false });

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    wishlistService
      .getUserWishlists()
      .then((lists) => {
        setWishlists(lists);
        setActiveWishlist(lists[0] ?? null);
      })
      .catch((error) => toast.error(errorMessage(error, "Couldn't load your wishlists.")))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleCreateWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await wishlistService.createWishlist(newWishlist);
      setWishlists([created, ...wishlists]);
      setActiveWishlist(created);
      createDialog.current?.close();
      setNewWishlist({ name: '', description: '', isPublic: false });
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't create the wishlist."));
    }
  };

  const handleDeleteWishlist = async (id: string) => {
    if (!window.confirm('Delete this wishlist? This cannot be undone.')) return;
    try {
      await wishlistService.deleteWishlist(id);
      const updated = wishlists.filter(w => w._id !== id);
      setWishlists(updated);
      if (activeWishlist?._id === id) {
        setActiveWishlist(updated.length > 0 ? updated[0] : null);
      }
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't delete the wishlist."));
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
      toast.error(errorMessage(error, "Couldn't remove the product."));
    }
  };

  const copyShareLink = async (token?: string) => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/wishlist/shared/${token}`);
      toast.success('Link copied');
    } catch {
      toast.error("Couldn't copy the link.");
    }
  };

  let content;
  if (loading) {
    content = <p role="status" className="py-24 text-center text-ink-2">Loading your wishlists</p>;
  } else if (!isAuthenticated) {
    content = (
      <div className="max-w-xl py-12">
        <h1 className="text-4xl font-medium">Keep the things you're still deciding on</h1>
        <p className="mt-4 mb-8 text-lg text-ink-2">
          Save products from either store with the price you saw, then share the list with family or friends
        </p>
        <div className="flex gap-3">
          <Link to="/login" className="btn-primary">Log in</Link>
          <Link to="/register" className="btn-quiet">Create account</Link>
        </div>
      </div>
    );
  } else if (!activeWishlist) {
    content = (
      <div className="max-w-xl py-12">
        <h1 className="text-4xl font-medium">No wishlists yet</h1>
        <p className="mt-4 mb-8 text-lg text-ink-2">Make one, then save products to it from any search result</p>
        <button onClick={() => createDialog.current?.showModal()} className="btn-primary">New wishlist</button>
      </div>
    );
  } else {
    const list = activeWishlist;
    content = (
      <div className="grid md:grid-cols-[240px_1fr] gap-8 md:gap-12 items-start">
        <aside>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-sans text-sm font-medium">Your lists</h2>
            <button onClick={() => createDialog.current?.showModal()} aria-label="New wishlist" className="icon-btn -mr-2">
              <Plus {...ICON} />
            </button>
          </div>
          <ul className="space-y-0.5 max-h-[60vh] overflow-y-auto">
            {wishlists.map((w) => (
              <li key={w._id}>
                <button
                  onClick={() => setActiveWishlist(w)}
                  aria-current={w._id === list._id}
                  className={`w-full h-10 px-3 flex items-center justify-between gap-3 rounded-lg text-sm transition-colors duration-150 ${
                    w._id === list._id ? 'bg-raised font-medium' : 'text-ink-2 hover:bg-raised'
                  }`}
                >
                  <span className="truncate">{w.name}</span>
                  <span className="font-normal text-ink-3 tabular-nums">{w.products.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="min-w-0">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="min-w-0">
              <h1 className="text-3xl font-medium break-words">{list.name}</h1>
              <p className="mt-2 text-ink-2">
                {list.isPublic ? 'Anyone with the link can see this' : 'Only you can see this'}
              </p>
              {list.description && <p className="mt-1 text-ink-2">{list.description}</p>}
            </div>
            <div className="flex gap-2">
              {list.isPublic && (
                <button onClick={() => copyShareLink(list.shareToken)} className="btn-quiet">
                  <Share2 {...ICON} /> Copy link
                </button>
              )}
              <button onClick={() => handleDeleteWishlist(list._id)} aria-label="Delete wishlist" className="icon-btn">
                <Trash2 {...ICON} />
              </button>
            </div>
          </div>

          {list.products.length ? (
            <ul className="panel divide-y divide-line">
              {list.products.map((p) => (
                <li key={p.productId} className="flex items-center gap-4 p-4">
                  <ProductImage src={p.image} className="h-16 w-16" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium line-clamp-2">{p.productName}</h3>
                    <p className="mt-1 text-sm text-ink-2 tabular-nums">{p.price} at {p.platform} when saved</p>
                  </div>
                  <a href={p.productId} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.productName} at ${p.platform}`} className="icon-btn">
                    <ExternalLink {...ICON} />
                  </a>
                  <button onClick={() => handleRemoveProduct(list._id, p.productId)} aria-label={`Remove ${p.productName}`} className="icon-btn">
                    <Trash2 {...ICON} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="panel p-8">
              <p className="mb-4 text-ink-2">Nothing saved here yet. Open any search result and choose Save to wishlist.</p>
              <Link to="/" className="btn-primary">Search products</Link>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-12">{content}</main>

      <dialog ref={createDialog} aria-labelledby="new-wishlist" className="w-full max-w-md rounded-xl p-0 text-ink backdrop:bg-bottle-dark/60">
        <form onSubmit={handleCreateWishlist} className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 id="new-wishlist" className="text-2xl font-medium">New wishlist</h2>
            <button type="button" onClick={() => createDialog.current?.close()} aria-label="Close" className="icon-btn -mr-2">
              <X {...ICON} />
            </button>
          </div>
          <div>
            <label htmlFor="list-name" className="label">Name</label>
            <input
              id="list-name"
              required
              value={newWishlist.name}
              onChange={(e) => setNewWishlist({ ...newWishlist, name: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="list-description" className="label">Description (optional)</label>
            <textarea
              id="list-description"
              rows={3}
              value={newWishlist.description}
              onChange={(e) => setNewWishlist({ ...newWishlist, description: e.target.value })}
              className="field"
            />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={newWishlist.isPublic}
              onChange={(e) => setNewWishlist({ ...newWishlist, isPublic: e.target.checked })}
              className="h-4 w-4 accent-bottle"
            />
            Let anyone with the link see this list
          </label>
          <button type="submit" className="btn-primary w-full h-11">Create wishlist</button>
        </form>
      </dialog>

      <Footer />
    </div>
  );
};

export default WishlistPage;
