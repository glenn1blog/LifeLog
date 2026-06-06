import { useMemo, useState } from "react";
import { addLog } from "../services/logService";

function localDateTimeValue() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export default function LogForm({ uid, categories, items, onError }) {
  const [categoryId, setCategoryId] = useState("");
  const [itemId, setItemId] = useState("");
  const [title, setTitle] = useState("");
  const [occurredAt, setOccurredAt] = useState(localDateTimeValue);
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [valueRows, setValueRows] = useState([{ key: "", value: "" }]);
  const [files, setFiles] = useState([]);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [saving, setSaving] = useState(false);

  const filteredItems = useMemo(
    () => items.filter((item) => item.categoryId === categoryId),
    [categoryId, items],
  );

  function handleCategoryChange(event) {
    setCategoryId(event.target.value);
    setItemId("");
  }

  function updateValueRow(index, field, value) {
    setValueRows((rows) =>
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    );
  }

  function removeValueRow(index) {
    setValueRows((rows) => rows.filter((_, rowIndex) => rowIndex !== index));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!categoryId || !itemId || !title.trim() || !occurredAt) return;

    const values = Object.fromEntries(
      valueRows
        .filter((row) => row.key.trim())
        .map((row) => [row.key.trim(), row.value.trim()]),
    );

    setSaving(true);
    onError("");
    try {
      await addLog(
        uid,
        {
          categoryId,
          itemId,
          title,
          occurredAt: new Date(occurredAt),
          note,
          amount,
          values,
        },
        files,
      );
      setTitle("");
      setOccurredAt(localDateTimeValue());
      setNote("");
      setAmount("");
      setValueRows([{ key: "", value: "" }]);
      setFiles([]);
      setFileInputKey((value) => value + 1);
    } catch (error) {
      console.error(error);
      onError(error.message || "新增紀錄失敗。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel log-form-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">NEW LOG</p>
          <h2>新增 LifeLog 紀錄</h2>
        </div>
      </div>

      {categories.length === 0 || items.length === 0 ? (
        <p className="empty-state">請先建立至少一個分類與項目。</p>
      ) : (
        <form className="log-form" onSubmit={handleSubmit}>
          <label>
            分類
            <select value={categoryId} onChange={handleCategoryChange} required>
              <option value="">選擇分類</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            項目
            <select
              value={itemId}
              onChange={(event) => setItemId(event.target.value)}
              required
              disabled={!categoryId}
            >
              <option value="">選擇項目</option>
              {filteredItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            發生日期時間
            <input
              type="datetime-local"
              value={occurredAt}
              onChange={(event) => setOccurredAt(event.target.value)}
              required
            />
          </label>

          <label>
            標題
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="例如：夏季剪髮"
              required
            />
          </label>

          <label className="full-width">
            備註
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="寫下這次紀錄的細節"
              rows="4"
            />
          </label>

          <label>
            金額（可選）
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="350"
            />
          </label>

          <label>
            照片（可多選）
            <input
              key={fileInputKey}
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => setFiles(Array.from(event.target.files || []))}
            />
          </label>

          <fieldset className="full-width custom-fields">
            <legend>自訂欄位</legend>
            {valueRows.map((row, index) => (
              <div className="key-value-row" key={index}>
                <input
                  value={row.key}
                  onChange={(event) => updateValueRow(index, "key", event.target.value)}
                  placeholder="欄位名稱"
                  aria-label={`自訂欄位 ${index + 1} 名稱`}
                />
                <input
                  value={row.value}
                  onChange={(event) => updateValueRow(index, "value", event.target.value)}
                  placeholder="值"
                  aria-label={`自訂欄位 ${index + 1} 值`}
                />
                <button
                  type="button"
                  className="text-button danger"
                  onClick={() => removeValueRow(index)}
                  disabled={valueRows.length === 1}
                >
                  移除
                </button>
              </div>
            ))}
            <button
              type="button"
              className="secondary-button"
              onClick={() => setValueRows((rows) => [...rows, { key: "", value: "" }])}
            >
              增加欄位
            </button>
          </fieldset>

          {files.length > 0 && (
            <p className="full-width selected-files">
              已選擇 {files.length} 張照片：{files.map((file) => file.name).join("、")}
            </p>
          )}

          <button className="primary-button full-width" type="submit" disabled={saving}>
            {saving ? "正在上傳並儲存..." : "儲存紀錄"}
          </button>
        </form>
      )}
    </section>
  );
}
