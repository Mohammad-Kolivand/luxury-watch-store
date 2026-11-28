import { Link } from "react-router-dom";
import { ArrowUpLeft, Heart } from "lucide-react";
import { mediaUrl } from "../api/client";
import styles from "./ProductCard.module.css";

const fallback = "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=85";

export default function ProductCard({ product }) {
  const image = mediaUrl(product.main_image) || fallback;
  return (
    <article className={styles.card}>
      <Link to={`/products/${product.slug}`} className={styles.imageWrap}>
        <img src={image} alt={product.title} onError={(e) => { e.currentTarget.src = fallback; }} />
        {product.is_special && <span className={styles.tag}>ویژه</span>}
        <span className={styles.view}><ArrowUpLeft size={18} /></span>
      </Link>
      <div className={styles.info}>
        <div className={styles.meta}><span>{product.brand || "کالکشن هورا"}</span><span>{product.category || "ساعت"}</span></div>
        <Link to={`/products/${product.slug}`} className={styles.title}>{product.title}</Link>
        <div className={styles.bottom}>
          <strong>{Number(product.price || 0).toLocaleString("fa-IR")} <small>تومان</small></strong>
          <span className={product.is_available === false ? styles.unavailable : styles.available}>
            {product.is_available === false ? "ناموجود" : "موجود"}
          </span>
        </div>
      </div>
    </article>
  );
}
