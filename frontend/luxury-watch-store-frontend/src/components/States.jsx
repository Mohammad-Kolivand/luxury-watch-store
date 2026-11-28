import { AlertCircle, LoaderCircle } from "lucide-react";
import styles from "./States.module.css";

export function Loading({ label = "در حال دریافت اطلاعات..." }) {
  return <div className={styles.state}><LoaderCircle className={styles.spin} size={28} /><span>{label}</span></div>;
}

export function ErrorState({ message = "خطا در دریافت اطلاعات", onRetry }) {
  return <div className={styles.error}><AlertCircle size={24} /><p>{message}</p>{onRetry && <button onClick={onRetry}>تلاش دوباره</button>}</div>;
}

export function EmptyState({ title = "موردی پیدا نشد", description = "" }) {
  return <div className={styles.empty}><span>⌚</span><h3>{title}</h3>{description && <p>{description}</p>}</div>;
}
