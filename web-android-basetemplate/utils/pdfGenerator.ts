import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const RESULT_ROWS = [
  ['VT 5:0', 'VICTORY BY FALL'],
  ['VA 5:0', 'VICTORY BY WITHDRAWAL'],
  ['VB 5:0', 'VICTORY BY INJURY'],
  ['VF 5:0', 'VICTORY BY FORFEIT'],
  ['EV 5:0', 'DISQUALIFICATION FROM THE WHOLE COMPETITION DUE TO INFRINGEMENT OF THE RULES'],
  ['EX 5:0', '3 CAUTIONS "0" DUE TO ERROR AGAINST THE RULES (FOR THE ENTIRE BOUT)'],
  ['ST 4:0', 'GREAT SUPERIORITY - THE LOSER WITHOUT ANY POINTS'],
  ['SP 4:1', 'VICTORY BY TECHNICAL SUPERIORITY WITH THE LOSER SCORING TECHNICAL POINTS'],
  ['PP 3:1', 'DECISION BY POINTS - THE LOSER WITH TECHNICAL POINTS'],
  ['PO 3:0', 'DECISION BY POINTS - THE LOSER WITHOUT TECHNICAL POINTS'],
  ['E2 0:0', 'IN BOTH WRESTLERS HAVE BEEN DISQUAL. DUE TO INFRINGEMENT OF THE RULES'],
];

