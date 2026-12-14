import Link from 'next/link';
import { Facebook, Instagram, Youtube } from 'lucide-react';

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
              <a href="https://instagram.com" target="_blank" rel="noreferrer noopener" aria-label="Instagram"><Instagram size={15} /></a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer noopener" aria-label="Facebook"><Facebook size={15} /></a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer noopener" aria-label="YouTube"><Youtube size={15} /></a>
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
