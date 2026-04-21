import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user"); // or your auth logic
    navigate("/");
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography
          variant="h6"
          sx={{ flexGrow: 1, cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          FactureXpert
        </Typography>

        <Button color="inherit" onClick={() => navigate("/admin/dashboard")}>
          Dashboard
        </Button>

        <Button color="inherit" onClick={() => navigate("/agent/invoices")}>
          Invoices
        </Button>

        <Button color="inherit" onClick={() => navigate("/agent/clients")}>
          Clients
        </Button>

        <Button color="inherit" onClick={handleLogout}>
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;