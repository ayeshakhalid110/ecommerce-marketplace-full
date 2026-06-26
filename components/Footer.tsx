export default function Footer() {
  return (
    <footer className="mt-24 border-t border-stone-200 bg-stone-100">
      <div className="container mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2 md:col-span-1">
          <div className="font-display text-lg mb-2 text-ink">Marketstead</div>
          <p className="text-ink/60">A marketplace for independent vendors and the people who love what they make.</p>
        </div>
        <div>
          <div className="font-semibold mb-3 text-ink">Shop</div>
          <ul className="space-y-2 text-ink/60">
            <li><a href="/products" className="hover:text-forest-500">All products</a></li>
            <li><a href="/products?category=Home" className="hover:text-forest-500">Home</a></li>
            <li><a href="/products?category=Electronics" className="hover:text-forest-500">Electronics</a></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3 text-ink">Sell</div>
          <ul className="space-y-2 text-ink/60">
            <li><a href="/register" className="hover:text-forest-500">Become a vendor</a></li>
            <li><a href="/dashboard/vendor" className="hover:text-forest-500">Vendor dashboard</a></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3 text-ink">Demo logins</div>
          <ul className="space-y-1 text-ink/60 text-xs">
            <li>admin@marketplace.com</li>
            <li>vendor1@marketplace.com</li>
            <li>customer@marketplace.com</li>
            <li className="pt-1">password: password123</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-200 py-4 text-center text-xs text-ink/50">
        © {new Date().getFullYear()} Marketstead. Built for learning purposes.
      </div>
    </footer>
  )
}
