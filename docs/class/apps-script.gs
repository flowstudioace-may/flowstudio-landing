// 구글 시트 > 확장 프로그램 > Apps Script 에 붙여넣고 웹 앱으로 배포하세요.
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(['신청일시', '관심 과정', '이름', '연락처']);
  const p = e.parameter;
  sheet.appendRow([new Date(), p.track || '', p.name || '', "'" + (p.tel || '')]);
  return ContentService.createTextOutput('ok');
}
