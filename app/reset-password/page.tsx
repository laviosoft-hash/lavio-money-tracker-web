"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "../../lib/supabase/client";

type Language = "en" | "bn" | "hi" | "ar" | "es" | "de" | "ja" | "zh" | "tr";

const translations = {
  en: {
    language: "Language",
    brand: "Money Tracker",
    verifying: "Verifying your link",
    verifyingMessage: "Please wait while we verify your password reset link.",
    passwordUpdated: "Password Updated!",
    passwordUpdatedMessage:
      "Your password has been successfully changed. You can now sign in to your LAVIO account using your new password.",
    linkExpired: "Link Expired",
    requestNewLink: "Request a New Link",
    heading: "Create a New Password",
    subtitle: "Choose a strong password to keep your LAVIO account secure.",
    newPassword: "New Password",
    confirmPassword: "Confirm New Password",
    enterPassword: "Enter your new password",
    enterPasswordAgain: "Enter your password again",
    passwordHint: "Your password must contain at least 8 characters.",
    updatePassword: "Update Password",
    updatingPassword: "Updating Password...",
    securityNote: "Your account security matters to us.",
    passwordTooShort: "Your password must be at least 8 characters long.",
    passwordsMismatch: "Passwords do not match.",
    sessionExpired:
      "Your recovery session has expired. Please request a new reset link.",
    invalidLink:
      "Your password reset link is invalid or expired. Please request a new one.",
    unableToVerify:
      "Unable to verify your account. Please request a new reset link.",
    updateFailed: "Unable to update your password. Please try again.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    footer: "All rights reserved.",
  },

  bn: {
    language: "ভাষা",
    brand: "মানি ট্র্যাকার",
    verifying: "লিংক যাচাই করা হচ্ছে",
    verifyingMessage:
      "আপনার পাসওয়ার্ড রিসেট লিংক যাচাই করা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।",
    passwordUpdated: "পাসওয়ার্ড পরিবর্তন হয়েছে!",
    passwordUpdatedMessage:
      "আপনার পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে। এখন নতুন পাসওয়ার্ড দিয়ে আপনার LAVIO অ্যাকাউন্টে লগইন করতে পারবেন।",
    linkExpired: "লিংকের মেয়াদ শেষ",
    requestNewLink: "নতুন লিংক নিন",
    heading: "নতুন পাসওয়ার্ড তৈরি করুন",
    subtitle:
      "আপনার LAVIO অ্যাকাউন্ট সুরক্ষিত রাখতে একটি শক্তিশালী পাসওয়ার্ড নির্বাচন করুন।",
    newPassword: "নতুন পাসওয়ার্ড",
    confirmPassword: "নতুন পাসওয়ার্ড নিশ্চিত করুন",
    enterPassword: "নতুন পাসওয়ার্ড লিখুন",
    enterPasswordAgain: "আবার পাসওয়ার্ড লিখুন",
    passwordHint: "পাসওয়ার্ডে কমপক্ষে ৮টি অক্ষর থাকতে হবে।",
    updatePassword: "পাসওয়ার্ড পরিবর্তন করুন",
    updatingPassword: "পাসওয়ার্ড পরিবর্তন হচ্ছে...",
    securityNote: "আপনার অ্যাকাউন্টের নিরাপত্তা আমাদের কাছে গুরুত্বপূর্ণ।",
    passwordTooShort: "পাসওয়ার্ডে কমপক্ষে ৮টি অক্ষর থাকতে হবে।",
    passwordsMismatch: "দুটি পাসওয়ার্ড মিলছে না।",
    sessionExpired:
      "আপনার পাসওয়ার্ড রিসেট সেশনের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে নতুন লিংক নিন।",
    invalidLink:
      "আপনার পাসওয়ার্ড রিসেট লিংকটি অবৈধ অথবা মেয়াদোত্তীর্ণ। অনুগ্রহ করে নতুন লিংক নিন।",
    unableToVerify:
      "আপনার অ্যাকাউন্ট যাচাই করা যায়নি। অনুগ্রহ করে নতুন রিসেট লিংক নিন।",
    updateFailed: "পাসওয়ার্ড পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।",
    showPassword: "পাসওয়ার্ড দেখান",
    hidePassword: "পাসওয়ার্ড লুকান",
    footer: "সর্বস্বত্ব সংরক্ষিত।",
  },

  hi: {
    language: "भाषा",
    brand: "मनी ट्रैकर",
    verifying: "लिंक सत्यापित हो रहा है",
    verifyingMessage:
      "कृपया प्रतीक्षा करें, हम आपके पासवर्ड रीसेट लिंक की जाँच कर रहे हैं।",
    passwordUpdated: "पासवर्ड बदल दिया गया!",
    passwordUpdatedMessage:
      "आपका पासवर्ड सफलतापूर्वक बदल दिया गया है। अब आप अपने नए पासवर्ड से LAVIO में लॉग इन कर सकते हैं।",
    linkExpired: "लिंक की समय सीमा समाप्त",
    requestNewLink: "नया लिंक प्राप्त करें",
    heading: "नया पासवर्ड बनाएँ",
    subtitle:
      "अपने LAVIO खाते को सुरक्षित रखने के लिए एक मज़बूत पासवर्ड चुनें।",
    newPassword: "नया पासवर्ड",
    confirmPassword: "नए पासवर्ड की पुष्टि करें",
    enterPassword: "अपना नया पासवर्ड दर्ज करें",
    enterPasswordAgain: "अपना पासवर्ड दोबारा दर्ज करें",
    passwordHint: "आपके पासवर्ड में कम से कम 8 अक्षर होने चाहिए।",
    updatePassword: "पासवर्ड बदलें",
    updatingPassword: "पासवर्ड बदला जा रहा है...",
    securityNote: "आपके खाते की सुरक्षा हमारे लिए महत्वपूर्ण है।",
    passwordTooShort: "आपका पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।",
    passwordsMismatch: "दोनों पासवर्ड मेल नहीं खाते।",
    sessionExpired:
      "आपके पासवर्ड रीसेट सत्र की समय सीमा समाप्त हो गई है। कृपया नया लिंक प्राप्त करें।",
    invalidLink:
      "आपका पासवर्ड रीसेट लिंक अमान्य है या इसकी समय सीमा समाप्त हो गई है।",
    unableToVerify:
      "आपका खाता सत्यापित नहीं किया जा सका। कृपया नया रीसेट लिंक प्राप्त करें।",
    updateFailed: "पासवर्ड बदलने में असमर्थ। कृपया पुनः प्रयास करें।",
    showPassword: "पासवर्ड दिखाएँ",
    hidePassword: "पासवर्ड छिपाएँ",
    footer: "सर्वाधिकार सुरक्षित।",
  },

  ar: {
    language: "اللغة",
    brand: "متتبع الأموال",
    verifying: "جارٍ التحقق من الرابط",
    verifyingMessage:
      "يرجى الانتظار حتى نتحقق من رابط إعادة تعيين كلمة المرور.",
    passwordUpdated: "تم تحديث كلمة المرور!",
    passwordUpdatedMessage:
      "تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول إلى حساب LAVIO باستخدام كلمة المرور الجديدة.",
    linkExpired: "انتهت صلاحية الرابط",
    requestNewLink: "طلب رابط جديد",
    heading: "إنشاء كلمة مرور جديدة",
    subtitle: "اختر كلمة مرور قوية للحفاظ على أمان حساب LAVIO.",
    newPassword: "كلمة المرور الجديدة",
    confirmPassword: "تأكيد كلمة المرور الجديدة",
    enterPassword: "أدخل كلمة المرور الجديدة",
    enterPasswordAgain: "أعد إدخال كلمة المرور",
    passwordHint: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
    updatePassword: "تحديث كلمة المرور",
    updatingPassword: "جارٍ تحديث كلمة المرور...",
    securityNote: "أمان حسابك مهم بالنسبة لنا.",
    passwordTooShort: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
    passwordsMismatch: "كلمتا المرور غير متطابقتين.",
    sessionExpired:
      "انتهت صلاحية جلسة استعادة كلمة المرور. يرجى طلب رابط جديد.",
    invalidLink: "رابط إعادة تعيين كلمة المرور غير صالح أو انتهت صلاحيته.",
    unableToVerify: "تعذر التحقق من حسابك. يرجى طلب رابط جديد.",
    updateFailed: "تعذر تحديث كلمة المرور. يرجى المحاولة مرة أخرى.",
    showPassword: "إظهار كلمة المرور",
    hidePassword: "إخفاء كلمة المرور",
    footer: "جميع الحقوق محفوظة.",
  },

  es: {
    language: "Idioma",
    brand: "Gestor de Finanzas",
    verifying: "Verificando tu enlace",
    verifyingMessage:
      "Espera mientras verificamos tu enlace para restablecer la contraseña.",
    passwordUpdated: "¡Contraseña actualizada!",
    passwordUpdatedMessage:
      "Tu contraseña se ha cambiado correctamente. Ahora puedes iniciar sesión en LAVIO con tu nueva contraseña.",
    linkExpired: "Enlace caducado",
    requestNewLink: "Solicitar un nuevo enlace",
    heading: "Crear una nueva contraseña",
    subtitle: "Elige una contraseña segura para proteger tu cuenta de LAVIO.",
    newPassword: "Nueva contraseña",
    confirmPassword: "Confirmar nueva contraseña",
    enterPassword: "Introduce tu nueva contraseña",
    enterPasswordAgain: "Introduce tu contraseña otra vez",
    passwordHint: "La contraseña debe tener al menos 8 caracteres.",
    updatePassword: "Actualizar contraseña",
    updatingPassword: "Actualizando contraseña...",
    securityNote: "La seguridad de tu cuenta es importante para nosotros.",
    passwordTooShort: "La contraseña debe tener al menos 8 caracteres.",
    passwordsMismatch: "Las contraseñas no coinciden.",
    sessionExpired:
      "Tu sesión de recuperación ha caducado. Solicita un nuevo enlace.",
    invalidLink:
      "El enlace para restablecer la contraseña no es válido o ha caducado.",
    unableToVerify: "No se pudo verificar tu cuenta. Solicita un nuevo enlace.",
    updateFailed: "No se pudo actualizar la contraseña. Inténtalo de nuevo.",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    footer: "Todos los derechos reservados.",
  },

  de: {
    language: "Sprache",
    brand: "Finanzmanager",
    verifying: "Link wird überprüft",
    verifyingMessage:
      "Bitte warten Sie, während wir Ihren Link zum Zurücksetzen des Passworts überprüfen.",
    passwordUpdated: "Passwort aktualisiert!",
    passwordUpdatedMessage:
      "Ihr Passwort wurde erfolgreich geändert. Sie können sich jetzt mit Ihrem neuen Passwort bei LAVIO anmelden.",
    linkExpired: "Link abgelaufen",
    requestNewLink: "Neuen Link anfordern",
    heading: "Neues Passwort erstellen",
    subtitle:
      "Wählen Sie ein sicheres Passwort, um Ihr LAVIO-Konto zu schützen.",
    newPassword: "Neues Passwort",
    confirmPassword: "Neues Passwort bestätigen",
    enterPassword: "Neues Passwort eingeben",
    enterPasswordAgain: "Passwort erneut eingeben",
    passwordHint: "Ihr Passwort muss mindestens 8 Zeichen enthalten.",
    updatePassword: "Passwort aktualisieren",
    updatingPassword: "Passwort wird aktualisiert...",
    securityNote: "Die Sicherheit Ihres Kontos ist uns wichtig.",
    passwordTooShort: "Ihr Passwort muss mindestens 8 Zeichen lang sein.",
    passwordsMismatch: "Die Passwörter stimmen nicht überein.",
    sessionExpired:
      "Ihre Wiederherstellungssitzung ist abgelaufen. Bitte fordern Sie einen neuen Link an.",
    invalidLink:
      "Der Link zum Zurücksetzen des Passworts ist ungültig oder abgelaufen.",
    unableToVerify:
      "Ihr Konto konnte nicht überprüft werden. Bitte fordern Sie einen neuen Link an.",
    updateFailed:
      "Das Passwort konnte nicht aktualisiert werden. Bitte versuchen Sie es erneut.",
    showPassword: "Passwort anzeigen",
    hidePassword: "Passwort verbergen",
    footer: "Alle Rechte vorbehalten.",
  },

  ja: {
    language: "言語",
    brand: "マネートラッカー",
    verifying: "リンクを確認しています",
    verifyingMessage:
      "パスワードリセットリンクを確認しています。しばらくお待ちください。",
    passwordUpdated: "パスワードを更新しました！",
    passwordUpdatedMessage:
      "パスワードが正常に変更されました。新しいパスワードでLAVIOにログインできます。",
    linkExpired: "リンクの有効期限が切れています",
    requestNewLink: "新しいリンクをリクエスト",
    heading: "新しいパスワードを作成",
    subtitle:
      "LAVIOアカウントを保護するため、強力なパスワードを設定してください。",
    newPassword: "新しいパスワード",
    confirmPassword: "新しいパスワードの確認",
    enterPassword: "新しいパスワードを入力",
    enterPasswordAgain: "パスワードをもう一度入力",
    passwordHint: "パスワードは8文字以上にしてください。",
    updatePassword: "パスワードを更新",
    updatingPassword: "パスワードを更新しています...",
    securityNote: "お客様のアカウントの安全を大切にしています。",
    passwordTooShort: "パスワードは8文字以上にしてください。",
    passwordsMismatch: "パスワードが一致しません。",
    sessionExpired:
      "パスワードリセットセッションの有効期限が切れました。新しいリンクをリクエストしてください。",
    invalidLink: "パスワードリセットリンクが無効か、有効期限が切れています。",
    unableToVerify:
      "アカウントを確認できませんでした。新しいリンクをリクエストしてください。",
    updateFailed: "パスワードを更新できませんでした。もう一度お試しください。",
    showPassword: "パスワードを表示",
    hidePassword: "パスワードを非表示",
    footer: "無断転載を禁じます。",
  },

  zh: {
    language: "语言",
    brand: "财务追踪器",
    verifying: "正在验证链接",
    verifyingMessage: "请稍候，我们正在验证您的密码重置链接。",
    passwordUpdated: "密码已更新！",
    passwordUpdatedMessage:
      "您的密码已成功更改。现在可以使用新密码登录 LAVIO 账户。",
    linkExpired: "链接已过期",
    requestNewLink: "重新获取链接",
    heading: "创建新密码",
    subtitle: "请选择一个强密码，以保护您的 LAVIO 账户安全。",
    newPassword: "新密码",
    confirmPassword: "确认新密码",
    enterPassword: "输入新密码",
    enterPasswordAgain: "再次输入密码",
    passwordHint: "密码至少需要包含 8 个字符。",
    updatePassword: "更新密码",
    updatingPassword: "正在更新密码...",
    securityNote: "您的账户安全对我们非常重要。",
    passwordTooShort: "密码至少需要包含 8 个字符。",
    passwordsMismatch: "两次输入的密码不一致。",
    sessionExpired: "密码恢复会话已过期，请重新申请重置链接。",
    invalidLink: "密码重置链接无效或已过期，请重新申请。",
    unableToVerify: "无法验证您的账户，请重新申请重置链接。",
    updateFailed: "无法更新密码，请重试。",
    showPassword: "显示密码",
    hidePassword: "隐藏密码",
    footer: "版权所有。",
  },

  tr: {
    language: "Dil",
    brand: "Para Takipçisi",
    verifying: "Bağlantınız doğrulanıyor",
    verifyingMessage:
      "Lütfen şifre sıfırlama bağlantınız doğrulanırken bekleyin.",
    passwordUpdated: "Şifre Güncellendi!",
    passwordUpdatedMessage:
      "Şifreniz başarıyla değiştirildi. Artık yeni şifrenizle LAVIO hesabınıza giriş yapabilirsiniz.",
    linkExpired: "Bağlantının süresi doldu",
    requestNewLink: "Yeni bağlantı iste",
    heading: "Yeni Şifre Oluştur",
    subtitle: "LAVIO hesabınızı korumak için güçlü bir şifre seçin.",
    newPassword: "Yeni Şifre",
    confirmPassword: "Yeni Şifreyi Onayla",
    enterPassword: "Yeni şifrenizi girin",
    enterPasswordAgain: "Şifrenizi tekrar girin",
    passwordHint: "Şifreniz en az 8 karakter içermelidir.",
    updatePassword: "Şifreyi Güncelle",
    updatingPassword: "Şifre güncelleniyor...",
    securityNote: "Hesap güvenliğiniz bizim için önemlidir.",
    passwordTooShort: "Şifreniz en az 8 karakter uzunluğunda olmalıdır.",
    passwordsMismatch: "Şifreler eşleşmiyor.",
    sessionExpired:
      "Şifre kurtarma oturumunuzun süresi doldu. Lütfen yeni bir bağlantı isteyin.",
    invalidLink: "Şifre sıfırlama bağlantınız geçersiz veya süresi dolmuş.",
    unableToVerify:
      "Hesabınız doğrulanamadı. Lütfen yeni bir bağlantı isteyin.",
    updateFailed: "Şifreniz güncellenemedi. Lütfen tekrar deneyin.",
    showPassword: "Şifreyi göster",
    hidePassword: "Şifreyi gizle",
    footer: "Tüm hakları saklıdır.",
  },
} as const;

