import { Link } from "@tanstack/react-router";
import { Trans } from "@lingui/react/macro";
import { Code2, Star, Store } from "lucide-react";

function LandingFooter() {
  return (
    <footer className="border-t border-gray-100 bg-layer-1 py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid gap-8 md:grid-cols-5">
          <div className="md:col-span-2">
            <Link to="/" className="mb-4 inline-flex items-center gap-2 text-xl font-bold">
              <Store className="h-6 w-6 text-primary" />
              Klero
            </Link>
            <p className="mb-4 text-sm text-gray-600">
              <Trans>The simpler way for small businesses to build and grow their online presence.</Trans>
            </p>
            <p className="mb-4 text-sm text-gray-600">
              <Trans>Our mission is to help every small business thrive online with beautiful, professional websites they can build themselves.</Trans>
            </p>
            <div className="flex gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="ml-1 text-xs text-gray-600">4.9/5</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-gray-500">
              Need Help?{" "}
              <a href="mailto:support@klero.com" className="text-primary">
                support@klero.com
              </a>
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">Product</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><Link to="/login" className="hover:text-gray-900">Website Builder</Link></li>
              <li><Link to="/login" className="hover:text-gray-900">Templates</Link></li>
              <li><Link to="/login" className="hover:text-gray-900">Analytics</Link></li>
              <li><Link to="/login" className="hover:text-gray-900">AI SEO</Link></li>
              <li><Link to="/login" className="hover:text-gray-900">Branding Tools</Link></li>
              <li><Link to="/login" className="hover:text-gray-900">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">Industries</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>Restaurants</li>
              <li>Auto Repair</li>
              <li>Healthcare</li>
              <li>Legal Services</li>
              <li>Salons & Spas</li>
              <li>Retail Stores</li>
              <li>Professional Services</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">Company</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>About Us</li>
              <li>Blog</li>
              <li>Careers</li>
              <li>Support</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>Contact</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-gray-100 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Klero. Made with ❤️ All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="https://github.com" className="text-gray-400 hover:text-gray-600">
                <Code2 className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export { LandingFooter };