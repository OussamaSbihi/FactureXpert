import { useEffect, useState } from "react";
import { db } from "../../services/firebaseService";
import { ref, push, set, onValue, remove } from "firebase/database";
import AgentNavbar from "../../components/AgentNavbar";
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  List,
  ListItem,
  Box
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";

function Clients() {
  const [clients, setClients] = useState([]);

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [adresse, setAdresse] = useState("");

  const [editingId, setEditingId] = useState(null);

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

  // add OR update client
  const handleAddClient = async (e) => {
    e.preventDefault();

    if (!nom || !email || !tel || !adresse) {
      alert("Please fill all fields");
      return;
    }

    if (editingId) {
      // UPDATE
      await set(ref(db, "clients/" + editingId), {
        nom,
        email,
        tel,
        adresse
      });

      setEditingId(null);
    } else {
      // ADD
      const newRef = push(ref(db, "clients"));

      await set(newRef, {
        nom,
        email,
        tel,
        adresse
      });
    }

    setNom("");
    setEmail("");
    setTel("");
    setAdresse("");
  };

  // delete client
  const handleDelete = async (id) => {
    await remove(ref(db, "clients/" + id));
  };

  // edit client
  const handleEdit = (client) => {
    setNom(client.nom);
    setEmail(client.email);
    setTel(client.tel);
    setAdresse(client.adresse);
    setEditingId(client.id);
  };

  return (
    <>
      <AgentNavbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ color: "#212121", fontWeight: "bold" }}>
          Manage Clients
        </Typography>

        <Grid container spacing={4}>
          {/* Add/Edit Client Form */}
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3, backgroundColor: "#f5f5f5" }}>
              <Typography variant="h6" gutterBottom>
                {editingId ? "Edit Client" : "Add New Client"}
              </Typography>
              <Box component="form" onSubmit={handleAddClient} sx={{ mt: 2 }}>
                <TextField
                  fullWidth
                  label="Name"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  margin="normal"
                  required
                />
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  margin="normal"
                  required
                />
                <TextField
                  fullWidth
                  label="Phone"
                  value={tel}
                  onChange={(e) => setTel(e.target.value)}
                  margin="normal"
                  required
                />
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={2}
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  margin="normal"
                  required
                />
                <Button
                  type="submit"
                  variant="contained"
                  sx={{ mt: 2, backgroundColor: "#212121", "&:hover": { backgroundColor: "#424242" } }}
                >
                  {editingId ? "Update Client" : "Add Client"}
                </Button>
                {editingId && (
                  <Button
                    onClick={() => {
                      setEditingId(null);
                      setNom("");
                      setEmail("");
                      setTel("");
                      setAdresse("");
                    }}
                    sx={{ mt: 2, ml: 2 }}
                  >
                    Cancel
                  </Button>
                )}
              </Box>
            </Paper>
          </Grid>

          {/* Clients List */}
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3, backgroundColor: "#f5f5f5" }}>
              <Typography variant="h6" gutterBottom>
                Client List ({clients.length})
              </Typography>
              <List>
                {clients.map((c) => (
                  <ListItem key={c.id} divider sx={{ flexDirection: "column", alignItems: "flex-start", py: 2 }}>
                    <Box sx={{ width: "100%" }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {c.nom}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
                        {c.email} | {c.tel}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
                        {c.adresse}
                      </Typography>
                      <Box sx={{ display: "flex", gap: 1, mt: 1, flexWrap: "wrap" }}>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<Edit />}
                          onClick={() => handleEdit(c)}
                          sx={{ backgroundColor: "#1976d2", textTransform: "none", boxShadow: "none", "&:hover": { backgroundColor: "#1565c0" } }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Delete />}
                          onClick={() => handleDelete(c.id)}
                          sx={{ color: "#d32f2f", borderColor: "#d32f2f", textTransform: "none", "&:hover": { borderColor: "#b71c1c", backgroundColor: "rgba(211, 47, 47, 0.08)" } }}
                        >
                          Delete
                        </Button>
                      </Box>
                    </Box>
                  </ListItem>
                ))}
              </List>
              {clients.length === 0 && (
                <Typography variant="body2" color="textSecondary" sx={{ textAlign: "center", mt: 2 }}>
                  No clients yet. Add your first client above.
                </Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default Clients;