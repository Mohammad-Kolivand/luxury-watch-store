import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Alert, Button, TextField } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";
import styles from "./LoginPage.module.css";

const schema = z.object({
  username: z.string().min(1, "نام کاربری را وارد کن"),
  password: z.string().min(1, "رمز عبور را وارد کن")
});

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function onSubmit(values) {
    setLoading(true); setError("");
    try { await login(values); navigate("/wishlist"); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }

  return (
    <section className={styles.page}>
      <div className={styles.visual}><div><span>HORA · MEMBER ACCESS</span><h2>هر لحظه،<br/><em>انتخابی ماندگار</em></h2><p>برای مشاهده علاقه‌مندی‌ها وارد حساب کاربری خود شو.</p></div></div>
      <div className={styles.formSide}>
        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.icon}><LockKeyhole size={23}/></div>
          <span className={styles.kicker}>WELCOME BACK</span><h1>ورود به حساب</h1><p>با اطلاعات حساب کاربری خود وارد شو.</p>
          {error && <Alert severity="error" sx={{mb:2,fontSize:12}}>{error}</Alert>}
          <TextField label="نام کاربری" fullWidth {...register("username")} error={!!errors.username} helperText={errors.username?.message} />
          <div className={styles.password}>
            <TextField label="رمز عبور" type={showPassword?"text":"password"} fullWidth {...register("password")} error={!!errors.password} helperText={errors.password?.message} />
            <button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label="نمایش رمز">{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button>
          </div>
          <Button type="submit" variant="contained" fullWidth disabled={loading} size="large">{loading?"در حال ورود...":"ورود به فروشگاه"}</Button>
          <div className={styles.note}>حساب کاربری از طریق پنل مدیریت Django ساخته می‌شود؛ API ثبت‌نام در بک‌اند فعلی وجود ندارد.</div>
          <Link to="/products" className={styles.back}>بازگشت به فروشگاه</Link>
        </form>
      </div>
    </section>
  );
}
