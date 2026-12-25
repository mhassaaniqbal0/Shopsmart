import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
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
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {error && <p role="alert" className="text-center py-12 font-semibold">{error}</p>}
        {list && (
          <>
            <h1 className="text-3xl font-bold">{list.name}</h1>
            <p className="text-slate-600 mt-1">{owner ? `Shared by ${owner}. ` : ""}{list.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
              {list.products.map((p) => (
                <a key={p.productId} href={p.productId} target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition">
                  {p.image && <img src={p.image} alt="" className="h-40 w-full object-contain" />}
                  <h2 className="font-semibold mt-3 line-clamp-2">{p.productName}</h2>
                  <p className="mt-2 text-sm text-slate-600">{p.platform}, <span className="font-bold text-slate-900">{p.price}</span> when saved</p>
                </a>
              ))}
            </div>
            {!list.products.length && <p className="py-12 text-center text-slate-600">This list is empty.</p>}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
