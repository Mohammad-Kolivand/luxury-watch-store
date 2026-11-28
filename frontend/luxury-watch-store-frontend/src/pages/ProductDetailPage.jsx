import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Check, Heart, Package, ShieldCheck } from "lucide-react";
import { useProduct } from "../api/queries";
import { mediaUrl } from "../api/client";
import { Loading, ErrorState, EmptyState } from "../components/States";
import styles from "./ProductDetailPage.module.css";

const fallback = "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1100&q=85";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const query = useProduct(slug);
  const [selected, setSelected] = useState(0);
  if (query.isLoading) return <Loading />;
  if (query.isError) return <ErrorState message="محصول دریافت نشد؛ ممکن است آدرس آن نامعتبر باشد." onRetry={query.refetch} />;
  const p = query.data;
  if (!p) return <EmptyState title="محصول پیدا نشد" />;
  const images = [p.main_image, ...(p.images || []).map(item => item.image)].filter(Boolean);
  const image = mediaUrl(images[selected]) || fallback;
  const features = p.features && typeof p.features === "object" ? Object.entries(p.features) : [];

  return (
    <section className={styles.page}>
      <div className={styles.breadcrumb}><Link to="/">خانه</Link><span>/</span><Link to="/products">ساعت‌ها</Link><span>/</span><b>{p.title}</b></div>
      <div className={styles.detail}>
        <div className={styles.gallery}>
          <div className={styles.mainImage}><img src={image} alt={p.title} onError={e => { e.currentTarget.src = fallback; }} />{p.is_special && <span>کالکشن ویژه</span>}</div>
          {images.length > 1 && <div className={styles.thumbs}>{images.map((src,i) => <button key={`${src}-${i}`} className={selected===i?styles.selected:""} onClick={() => setSelected(i)}><img src={mediaUrl(src)} alt={`${p.title} ${i+1}`} /></button>)}</div>}
        </div>
        <div className={styles.info}>
          <span className={styles.brand}>{p.brand || "HORA COLLECTION"}</span>
          <h1>{p.title}</h1>
          <p className={styles.category}>{p.category || "ساعت مچی"}</p>
          <div className={styles.price}>{Number(p.price || 0).toLocaleString("fa-IR")} <small>تومان</small></div>
          <div className={styles.stock}>{p.is_available ? <><Check size={16}/> موجود در فروشگاه</> : "در حال حاضر ناموجود"}</div>
          <p className={styles.description}>{p.description || "توضیحات تکمیلی برای این محصول ثبت نشده است."}</p>
          <div className={styles.actions}><Link to="/wishlist" className={styles.wish}><Heart size={17}/> مشاهده علاقه‌مندی‌ها</Link><span className={styles.stockCount}><Package size={16}/> موجودی: {Number(p.stash ?? 0).toLocaleString("fa-IR")}</span></div>
          <div className={styles.promises}><div><ShieldCheck/><span><b>اطلاعات محصول</b><small>بر اساس مشخصات ثبت‌شده در فروشگاه</small></span></div><div><Package/><span><b>مشاهده موجودی</b><small>وضعیت موجودی از سرور دریافت می‌شود</small></span></div></div>
          <div className={styles.specs}><h3>مشخصات ساعت</h3><div className={styles.specGrid}>
            {Object.entries({جنسیت:p.gender, "کشور سازنده":p.origin, "جنس بند":p.strap_material, "نوع موتور":p.engine, "کاربری":p.usage, "طراحی":p.design}).filter(([,v])=>v).map(([k,v])=><div key={k}><span>{k}</span><b>{String(v)}</b></div>)}
            {features.map(([k,v])=><div key={k}><span>{k}</span><b>{String(v)}</b></div>)}
          </div></div>
          {p.colors?.length > 0 && <div className={styles.colors}><h3>رنگ‌بندی</h3><div>{p.colors.map(c=><span key={c.id} title={c.color} style={{background:c.hex_code || "#aaa"}} />)}</div></div>}
        </div>
      </div>
      <section className={styles.comments}><h2>دیدگاه کاربران</h2>{p.comments?.length ? p.comments.map(c=><article key={c.id}><b>{c.customer}</b><p>{c.body}</p></article>) : <p>هنوز دیدگاهی برای این محصول ثبت نشده است.</p>}</section>
      <Link to="/products" className={styles.back}><ArrowRight size={16}/> بازگشت به محصولات</Link>
    </section>
  );
}
