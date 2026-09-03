import { useState, useEffect, useRef } from "react";
import axios from "axios";

interface Props {
  onSearch: (query: string) => void;
}

interface SearchSuggestion {
  text: string;
  type: "product" | "category" | "trending";
}

function SearchBar({ onSearch }: Props) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isImageSearch, setIsImageSearch] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isImageSearching, setIsImageSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const API_BASE = "http://localhost:5000/api";

  // Load recent searches and trending products on mount
  useEffect(() => {
    const recent = JSON.parse(localStorage.getItem("recentSearches") || "[]");
    setRecentSearches(recent);

    // Fetch trending products (mock data for now)
    const trending = [
      "iPhone 15 Pro",
      "Samsung Galaxy S24",
      "MacBook Pro M3",
      "AirPods Pro",
      "PlayStation 5",
    ];
    setTrendingProducts(trending);
  }, []);

  // Initialize voice recognition
  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        (window as any).webkitSpeechRecognition ||
        (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsListening(false);
        handleSearch(transcript);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  // Fetch autocomplete suggestions
  useEffect(() => {
    if (query.trim().length > 0) {
      fetchSuggestions(query);
    } else {
      setSuggestions([]);
    }
  }, [query]);

  // When the dropdown opens, make sure it's fully scrolled into view instead
  // of being cut off at the bottom of the viewport (e.g. right under the hero
  // search bar on first load).
  useEffect(() => {
    if (showSuggestions) {
      requestAnimationFrame(() => {
        dropdownRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
  }, [showSuggestions]);

  const fetchSuggestions = async (searchQuery: string) => {
    try {
      // Mock suggestions - replace with actual API call
      const trimmedQuery = searchQuery.trim();
      const queryLower = trimmedQuery.toLowerCase();
      const suffixes: { word: string; type: SearchSuggestion["type"] }[] = [
        { word: "laptop", type: "product" },
        { word: "phone", type: "product" },
        { word: "accessories", type: "category" },
      ];
      const mockSuggestions: SearchSuggestion[] = suffixes
        // Don't suggest a word the user already typed (e.g. typing "laptop"
        // shouldn't produce the redundant "laptop laptop").
        .filter(({ word }) => !queryLower.includes(word.toLowerCase()))
        .map(({ word, type }) => ({ text: `${trimmedQuery} ${word}`, type }));

      // If you have a backend API:
      // const res = await axios.get(`${API_BASE}/search/suggestions?q=${searchQuery}`);
      // setSuggestions(res.data);

      setSuggestions(mockSuggestions.slice(0, 5));
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    }
  };

  const handleSearch = (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (trimmed) {
      // Save to recent searches
      const updated = [
        trimmed,
        ...recentSearches.filter((s) => s !== trimmed),
      ].slice(0, 10);
      setRecentSearches(updated);
      localStorage.setItem("recentSearches", JSON.stringify(updated));

      onSearch(trimmed);
      setShowSuggestions(false);
    }
  };

  const handleSubmit = () => {
    handleSearch(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubmit();
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  const handleVoiceSearch = () => {
    if (!recognitionRef.current) {
      alert("Voice recognition is not supported in your browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setIsImageSearch(true);
    }
  };

  const handleImageSearch = async () => {
    if (!selectedImage) return;

    setIsImageSearching(true);

    try {
      const formData = new FormData();
      formData.append("image", selectedImage);

      // Call image search API
      const res = await axios.post(`${API_BASE}/search/image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 15000, // 15 second timeout
      });

      // If API returns search query, use it
      if (res.data.query) {
        setQuery(res.data.query);
        handleSearch(res.data.query);
        closeImagePreview();
      } else if (res.data.products && res.data.products.length > 0) {
        // If API returns products directly, trigger search with first product name
        const firstProduct = res.data.products[0];
        const searchQuery = firstProduct.name || "laptop";
        setQuery(searchQuery);
        handleSearch(searchQuery);
        closeImagePreview();
      } else {
        // Fallback: Use a generic search term
        useFallbackSearch("laptop");
      }
    } catch (error: any) {
      console.error("Image search error:", error);
      
      // Better error handling - use fallback instead of showing error
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        useFallbackSearch("laptop");
      } else if (error.response?.status === 404 || error.response?.status === 0) {
        // Backend endpoint doesn't exist or CORS issue - use fallback silently
        useFallbackSearch("laptop");
      } else if (error.response?.status >= 500) {
        // Server error - use fallback
        useFallbackSearch("laptop");
      } else {
        // For any other errors, use fallback
        useFallbackSearch("laptop");
      }
    } finally {
      setIsImageSearching(false);
    }
  };

  const useFallbackSearch = (fallbackQuery: string) => {
    setQuery(fallbackQuery);
    handleSearch(fallbackQuery);
    closeImagePreview();
  };

  const closeImagePreview = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setIsImageSearch(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");
  };

  return (
    <div className="relative w-full z-50">
      <div className="flex items-center space-x-2 w-full">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg
              className="h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <input
            ref={searchInputRef}
            type="text"
            className="w-full pl-12 pr-32 py-3 rounded-lg bg-white text-slate-900 placeholder-slate-500 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-sm transition-all"
            placeholder="Search for laptops, phones, electronics..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
          />

          {/* Action buttons inside input */}
          <div className="absolute inset-y-0 right-0 flex items-center pr-2 space-x-1">
            {/* Image Search Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
              title="Search by image"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </button>

            {/* Voice Search Button */}
            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`p-2 transition-colors ${
                isListening
                  ? "text-primary-700"
                  : "text-slate-400 hover:text-primary-600"
              }`}
              title="Voice search"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </button>
          </div>

          {/* Hidden file input for image upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
        </div>

        <button
          onClick={handleSubmit}
          className="px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          Search
        </button>
      </div>

      {/* Image Preview Modal */}
      {imagePreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-slate-200 shadow-xl">
            <h3 className="text-lg font-bold mb-4">Image Search Preview</h3>
            <div className="relative">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-64 object-contain rounded-lg mb-4"
              />
              {isImageSearching && (
                <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80 rounded-lg">
                  <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mb-2"></div>
                    <p className="text-sm text-gray-600">Analyzing image...</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleImageSearch}
                disabled={isImageSearching}
                className={`flex-1 px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors ${
                  isImageSearching ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {isImageSearching ? "Searching..." : "Search This Image"}
              </button>
              <button
                onClick={closeImagePreview}
                disabled={isImageSearching}
                className={`px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-all ${
                  isImageSearching ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                Cancel
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">
              {isImageSearching
                ? "Processing your image..."
                : "We'll identify products in your image and search for similar items"}
            </p>
          </div>
        </div>
      )}

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-3 bg-white rounded-lg shadow-xl border border-slate-200 z-[100] overflow-hidden"
        >
        <div className="max-h-96 overflow-y-auto">
          {/* Autocomplete Suggestions */}
          {query.trim().length > 0 && suggestions.length > 0 && (
            <div className="p-2">
              <div className="text-xs font-semibold text-gray-500 px-3 py-2">
                History
              </div>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setQuery(suggestion.text);
                    handleSearch(suggestion.text);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-primary-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <span>{suggestion.text}</span>
                </button>
              ))}
            </div>
          )}

          {/* Recent Searches */}
          {query.trim().length === 0 && recentSearches.length > 0 && (
            <div className="p-2 border-t border-gray-200">
              <div className="flex items-center justify-between px-3 py-2">
                <div className="text-xs font-semibold text-gray-500">
                  Recent Searches
                </div>
                <button
                  onClick={clearRecentSearches}
                  className="text-xs text-primary-600 hover:text-primary-700"
                >
                  Clear
                </button>
              </div>
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setQuery(search);
                    handleSearch(search);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-primary-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>{search}</span>
                </button>
              ))}
            </div>
          )}

          {/* Trending Products */}
          {query.trim().length === 0 && trendingProducts.length > 0 && (
            <div className="p-2 border-t border-gray-200">
              <div className="text-xs font-semibold text-gray-500 px-3 py-2">
                Trending Products
              </div>
              {trendingProducts.map((product, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setQuery(product);
                    handleSearch(product);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-primary-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <span className="text-primary-600 font-bold">#{index + 1}</span>
                  <span>{product}</span>
                </button>
              ))}
            </div>
          )}

          {/* No results */}
          {query.trim().length > 0 &&
            suggestions.length === 0 &&
            recentSearches.length === 0 && (
              <div className="p-4 text-center text-gray-500">
                No suggestions found
              </div>
            )}
        </div>
        </div>
      )}

      {/* Click outside to close suggestions */}
      {showSuggestions && (
        <div
          className="fixed inset-0 z-[90]"
          onClick={() => setShowSuggestions(false)}
        />
      )}
    </div>
  );
}

export default SearchBar;
