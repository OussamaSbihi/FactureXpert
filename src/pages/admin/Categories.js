import { useEffect, useState } from "react";
import { getCategories, addCategory, deleteCategory, updateCategory } from "../../services/jsonService";
import AdminNavbar from "../../components/AdminNavbar";
import { Container, Typography, Paper, TextField, Button, Grid, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Stack, Chip } from "@mui/material";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [tva, setTva] = useState("");

  const [editingId, setEditingId] = useState(null);

  const fetchCategories = async () => {
    const res = await getCategories();
    setCategories(res.data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      await updateCategory(editingId, {
        nom: name,
        tva: Number(tva)
      });
      setEditingId(null);
    } else {
      await addCategory({
        nom: name,
        tva: Number(tva)
      });
    }

    setName("");
    setTva("");
    fetchCategories();
  };

  const handleDeleteCategory = async (id) => {
    await deleteCategory(id);
    fetchCategories();
  };

  const handleEdit = (cat) => {
    setName(cat.nom);
    setTva(cat.tva);
    setEditingId(cat.id);
  };

  return (
    <>
      <AdminNavbar />

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Categories
        </Typography>

        <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Manage categories and VAT rates
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Category name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="TVA (%)"
                  type="number"
                  value={tva}
                  onChange={(e) => setTva(e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <Button type="submit" variant="contained" sx={{ textTransform: "none" }}>
                  {editingId ? "Update Category" : "Add Category"}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Paper>

        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Category list
          </Typography>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>TVA</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell>{cat.nom}</TableCell>
                    <TableCell>
                      <Chip label={`${cat.tva}%`} size="small" color="secondary" />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button size="small" variant="outlined" onClick={() => handleEdit(cat)}>
                          Edit
                        </Button>
                        <Button size="small" color="error" variant="outlined" onClick={() => handleDeleteCategory(cat.id)}>
                          Delete
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Container>
    </>
  );
}

export default Categories;
