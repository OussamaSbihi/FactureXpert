import { useEffect, useState } from "react";
import { db } from "../../services/firebaseService";
import { ref, onValue } from "firebase/database";
import AdminNavbar from "../../components/AdminNavbar";
import {
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress
} from "@mui/material";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";
import FileDownloadIcon from "@mui/icons-material/FileDownload";

function Statistics() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const facturesRef = ref(db, "factures");
    onValue(facturesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map((id) => ({ id, ...data[id] }));
        setInvoices(list);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const clientsRef = ref(db, "clients");
    onValue(clientsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map((id) => ({ id, ...data[id] }));
        setClients(list);
      }
    });
  }, []);

  // Calculate statistics
  const calculateStats = () => {
    const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.total_ttc || 0), 0);
    const paidInvoices = invoices.filter((inv) => inv.statut === "Payée").length;
    const pendingInvoices = invoices.filter((inv) => inv.statut === "En attente").length;
    const totalInvoices = invoices.length;
    const averageInvoice = totalInvoices > 0 ? totalRevenue / totalInvoices : 0;

    // Top clients by revenue
    const clientRevenue = {};
    invoices.forEach((inv) => {
      const clientId = inv.client_id;
      const clientName = clients.find((c) => c.id === clientId)?.nom || "Unknown";
      if (!clientRevenue[clientName]) {
        clientRevenue[clientName] = 0;
      }
      clientRevenue[clientName] += inv.total_ttc || 0;
    });

    const topClients = Object.entries(clientRevenue)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Revenue by status
    const revenueByStatus = [
      {
        name: "Payée",
        value: invoices
          .filter((inv) => inv.statut === "Payée")
          .reduce((sum, inv) => sum + (inv.total_ttc || 0), 0)
      },
      {
        name: "En attente",
        value: invoices
          .filter((inv) => inv.statut === "En attente")
          .reduce((sum, inv) => sum + (inv.total_ttc || 0), 0)
      },
      {
        name: "Annulée",
        value: invoices
          .filter((inv) => inv.statut === "Annulée")
          .reduce((sum, inv) => sum + (inv.total_ttc || 0), 0)
      }
    ];

    // Monthly revenue
    const monthlyRevenue = {};
    invoices.forEach((inv) => {
      const date = new Date(inv.date_creation);
      const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
      if (!monthlyRevenue[monthYear]) {
        monthlyRevenue[monthYear] = 0;
      }
      monthlyRevenue[monthYear] += inv.total_ttc || 0;
    });

    const monthlyData = Object.entries(monthlyRevenue)
      .map(([month, revenue]) => ({ month, revenue }))
      .sort((a, b) => new Date(a.month) - new Date(b.month));

    return {
      totalRevenue,
      paidInvoices,
      pendingInvoices,
      totalInvoices,
      averageInvoice,
      topClients,
      revenueByStatus,
      monthlyData
    };
  };

  const stats = calculateStats();

  // Export to Excel CSV
  const exportToExcel = () => {
    let csv = "FactureXpert - Statistics Report\n";
    csv += `Generated: ${new Date().toLocaleDateString("fr-FR")}\n\n`;

    // Summary
    csv += "SUMMARY\n";
    csv += `Total Revenue,${stats.totalRevenue} DH\n`;
    csv += `Total Invoices,${stats.totalInvoices}\n`;
    csv += `Paid Invoices,${stats.paidInvoices}\n`;
    csv += `Pending Invoices,${stats.pendingInvoices}\n`;
    csv += `Average Invoice Value,${stats.averageInvoice.toFixed(2)} DH\n\n`;

    // Revenue by Status
    csv += "REVENUE BY STATUS\n";
    csv += "Status,Amount (DH)\n";
    stats.revenueByStatus.forEach((item) => {
      csv += `${item.name},${item.value}\n`;
    });
    csv += "\n";

    // Top Clients
    csv += "TOP 5 CLIENTS\n";
    csv += "Client Name,Revenue (DH)\n";
    stats.topClients.forEach((client) => {
      csv += `${client.name},${client.revenue}\n`;
    });
    csv += "\n";

    // Monthly Revenue
    csv += "MONTHLY REVENUE\n";
    csv += "Month,Revenue (DH)\n";
    stats.monthlyData.forEach((item) => {
      csv += `${item.month},${item.revenue}\n`;
    });
    csv += "\n";

    // All Invoices Detail
    csv += "ALL INVOICES\n";
    csv += "Invoice Number,Date,Client,Status,Total TTC (DH)\n";
    invoices.forEach((inv) => {
      const clientName = clients.find((c) => c.id === inv.client_id)?.nom || "Unknown";
      const date = new Date(inv.date_creation).toLocaleDateString("fr-FR");
      csv += `${inv.numero},${date},${clientName},${inv.statut},${inv.total_ttc}\n`;
    });

    // Download CSV
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `FactureXpert_Statistics_${new Date().getTime()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const COLORS = ["#1976d2", "#ff9800", "#f44336"];

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <AdminNavbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
          <Typography variant="h4" fontWeight={700}>
            Statistics Dashboard
          </Typography>
          <Button
            variant="contained"
            startIcon={<FileDownloadIcon />}
            onClick={exportToExcel}
            sx={{ backgroundColor: "#212121" }}
          >
            Download as CSV
          </Button>
        </Box>

        {/* Key Metrics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ backgroundColor: "#1976d2", color: "white" }}>
              <CardContent>
                <Typography color="inherit" gutterBottom>
                  Total Revenue
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {stats.totalRevenue.toFixed(2)} DH
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ backgroundColor: "#4caf50", color: "white" }}>
              <CardContent>
                <Typography color="inherit" gutterBottom>
                  Total Invoices
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {stats.totalInvoices}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ backgroundColor: "#2196f3", color: "white" }}>
              <CardContent>
                <Typography color="inherit" gutterBottom>
                  Paid Invoices
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {stats.paidInvoices}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ backgroundColor: "#ff9800", color: "white" }}>
              <CardContent>
                <Typography color="inherit" gutterBottom>
                  Pending Invoices
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {stats.pendingInvoices}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Revenue by Status Pie Chart */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Revenue by Status
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.revenueByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value.toFixed(0)} DH`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {stats.revenueByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value.toFixed(2)} DH`} />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          {/* Top Clients Bar Chart */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Top 5 Clients by Revenue
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.topClients}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => `${value.toFixed(2)} DH`} />
                  <Bar dataKey="revenue" fill="#1976d2" />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>

        {/* Monthly Revenue Line Chart */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Monthly Revenue Trend
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `${value.toFixed(2)} DH`} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#1976d2" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Paper>

        {/* Detailed Invoice Table */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            All Invoices
          </Typography>
          <TableContainer sx={{ maxHeight: 400 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#212121" }}>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>Invoice #</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>Date</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>Client</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 700 }} align="right">
                    Total TTC (DH)
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((inv) => {
                  const clientName = clients.find((c) => c.id === inv.client_id)?.nom || "Unknown";
                  const date = new Date(inv.date_creation).toLocaleDateString("fr-FR");
                  return (
                    <TableRow key={inv.id}>
                      <TableCell>{inv.numero}</TableCell>
                      <TableCell>{date}</TableCell>
                      <TableCell>{clientName}</TableCell>
                      <TableCell>
                        <Typography
                          sx={{
                            color:
                              inv.statut === "Payée"
                                ? "#4caf50"
                                : inv.statut === "En attente"
                                ? "#ff9800"
                                : "#f44336",
                            fontWeight: 600
                          }}
                        >
                          {inv.statut}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{inv.total_ttc.toFixed(2)} DH</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Container>
    </>
  );
}

export default Statistics;
