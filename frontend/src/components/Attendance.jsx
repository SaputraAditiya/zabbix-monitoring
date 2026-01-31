import { useState, useEffect } from "react";
import axios from "axios";

function Attendance() {
  const [attendanceList, setAttendanceList] = useState([]);
  const [users, setUsers] = useState([]);

  const [userId, setUserId] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("present");

  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");

  // Fetch attendance
  const fetchAttendance = async () => {
    try {
      const res = await axios.get("/api/attendance");
      setAttendanceList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      const res = await axios.get("/api/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAttendance();
    fetchUsers();
  }, []);

  // Submit form (add or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        // Update
        await axios.put(`/api/attendance/${editId}`, {
          user_id: userId,
          date,
          status,
        });
        setMessage("✅ Attendance updated!");
      } else {
        // Add new
        await axios.post("/api/attendance", {
          user_id: userId,
          date,
          status,
        });
        setMessage("✅ Attendance added!");
      }
      setUserId("");
      setDate("");
      setStatus("present");
      setEditId(null);
      fetchAttendance();
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to save attendance.");
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setUserId(item.user_id);
    setDate(item.date);
    setStatus(item.status);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/attendance/${id}`);
      setMessage(`✅ Attendance ${id} deleted`);
      fetchAttendance();
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to delete attendance.");
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: "50px auto", fontFamily: "sans-serif" }}>
      <h2>Attendance Management</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        <select
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          required
          style={{ padding: 8, marginRight: 10 }}
        >
          <option value="">-- Select User --</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          style={{ padding: 8, marginRight: 10 }}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ padding: 8, marginRight: 10 }}
        >
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="late">Late</option>
        </select>

        <button type="submit" style={{ padding: "8px 16px" }}>
          {editId ? "Update" : "Add"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <h3>Attendance List</h3>
      <ul>
        {attendanceList.map((att) => (
          <li key={att.id}>
            {att.user_name || `User ${att.user_id}`} - {new Date(att.date).toLocaleDateString()} ({att.status})
            <button
              onClick={() => handleEdit(att)}
              style={{ marginLeft: 10 }}
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(att.id)}
              style={{ marginLeft: 10 }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Attendance;
