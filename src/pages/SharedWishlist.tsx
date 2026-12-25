import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import ProductImage from "../components/ProductImage";
import { errorMessage } from "../lib/api";
import { wishlistService, type Wishlist } from "../services/wishlistService";

export default function SharedWishlist() {
  const { token = "" } = useParams();
  const [list, setList] = useState<Wishlist | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    wishlistService
      .getSharedWishlist(token)
      .then(setList)
      .catch((e) => setError(errorMessage(e, "Couldn't load this wishlist.")));
  }, [token]);

  const owner = list?.user?.name || list?.user?.firstName;
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {error && <p role="alert" className="text-center py-12 font-medium">{error}</p>}
        {list && (
          <>
            <h1 className="text-3xl font-medium">{list.name}</h1>
            <p className="text-ink-2 mt-2">{[owner && `Shared by ${owner}`, list.description].filter(Boolean).join(", ")}</p>
            {list.products.length > 0 && (
              <ul className="panel mt-8 divide-y divide-line overflow-hidden">
                {list.products.map((p) => (
                  <li key={p.productId}>
                    <a href={p.productId} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 hover:bg-page transition-colors duration-150">
                      <ProductImage src={p.image} className="h-16 w-16" />
                      <div className="min-w-0">
                        <h2 className="font-sans font-medium line-clamp-2">{p.productName}</h2>
                        <p className="mt-1 text-sm text-ink-2 tabular-nums">{p.price} at {p.platform} when saved</p>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {!list.products.length && <p className="py-12 text-center text-ink-2">This list is empty</p>}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
