import { useState, useEffect } from "react";
import axios from "axios";

function Users() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await axios.get("/api/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/users", { name, email });
      setMessage(`✅ Success! User ID: ${res.data.id}`);
      setName("");
      setEmail("");
      fetchUsers();
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to register user.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/users/${id}`);
      setMessage(`✅ User ${id} deleted`);
      fetchUsers();
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to delete user.");
    }
  };

  return (
    <div>
      <h2>User Management</h2>
      <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ padding: 8, marginRight: 10 }}
        />
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: 8, marginRight: 10 }}
        />
        <button type="submit" style={{ padding: "8px 16px" }}>Add User</button>
      </form>

      {message && <p>{message}</p>}

      <h3>Users List</h3>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.name} ({user.email})
            <button
              onClick={() => handleDelete(user.id)}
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

export default Users;
