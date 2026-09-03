export default function Recommendations() {
  return (
    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 p-6 rounded-2xl shadow-sm">
      {[
        { label: "Best Value", text: "iPhone 13 from OLX - Rs. 215,000" },
        { label: "Fastest Delivery", text: "Galaxy S22 from Daraz - 1 Day" },
        { label: "Budget Pick", text: "Infinix Zero 30 - Rs. 63,000" },
      ].map((rec) => (
        <div key={rec.label} className="bg-white border border-slate-200 rounded-xl p-4">
          <h3 className="text-slate-900 font-semibold mb-1">{rec.label}</h3>
          <p className="text-sm text-slate-700">{rec.text}</p>
        </div>
      ))}
    </div>
  );
}
