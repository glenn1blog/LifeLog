import { useEffect, useState } from "react";
import { missingFirebaseConfig } from "./firebase/firebase";
import { subscribeToAuth } from "./services/authService";
import { subscribeToCategories } from "./services/categoryService";
import { subscribeToItems } from "./services/itemService";
import { subscribeToLogs } from "./services/logService";
import LoginPage from "./components/LoginPage";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToAuth((currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) {
      setCategories([]);
      setItems([]);
      setLogs([]);
      return undefined;
    }

    setDataLoading(true);
    setError("");
    let loadedCollections = 0;
    const markLoaded = () => {
      loadedCollections += 1;
      if (loadedCollections === 3) setDataLoading(false);
    };
    const handleError = (serviceError) => {
      console.error(serviceError);
      setError(serviceError.message || "讀取資料時發生錯誤。");
      setDataLoading(false);
    };

    const unsubscribeCategories = subscribeToCategories(
      user.uid,
      (data) => {
        setCategories(data);
        markLoaded();
      },
      handleError,
    );
    const unsubscribeItems = subscribeToItems(
      user.uid,
      (data) => {
        setItems(data);
        markLoaded();
      },
      handleError,
    );
    const unsubscribeLogs = subscribeToLogs(
      user.uid,
      (data) => {
        setLogs(data);
        markLoaded();
      },
      handleError,
    );

    return () => {
      unsubscribeCategories();
      unsubscribeItems();
      unsubscribeLogs();
    };
  }, [user]);

  if (authLoading) {
    return <div className="page-status">正在確認登入狀態...</div>;
  }

  if (!user) {
    return (
      <LoginPage
        configMissing={missingFirebaseConfig}
        onError={setError}
        error={error}
      />
    );
  }

  return (
    <Dashboard
      user={user}
      categories={categories}
      items={items}
      logs={logs}
      loading={dataLoading}
      error={error}
      onError={setError}
    />
  );
}
