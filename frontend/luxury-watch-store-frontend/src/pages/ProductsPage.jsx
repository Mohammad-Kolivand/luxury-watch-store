import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useProducts } from "../api/queries";
import ProductCard from "../components/ProductCard";
import { EmptyState, ErrorState, Loading } from "../components/States";
import styles from "./ProductsPage.module.css";

export default function ProductsPage() {
  const query = useProducts();
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState("all");
  const products = Array.isArray(query.data) ? query.data : query.data?.results || [];
  const filtered = useMemo(() => products.filter(p => {
    const text = `${p.title || ""} ${p.brand || ""} ${p.category || ""}`.toLowerCase();
    const matches = text.includes(search.trim().toLowerCase());
    const stock = availability === "all" || (availability === "available" ? p.is_available : !p.is_available);
    return matches && stock;
  }), [products, search, availability]);

  return (
    <section className={styles.page}>
      <div className={styles.heading}><span>THE COLLECTION</span><h1>تمام <em>ساعت‌ها</em></h1><p>کالکشن ثبت‌شده در فروشگاه را مرور و ساعت موردنظرت را پیدا کن.</p></div>
      <div className={styles.toolbar}>
        <label className={styles.search}><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="جست‌وجوی نام، برند یا دسته‌بندی..." /></label>
        <label className={styles.filter}><SlidersHorizontal size={17} /><select value={availability} onChange={e => setAvailability(e.target.value)}><option value="all">همه محصولات</option><option value="available">فقط موجود</option><option value="unavailable">ناموجود</option></select></label>
        <span className={styles.count}>{filtered.length.toLocaleString("fa-IR")} محصول</span>
      </div>
      {query.isLoading ? <Loading /> : query.isError ? <ErrorState message="دریافت محصولات از بک‌اند ناموفق بود" onRetry={query.refetch} /> :
        filtered.length ? <div className={styles.grid}>{filtered.map(p => <ProductCard key={p.id} product={p} />)}</div> :
        <EmptyState title="محصولی پیدا نشد" description="عبارت جست‌وجو یا فیلتر موجودی را تغییر بده." />}
    </section>
  );
}
