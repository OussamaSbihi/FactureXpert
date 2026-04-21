import AdminNavbar from "../../components/AdminNavbar";

function AdminDashboard() {
  return (
    <>
      <AdminNavbar />
      <div>
        <h1>Admin Dashboard</h1>

        <ul>
          <li>Manage Users</li>
          <li>Manage Articles</li>
          <li>Manage Categories</li>
          <li>View Statistics</li>
          <li>Validate Invoices</li>
        </ul>
      </div>
    </>
  );
}

export default AdminDashboard;