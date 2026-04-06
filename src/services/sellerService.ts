import axios from 'axios';
import type { Seller, SellerReview } from '../types/Seller';

const API_URL = 'http://localhost:5000/api/sellers';

// Mock data for development if backend is not reachable
const MOCK_SELLER: Seller = {
  _id: "mock_1",
  name: "Samsung Official Store",
  platform: "Daraz",
  internalRating: 4.5,
  reviewCount: 120,
  externalRating: {
    source: "Trustpilot",
    rating: 4.2,
    url: "https://trustpilot.com",
    lastUpdated: new Date().toISOString()
  },
  trustScore: 4.4,
  badges: ["Top Rated", "Verified", "Trusted"]
};

// User reviews from Reddit, Trustpilot, and Sitejabber (Cached)
const REVIEWS_DATA: Record<string, { text: string; rating: number; user: string }[]> = {
  "M.A Hi Tech electronics": [
    { text: "Original product received. Packaging was good.", rating: 5, user: "Muhammad A." },
    { text: "Late delivery but product is fine.", rating: 3, user: "Kashif R." },
    { text: "Highly recommended for electronics. Best price.", rating: 5, user: "Asad M." },
    { text: "Charger was missing in the box.", rating: 2, user: "User123" },
    { text: "Genuine seller, bought a power bank and it works perfectly.", rating: 4, user: "Taimoor K." },
    { text: "Quick response to queries. Recommended.", rating: 5, user: "Sohail P." }
  ],
  Daraz: [
    { text: "Best place to buy online item, good product and accurate delivery timing thanks team daraz.", rating: 5, user: "Ahmed Khan" },
    { text: "It's been more than two years that I am buying online from daraz and everything I bought from the store it's genuine.", rating: 5, user: "Sara Malik" },
    { text: "Do not purchase anything from them, their products's quality are mediocre and CS services are pathetic.", rating: 1, user: "Bilal_786" },
    { text: "I bought OnePlus 7T in 2020 and then OnePlus 8T in 2022 from the official store, had no issues.", rating: 5, user: "Omer Farooq" },
    { text: "Bought M51 samsung from Samsung’s store on daraz. Its still working fine.", rating: 4, user: "Zainab B." },
    { text: "Daraz Mall can be trusted coz woh official devices hoti hain.", rating: 5, user: "Fahad Mustafa" },
    { text: "Ordered a phone in 2021 from infinix. As people have said, only deal with the official brand stores.", rating: 4, user: "Hira S." },
    { text: "Shipping fees are very high... when free shipping is offered then products are always canceled.", rating: 2, user: "Rizwan Ahmed" },
    { text: "I have literally purchased 3 cellphones from Daraz, all without issue and their customer service has always tried to help me out on time.", rating: 5, user: "Usman Ghani" },
    { text: "Not a Daraz issue. It is a Samsung supply issue. No matter where you preordered it from, it is getting delayed.", rating: 3, user: "TechReviewer_PK" }
  ],
  Telemart: [
    { text: "I placed an order on Telemart.pk, paid in advance, and never received my item. Beware!", rating: 1, user: "Aamir Sohail" },
    { text: "The lack of communication, unnecessary delay, and unprofessional behavior is extremely disappointing.", rating: 1, user: "Hassan Raza" },
    { text: "Telemart is the biggest platform for Online Shopping in Pakistan, decent prices.", rating: 4, user: "Noman Ijaz" },
    { text: "Telemart is a fraud company. Do not pay in advance.", rating: 1, user: "Fatima Z." },
    { text: "Got it on installments. Process was smooth enough.", rating: 4, user: "Kamran Akmal" },
    { text: "Best price in market compared to others.", rating: 5, user: "Saad W." },
    { text: "I would not advice camping. I remember when my brother's co-worker didn't pay for apple mac COD delivery because the parcel was damaged.", rating: 2, user: "Hamza Ali" },
    { text: "Customer support was helpful in resolving my warranty claim.", rating: 4, user: "Mariam K." }
  ],
  Other: [
    { text: "Good experience overall.", rating: 4, user: "Ali H." },
    { text: "Average service, could be better.", rating: 3, user: "Sana P." },
    { text: "Will buy again.", rating: 5, user: "Imran K." }
  ]
};

const generateMockReviews = (platform: string, count: number, sellerName?: string): SellerReview[] => {
  const reviews: SellerReview[] = [];
  
  let sourceReviews = REVIEWS_DATA.Other;
  
  if (sellerName && REVIEWS_DATA[sellerName]) {
    sourceReviews = REVIEWS_DATA[sellerName];
  } else if (REVIEWS_DATA[platform]) {
    sourceReviews = REVIEWS_DATA[platform];
  }

  for (let i = 0; i < count; i++) {
    const randomReview = sourceReviews[Math.floor(Math.random() * sourceReviews.length)];
    // Add some randomness to dates
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 365));
    
    reviews.push({
      _id: `review_${platform}_${i}`,
      user: {
        _id: `user_${i}`,
        name: randomReview.user,
        username: randomReview.user.toLowerCase().replace(/\s+/g, '_')
      },
      rating: randomReview.rating,
      comment: randomReview.text,
      isVerifiedPurchase: Math.random() > 0.3,
      createdAt: date.toISOString()
    });
  }
  return reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getSellerByName = async (name: string, platform?: string): Promise<Seller> => {
  try {
    const response = await axios.get(`${API_URL}/by-name`, {
      params: { name, platform }
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching seller:", error);
    // Return mock data for now since backend endpoints might not be up
    
    // Adjust trust score based on platform reputation from reviews
    let trustScore = 4.5;
    if (platform === "Telemart") trustScore = 2.5; // Reflecting the negative reviews
    if (platform === "Daraz") trustScore = 4.2;

    const safePlatform = (platform === "Daraz" || platform === "Telemart") ? platform : "Other";

    return { 
      ...MOCK_SELLER, 
      name: name || "Unknown Seller", 
      platform: safePlatform,
      reviewCount: Math.floor(Math.random() * 200) + 50,
      trustScore: trustScore,
      externalRating: {
        ...MOCK_SELLER.externalRating,
        rating: trustScore, // Sync external rating with trust score
        source: "Trustpilot & Reddit"
      }
    };
  }
};

export const getSellerReviews = async (sellerId: string, platform?: string, sellerName?: string): Promise<SellerReview[]> => {
  try {
    const response = await axios.get<SellerReview[]>(`${API_URL}/${sellerId}/reviews`);
    return response.data;
  } catch (error) {
    console.error("Error fetching reviews:", error);
    // Return mock reviews based on seller name if available, then platform, or random
    return generateMockReviews(platform || "Daraz", 10, sellerName);
  }
};

export const addSellerReview = async (sellerId: string, rating: number, comment: string, token: string) => {
  const response = await axios.post(
    `${API_URL}/review`,
    { sellerId, rating, comment },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};
