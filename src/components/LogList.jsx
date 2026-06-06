function formatDate(timestamp) {
  const date = timestamp?.toDate?.();
  return date
    ? date.toLocaleString("zh-TW", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "日期未設定";
}

function formatAmount(amount) {
  if (amount === null || amount === undefined || amount === "") return null;
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function LogList({ logs, categories, items }) {
  const categoryMap = Object.fromEntries(
    categories.map((category) => [category.id, category]),
  );
  const itemMap = Object.fromEntries(items.map((item) => [item.id, item]));

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">TIMELINE</p>
          <h2>紀錄列表</h2>
        </div>
        <span className="count-badge">{logs.length}</span>
      </div>

      {logs.length === 0 ? (
        <p className="empty-state">尚無紀錄</p>
      ) : (
        <div className="timeline">
          {logs.map((log) => {
            const category = categoryMap[log.categoryId];
            const item = itemMap[log.itemId];
            const values = Object.entries(log.values || {});
            const amount = formatAmount(log.amount);

            return (
              <article className="log-card" key={log.id}>
                <div className="log-date">{formatDate(log.occurredAt)}</div>
                <div className="log-card-body">
                  <div className="log-heading">
                    <div>
                      <span className="category-tag">
                        {category?.icon} {category?.name || "未知分類"}
                      </span>
                      <h3>{log.title}</h3>
                      <p className="item-name">{item?.name || "未知項目"}</p>
                    </div>
                    {amount && <strong className="amount">{amount}</strong>}
                  </div>

                  {log.note && <p className="log-note">{log.note}</p>}

                  {values.length > 0 && (
                    <dl className="value-list">
                      {values.map(([key, value]) => (
                        <div key={key}>
                          <dt>{key}</dt>
                          <dd>{String(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {log.photos?.length > 0 && (
                    <div className="photo-grid">
                      {log.photos.map((photo) => (
                        <a
                          href={photo.url}
                          target="_blank"
                          rel="noreferrer"
                          key={photo.storagePath}
                        >
                          <img src={photo.url} alt={photo.name || log.title} />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
