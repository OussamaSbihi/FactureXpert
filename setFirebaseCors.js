/**
 * Node script to apply Firebase Storage CORS without gsutil.
 *
 * Usage:
 *   1) Install dependencies:
 *      npm install @google-cloud/storage
 *
 *   2) Run with your service account key path:
 *      node setFirebaseCors.js C:\path\to\service-account.json
 *
 *   3) Or set GOOGLE_APPLICATION_CREDENTIALS first and run:
 *      $env:GOOGLE_APPLICATION_CREDENTIALS="C:\path\to\service-account.json"
 *      node setFirebaseCors.js
 */

const { Storage } = require("@google-cloud/storage");

const bucketName = "facturexpert-51892.firebasestorage.app";
const corsConfig = [
  {
    origin: ["http://localhost:3000", "https://facturexpert-51892.web.app", "https://facturexpert-51892.firebaseapp.com"],
    method: ["GET", "POST", "PUT", "DELETE", "HEAD", "OPTIONS"],
    responseHeader: ["Content-Type", "Authorization", "Content-Length", "Accept-Encoding", "X-CSRF-Token"],
    maxAgeSeconds: 3600
  }
];

const serviceAccountPath = process.argv[2];
if (serviceAccountPath) {
  process.env.GOOGLE_APPLICATION_CREDENTIALS = serviceAccountPath;
}

async function setCors() {
  try {
    const storage = new Storage();
    const bucket = storage.bucket(bucketName);

    await bucket.setCorsConfiguration(corsConfig);
    console.log(`✅ CORS configuration applied to bucket: ${bucketName}`);
    console.log(JSON.stringify(corsConfig, null, 2));
  } catch (error) {
    console.error("❌ Failed to set CORS configuration:", error);
    process.exit(1);
  }
}

setCors();
