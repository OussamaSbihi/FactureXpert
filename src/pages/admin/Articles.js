import { useEffect, useState } from "react";
import { getArticles, addArticle, deleteArticle, getCategories, updateArticle } from "../../services/jsonService";
import AdminNavbar from "../../components/AdminNavbar";
import { Container, Typography, Paper, TextField, Button, Grid, Box, FormControl, InputLabel, Select, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Stack } from "@mui/material";

function Articles() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);

  const [designation, setDesignation] = useState("");
  const [prix, setPrix] = useState("");
  const [categorieId, setCategorieId] = useState("");

  const [editingId, setEditingId] = useState(null);

  const fetchData = async () => {
    const artRes = await getArticles();
    const catRes = await getCategories();

    setArticles(artRes.data);
    setCategories(catRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddArticle = async (e) => {
    e.preventDefault();

    if (!designation || !prix || !categorieId) {
      alert("Please fill all fields");
      return;
    }

    if (editingId) {
      await updateArticle(editingId, {
        designation,
        prix_unitaire: Number(prix),
        categorie_id: categorieId
      });
      setEditingId(null);
    } else {
      await addArticle({
        designation,
        prix_unitaire: Number(prix),
        categorie_id: categorieId
      });
    }

    setDesignation("");
    setPrix("");
    setCategorieId("");

    fetchData();
  };

  const handleDelete = async (id) => {
    await deleteArticle(id);
    fetchData();
  };

  const handleEdit = (art) => {
    setDesignation(art.designation);
    setPrix(art.prix_unitaire);
    setCategorieId(art.categorie_id);
    setEditingId(art.id);
  };

  return (
    <>
      <AdminNavbar />

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Articles
        </Typography>

        <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Add or update articles
          </Typography>

          <Box component="form" onSubmit={handleAddArticle}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={5}>
                <TextField
                  fullWidth
                  label="Designation"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Prix unitaire"
                  type="number"
                  value={prix}
                  onChange={(e) => setPrix(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel id="article-category-label">Category</InputLabel>
                  <Select
                    labelId="article-category-label"
                    value={categorieId}
                    label="Category"
                    onChange={(e) => setCategorieId(e.target.value)}
                  >
                    <MenuItem value="">Select category</MenuItem>
                    {categories.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        {cat.nom} (TVA: {cat.tva}%)
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  sx={{ textTransform: "none" }}
                >
                  {editingId ? "Update Article" : "Add Article"}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Paper>

        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Article catalog
          </Typography>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Designation</TableCell>
                  <TableCell>Prix</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {articles.map((art) => {
                  const cat = categories.find((c) => c.id === art.categorie_id);
                  return (
                    <TableRow key={art.id}>
                      <TableCell>{art.designation}</TableCell>
                      <TableCell>{art.prix_unitaire} DH</TableCell>
                      <TableCell>
                        {cat ? (
                          <Chip label={`${cat.nom} (${cat.tva}%)`} size="small" />
                        ) : (
                          "No category"
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button size="small" variant="outlined" onClick={() => handleEdit(art)}>
                            Edit
                          </Button>
                          <Button size="small" color="error" variant="outlined" onClick={() => handleDelete(art.id)}>
                            Delete
                          </Button>
                        </Stack>
                      </TableCell>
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

export default Articles;
