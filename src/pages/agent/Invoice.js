import { useEffect, useState } from "react";
import { db } from "../../services/firebaseService";
import { ref, onValue, push, set } from "firebase/database";
import { getArticles, getCategories } from "../../services/jsonService";
import AgentNavbar from "../../components/AgentNavbar";
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  Box,
  Divider
} from "@mui/material";

function Invoice() {
  const [clients, setClients] = useState([]);
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedClient, setSelectedClient] = useState("");
  const [selectedArticle, setSelectedArticle] = useState("");
  const [quantity, setQuantity] = useState("");

  const [items, setItems] = useState([]);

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
      }
    });
  }, []);

  // fetch articles
  useEffect(() => {
    const fetchArticles = async () => {
      const res = await getArticles();
      setArticles(res.data);
    };

    fetchArticles();
  }, []);

  // fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      const res = await getCategories();
      setCategories(res.data);
    };

    fetchCategories();
  }, []);

  // add item
  const handleAddItem = () => {
    if (!selectedArticle || !quantity) {
      alert("Select article and quantity");
      return;
    }

    const article = articles.find((a) => a.id === selectedArticle);

    const newItem = {
      articleId: article.id,
      designation: article.designation,
      prix: article.prix_unitaire,
      quantity: Number(quantity),
      categorie_id: article.categorie_id
    };

    setItems([...items, newItem]);

    setSelectedArticle("");
    setQuantity("");
  };

  // calculations
  const calculateTotals = () => {
    let totalHT = 0;
    let totalTVA = 0;

    items.forEach((item) => {
      if (!item.categorie_id) return;

      const lineHT = item.prix * item.quantity;

      const category = categories.find(
        (c) => String(c.id) === String(item.categorie_id)
      );

      const tvaRate = category ? category.tva : 0;
      const tvaAmount = (lineHT * tvaRate) / 100;

      totalHT += lineHT;
      totalTVA += tvaAmount;
    });

    const totalTTC = totalHT + totalTVA;

    return { totalHT, totalTVA, totalTTC };
  };

  const { totalHT, totalTVA, totalTTC } = calculateTotals();

  // SAVE INVOICE (FINAL VERSION 🔥)
  const handleSaveInvoice = async () => {
    if (!selectedClient || items.length === 0) {
      alert("Select client and add items");
      return;
    }

    const newRef = push(ref(db, "factures"));

    const invoiceNumber = "FAC-" + Date.now();

    await set(newRef, {
      numero: invoiceNumber,
      date_creation: new Date().toISOString(),
      client_id: selectedClient,
      articles: items,

      total_ht: totalHT,
      tva: totalTVA,
      total_ttc: totalTTC,

      statut: "En attente",

      date_depot: "",
      date_encaissement: "",
      type_virement: "",

      validated_by_admin: false
    });

    alert("Invoice saved!");

    // reset
    setItems([]);
    setSelectedClient("");
  };

  return (
    <>
      <AgentNavbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ color: "#212121", fontWeight: "700" }}>
          Create Invoice
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} md={7}>
            <Paper elevation={3} sx={{ p: 3, backgroundColor: "#f5f5f5" }}>
              <Typography variant="h6" gutterBottom>
                Invoice Details
              </Typography>

              <Box component="form" noValidate autoComplete="off">
                <TextField
                  select
                  fullWidth
                  label="Select Client"
                  value={selectedClient}
                  onChange={(e) => setSelectedClient(e.target.value)}
                  margin="normal"
                  required
                >
                  <MenuItem value="">Select Client</MenuItem>
                  {clients.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.nom}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  fullWidth
                  label="Select Article"
                  value={selectedArticle}
                  onChange={(e) => setSelectedArticle(e.target.value)}
                  margin="normal"
                  required
                >
                  <MenuItem value="">Select Article</MenuItem>
                  {articles.map((a) => (
                    <MenuItem key={a.id} value={a.id}>
                      {a.designation} - {a.prix_unitaire} DH
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  margin="normal"
                  required
                />

                <Button
                  variant="contained"
                  fullWidth
                  sx={{ mt: 2, backgroundColor: "#212121", "&:hover": { backgroundColor: "#424242" } }}
                  onClick={handleAddItem}
                >
                  Add Item
                </Button>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper elevation={3} sx={{ p: 3, backgroundColor: "#f5f5f5" }}>
              <Typography variant="h6" gutterBottom>
                Summary
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Client: {selectedClient ? clients.find((c) => c.id === selectedClient)?.nom : "Not selected"}
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Items: {items.length}
              </Typography>

              <Divider sx={{ mb: 2 }} />

              <List>
                {items.map((item, index) => (
                  <ListItem key={index} disablePadding>
                    <ListItemText
                      primary={`${item.designation} x ${item.quantity}`}
                      secondary={`${item.prix} DH each`}
                    />
                  </ListItem>
                ))}
              </List>

              <Divider sx={{ my: 2 }} />

              <Typography variant="body2" sx={{ mb: 1 }}>
                Total HT: {totalHT.toFixed(2)} DH
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                TVA: {totalTVA.toFixed(2)} DH
              </Typography>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Total TTC: {totalTTC.toFixed(2)} DH
              </Typography>

              <Button
                variant="contained"
                fullWidth
                sx={{ backgroundColor: "#1976d2", "&:hover": { backgroundColor: "#1565c0" } }}
                onClick={handleSaveInvoice}
              >
                Save Invoice
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default Invoice;