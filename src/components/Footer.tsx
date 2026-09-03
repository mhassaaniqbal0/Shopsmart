export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-12 pb-6 px-6 mt-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white font-extrabold text-xl tracking-tight">S</span>
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">ShopSmart</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Compare prices from Daraz, Telemart & more. Find the best deals, powered by live insights and reviews.
            </p>
          </div>

          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="/login" className="hover:text-white transition-colors">Login</a></li>
              <li><a href="/register" className="hover:text-white transition-colors">Register</a></li>
              <li><a href="/voice-of-customer" className="hover:text-white transition-colors">Voice of Customer</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Contact</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>support@shopsmart.pk</li>
              <li>03095276595</li>
              <li>Islamabad, Pakistan</li>
            </ul>
          </div>

          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Follow Us</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Instagram</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Facebook</a></li>
              <li><a href="#" className="hover:text-white transition-colors">LinkedIn</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Twitter</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 text-center text-sm text-slate-400">
          &copy; {new Date().getFullYear()} ShopSmart. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
