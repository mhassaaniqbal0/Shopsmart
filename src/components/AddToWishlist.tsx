import { useState } from "react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../lib/api";
import { wishlistService, type Wishlist } from "../services/wishlistService";
import { formatPrice, type Offer } from "../types/Product";

export default function AddToWishlist({ offer }: { offer: Offer }) {
  const { isAuthenticated } = useAuth();
  const [lists, setLists] = useState<Wishlist[] | null>(null);

  if (!isAuthenticated)
    return (
      <p className="text-sm text-ink-2">
        <Link to="/login" className="link">Log in</Link> to save this to a wishlist
      </p>
    );

  const open = async () => {
    try {
      setLists(await wishlistService.getUserWishlists());
    } catch (e) {
      toast.error(errorMessage(e, "Couldn't load your wishlists."));
    }
  };

  const add = async (id: string) => {
    try {
      await wishlistService.addProduct(id, {
        productId: offer.url,
        productName: offer.title,
        price: formatPrice(offer.price),
        image: offer.image,
        platform: offer.store,
      });
      toast.success("Saved to your wishlist");
      setLists(null);
    } catch (e) {
      toast.error(errorMessage(e, "Couldn't save this product."));
    }
  };

  if (!lists)
    return (
      <button onClick={open} className="btn-quiet">
        <Heart className="h-4 w-4" strokeWidth={1.5} aria-hidden /> Save to wishlist
      </button>
    );
  if (!lists.length)
    return <Link to="/wishlist" className="link">Create your first wishlist</Link>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-ink-2">Save to</span>
      {lists.map((w) => (
        <button key={w._id} onClick={() => add(w._id)} className="btn-quiet">
          {w.name}
        </button>
      ))}
    </div>
  );
}
