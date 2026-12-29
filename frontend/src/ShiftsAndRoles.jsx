import { useEffect, useState } from "react";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const BUSINESS_ID = "default-business";

// Returns YYYY-MM-DD for Sunday of the current week (offsetWeeks = 0) or next week (1)
function getWeekStart(offsetWeeks = 0) {
  const d = new Date();
  const diff = d.getDate() - d.getDay() + offsetWeeks * 7;
  const sunday = new Date(d.getFullYear(), d.getMonth(), diff);
  return sunday.toISOString().slice(0, 10);
}

// Formats a date range (Sunday to Saturday) from a YYYY-MM-DD week start
function formatWeekRange(weekStartStr) {
  const [y, m, d] = weekStartStr.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const end = new Date(y, m - 1, d + 6);
  const fmt = (dt) =>
    `${String(dt.getDate()).padStart(2, "0")}/${String(
      dt.getMonth() + 1
    ).padStart(2, "0")}/${dt.getFullYear()}`;
  return `${fmt(start)} – ${fmt(end)}`;
}

// Helper to build a map { [role_id]: count } from shift_requirements array
function buildReqMap(roles, existingReqs = []) {
  const map = {};
  roles.forEach((r) => {
    map[r.id] = 0;
  });
  existingReqs.forEach((req) => {
    map[req.role_id] = req.required_count;
  });
  return map;
}

export default function ShiftsAndRoles() {
  const [roles, setRoles] = useState([]);
  const [newRoleName, setNewRoleName] = useState("");
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [editingRoleName, setEditingRoleName] = useState("");

  const [weekOffset, setWeekOffset] = useState(0); // 0 = current week, 1 = next week
  const weekStart = getWeekStart(weekOffset);
  const [shifts, setShifts] = useState([]);

  // New shift form state
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [shiftType, setShiftType] = useState("בוקר");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("16:00");
  const [newShiftReqs, setNewShiftReqs] = useState({});

  // Edit shift state
  const [editingShiftId, setEditingShiftId] = useState(null);
  const [editShiftForm, setEditShiftForm] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadRoles() {
    try {
      const res = await fetch(`/api/roles?business_id=${BUSINESS_ID}`);
      if (!res.ok) throw new Error("Failed to load roles");
      const data = await res.json();
      setRoles(data);
      setNewShiftReqs((prev) => {
        const next = { ...prev };
        data.forEach((r) => {
          if (next[r.id] === undefined) next[r.id] = 0;
        });
        return next;
      });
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
    setEditingShiftId(null);
    setEditShiftForm(null);
    loadShifts(weekStart);
  }, [weekStart]);

  // --- Role Handlers (shift_role) ---

  async function handleAddRole(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!newRoleName.trim()) {
      setError("יש להזין שם תפקיד.");
      return;
    }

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

  async function handleSaveRoleEdit(roleId) {
    setError("");
    setMessage("");
    if (!editingRoleName.trim()) {
      setError("שם התפקיד לא יכול להיות ריק.");
      return;
    }

    try {
      const res = await fetch(
        `/api/roles/${roleId}?business_id=${BUSINESS_ID}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: editingRoleName.trim() }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to update role");
      setEditingRoleId(null);
      setEditingRoleName("");
      setMessage(`התפקיד עודכן ל-"${data.name}"`);
      loadRoles();
      loadShifts(weekStart);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeactivateRole(id) {
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/roles/${id}?business_id=${BUSINESS_ID}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to deactivate role");
      setMessage("התפקיד סומן כלא פעיל (נשמר בהיסטוריה)");
      loadRoles();
      loadShifts(weekStart);
    } catch (err) {
      setError(err.message);
    }
  }

  // --- Shift Validation & Handlers ---

  function validateShift(form) {
    if (!form.shift_type || !form.shift_type.trim()) {
      return "יש להזין סוג משמרת.";
    }
    if (!form.start_time || !form.end_time) {
      return "יש לבחור שעת התחלה ושעת סיום.";
    }
    if (form.start_time >= form.end_time) {
      return "שעת הסיום חייבת להיות מאוחרת משעת ההתחלה.";
    }
    for (const req of form.requirements) {
      if (!Number.isInteger(req.required_count) || req.required_count < 1) {
        return "כמות העובדים הנדרשת לכל תפקיד חייבת להיות מספר שלם >= 1.";
      }
    }
    return null;
  }

  async function handleAddShift(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const requirements = roles
      .map((r) => ({
        role_id: r.id,
        required_count: Number(newShiftReqs[r.id] || 0),
      }))
      .filter((r) => r.required_count > 0);

    const payload = {
      business_id: BUSINESS_ID,
      week_start: weekStart,
      day_of_week: Number(dayOfWeek),
      shift_type: shiftType.trim(),
      start_time: startTime,
      end_time: endTime,
      requirements,
    };

    const validationError = validateShift(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const res = await fetch("/api/shifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to create shift");
      setMessage("המשמרת נוספה בהצלחה");
      loadShifts(weekStart);
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditShift(shift) {
    setError("");
    setMessage("");
    setEditingShiftId(shift.id);
    setEditShiftForm({
      shift_type: shift.shift_type,
      start_time: shift.start_time.slice(0, 5),
      end_time: shift.end_time.slice(0, 5),
      reqMap: buildReqMap(roles, shift.shift_requirements || []),
    });
  }

  async function handleSaveShiftEdit(shiftId) {
    setError("");
    setMessage("");

    const requirements = roles
      .map((r) => ({
        role_id: r.id,
        required_count: Number(editShiftForm.reqMap
