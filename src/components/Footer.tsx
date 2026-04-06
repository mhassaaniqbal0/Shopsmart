export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-300 pt-12 pb-6 px-6 mt-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 via-primary-500 to-secondary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/30 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <span className="text-white font-extrabold text-xl relative z-10 tracking-tight drop-shadow-md">S</span>
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <span className="text-xl font-bold text-white">ShopSmart</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Compare prices from Daraz, Telemart & more. Find the best deals, powered by live insights and reviews.
            </p>
          </div>

          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-primary-400 transition-colors">Home</a></li>
              <li><a href="/login" className="hover:text-primary-400 transition-colors">Login</a></li>
              <li><a href="/register" className="hover:text-primary-400 transition-colors">Register</a></li>
              <li><a href="/voice-of-customer" className="hover:text-primary-400 transition-colors">Voice of Customer</a></li>
              <li><a href="#deals" className="hover:text-primary-400 transition-colors">Deals</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <span>📧</span>
                <span>support@shopsmart.pk</span>
              </li>
              <li className="flex items-center gap-2">
                <span>📱</span>
                <span>03095276595</span>
              </li>
              <li className="flex items-center gap-2">
                <span>📍</span>
                <span>Islamabad, Pakistan</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Follow Us</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-primary-400 transition-colors">Instagram</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Facebook</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">LinkedIn</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Twitter</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-6 text-center text-sm text-gray-400">
          &copy; {new Date().getFullYear()} ShopSmart. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
