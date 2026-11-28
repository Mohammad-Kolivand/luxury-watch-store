import { Link } from "react-router-dom";
import styles from "./NotFoundPage.module.css";
export default function NotFoundPage() {
  return <section className={styles.page}><span>404</span><h1>این صفحه پیدا نشد</h1><p>ممکن است آدرس تغییر کرده باشد.</p><Link to="/">بازگشت به خانه</Link></section>;
}
