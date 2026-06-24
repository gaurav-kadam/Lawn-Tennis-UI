import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export const downloadScoreSheetPDF = async (data: any, matchLogs: any[] = []) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: sans-serif; padding: 20px; color: #1f2937; }
          .container { max-width: 800px; margin: auto; }
          .header { text-align: center; margin-bottom: 20px; }
          .grid { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
          .box { border: 1px solid #e5e7eb; padding: 10px; flex: 1; min-width: 150px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #e5e7eb; padding: 10px; text-align: center; }
          th { background-color: #f9fafb; }
          .red { color: #b91c1c; font-weight: bold; }
          .blue { color: #1e40af; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Official Match Score Sheet</h1>
            <h3>${data.sportWeightRound || 'WRESTLING'}</h3>
          </div>
          
          <div class="grid">
            <div class="box"><strong>Match:</strong> ${data.matchNumber}</div>
            <div class="box"><strong>Finish Time:</strong> ${data.finishTime}</div>
            <div class="box"><strong>Winner:</strong> ${data.winner}</div>
          </div>

          <table>
            <tr>
              <th>Wrestler</th>
              <th>Period 1</th>
              <th>Period 2</th>
              <th>Total</th>
              <th>Class Points</th>
            </tr>
            <tr>
              <td class="red">${data.redName}</td>
              <td>${data.redPeriod1}</td>
              <td>${data.redPeriod2}</td>
              <td>${data.redTotal}</td>
              <td>${data.redClassificationPoints}</td>
            </tr>
            <tr>
              <td class="blue">${data.blueName}</td>
              <td>${data.bluePeriod1}</td>
              <td>${data.bluePeriod2}</td>
              <td>${data.blueTotal}</td>
              <td>${data.blueClassificationPoints}</td>
            </tr>
          </table>
        </div>
      </body>
    </html>
  `;

  try {
    const { uri } = await Print.printToFileAsync({ html: htmlContent });
    await Sharing.shareAsync(uri);
  } catch (error) {
    console.error('Error generating PDF:', error);
  }
};