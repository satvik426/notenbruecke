/**
 * Receives Notenbrücke enquiries in a Google Sheet. Open the sheet, choose Extensions > Apps Script,
 * paste this, then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */
var NOTIFY = ""; // Your email address, to get a message for each enquiry. Leave empty for none.

var COLUMNS = ["submitted_at", "name", "email", "phone", "message", "country", "subject_area", "board",
  "percentage", "german_grade", "open_routes", "routes_to_confirm", "closed_routes", "page", "consent", "lead_id"];

function doPost(e) {
  // The address is public to anyone who learns it, so anything that is not a normal enquiry is ignored.
  var body = (e && e.postData && e.postData.contents) || "";
  if (body.length > 20000) return ContentService.createTextOutput("ignored");
  var lead = JSON.parse(body);
  if (lead.event !== "lead") return ContentService.createTextOutput("ignored");

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);

    // A second try of the same enquiry is not added twice.
    var last = sheet.getLastRow();
    if (last > 1) {
      var ids = sheet.getRange(2, COLUMNS.length, last - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) if (ids[i][0] === lead.lead_id) return ContentService.createTextOutput("ok");
    }
    // The leading apostrophe keeps text as text, so nothing a visitor types can run as a formula.
    sheet.appendRow(COLUMNS.map(function (c) {
      var v = lead[c];
      return typeof v === "number" ? v : "'" + String(v || "").slice(0, 1000);
    }));
  } finally {
    lock.releaseLock();
  }
  if (NOTIFY) MailApp.sendEmail(NOTIFY, "New enquiry: " + lead.name, lead.summary + "\n\n" + lead.email + "\n" + lead.phone + "\n\n" + lead.message);
  return ContentService.createTextOutput("ok");
}
