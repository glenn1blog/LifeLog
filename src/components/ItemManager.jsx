import { useState } from "react";
import { addItem } from "../services/itemService";
import { getLatestLogForItem } from "../services/logService";

function formatDate(timestamp) {
  const date = timestamp?.toDate?.();
  return date ? date.toLocaleString("zh-TW") : "日期未設定";
}

export default function ItemManager({ uid, categories, items, onError }) {
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [latest, setLatest] = useState(null);
  const [checkingId, setCheckingId] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (!categoryId || !name.trim()) return;

    setSaving(true);
    onError("");
    try {
      await addItem(uid, { categoryId, name, note });
      setName("");
      setNote("");
    } catch (error) {
      console.error(error);
      onError(error.message || "新增項目失敗。");
    } finally {
      setSaving(false);
    }
  }

  async function handleLatest(item) {
    setCheckingId(item.id);
    onError("");
    try {
      const log = await getLatestLogForItem(uid, item.id);
      setLatest({ itemName: item.name, log });
    } catch (error) {
      console.error(error);
      onError(error.message || "查詢最近紀錄失敗。");
    } finally {
      setCheckingId("");
    }
  }

  const categoryNames = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  );

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ITEMS</p>
          <h2>項目</h2>
        </div>
        <span className="count-badge">{items.length}</span>
      </div>

      <form className="stack-form" onSubmit={handleSubmit}>
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          required
          disabled={categories.length === 0}
        >
          <option value="">選擇分類</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="項目名稱，例如：剪頭髮"
          required
        />
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="項目備註（可選）"
          rows="2"
        />
        <button
          className="primary-button"
          type="submit"
          disabled={saving || categories.length === 0}
        >
          {saving ? "新增中..." : "新增項目"}
        </button>
      </form>

      {items.length === 0 ? (
        <p className="empty-state">尚無項目</p>
      ) : (
        <ul className="item-list">
          {items.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>{categoryNames[item.categoryId] || "未知分類"}</span>
                {item.note && <p>{item.note}</p>}
              </div>
              <button
                type="button"
                className="text-button"
                onClick={() => handleLatest(item)}
                disabled={checkingId === item.id}
              >
                {checkingId === item.id ? "查詢中..." : "最近紀錄"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {latest && (
        <div className="latest-result">
          <strong>{latest.itemName}</strong>
          {latest.log ? (
            <span>
              最近：{latest.log.title}，{formatDate(latest.log.occurredAt)}
            </span>
          ) : (
            <span>尚無紀錄</span>
          )}
        </div>
      )}
    </section>
  );
}
