import { useEffect, useState } from "react";
import { db } from "../../services/firebaseService";
import { ref, onValue, update } from "firebase/database";
import AdminNavbar from "../../components/AdminNavbar";
import { Container, Typography, Paper, Grid, Button, Box, Chip, Stack } from "@mui/material";

function AdminInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);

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
      }
    });
  }, []);

  const getClientName = (id) => {
    const client = clients.find((c) => c.id === id);
    return client ? client.nom : "Unknown";
  };

  const updateStatus = async (id, status) => {
    await update(ref(db, "factures/" + id), {
      statut: status,
      validated_by_admin: true,
      date_depot: new Date().toISOString()
    });
  };

  const formatCurrency = (value) => {
    if (value === null || value === undefined || value === "") {
      return "N/A";
    }
    const number = Number(value);
    return isNaN(number) ? "N/A" : `${number.toLocaleString()} DH`;
  };

  const formatDate = (value) => {
    if (!value) return "Unknown date";
    try {
      return new Date(value).toLocaleString();
    } catch {
      return "Unknown date";
    }
  };

  return (
    <>
      <AdminNavbar />

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Admin Invoices
        </Typography>

        <Paper elevation={3} sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {invoices.map((inv) => (
              <Grid item xs={12} md={6} key={inv.id}>
                <Paper sx={{ p: 3, borderRadius: 3, border: "1px solid #e0e0e0" }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {inv.numero}
                    </Typography>
                    <Chip
                      label={inv.statut}
                      color={
                        inv.statut === "Payée"
                          ? "success"
                          : inv.statut === "Rejetée"
                          ? "error"
                          : "warning"
                      }
                    />
                  </Box>

                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Client:</strong> {getClientName(inv.client_id)}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Date:</strong> {formatDate(inv.date_creation)}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Total HT:</strong> {formatCurrency(inv.total_ht)}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>TVA:</strong> {formatCurrency(inv.tva)}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Total TTC:</strong> {formatCurrency(inv.total_ttc)}
                  </Typography>

                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => updateStatus(inv.id, "Payée")}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      color="error"
                      onClick={() => updateStatus(inv.id, "Rejetée")}
                    >
                      Reject
                    </Button>
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>

          {invoices.length === 0 && (
            <Box textAlign="center" sx={{ mt: 4 }}>
              <Typography variant="h6">No invoices available</Typography>
              <Typography variant="body2">Once invoices are submitted, they will appear here for validation.</Typography>
            </Box>
          )}
        </Paper>
      </Container>
    </>
  );
}

export default AdminInvoices;
