import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ color: '#f5f3ee' }}>
              <span className="brand-mark" style={{ background: '#f5f3ee', color: '#20211c' }}>UC</span> URBAN COLLECTION
            </div>
            <p style={{ maxWidth: 280, marginTop: 18 }}>Clothes with character, cut from honest fabric. Built for the everyday, designed to stay in rotation.</p>
            <div className="footer-socials">
              <a href="https://instagram.com" target="_blank" rel="noreferrer noopener" aria-label="Instagram">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer noopener" aria-label="Facebook">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
                </svg>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer noopener" aria-label="YouTube">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M23.2 7a3 3 0 0 0-2.1-2.1C19.2 4.4 12 4.4 12 4.4s-7.2 0-9.1.5A3 3 0 0 0 .8 7 31 31 0 0 0 .3 12a31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 9.1.5 9.1.5s7.2 0 9.1-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-5 31 31 0 0 0-.5-5ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
                </svg>
              </a>
            </div>
          </div>
          <div>
            <h4>Shop</h4>
            <p>
              <Link href="/shop">All products</Link><br />
              <Link href="/shop?audience=Men">Men</Link><br />
              <Link href="/shop?audience=Teens">Teens</Link><br />
              <Link href="/lookbook">Lookbook</Link>
            </p>
          </div>
          <div>
            <h4>Company</h4>
            <p>
              <Link href="/about">About us</Link><br />
              <Link href="/contact">Contact us</Link><br />
              <Link href="/stores">Visit a store</Link><br />
              <Link href="/faq">FAQ</Link>
            </p>
          </div>
          <div>
            <h4>My account</h4>
            <p>
              <Link href="/account/orders">My orders</Link><br />
              <Link href="/account/wishlist">Wishlist</Link><br />
              <Link href="/account/returns">Returns &amp; exchange</Link><br />
              <Link href="/account/wallet">Wallet</Link>
            </p>
          </div>
          <div>
            <h4>Policies</h4>
            <p>
              <Link href="/shipping-policy">Shipping &amp; delivery</Link><br />
              <Link href="/returns-policy">Returns &amp; refunds</Link><br />
              <Link href="/privacy-policy">Privacy policy</Link><br />
              <Link href="/terms">Terms &amp; conditions</Link>
            </p>
            <div className="footer-payments">
              <span>UPI</span><span>Visa</span><span>Mastercard</span><span>Net Banking</span><span>COD</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Urban Collection. All rights reserved.</span>
          <span>Designed with intention · Made to move</span>
        </div>
      </div>
    </footer>
  );
}
