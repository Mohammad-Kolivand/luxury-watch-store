import { Link } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../api/queries";
import { mediaUrl } from "../api/client";
import { EmptyState, ErrorState, Loading } from "../components/States";
import styles from "./WishlistPage.module.css";

export default function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const query = useWishlist(isAuthenticated);
  if (!isAuthenticated) return <section className={styles.page}><EmptyState title="برای مشاهده علاقه‌مندی‌ها وارد شو" description="فهرست علاقه‌مندی‌ها به حساب کاربری متصل است."/><Link className={styles.login} to="/login">ورود به حساب</Link></section>;
  if (query.isLoading) return <Loading />;
  if (query.isError) return <section className={styles.page}><ErrorState message={query.error?.response?.status===404 ? "برای این حساب پروفایل Customer در بک‌اند ساخته نشده است. آن را از Django Admin ایجاد کن." : "دریافت علاقه‌مندی‌ها ناموفق بود."} onRetry={query.refetch}/></section>;
  const items = Array.isArray(query.data) ? query.data : [];
  return (
    <section className={styles.page}>
      <div className={styles.heading}><span>YOUR PRIVATE SELECTION</span><h1>علاقه‌مندی‌های <em>من</em></h1><p>محصولاتی که برای بازدید دوباره انتخاب کرده‌ای.</p></div>
      {!items.length ? <EmptyState title="فهرستت هنوز خالی است" description="در نسخه فعلی بک‌اند، API افزودن یا حذف علاقه‌مندی ارائه نشده است؛ موارد از طریق Django Admin مدیریت می‌شوند."/> :
        <div className={styles.list}>{items.map(item=><article key={item.id} className={styles.item}>
          <img src={mediaUrl(item.product?.main_image)} alt={item.product?.title} />
          <div><span>{item.customer?.username || "کاربر"}</span><h3>{item.product?.title}</h3><b>{Number(item.product?.price||0).toLocaleString("fa-IR")} تومان</b><small>موجودی: {Number(item.product?.stash||0).toLocaleString("fa-IR")}</small></div>
          <Link to={`/products/${item.product?.slug}`}>مشاهده محصول</Link>
        </article>)}</div>}
    </section>
  );
}
