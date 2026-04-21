import { useEffect, useState } from "react";
import { db } from "../../services/firebaseService";
import { ref, onValue, set } from "firebase/database";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import emailjs from "@emailjs/browser";
import AgentNavbar from "../../components/AgentNavbar";
import {
  Container,
  Typography,
  Paper,
  Button,
  Grid,
  List,
  ListItem,
  ListItemText,
  Box,
  Chip,
  Divider
} from "@mui/material";

function InvoiceList() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);

  // 🔥 init EmailJS
  useEffect(() => {
    emailjs.init(process.env.REACT_APP_EMAILJS_PUBLIC_KEY);
  }, []);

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
      }
    });
  }, []);

  const getClientName = (id) => {
    const client = clients.find((c) => c.id === id);
    return client ? client.nom : "Unknown";
  };

  const getClientEmail = (id) => {
    const client = clients.find((c) => c.id === id);
    return client ? client.email : null;
  };

  const formatCurrency = (value) =>
    value.toLocaleString() + " DH";

  // 🔥 BUILD PDF WITH STYLING
  const buildPDF = async (invoice) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Header - Title & Company Info
    doc.setFillColor(0, 0, 0); // Black header
    doc.rect(0, 0, pageWidth, 35, "F");

    // Load and add logo on top of header
    try {
      const logoPath = '/Logo%20FactureXpert%20co.png'; // URL encoded filename
      const logoResponse = await fetch(logoPath);
      if (!logoResponse.ok) throw new Error(`Failed to fetch logo: ${logoResponse.status}`);
      const logoBlob = await logoResponse.blob();
      const logoDataURL = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(logoBlob);
        reader.onloadend = () => resolve(reader.result);
      });
      console.log('✅ Logo loaded successfully');
      doc.addImage(logoDataURL, 'PNG', 5, 2, 90, 42);
    } catch (error) {
      console.warn('⚠️ Could not load logo:', error);
    }
    
    // Invoice details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont(undefined, "normal");
    doc.text(`Facture N°: ${invoice.numero}`, 14, 45);
    doc.text(`Date: ${new Date(invoice.date_creation).toLocaleDateString("fr-FR")}`, 14, 52);
    doc.text(`Client: ${getClientName(invoice.client_id)}`, 14, 59);

    // Separator line
    doc.setDrawColor(0, 0, 0);
    doc.line(14, 65, pageWidth - 14, 65);

    // Table for articles
    const tableData = invoice.articles.map((item) => [
      item.designation,
      `${item.prix} DH`,
      item.quantity,
      `${(item.prix * item.quantity).toFixed(2)} DH`
    ]);

    autoTable(doc, {
      startY: 72,
      head: [["Article", "Prix Unitaire", "Qté", "Total"]],
      body: tableData,
      headStyles: {
        fillColor: [0, 0, 0],
        textColor: [255, 255, 255],
        fontStyle: "bold"
      },
      bodyStyles: {
        textColor: [0, 0, 0]
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240]
      },
      margin: { left: 14, right: 14 },
      didDrawPage: function (data) {
        // Footer
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          `Page ${data.pageNumber}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: "center" }
        );
      }
    });

    const finalY = doc.lastAutoTable.finalY + 15;

    // Summary section
    doc.setFontSize(11);
    doc.setFont(undefined, "bold");
    doc.setTextColor(0, 0, 0);

    doc.text("Résumé:", 14, finalY);
    
    doc.setFont(undefined, "normal");
    doc.setFontSize(10);
    doc.text(`Total HT: ${invoice.total_ht} DH`, pageWidth - 70, finalY + 7);
    doc.text(`TVA (20%): ${invoice.tva} DH`, pageWidth - 70, finalY + 14);
    
    // Total TTC - Highlighted
    doc.setFillColor(0, 0, 0);
    doc.rect(pageWidth - 80, finalY + 18, 66, 12, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont(undefined, "bold");
    doc.setFontSize(12);
    doc.text(`Total TTC: ${invoice.total_ttc} DH`, pageWidth - 68, finalY + 26);

    return doc;
  };

  // download PDF
  const generatePDF = async (invoice) => {
    const doc = await buildPDF(invoice);
    doc.save(invoice.numero + ".pdf");
  };

  // 🔥 SEND EMAIL WITH PDF DOWNLOAD LINK STORED IN FIREBASE DB
  const sendPDFByEmail = async (invoice) => {
    const clientEmail = getClientEmail(invoice.client_id);

    if (!clientEmail) {
      alert("Client email not found");
      return;
    }

    try {
      console.log("📧 Starting email link process for:", clientEmail);

      const doc = await buildPDF(invoice);
      const pdfBlob = doc.output("blob");
      console.log("✅ PDF created, size:", pdfBlob.size, "bytes");

      await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(pdfBlob);

        reader.onloadend = async () => {
          try {
            const base64PDF = reader.result;
            console.log("✅ PDF converted to base64");

            const downloadId = `${invoice.id}_${new Date().getTime()}`;
            const downloadRef = ref(db, `pdfDownloads/${downloadId}`);

            await set(downloadRef, {
              invoiceId: invoice.id,
              invoiceNumber: invoice.numero,
              fileName: `${invoice.numero}.pdf`,
              fileData: base64PDF,
              createdAt: new Date().toISOString()
            });

            const downloadLink = `${window.location.origin}/download/${downloadId}`;
            console.log("✅ PDF stored in Firebase DB with link:", downloadLink);

            const templateParams = {
              to_email: clientEmail,
              client_name: getClientName(invoice.client_id),
              invoice_number: invoice.numero,
              message: `Votre facture ${invoice.numero} est prête. Cliquez sur le lien ci-dessous pour la télécharger.`,
              download_link: downloadLink
            };

            console.log("📧 Template params being sent:", JSON.stringify(templateParams, null, 2));
            console.log("📧 Sending email with download link...");
            await emailjs.send(
              process.env.REACT_APP_EMAILJS_SERVICE_ID,
              process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
              templateParams
            );

            console.log("✅ Email sent successfully!");
            alert("Email sent successfully ✅");
            resolve();
          } catch (sendError) {
            console.error("❌ Error sending download link email:", sendError);
            reject(sendError);
          }
        };

        reader.onerror = () => {
          const readError = new Error("Failed to convert PDF to base64");
          console.error("❌ FileReader error:", readError);
          reject(readError);
        };
      });
    } catch (error) {
      console.error("❌ Error sending email:", error);
      console.error("Error message:", error.message);
      console.error("Error details:", JSON.stringify(error, null, 2));
      alert("Failed to send email ❌\n\nError: " + error.message);
    }
  };

  return (
    <>
      <AgentNavbar />

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight={700}>
          My Invoices
        </Typography>

        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Invoice History ({invoices.length})
          </Typography>

          {[...invoices]
            .sort(
              (a, b) =>
                new Date(b.date_creation) - new Date(a.date_creation)
            )
            .map((inv) => (
              <Paper key={inv.id} sx={{ p: 2, mb: 2 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={8}>
                    <Typography fontWeight={600}>
                      {inv.numero}
                    </Typography>

                    <Typography variant="body2">
                      Client: {getClientName(inv.client_id)}
                    </Typography>

                    <Typography variant="body2">
                      Date:{" "}
                      {new Date(inv.date_creation).toLocaleString()}
                    </Typography>

                    <Typography variant="body2">
                      Total TTC: {formatCurrency(inv.total_ttc)}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Box display="flex" justifyContent="flex-end" gap={1} flexWrap="wrap">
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

                      <Button
                        variant="contained"
                        onClick={() => generatePDF(inv)}
                      >
                        PDF
                      </Button>

                      <Button
                        variant="outlined"
                        onClick={() => {
                          console.log("EMAIL BUTTON CLICKED", inv.numero);
                          sendPDFByEmail(inv);
                        }}
                      >
                        Email
                      </Button>
                    </Box>
                  </Grid>
                </Grid>

                {inv.articles?.length > 0 && (
                  <Box mt={2}>
                    <Divider />
                    <Typography mt={1}>Articles</Typography>

                    <List dense>
                      {inv.articles.map((item, i) => (
                        <ListItem key={i}>
                          <ListItemText
                            primary={`${item.designation} x ${item.quantity}`}
                            secondary={`${item.prix} DH`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}
              </Paper>
            ))}

          {invoices.length === 0 && (
            <Box textAlign="center" mt={4}>
              <Typography>No invoices yet</Typography>
            </Box>
          )}
        </Paper>
      </Container>
    </>
  );
}

export default InvoiceList;