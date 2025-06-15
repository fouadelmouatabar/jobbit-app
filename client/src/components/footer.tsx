import { Link } from "wouter";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Facebook, 
  Instagram, 
  Linkedin,
  Heart
} from "lucide-react";

// Custom X (formerly Twitter) icon component
const XIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 lg:col-span-2">
            <div className="flex items-center mb-4">
              <h3 className="text-2xl font-bold text-moroccan-red">JobConnect</h3>
            </div>
            <p className="text-gray-300 mb-6 max-w-md">
              Connecting talented professionals with leading employers across Morocco, 
              Spain, and France. Your gateway to career opportunities and business growth.
            </p>
            <div className="space-y-3">
              <div className="flex items-center text-gray-300">
                <MapPin className="w-4 h-4 mr-3 text-moroccan-red" />
                <span>123 Hassan II Boulevard, Casablanca 20000, Morocco</span>
              </div>
              <div className="flex items-center text-gray-300">
                <Mail className="w-4 h-4 mr-3 text-moroccan-red" />
                <span>info@jobconnect.ma</span>
              </div>
              <div className="flex items-center text-gray-300">
                <Phone className="w-4 h-4 mr-3 text-moroccan-red" />
                <span>+212 522 123 456</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Home
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/jobs">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Find Jobs
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/about">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    About Us
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/contact">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Contact
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* For Users */}
          <div>
            <h4 className="text-lg font-semibold mb-4">For Users</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/register">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Create Account
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/login">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Sign In
                  </span>
                </Link>
              </li>
              <li>
                <span className="text-gray-300">Job Seeker Guide</span>
              </li>
              <li>
                <span className="text-gray-300">Employer Guide</span>
              </li>
              <li>
                <span className="text-gray-300">Privacy Policy</span>
              </li>
              <li>
                <span className="text-gray-300">Terms of Service</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Media & Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-6 mb-4 md:mb-0">
              <span className="text-gray-300">Follow us:</span>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-300 hover:text-moroccan-red transition-colors">
                  <Facebook className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-300 hover:text-moroccan-red transition-colors">
                  <XIcon className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-300 hover:text-moroccan-red transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-300 hover:text-moroccan-red transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
            </div>
            <div className="flex items-center text-gray-300 text-sm">
              <span>© {currentYear} JobConnect. Made with</span>
              <Heart className="w-4 h-4 mx-1 text-moroccan-red fill-current" />
              <span>in Morocco</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}