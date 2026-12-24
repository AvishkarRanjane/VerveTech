/**
 * Google Apps Script Web App for collecting VerveTech customer reviews.
 *
 * Instructions:
 * 1. Create a Google Sheet with row 1 headers: Timestamp | Name | Email | Rating | Message
 * 2. Open Extensions > Apps Script and paste this file.
 * 3. Deploy as a Web App (Execute as: Me, Access: Anyone).
 * 4. Save the URL in .env.local as GOOGLE_SCRIPT_URL.
 */

function escapeFormulaCell(value) {
  const str = String(value || "").replace(/[\u0000-\u001F\u007F]/g, "").trim();
  return /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
}

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSheet();
    const data = JSON.parse(e.postData.contents);

    const rating = Number(data.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Invalid rating");
    }

    const row = [
      new Date(),
      escapeFormulaCell(data.name).slice(0, 80),
      escapeFormulaCell(data.email).slice(0, 160),
      rating,
      escapeFormulaCell(data.message).slice(0, 1000),
    ];

    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput("This endpoint accepts POST requests only.");
}