export default function ResetPasswordPage() {
  const supabase = useMemo(() => createClient(), []);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [validLink, setValidLink] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<Language>("en");

  const t = translations[language];

  useEffect(() => {
    const savedLanguage = localStorage.getItem("lavio-language");

    if (savedLanguage === "en" || savedLanguage === "bn") {
      setLanguage(savedLanguage);
    }
  }, []);

  function changeLanguage(value: Language) {
    setLanguage(value);
    localStorage.setItem("lavio-language", value);
  }

  // Verify the recovery session established by /auth/callback.
  useEffect(() => {
    let mounted = true;

    async function verifyRecoverySession() {
      try {
        const params = new URLSearchParams(window.location.search);

        const urlError = params.get("error");
        const errorDescription = params.get("error_description");

        if (urlError || errorDescription) {
          if (mounted) {
            setError(errorDescription || t.invalidLink);
            setValidLink(false);
            setVerifying(false);
          }
          return;
        }

        // Check that Supabase has an authenticated session.
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError || !sessionData.session) {
          throw new Error(t.invalidLink);
        }

        // Verify the authenticated user with Supabase.
        const { data, error: userError } = await supabase.auth.getUser();

        if (userError || !data.user) {
          throw new Error(t.unableToVerify);
        }

        if (mounted) {
          setValidLink(true);
          setError("");
        }
      } catch (err) {
        console.error("Password recovery verification:", err);

        if (mounted) {
          setValidLink(false);
          setError(err instanceof Error ? err.message : t.invalidLink);
        }
      } finally {
        if (mounted) {
          setVerifying(false);
        }
      }
    }

    verifyRecoverySession();

    return () => {
      mounted = false;
    };
  }, [supabase, language]);

  async function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(t.passwordTooShort);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.passwordsMismatch);
      return;
    }

    setLoading(true);

    try {
      // Confirm that the recovery session is still valid.
      const { data, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !data.session) {
        throw new Error(t.sessionExpired);
      }

      // Update the user's password.
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        throw updateError;
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Password update error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (verifying) {
    return (
      <main
        className="reset-page"
        lang={language}
        dir={language === "ar" ? "rtl" : "ltr"}
      >
        <div className="reset-card">
          <div className="loader" />
          <h2>{t.verifying}</h2>
          <p>{t.verifyingMessage}</p>
        </div>
        <style jsx>{styles}</style>
      </main>
    );
  }

  return (
    <main className="reset-page">
      <div className="reset-card">
        <div className="language-selector">
          <label htmlFor="language">{t.language}</label>

          <select
            id="language"
            value={language}
            onChange={(e) => changeLanguage(e.target.value as Language)}
          >
            <option value="en">🇬🇧 English</option>
            <option value="bn">🇧🇩 বাংলা</option>
            <option value="hi">🇮🇳 हिन्दी</option>
            <option value="ar">🇸🇦 العربية</option>
            <option value="es">🇪🇸 Español</option>
            <option value="de">🇩🇪 Deutsch</option>
            <option value="ja">🇯🇵 日本語</option>
            <option value="zh">🇨🇳 简体中文</option>
            <option value="tr">🇹🇷 Türkçe</option>
          </select>
        </div>

        <Link href="/" className="brand">
          <Image
            src="/lavio-logo.png"
            alt="LAVIO Logo"
            width={42}
            height={42}
            priority
          />
          <span>
            LAVIO <small>Money Tracker</small>
          </span>
        </Link>

        {success ? (
          <div className="success-content">
            <div className="success-icon">
              <CheckCircle2 size={34} />
            </div>

            <h1>{t.passwordUpdated}</h1>
            <p>{t.passwordUpdatedMessage}</p>
          </div>
        ) : !validLink ? (
          <div className="error-content">
            <div className="error-icon">
              <LockKeyhole size={30} />
            </div>

            <h1>{t.linkExpired}</h1>

            <p>{error}</p>

            <Link href="/forgot-password" className="primary-button">
              {t.requestNewLink}
            </Link>
          </div>
        ) : (
          <>
            <div className="heading-icon">
              <ShieldCheck size={28} />
            </div>

            <h1>{t.heading}</h1>

            <p className="subtitle">{t.subtitle}</p>

            <form onSubmit={handleResetPassword}>
              <label htmlFor="password">{t.newPassword}</label>

              <div className="password-field">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t.enterPassword}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t.hidePassword : t.showPassword}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <label htmlFor="confirmPassword">{t.confirmPassword}</label>

              <div className="password-field">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder={t.enterPasswordAgain}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="eye-button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? t.hidePassword : t.showPassword
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              <p className="password-hint">{t.passwordHint}</p>

              {error && (
                <div className="error-message" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading ? t.updatingPassword : t.updatePassword}
              </button>
            </form>
          </>
        )}

        <div className="security-note">
          <ShieldCheck size={16} />
          <span>{t.securityNote}</span>
        </div>
      </div>

      <footer>
        © {new Date().getFullYear()} LAVIO. {t.footer}
      </footer>

      <style jsx>{styles}</style>
    </main>
  );
}

