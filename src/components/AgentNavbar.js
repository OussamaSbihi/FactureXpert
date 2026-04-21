import { useState } from "react";
import { AppBar, Toolbar, Button, Avatar, Box, IconButton, Drawer, List, ListItem, ListItemText, useMediaQuery, useTheme } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useNavigate } from "react-router-dom";

function AgentNavbar() {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const navItems = [
    { label: "Create Client", path: "/agent/clients" },
    { label: "Create Invoice", path: "/agent/invoice" },
    { label: "My Invoices", path: "/agent/invoices" },
  ];

  return (
    <>
      <AppBar position="static" sx={{ backgroundColor: "#212121" }}>
        <Toolbar sx={{ minHeight: 80, alignItems: "center", flexWrap: "wrap" }}>
          {isMobile && (
            <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(true)} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          )}

          <Avatar
            src="/Logo FactureXpert co.png"
            alt="FactureXpert Logo"
            sx={{ width: isMobile ? 120 : 200, height: isMobile ? 60 : 100, mr: 2, cursor: "pointer" }}
            onClick={() => navigate("/agent")}
          />

          <Box sx={{ flexGrow: 1 }} />

          {!isMobile && (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {navItems.map((item) => (
                <Button key={item.label} onClick={() => navigate(item.path)} color="inherit" sx={{ fontSize: "0.875rem" }}>
                  {item.label}
                </Button>
              ))}
              <Button onClick={handleLogout} color="inherit" sx={{ fontSize: "0.875rem" }}>
                Logout
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 250, pt: 2 }}>
          <Avatar
            src="/Logo FactureXpert co.png"
            alt="FactureXpert Logo"
            sx={{ width: 150, height: 75, mx: "auto", mb: 2 }}
          />
          <List>
            {navItems.map((item) => (
              <ListItem button key={item.label} onClick={() => { navigate(item.path); setDrawerOpen(false); }}>
                <ListItemText primary={item.label} />
              </ListItem>
            ))}
            <ListItem button onClick={() => { handleLogout(); setDrawerOpen(false); }}>
              <ListItemText primary="Logout" />
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </>
  );
}

export default AgentNavbar;