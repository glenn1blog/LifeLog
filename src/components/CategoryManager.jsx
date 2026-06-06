import { useState } from "react";
import { addCategory } from "../services/categoryService";

export default function CategoryManager({ uid, categories, onError }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    onError("");
    try {
      await addCategory(uid, {
        name,
        icon,
        sortOrder: categories.length,
      });
      setName("");
      setIcon("");
    } catch (error) {
      console.error(error);
      onError(error.message || "新增分類失敗。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">CATEGORIES</p>
          <h2>分類</h2>
        </div>
        <span className="count-badge">{categories.length}</span>
      </div>

      <form className="inline-form" onSubmit={handleSubmit}>
        <input
          value={icon}
          onChange={(event) => setIcon(event.target.value)}
          placeholder="圖示"
          aria-label="分類圖示"
          className="icon-input"
          maxLength={4}
        />
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="例如：健康"
          aria-label="分類名稱"
          required
        />
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? "新增中..." : "新增"}
        </button>
      </form>

      {categories.length === 0 ? (
        <p className="empty-state">尚無分類</p>
      ) : (
        <ul className="simple-list">
          {categories.map((category) => (
            <li key={category.id}>
              <span className="list-icon">{category.icon || "•"}</span>
              <strong>{category.name}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
