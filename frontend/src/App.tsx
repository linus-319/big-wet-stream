import { useEffect, useState } from 'react'

export interface TestData {
  ok: boolean;
  value: string;
}

const API_BASE = import.meta.env.VITE_API_BASE || "/api";

function App() {
  const [data, setData] = useState<TestData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/`)
      .then((res) => {
        if (!res.ok) throw new Error("Network error");
        return res.json();
      })
      .then((res) => {
        setData(res);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h1>Frontend Hello World</h1>

      {error && <pre>{error}</pre>}

      {data ? (
        <pre>{JSON.stringify(data, null, 2)}</pre>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  )
}

export default App
