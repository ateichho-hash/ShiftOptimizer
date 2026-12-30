import { useEffect, useState } from "react";
import ShiftsAndRoles from "./ShiftsAndRoles";

export default function App() {
  const [apiStatus, setApiStatus] = useState("checking");
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Health check failed with status ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (active) setApiStatus(data.status === "ok" ? "connected" : "unavailable");
      })
      .catch(() => {
        if (active) setApiStatus("unavailable");
      });

    fetch("/api/greeting")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (active && data?.message) {
          setGreeting(`${data.message} | Supabase: ${data.supabase}`);
        }
      })
      .catch(() => {
        if (active) setGreeting("");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page">
      <section className="welcome-card" aria-labelledby="page-title">
        <div className="brand-mark" aria-hidden="true">
          SO
        </div>
        <p className="eyebrow">SHIFT MANAGEMENT, SIMPLIFIED</p>
        <h1 id="page-title">Welcome to ShiftOptimizer</h1>
        <p className="intro">
          A clearer way to plan work, share availability, and build schedules
          that work for everyone.
        </p>
        <div className="status" role="status" aria-live="polite">
          <span
            className={`status-dot ${apiStatus === "connected" ? "is-connected" : ""}`}
            aria-hidden="true"
          />
          {apiStatus === "checking" && "Connecting to the API…"}
          {apiStatus === "connected" && "API connected"}
          {apiStatus === "unavailable" && "API unavailable"}
        </div>
        {greeting && (
          <p className="intro" style={{ marginTop: "12px", fontSize: "0.9rem" }}>
            {greeting}
          </p>
        )}
        <ShiftsAndRoles />

      </section>
    </main>
  );
}