const styles = `
  .reset-page {
    min-height: 100vh;
    background: linear-gradient(135deg, #E1F1F0 0%, #EDF5F7 55%, #F3F8F9 100%);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 40px 20px 20px;
    color: #193B40;
  }

  .reset-card {
    width: 100%;
    max-width: 440px;
    background: #FFFFFF;
    padding: 42px;
    border: 1px solid #DDEAEA;
    border-radius: 22px;
    box-shadow: 0 15px 45px rgba(25, 59, 64, 0.08);
    text-align: center;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    color: #193B40;
    text-decoration: none;
    font-size: 23px;
    font-weight: 800;
    letter-spacing: 1px;
    margin-bottom: 35px;
  }

  .brand small {
    display: block;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0;
  }

  .heading-icon,
  .success-icon,
  .error-icon {
    width: 65px;
    height: 65px;
    border-radius: 20px;
    display: grid;
    place-items: center;
    margin: 0 auto 20px;
  }

  .heading-icon,
  .success-icon {
    background: #E1F1F0;
    color: #287D83;
  }

  .error-icon {
    background: #FCEEEE;
    color: #C45D5D;
  }

  h1 {
    font-size: 27px;
    line-height: 1.3;
    font-weight: 750;
    margin: 0 0 12px;
    color: #193B40;
  }

  h2 {
    font-size: 21px;
    margin-bottom: 10px;
  }

  .subtitle,
  .success-content p,
  .error-content p,
  .reset-card > p {
    color: #71878B;
    font-size: 14px;
    line-height: 1.7;
    margin: 0 0 28px;
  }

  form {
    text-align: left;
  }

  label {
    display: block;
    font-size: 13px;
    font-weight: 650;
    color: #31545A;
    margin: 20px 0 9px;
  }

  .password-field {
    position: relative;
  }

  input {
    width: 100%;
    height: 50px;
    padding: 0 48px 0 15px;
    border: 1px solid #DDEAEA;
    border-radius: 11px;
    background: #FAFCFC;
    color: #193B40;
    font-size: 14px;
    outline: none;
    transition: border 0.2s, box-shadow 0.2s;
  }

  input:focus {
    border-color: #287D83;
    box-shadow: 0 0 0 3px rgba(40, 125, 131, 0.1);
  }

  input::placeholder {
    color: #A0B0B2;
  }

  .eye-button {
    position: absolute;
    right: 13px;
    top: 50%;
    transform: translateY(-50%);
    border: 0;
    background: transparent;
    color: #829699;
    cursor: pointer;
    display: grid;
    place-items: center;
  }

  .password-hint {
    font-size: 12px;
    color: #829699;
    margin: 10px 0 18px;
  }

  .primary-button {
    width: 100%;
    min-height: 51px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 11px;
    background: #287D83;
    color: #FFFFFF;
    font-size: 14px;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    transition: background 0.2s, transform 0.2s;
  }

  .primary-button:hover {
    background: #195C62;
    transform: translateY(-1px);
  }

  .primary-button:disabled {
    opacity: 0.65;
    cursor: not-allowed;
    transform: none;
  }

  .error-message {
    padding: 11px 13px;
    margin: 0 0 16px;
    border-radius: 9px;
    background: #FFF1F1;
    color: #B54747;
    font-size: 13px;
    line-height: 1.5;
  }

  .security-note {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 7px;
    border-top: 1px solid #EAF0F1;
    margin-top: 27px;
    padding-top: 20px;
    color: #829699;
    font-size: 12px;
  }

  .security-note :global(svg) {
    color: #287D83;
  }

  footer {
    margin-top: 25px;
    color: #829699;
    font-size: 12px;
    text-align: center;
  }

  .loader {
    width: 35px;
    height: 35px;
    border: 3px solid #E1F1F0;
    border-top-color: #287D83;
    border-radius: 50%;
    margin: 10px auto 22px;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 480px) {
    .reset-card {
      padding: 30px 22px;
      border-radius: 18px;
    }

    h1 {
      font-size: 24px;
    }
  }

  .language-selector {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  margin-bottom: 22px;
}

.language-selector label {
  margin: 0;
  font-size: 12px;
  color: #71878B;
}

.language-selector select {
  padding: 8px 12px;
  border: 1px solid #DDEAEA;
  border-radius: 8px;
  background: #FAFCFC;
  color: #193B40;
  font-size: 13px;
  cursor: pointer;
  outline: none;
}

.language-selector select:focus {
  border-color: #287D83;
  box-shadow: 0 0 0 3px rgba(40, 125, 131, 0.1);
}

.reset-page[dir="rtl"] {
  direction: rtl;
}

.reset-page[dir="rtl"] form {
  text-align: right;
}

.reset-page[dir="rtl"] input {
  direction: rtl;
  padding: 0 15px 0 48px;
}

.reset-page[dir="rtl"] .eye-button {
  right: auto;
  left: 13px;
}

.reset-page[dir="rtl"] .language-selector {
  flex-direction: row;
}

.reset-page[dir="rtl"] .language-selector select {
  direction: rtl;
}

.reset-page[lang="bn"] {
  font-family: "Noto Sans Bengali", sans-serif;
}

.reset-page[lang="hi"] {
  font-family: "Noto Sans Devanagari", sans-serif;
}

.reset-page[lang="ar"] {
  font-family: "Noto Sans Arabic", sans-serif;
}

.reset-page[lang="ja"] {
  font-family: "Noto Sans JP", sans-serif;
}

.reset-page[lang="zh"] {
  font-family: "Noto Sans SC", sans-serif;
}
`;
