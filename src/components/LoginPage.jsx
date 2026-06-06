import { useState } from "react";
import { loginWithGoogle } from "../services/authService";

export default function LoginPage({ configMissing, error, onError }) {
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    onError("");
    try {
      await loginWithGoogle();
    } catch (loginError) {
      console.error(loginError);
      onError(loginError.message || "Google 登入失敗，請稍後再試。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="brand-mark">L</div>
        <h1>LifeLog</h1>
        <p>記錄生活中的分類、項目、日期、金額與照片。</p>

        {configMissing.length > 0 && (
          <div className="message error">
            Firebase 環境變數尚未設定，請先建立 <code>.env</code>。
          </div>
        )}
        {error && <div className="message error">{error}</div>}

        <button
          className="primary-button login-button"
          type="button"
          onClick={handleLogin}
          disabled={loading || configMissing.length > 0}
        >
          {loading ? "登入中..." : "使用 Google 帳號登入"}
        </button>
      </section>
    </main>
  );
}