function buildScoreSheetHtml(data: any): string {
  const displayFinishTime =
    data.finishTime ||
    new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
  const resultRows = RESULT_ROWS.map(
    ([code, desc]) => `
      <tr>
        <td style="width:80px;font-weight:bold;border:1px solid #ccc;padding:5px 8px;">${code}</td>
        <td style="border:1px solid #ccc;padding:5px 8px;">${desc}</td>
      </tr>`
  ).join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; color: #1f2937; padding: 24px; }
    .page { max-width: 860px; margin: auto; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .bold { font-weight: 800; }
    .italic { font-style: italic; }

    .header-row { display: flex; justify-content: space-between; align-items: flex-start; margin-top: 12px; }
    .match-num-block { display: flex; width: 145px; }
    .org-block { text-align: center; }
    .officials-block { width: 210px; }

    .cell { border: 1px solid #ccc; padding: 4px 6px; font-size: 11px; }

    .category-row { display: flex; width: 540px; margin: 16px auto 0; }

    .players-row { display: flex; gap: 62px; margin-top: 22px; }
    .team { flex: 1; }
    .team-header { color: #fff; text-align: center; font-weight: 900; padding: 5px; font-size: 13px; }
    .team-row { display: flex; }

    .totals-row { display: flex; justify-content: space-between; margin-top: 20px; align-items: center; }
    .total-box { width: 52px; height: 50px; border: 1px solid #ccc; display: flex; justify-content: center; align-items: center; font-size: 20px; font-weight: 900; }

    .class-pts-label { text-align: center; font-size: 13px; font-style: italic; margin-top: 10px; }
    .class-pts-row { display: flex; justify-content: center; gap: 65px; margin-top: 8px; }
    .class-box { width: 135px; height: 60px; border: 2px solid; display: flex; justify-content: center; align-items: center; font-size: 22px; font-weight: 900; }

    .conclusion-row { display: flex; margin-top: 26px; }
    .legend { margin-top: 22px; }
    .legend table { width: 100%; border-collapse: collapse; }

    .sig-block { margin-top: 20px; text-align: right; padding-right: 10px; font-size: 12px; color: #555; }

    @media print {
      body { padding: 12px; }
    }
  </style>
</head>
<body>
<div class="page">
  <div class="text-right bold italic" style="font-size:14px;">SCORESHEET</div>

  <!-- HEADER -->
  <div class="header-row">
    <div class="match-num-block">
      <div class="cell bold" style="width:60px;height:36px;display:flex;align-items:center;justify-content:center;font-size:16px;">${data.matchNumber || '—'}</div>
      <div class="cell" style="height:36px;padding:2px 6px;font-size:10px;">Match<br/>number</div>
    </div>

    <div class="org-block">
      <div class="bold" style="font-size:16px;">UNITED WORLD</div>
      <div class="bold" style="font-size:18px;color:#6366f1;">WRESTLING</div>
    </div>

    <div class="officials-block">
      <div style="display:flex;">
        <div class="cell" style="flex:3;font-size:11px;">Referee</div>
        <div class="cell" style="flex:1;"></div>
      </div>
      <div style="display:flex;">
        <div class="cell" style="flex:3;font-size:11px;">Judge</div>
        <div class="cell" style="flex:1;"></div>
      </div>
      <div style="display:flex;">
        <div class="cell" style="flex:3;font-size:11px;">Mat Chairman</div>
        <div class="cell" style="flex:1;"></div>
      </div>
    </div>
  </div>

  <!-- CATEGORY -->
  <div class="category-row">
    <div class="cell bold text-center" style="flex:1;height:34px;display:flex;align-items:center;justify-content:center;">OPEN</div>
    <div class="cell bold text-center" style="flex:3;height:34px;display:flex;align-items:center;justify-content:center;">${data.sportWeightRound || 'WRESTLING / WEIGHT / ROUND'}</div>
  </div>

  <!-- PLAYER TABLES -->
  <div class="players-row">
    <!-- RED -->
    <div class="team">
      <div class="team-header" style="background-color:#B00000;">RED</div>
      <div class="team-row">
        <div class="cell" style="flex:3;height:48px;">NAME<br/><strong>${data.redName || '—'}</strong></div>
        <div class="cell" style="flex:1;height:48px;font-size:10px;">COUNTRY<br/>${data.redCountry || 'IND'}</div>
        <div class="cell" style="flex:1;height:48px;font-size:10px;">No<br/>${data.redNo || '1'}</div>
      </div>
      <div class="team-row" style="background:#f1f1f1;">
        <div class="cell" style="flex:1;font-size:10px;">PERIOD</div>
        <div class="cell" style="flex:4;font-size:10px;">TECHNICAL POINTS</div>
        <div class="cell" style="flex:1;font-size:10px;">TOTAL</div>
      </div>
      <div class="team-row">
        <div class="cell bold text-center" style="flex:1;height:30px;">1st</div>
        <div class="cell" style="flex:4;height:30px;"></div>
        <div class="cell bold text-center" style="flex:1;height:30px;">${data.redPeriod1 ?? 0}</div>
      </div>
      <div class="team-row">
        <div class="cell bold text-center" style="flex:1;height:30px;">2nd</div>
        <div class="cell" style="flex:4;height:30px;"></div>
        <div class="cell bold text-center" style="flex:1;height:30px;">${data.redPeriod2 ?? 0}</div>
      </div>
    </div>

    <!-- BLUE -->
    <div class="team">
      <div class="team-header" style="background-color:#0000A8;">BLUE</div>
      <div class="team-row">
        <div class="cell" style="flex:3;height:48px;">NAME<br/><strong>${data.blueName || '—'}</strong></div>
        <div class="cell" style="flex:1;height:48px;font-size:10px;">COUNTRY<br/>${data.blueCountry || 'IND'}</div>
        <div class="cell" style="flex:1;height:48px;font-size:10px;">No<br/>${data.blueNo || '2'}</div>
      </div>
      <div class="team-row" style="background:#f1f1f1;">
        <div class="cell" style="flex:1;font-size:10px;">PERIOD</div>
        <div class="cell" style="flex:4;font-size:10px;">TECHNICAL POINTS</div>
        <div class="cell" style="flex:1;font-size:10px;">TOTAL</div>
      </div>
      <div class="team-row">
        <div class="cell bold text-center" style="flex:1;height:30px;">1st</div>
        <div class="cell" style="flex:4;height:30px;"></div>
        <div class="cell bold text-center" style="flex:1;height:30px;">${data.bluePeriod1 ?? 0}</div>
      </div>
      <div class="team-row">
        <div class="cell bold text-center" style="flex:1;height:30px;">2nd</div>
        <div class="cell" style="flex:4;height:30px;"></div>
        <div class="cell bold text-center" style="flex:1;height:30px;">${data.bluePeriod2 ?? 0}</div>
      </div>
    </div>
  </div>

  <!-- TECHNICAL POINTS TOTAL -->
  <div class="totals-row">
    <div style="display:flex;align-items:center;gap:10px;">
      <div class="total-box">${data.redTotal ?? 0}</div>
      <div style="font-size:11px;font-style:italic;">TECHNICAL POINTS TOTAL<br/><strong style="color:#B00000;font-style:normal;">RED</strong></div>
    </div>
    <div style="display:flex;align-items:center;gap:10px;">
      <div style="font-size:11px;font-style:italic;text-align:right;">TECHNICAL POINTS TOTAL<br/><strong style="color:#0000A8;font-style:normal;">BLUE</strong></div>
      <div class="total-box">${data.blueTotal ?? 0}</div>
    </div>
  </div>

  <!-- CLASSIFICATION POINTS -->
  <div class="class-pts-label">CLASSIFICATION POINTS</div>
  <div class="class-pts-row">
    <div class="class-box" style="border-color:#B00000;color:#B00000;">${data.redClassificationPoints ?? 0}</div>
    <div class="class-box" style="border-color:#0000A8;color:#0000A8;">${data.blueClassificationPoints ?? 0}</div>
  </div>

  <!-- CONCLUSION -->
  <div class="conclusion-row">
    <div class="cell" style="flex:4;">WINNER<br/><strong>${data.winner || '—'}</strong></div>
    <div class="cell" style="flex:6;">EXACT TIME WHEN THE MATCH IS FINISHED<br/>${displayFinishTime}</div>
  </div>
  <div class="conclusion-row" style="margin-top:0;">
    <div class="cell bold" style="flex:4;min-height:48px;">${data.victoryText || data.resultType || '—'}</div>
    <div class="cell" style="flex:6;min-height:48px;"></div>
  </div>

  <!-- LEGEND -->
  <div class="legend">
    <table>
      ${resultRows}
    </table>
  </div>

  <!-- SIGNATURE -->
  <div class="sig-block">
    _______________________<br/>
    <strong>SIGNATURE</strong>
  </div>
</div>
</body>
</html>`;
}

export const downloadScoreSheetPDF = async (data: any, matchLogs: any[] = []) => {
  const htmlContent = buildScoreSheetHtml(data);

  if (Platform.OS === 'web') {
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      console.error('Popup blocked — allow popups for this site to download the PDF.');
      return;
    }
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    // slight delay to let styles render before print dialog opens
    setTimeout(() => {
      printWindow.print();
    }, 400);
  } else {
    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  }
};
