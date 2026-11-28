import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Clock3, Heart, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import styles from "./Layout.module.css";

export default function Layout() {
  const { isAuthenticated, username, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <button className={styles.menuButton} onClick={() => setOpen(!open)} aria-label="منو">
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link to="/" className={styles.logo} onClick={close}>
            <span className={styles.logoMark}><Clock3 size={23} /></span>
            <span>هورا<span className={styles.logoSub}>WATCH ATELIER</span></span>
          </Link>
          <nav className={`${styles.nav} ${open ? styles.navOpen : ""}`}>
            <NavLink to="/" end onClick={close}>خانه</NavLink>
            <NavLink to="/products" onClick={close}>ساعت‌ها</NavLink>
            <NavLink to="/#special" onClick={close}>کالکشن ویژه</NavLink>
            <NavLink to="/wishlist" onClick={close}>علاقه‌مندی‌ها</NavLink>
          </nav>
          <div className={styles.actions}>
            <Link to="/wishlist" className={styles.iconLink} aria-label="علاقه‌مندی‌ها"><Heart size={19} /></Link>
            {isAuthenticated ? (
              <button className={styles.accountButton} onClick={logout}>
                <UserRound size={17} /> {username || "خروج"}
              </button>
            ) : (
              <Link to="/login" className={styles.accountButton}><UserRound size={17} /> ورود</Link>
            )}
          </div>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div><div className={styles.footerLogo}>هورا</div><p>انتخابی ماندگار برای لحظه‌های ارزشمند.</p></div>
          <div className={styles.footerLinks}><Link to="/products">مشاهده ساعت‌ها</Link><Link to="/wishlist">علاقه‌مندی‌ها</Link><Link to="/login">ورود کاربران</Link></div>
          <span className={styles.copyright}>© Hورا Watch Atelier</span>
        </div>
      </footer>
    </div>
  );
}
