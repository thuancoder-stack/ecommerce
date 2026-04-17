import React, { useEffect, useState, useContext, useMemo } from "react";
import { AuthContext } from "../contexts/AuthProvider";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../app/router/paths.js";
import { isAdminUser } from "../features/auth/utils/isAdminEmail.js";

/* ================= CONFIG ================= */
const ITEMS_PER_PAGE = 8;
const FILTERS = ["All", "Active", "Blocked"];

/* ================= FORMAT DATE ================= */
const formatDate = (value) => {
  if (!value) return "—";
  if (value.seconds)
    return new Date(value.seconds * 1000).toLocaleString();
  return new Date(value).toLocaleString();
};

/* ================= COMPONENT ================= */
export default function AdminCustomersPage() {
  const { user, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  /* ===== ADMIN CHECK ===== */
  useEffect(() => {
    if (loading) return;
    if (!user || !isAdminUser(user)) {
      alert("⛔ Admin only");
      navigate(ROUTES.home);
    }
  }, [user, loading, navigate]);

  /* ===== LOAD USERS ===== */
  useEffect(() => {
    if (!user || !isAdminUser(user)) return;

    const loadUsers = async () => {
      try {
        const snap = await getDocs(collection(db, "users"));
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setUsers(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingData(false);
      }
    };

    loadUsers();
  }, [user]);

  /* ===== FILTER ===== */
  const filteredUsers = useMemo(() => {
    return users
      .filter((u) =>
        u.email?.toLowerCase().includes(search.toLowerCase())
      )
      .filter((u) => {
        if (filter === "Active") return !u.isBlocked;
        if (filter === "Blocked") return u.isBlocked;
        return true;
      });
  }, [users, search, filter]);

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  /* ===== BLOCK / UNBLOCK ===== */
  const toggleBlockUser = async (u) => {
    if (isAdminUser({ email: u.email })) {
      alert("❌ Không thể block admin");
      return;
    }

    try {
      await updateDoc(doc(db, "users", u.id), {
        isBlocked: !u.isBlocked,
      });

      setUsers((prev) =>
        prev.map((x) =>
          x.id === u.id
            ? { ...x, isBlocked: !x.isBlocked }
            : x
        )
      );
    } catch (err) {
      console.error(err);
      alert("Block thất bại");
    }
  };

  if (loading || loadingData) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h3 className="fw-bold mb-4">👥 Customers Management</h3>

      <input
        className="form-control mb-3"
        placeholder="🔍 Search email"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      <div className="mb-3">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`btn btn-sm me-2 ${
              filter === f ? "btn-warning text-white" : "btn-outline-warning"
            }`}
            onClick={() => {
              setFilter(f);
              setPage(1);
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <table className="table table-hover">
        <thead>
          <tr>
            <th>#</th>
            <th>Email</th>
            <th>Created</th>
            <th>Status</th>
            <th className="text-end">Action</th>
          </tr>
        </thead>

        <tbody>
          {paginatedUsers.map((u, i) => (
            <tr key={u.id}>
              <td>{(page - 1) * ITEMS_PER_PAGE + i + 1}</td>
              <td>{u.email}</td>
              <td>{formatDate(u.createdAt)}</td>
              <td>
                {u.isBlocked ? (
                  <span className="badge bg-danger">Blocked</span>
                ) : (
                  <span className="badge bg-success">Active</span>
                )}
              </td>
              <td className="text-end">
                <button
                  className={`btn btn-sm ${
                    u.isBlocked ? "btn-success" : "btn-danger"
                  }`}
                  onClick={() => toggleBlockUser(u)}
                >
                  {u.isBlocked ? "Unblock" : "Block"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
