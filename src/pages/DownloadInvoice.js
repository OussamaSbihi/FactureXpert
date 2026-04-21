import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { db } from "../services/firebaseService";
import { ref, get } from "firebase/database";
import { Container, Typography, Button, Box } from "@mui/material";

function DownloadInvoice() {
  const { downloadId } = useParams();
  const [status, setStatus] = useState("loading");
  const [fileData, setFileData] = useState(null);
  const [fileName, setFileName] = useState("facture.pdf");

  useEffect(() => {
    const invoiceRef = ref(db, `pdfDownloads/${downloadId}`);

    get(invoiceRef)
      .then((snapshot) => {
        if (!snapshot.exists()) {
          setStatus("notfound");
          return;
        }

        const data = snapshot.val();
        if (!data?.fileData) {
          setStatus("notfound");
          return;
        }

        setFileName(data.fileName || `facture-${downloadId}.pdf`);
        setFileData(data.fileData);
        setStatus("ready");

        const link = document.createElement("a");
        link.href = data.fileData;
        link.download = data.fileName || `facture-${downloadId}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
      })
      .catch((error) => {
        console.error("DownloadInvoice error:", error);
        setStatus("error");
      });
  }, [downloadId]);

  if (status === "loading") {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography variant="h6">Préparation du téléchargement...</Typography>
      </Container>
    );
  }

  if (status === "notfound") {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography variant="h6">Lien invalide ou expiré.</Typography>
        <Typography>Veuillez demander un nouvel email.</Typography>
        <Box mt={2}>
          <Button component={Link} to="/" variant="contained">
            Retour à l'accueil
          </Button>
        </Box>
      </Container>
    );
  }

  if (status === "error") {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography variant="h6">Une erreur est survenue.</Typography>
        <Typography>Veuillez recharger la page ou réessayer plus tard.</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h6">Téléchargement prêt</Typography>
      <Typography>
        Si le téléchargement ne démarre pas automatiquement, cliquez sur le
        bouton ci-dessous.
      </Typography>
      <Box mt={2}>
        <Button href={fileData} download={fileName} variant="contained">
          Télécharger la facture
        </Button>
      </Box>
    </Container>
  );
}

export default DownloadInvoice;
