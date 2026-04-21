import { useEffect, useState } from "react";
import { db } from "../../services/firebaseService";
import AgentNavbar from "../../components/AgentNavbar";
import { ref, onValue } from "firebase/database";
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Avatar
} from "@mui/material";
import {
  People,
  Receipt,
  CheckCircle,
  AttachMoney,
  Pending,
  Cancel,
  TrendingUp
} from "@mui/icons-material";

function AgentDashboard() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);

  // fetch invoices
  useEffect(() => {
    const facturesRef = ref(db, "factures");

    onValue(facturesRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const list = Object.keys(data).map((id) => ({
          id,
          ...data[id]
        }));

        setInvoices(list);
      } else {
        setInvoices([]);
      }
    });
  }, []);

  // fetch clients
  useEffect(() => {
    const clientsRef = ref(db, "clients");

    onValue(clientsRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const list = Object.keys(data).map((id) => ({
          id,
          ...data[id]
        }));

        setClients(list);
      } else {
        setClients([]);
      }
    });
  }, []);

  // calculations
  const totalInvoices = invoices.length;
  const totalClients = clients.length;

  const paidInvoices = invoices.filter(
    (inv) => inv.statut === "Payée"
  ).length;

  const totalRevenue = invoices
    .filter((inv) => inv.statut === "Payée")
    .reduce((sum, inv) => sum + inv.total_ttc, 0);

  const pendingInvoices = invoices.filter(
    (inv) => inv.statut === "En attente"
  ).length;

  const rejectedInvoices = invoices.filter(
    (inv) => inv.statut === "Rejetée"
  ).length;

  const averageInvoice =
    totalInvoices > 0
      ? invoices.reduce((sum, inv) => sum + inv.total_ttc, 0) / totalInvoices
      : 0;

  const formatCurrency = (value) => {
    return value.toLocaleString() + " DH";
  };

  return (
    <>
      <AgentNavbar />

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {/* Welcome Section */}
        <Box sx={{ mb: 4, p: 3, backgroundColor: "#f8f9fa", borderRadius: 2, border: "1px solid #e9ecef" }}>
          <Typography variant="h4" gutterBottom sx={{ color: "#212121", fontWeight: 600 }}>
            Welcome to FactureXpert
          </Typography>
          <Typography variant="body1" sx={{ color: "#6c757d" }}>
            Manage your clients and invoices efficiently. Here's an overview of your business metrics.
          </Typography>
        </Box>

        {/* Statistics Cards */}
        <Typography variant="h5" gutterBottom sx={{ color: "#212121", fontWeight: 600, mb: 3 }}>
          Business Overview
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ backgroundColor: "#ffffff", border: "1px solid #e0e0e0", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", height: "100%" }}>
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
                <Avatar sx={{ bgcolor: "#1976d2", mr: 2 }}>
                  <People sx={{ color: "white" }} />
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ color: "#212121", fontWeight: 600 }}>
                    {totalClients}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#757575" }}>
                    Total Clients
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ backgroundColor: "#ffffff", border: "1px solid #e0e0e0", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", height: "100%" }}>
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
                <Avatar sx={{ bgcolor: "#388e3c", mr: 2 }}>
                  <Receipt sx={{ color: "white" }} />
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ color: "#212121", fontWeight: 600 }}>
                    {totalInvoices}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#757575" }}>
                    Total Invoices
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ backgroundColor: "#ffffff", border: "1px solid #e0e0e0", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", height: "100%" }}>
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
                <Avatar sx={{ bgcolor: "#4caf50", mr: 2 }}>
                  <CheckCircle sx={{ color: "white" }} />
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ color: "#212121", fontWeight: 600 }}>
                    {paidInvoices}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#757575" }}>
                    Paid Invoices
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ backgroundColor: "#ffffff", border: "1px solid #e0e0e0", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", height: "100%" }}>
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
                <Avatar sx={{ bgcolor: "#ff9800", mr: 2 }}>
                  <AttachMoney sx={{ color: "white" }} />
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ color: "#212121", fontWeight: 600 }}>
                    {formatCurrency(totalRevenue)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#757575" }}>
                    Total Revenue
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ backgroundColor: "#ffffff", border: "1px solid #e0e0e0", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", height: "100%" }}>
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
                <Avatar sx={{ bgcolor: "#ff5722", mr: 2 }}>
                  <Pending sx={{ color: "white" }} />
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ color: "#212121", fontWeight: 600 }}>
                    {pendingInvoices}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#757575" }}>
                    Pending Invoices
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ backgroundColor: "#ffffff", border: "1px solid #e0e0e0", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", height: "100%" }}>
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
                <Avatar sx={{ bgcolor: "#f44336", mr: 2 }}>
                  <Cancel sx={{ color: "white" }} />
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ color: "#212121", fontWeight: 600 }}>
                    {rejectedInvoices}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#757575" }}>
                    Rejected Invoices
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ backgroundColor: "#ffffff", border: "1px solid #e0e0e0", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", height: "100%" }}>
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
                <Avatar sx={{ bgcolor: "#9c27b0", mr: 2 }}>
                  <TrendingUp sx={{ color: "white" }} />
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ color: "#212121", fontWeight: 600 }}>
                    {formatCurrency(averageInvoice)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#757575" }}>
                    Average Invoice
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default AgentDashboard;