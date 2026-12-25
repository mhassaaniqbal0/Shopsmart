import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

const CONTACT = "multivendorecommerceplatform@gmail.com";

const SECTIONS: { title: string; points: string[] }[] = [
  {
    title: "What we store",
    points: [
      "Your account: name, email address and, if you set one, your password in hashed form. We never store the password itself.",
      "If you sign in with Google: Google shares your name, email address, profile picture link and a Google account ID. We keep the name, email address and ID, and don't save the picture. We can't see your Google password, contacts, email or files.",
      "What you add: wishlists, community posts, replies, likes, photos and feedback.",
    ],
  },
  {
    title: "What we use it for",
    points: [
      "To log you in, show your wishlists and posts, tell you about replies and likes, and send password reset emails.",
      "We don't sell your information, show ads or use your Google information for anything except signing you in.",
    ],
  },
  {
    title: "What other people can see",
    points: [
      "Community posts, replies and photos are public and show your name, not your email address.",
      "Wishlists are private unless you share one. Anyone with its link can then open it.",
    ],
  },
  {
    title: "Services that help run the site",
    points: [
      "Vercel hosts the site and keeps short-term technical logs. MongoDB Atlas holds the database. Google handles Google sign-in and sends our emails.",
      "When you search, ShopSmart asks the stores for prices with your search words, but not your name or email address. Product pictures load from the stores, so they can see your device's internet address.",
    ],
  },
  {
    title: "What stays on your device",
    points: ["Your browser remembers that you're logged in and your recent searches. Logging out or clearing the site's data removes your login."],
  },
  {
    title: "Deleting your information",
    points: ["You can delete your wishlists yourself. To delete your account or posts, email us from the address on your account."],
  },
];

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-4xl font-medium">Privacy policy</h1>
        <p className="mt-4 max-w-2xl text-ink-2">
          ShopSmart is a student project that compares prices across online stores. You can search without an account. Last updated 25 December 2026.
        </p>
        <div className="mt-10 max-w-2xl space-y-8">
          {SECTIONS.map(({ title, points }) => (
            <section key={title}>
              <h2 className="text-xl font-medium">{title}</h2>
              {points.map((p) => (
                <p key={p} className="mt-3 text-ink-2 leading-relaxed">{p}</p>
              ))}
            </section>
          ))}
          <section>
            <h2 className="text-xl font-medium">Contact</h2>
            <p className="mt-3 text-ink-2 break-words">
              Questions or requests: <a href={`mailto:${CONTACT}`} className="link">{CONTACT}</a>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
