import { Link } from "react-router-dom";
import { ArrowLeft, Award, Gem, ShieldCheck, Watch } from "lucide-react";
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useProducts, useLuxurySpecial } from "../api/queries";
import ProductCard from "../components/ProductCard";
import { ErrorState, Loading, EmptyState } from "../components/States";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const productsQuery = useProducts();
  const specialQuery = useLuxurySpecial();
  const products = Array.isArray(productsQuery.data) ? productsQuery.data : productsQuery.data?.results || [];
  const specialProducts = (specialQuery.data?.products || []).map((item) => ({
    ...(products.find((product) => product.title === item.title) || {}),
    ...item,
    is_special: true
  }));

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroImage} />
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>TIMELESS DESIGN · EXCEPTIONAL CRAFT</span>
          <h1>زمان، به <em>سبک</em> شما</h1>
          <p>انتخابی دقیق از ساعت‌هایی با طراحی ماندگار، برای لحظه‌هایی که ارزش ثبت شدن دارند.</p>
          <div className={styles.heroActions}>
            <Link to="/products" className={styles.primary}>مشاهده کالکشن <ArrowLeft size={17} /></Link>
            <a href="#story" className={styles.secondary}>داستان هورا</a>
          </div>
        </div>
        <div className={styles.heroNote}><span>01 / 03</span><i /></div>
      </section>

      <section className={styles.features}>
        <div><Watch /><span><b>طراحی ماندگار</b><small>جزئیات با دقت انتخاب‌شده</small></span></div>
        <div><Award /><span><b>انتخاب ممتاز</b><small>کالکشن منتخب ساعت‌ها</small></span></div>
        <div><ShieldCheck /><span><b>خرید مطمئن</b><small>اطلاعات شفاف محصولات</small></span></div>
        <div><Gem /><span><b>زیبایی اصیل</b><small>فراتر از یک اکسسوری</small></span></div>
      </section>

      <section className={styles.section} id="special">
        <div className={styles.sectionHead}>
          <div><span className={styles.kicker}>CURATED FOR YOU</span><h2>کالکشن <em>ویژه</em></h2><p>ساعت‌هایی که در نگاه اول، شخصیت خود را نشان می‌دهند.</p></div>
          <Link to="/products">مشاهده همه <ArrowLeft size={16} /></Link>
        </div>
        {specialQuery.isLoading ? <Loading /> : specialQuery.isError ? <ErrorState message="دریافت کالکشن ویژه ناموفق بود" onRetry={specialQuery.refetch} /> :
          specialProducts.length ? <div className={styles.grid}>{specialProducts.slice(0,4).map((p) => <ProductCard key={p.id || p.slug || p.title} product={p} />)}</div> :
          <div className={styles.note}>در حال حاضر محصول ویژه‌ای در این کالکشن ثبت نشده است.</div>}
        {specialQuery.data?.average_luxury_price != null && <div className={styles.average}>میانگین قیمت ساعت‌های لوکس: <b>{Number(specialQuery.data.average_luxury_price).toLocaleString("fa-IR")} تومان</b></div>}
        {specialProducts.length > 0 && <div className={styles.chartWrap}>
          <h3>مقایسه قیمت محصولات ویژه</h3>
          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={specialProducts.slice(0, 8)} margin={{ top: 12, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
                <XAxis dataKey="title" tick={{ fill: "#aaa49a", fontSize: 10 }} interval={0} />
                <YAxis tick={{ fill: "#aaa49a", fontSize: 10 }} />
                <Tooltip formatter={(value) => [Number(value).toLocaleString("fa-IR"), "قیمت"]} contentStyle={{ background: "#191917", border: "1px solid #c9a96e55", borderRadius: 8, color: "#f4f0e8" }} />
                <Bar dataKey="price" fill="#c9a96e" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>}
      </section>

      <section className={styles.story} id="story">
        <div className={styles.storyPhoto} />
        <div><span className={styles.kicker}>THE ART OF TIME</span><h2>فراتر از <em>زمان</em></h2><p>ساعت، فقط وسیله‌ای برای سنجش زمان نیست؛ بخشی از سلیقه، سبک و داستان شخصی شماست. در هورا، هر انتخاب فرصتی برای پیدا کردن همراهی ماندگار است.</p><Link to="/products">کشف ساعت‌ها <ArrowLeft size={16} /></Link></div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}><div><span className={styles.kicker}>LATEST SELECTION</span><h2>انتخاب‌های <em>محبوب</em></h2><p>نگاهی به محصولات ثبت‌شده در فروشگاه</p></div><Link to="/products">همه محصولات <ArrowLeft size={16} /></Link></div>
        {productsQuery.isLoading ? <Loading /> : productsQuery.isError ? <ErrorState message="ارتباط با API محصولات برقرار نشد" onRetry={productsQuery.refetch} /> :
          products.length ? <div className={styles.grid}>{products.slice(0,4).map(p => <ProductCard key={p.id} product={p} />)}</div> :
          <EmptyState title="هنوز محصولی ثبت نشده" description="پس از افزودن محصولات در پنل ادمین جنگو، این بخش به‌روزرسانی می‌شود." />}
      </section>
    </>
  );
}
