import { useState } from "react";
import { logout } from "../services/authService";
import CategoryManager from "./CategoryManager";
import ItemManager from "./ItemManager";
import LogForm from "./LogForm";
import LogList from "./LogList";

export default function Dashboard({
  user,
  categories,
  items,
  logs,
  loading,
  error,
  onError,
}) {
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    onError("");
    try {
      await logout();
    } catch (logoutError) {
      onError(logoutError.message || "登出失敗。");
      setLoggingOut(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">PERSONAL LIFE JOURNAL</p>
          <h1>LifeLog</h1>
        </div>
        <div className="user-panel">
          {user.photoURL && (
            <img src={user.photoURL} alt="" className="avatar" referrerPolicy="no-referrer" />
          )}
          <div>
            <strong>{user.displayName || "使用者"}</strong>
            <span>{user.email}</span>
          </div>
          <button
            type="button"
            className="secondary-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "登出中..." : "登出"}
          </button>
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-panel">
          <div>
            <p className="eyebrow">DASHBOARD</p>
            <h2>你的生活紀錄</h2>
            <p>先建立分類與項目，再新增第一筆 LifeLog。</p>
          </div>
          <div className="stats">
            <div><strong>{categories.length}</strong><span>分類</span></div>
            <div><strong>{items.length}</strong><span>項目</span></div>
            <div><strong>{logs.length}</strong><span>紀錄</span></div>
          </div>
        </section>

        {error && (
          <div className="message error" role="alert">
            {error}
            <button type="button" onClick={() => onError("")}>關閉</button>
          </div>
        )}
        {loading && <div className="message">正在載入你的資料...</div>}

        <div className="manager-grid">
          <CategoryManager
            uid={user.uid}
            categories={categories}
            onError={onError}
          />
          <ItemManager
            uid={user.uid}
            categories={categories}
            items={items}
            onError={onError}
          />
        </div>

        <LogForm
          uid={user.uid}
          categories={categories}
          items={items}
          onError={onError}
        />
        <LogList logs={logs} categories={categories} items={items} />
      </main>
    </div>
  );
}
