import { useEffect, useState } from "react";

const DAYS = [
  "ראשון",
  "שני",
  "שלישי",
  "רביעי",
  "חמישי",
  "שישי",
  "שבת",
];

const BUSINESS_ID = "default-business";

function getCurrentSunday() {
  const d = new Date();
  const diff = d.getDate() - d.getDay();
  const sunday = new Date(d.setDate(diff));
  return sunday.toISOString().slice(0, 10);
}

export default function ShiftsAndRoles() {
  const [roles, setRoles] = useState([]);
  const [newRoleName, setNewRoleName] = useState("");
  const [weekStart, setWeekStart] = useState(getCurrentSunday());
  const [shifts, setShifts] = useState([]);

  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [shiftType, setShiftType] = useState("בוקר");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("16:00");
  const [reqRoleId, setReqRoleId] = useState("");
  const [reqCount, setReqCount] = useState(1);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadRoles() {
    try {
      const res = await fetch(`/api/roles?business_id=${BUSINESS_ID}`);
      if (!res.ok) throw new Error("Failed to load roles");
      const data = await res.json();
      setRoles(data);
      if (data.length > 0 && !reqRoleId) {
        setReqRoleId(data[0].id);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadShifts(week) {
    try {
      const res = await fetch(
        `/api/shifts?week_start=${week}&business_id=${BUSINESS_ID}`
      );
      if (!res.ok) throw new Error("Failed to load shifts");
      const data = await res.json();
      setShifts(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadRoles();
  }, []);

  useEffect(() => {
    loadShifts(weekStart);
  }, [weekStart]);

  async function handleAddRole(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!newRoleName.trim()) return;

    try {
      const res = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newRoleName.trim(),
          business_id: BUSINESS_ID,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to add role");
      setNewRoleName("");
      setMessage(`התפקיד "${data.name}" נוסף בהצלחה`);
      loadRoles();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteRole(id) {
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/roles/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete role");
      setMessage("התפקיד נמחק");
      loadRoles();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddShift(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const requirements = reqRoleId
      ? [{ role_id: reqRoleId, required_count: Number(reqCount) }]
      : [];

    try {
      const res = await fetch("/api/shifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_id: BUSINESS_ID,
          week_start: weekStart,
          day_of_week: Number(dayOfWeek),
          shift_type: shiftType.trim(),
          start_time: startTime,
          end_time: endTime,
          requirements,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to create shift");
      setMessage("המשמרת נוספה בהצלחה");
      loadShifts(weekStart);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteShift(id) {
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/shifts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete shift");
      setMessage("המשמרת נמחקה");
      loadShifts(weekStart);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section
      style={{
        marginTop: "32px",
        padding: "20px",
        borderRadius: "12px",
        background: "rgba(255,255,255,0.06)",
        textAlign: "right",
        direction: "rtl",
      }}
    >
      <h2>ניהול תפקידים ומשמרות שבועיות</h2>

      {message && (
        <p style={{ color: "#4ade80", margin: "8px 0" }}>{message}</p>
      )}
      {error && <p style={{ color: "#f87171", margin: "8px 0" }}>{error}</p>}

      {/* תפקידים */}
      <div style={{ marginTop: "20px" }}>
        <h3>תפקידים (Roles)</h3>
        <form
          onSubmit={handleAddRole}
          style={{ display: "flex", gap: "8px", marginTop: "8px" }}
        >
          <input
            type="text"
            placeholder="שם תפקיד חדש (למשל מלצר)"
            value={newRoleName}
            onChange={(e) => setNewRoleName(e.target.value)}
            style={{ padding: "8px", flex: 1 }}
          />
          <button type="submit" style={{ padding: "8px 16px" }}>
            הוסף תפקיד
          </button>
        </form>

        <ul style={{ listStyle: "none", padding: 0, marginTop: "12px" }}>
          {roles.map((r) => (
            <li
              key={r.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "6px 0",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <span>{r.name}</span>
              <button
                type="button"
                onClick={() => handleDeleteRole(r.id)}
                style={{ padding: "4px 10px" }}
              >
                מחק
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* משמרות שבועיות */}
      <div style={{ marginTop: "28px" }}>
        <h3>משמרות שבועיות (Weekly Shifts)</h3>
        <label style={{ display: "block", margin: "8px 0" }}>
          תחילת שבוע:{" "}
          <input
            type="date"
            value={weekStart}
            onChange={(e) => setWeekStart(e.target.value)}
            style={{ padding: "6px" }}
          />
        </label>

        <form
          onSubmit={handleAddShift}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            gap: "8px",
            marginTop: "12px",
          }}
        >
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value)}
            style={{ padding: "6px" }}
          >
            {DAYS.map((day, idx) => (
              <option key={idx} value={idx}>
                יום {day}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="סוג משמרת"
            value={shiftType}
            onChange={(e) => setShiftType(e.target.value)}
            style={{ padding: "6px" }}
          />

          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            style={{ padding: "6px" }}
          />

          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            style={{ padding: "6px" }}
          />

          <select
            value={reqRoleId}
            onChange={(e) => setReqRoleId(e.target.value)}
            style={{ padding: "6px" }}
          >
            <option value="">ללא דרישת תפקיד</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            value={reqCount}
            onChange={(e) => setReqCount(e.target.value)}
            style={{ padding: "6px" }}
          />

          <button type="submit" style={{ padding: "8px 16px" }}>
            הוסף משמרת
          </button>
        </form>

        <div style={{ marginTop: "16px" }}>
          {shifts.length === 0 ? (
            <p>אין משמרות מוגדרות לשבוע זה.</p>
          ) : (
            shifts.map((s) => (
              <div
                key={s.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px",
                  marginBottom: "8px",
                  borderRadius: "8px",
                  background: "rgba(255,255,255,0.05)",
                }}
              >
                <div>
                  <strong>
                    יום {DAYS[s.day_of_week]} — {s.shift_type}
                  </strong>{" "}
                  ({s.start_time.slice(0, 5)}–{s.end_time.slice(0, 5)})
                  {s.shift_requirements?.length > 0 && (
                    <div style={{ fontSize: "0.9rem", opacity: 0.85 }}>
                      דרישה:{" "}
                      {s.shift_requirements
                        .map(
                          (req) =>
                            `${req.roles?.name || "תפקיד"}: ${req.required_count}`
                        )
                        .join(", ")}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteShift(s.id)}
                  style={{ padding: "4px 10px" }}
                >
                  מחק
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
