import { Platform } from 'react-native';
import * as XLSX from 'xlsx-js-style';

import { ScoreSheetData } from '@/components/results/score-sheet/scoreSheet.types';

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

const RED = 'B00000';
const BLUE = '0000A8';
const BORDER = '9CA3AF';
const LIGHT = 'F1F1F1';
const WHITE = 'FFFFFF';
const TEXT = '111827';
const MUTED = '6B7280';

const borderThin = {
  top: { style: 'thin', color: { rgb: BORDER } },
  bottom: { style: 'thin', color: { rgb: BORDER } },
  left: { style: 'thin', color: { rgb: BORDER } },
  right: { style: 'thin', color: { rgb: BORDER } },
};

const baseStyle = {
  font: {
    name: 'Arial',
    sz: 9,
    color: { rgb: MUTED },
    italic: true,
  },
  alignment: {
    vertical: 'center',
    wrapText: true,
  },
  border: borderThin,
};

const centerStyle = {
  ...baseStyle,
  alignment: {
    horizontal: 'center',
    vertical: 'center',
    wrapText: true,
  },
};

const boldCenterStyle = {
  ...centerStyle,
  font: {
    name: 'Arial',
    sz: 10,
    bold: true,
    color: { rgb: TEXT },
  },
};

const sectionHeaderStyle = (color: string) => ({
  font: {
    name: 'Arial',
    sz: 11,
    bold: true,
    color: { rgb: WHITE },
  },
  fill: {
    fgColor: { rgb: color },
  },
  alignment: {
    horizontal: 'center',
    vertical: 'center',
  },
  border: borderThin,
});

const codeStyle = {
  ...baseStyle,
  font: {
    name: 'Arial',
    sz: 10,
    bold: true,
    color: { rgb: TEXT },
  },
  alignment: {
    horizontal: 'center',
    vertical: 'center',
  },
};

const applyStyle = (ws: any, range: string, style: any) => {
  const decoded = XLSX.utils.decode_range(range);

  for (let row = decoded.s.r; row <= decoded.e.r; row += 1) {
    for (let col = decoded.s.c; col <= decoded.e.c; col += 1) {
      const cell = XLSX.utils.encode_cell({ r: row, c: col });

      if (!ws[cell]) {
        ws[cell] = { t: 's', v: '' };
      }

      ws[cell].s = style;
    }
  }
};

const setCellStyle = (ws: any, cell: string, style: any) => {
  if (!ws[cell]) {
    ws[cell] = { t: 's', v: '' };
  }

  ws[cell].s = style;
};

export const exportScoreSheetExcel = async (data: ScoreSheetData) => {
  const rows = [
    ['', '', '', '', '', '', '', '', '', '', 'SCORESHEET'],
    [],
    ['', 'Match', 'number', '', '', 'UNITED WORLD', 'WRESTLING', '', 'Referee', data.referee, ''],
    ['', data.matchNumber, '', '', '', '', '', '', 'Judge', data.judge, ''],
    ['', '', '', '', '', '', '', '', 'Mat Chairman', data.matChairman, ''],
    [],
    ['', '', '', '', 'SPORT / WEIGHT / ROUND', data.sportWeightRound, '', '', '', '', ''],
    [],
    ['RED', '', '', '', '', '', 'BLUE', '', '', '', ''],
    ['NAME', data.redName, '', 'COUNTRY', data.redCountry, 'No', 'NAME', data.blueName, '', 'COUNTRY', data.blueCountry, 'No'],
    ['PERIOD', 'TECHNICAL POINTS', '', '', 'TOTAL', '', 'PERIOD', 'TECHNICAL POINTS', '', '', 'TOTAL'],
    ['1st', '', '', '', data.redPeriod1, '', '1st', '', '', '', data.bluePeriod1],
    ['', '', '', '', '', 'BREAK', '', '', '', '', ''],
    ['2nd', '', '', '', data.redPeriod2, '', '2nd', '', '', '', data.bluePeriod2],
    [],
    [data.redTotal, 'TECHNICAL POINTS TOTAL\nRED', '', '', '', '', '', '', 'TECHNICAL POINTS TOTAL\nBLUE', data.blueTotal, ''],
    [],
    ['', '', '', '', 'CLASSIFICATION POINTS', '', '', '', '', '', ''],
    ['', '', '', data.redClassificationPoints, '', '', data.blueClassificationPoints, '', '', '', ''],
    [],
    ['WINNER', data.winner, '', '', '', '', '', '', 'EXACT TIME WHEN THE MATCH\nIS FINISHED', data.finishTime, ''],
    ['', data.victoryText || data.resultType, '', '', '', '', '', '', '', '', ''],
    [],
    ...RESULT_ROWS.map((row) => [row[0], row[1], '', '', '', '', '', '', '', '', '']),
    [],
    ['', '', '', '', '', '', '', '', '', 'SIGNATURE', ''],
  ];

  const ws = XLSX.utils.aoa_to_sheet(rows);

  ws['!cols'] = [
    { wch: 11 },
    { wch: 18 },
    { wch: 10 },
    { wch: 11 },
    { wch: 10 },
    { wch: 10 },
    { wch: 11 },
    { wch: 18 },
    { wch: 10 },
    { wch: 18 },
    { wch: 10 },
  ];

  ws['!rows'] = rows.map(() => ({ hpt: 22 }));
  ws['!rows'][0] = { hpt: 30 };
  ws['!rows'][2] = { hpt: 24 };
  ws['!rows'][9] = { hpt: 34 };
  ws['!rows'][15] = { hpt: 40 };
  ws['!rows'][18] = { hpt: 45 };
  ws['!rows'][20] = { hpt: 34 };

  ws['!merges'] = [
    { s: { r: 0, c: 9 }, e: { r: 0, c: 10 } },

    { s: { r: 2, c: 1 }, e: { r: 2, c: 1 } },
    { s: { r: 2, c: 5 }, e: { r: 2, c: 6 } },
    { s: { r: 3, c: 1 }, e: { r: 3, c: 2 } },

    { s: { r: 6, c: 4 }, e: { r: 6, c: 5 } },

    { s: { r: 8, c: 0 }, e: { r: 8, c: 4 } },
    { s: { r: 8, c: 6 }, e: { r: 8, c: 10 } },

    { s: { r: 9, c: 1 }, e: { r: 9, c: 2 } },
    { s: { r: 9, c: 7 }, e: { r: 9, c: 8 } },

    { s: { r: 10, c: 1 }, e: { r: 10, c: 3 } },
    { s: { r: 10, c: 7 }, e: { r: 10, c: 9 } },

    { s: { r: 11, c: 1 }, e: { r: 11, c: 3 } },
    { s: { r: 11, c: 7 }, e: { r: 11, c: 9 } },

    { s: { r: 12, c: 0 }, e: { r: 12, c: 4 } },
    { s: { r: 12, c: 6 }, e: { r: 12, c: 10 } },

    { s: { r: 13, c: 1 }, e: { r: 13, c: 3 } },
    { s: { r: 13, c: 7 }, e: { r: 13, c: 9 } },

    { s: { r: 15, c: 1 }, e: { r: 15, c: 2 } },
    { s: { r: 15, c: 8 }, e: { r: 15, c: 9 } },

    { s: { r: 17, c: 4 }, e: { r: 17, c: 6 } },
    { s: { r: 18, c: 3 }, e: { r: 18, c: 4 } },
    { s: { r: 18, c: 6 }, e: { r: 18, c: 7 } },

    { s: { r: 20, c: 1 }, e: { r: 20, c: 7 } },
    { s: { r: 21, c: 1 }, e: { r: 21, c: 10 } },

    ...RESULT_ROWS.map((_, index) => ({
      s: { r: 23 + index, c: 1 },
      e: { r: 23 + index, c: 10 },
    })),
  ];

  applyStyle(ws, 'A1:K36', baseStyle);

  setCellStyle(ws, 'K1', {
    font: {
      name: 'Arial',
      sz: 12,
      bold: true,
      italic: true,
      color: { rgb: TEXT },
    },
    alignment: {
      horizontal: 'right',
      vertical: 'center',
    },
  });

  applyStyle(ws, 'B3:C4', centerStyle);
  applyStyle(ws, 'I3:K5', baseStyle);

  setCellStyle(ws, 'F3', {
    font: {
      name: 'Arial',
      sz: 14,
      bold: true,
      color: { rgb: TEXT },
    },
    alignment: {
      horizontal: 'center',
      vertical: 'center',
    },
  });

  applyStyle(ws, 'E7:F7', centerStyle);

  applyStyle(ws, 'A9:E9', sectionHeaderStyle(RED));
  applyStyle(ws, 'G9:K9', sectionHeaderStyle(BLUE));

  applyStyle(ws, 'A10:K14', baseStyle);
  applyStyle(ws, 'A11:E11', {
    ...centerStyle,
    fill: { fgColor: { rgb: LIGHT } },
  });
  applyStyle(ws, 'G11:K11', {
    ...centerStyle,
    fill: { fgColor: { rgb: LIGHT } },
  });

  applyStyle(ws, 'A12:A14', boldCenterStyle);
  applyStyle(ws, 'E12:E14', boldCenterStyle);
  applyStyle(ws, 'G12:G14', boldCenterStyle);
  applyStyle(ws, 'K12:K14', boldCenterStyle);

  setCellStyle(ws, 'F13', {
    font: {
      name: 'Arial',
      sz: 8,
      italic: true,
      color: { rgb: MUTED },
    },
    alignment: {
      horizontal: 'center',
      vertical: 'center',
    },
    border: borderThin,
  });

  setCellStyle(ws, 'A16', {
    ...boldCenterStyle,
    font: {
      name: 'Arial',
      sz: 18,
      bold: true,
      color: { rgb: TEXT },
    },
  });

  setCellStyle(ws, 'J16', {
    ...boldCenterStyle,
    font: {
      name: 'Arial',
      sz: 18,
      bold: true,
      color: { rgb: TEXT },
    },
  });

  setCellStyle(ws, 'B16', {
    font: {
      name: 'Arial',
      sz: 9,
      italic: true,
      color: { rgb: MUTED },
    },
    alignment: {
      horizontal: 'left',
      vertical: 'center',
      wrapText: true,
    },
  });

  setCellStyle(ws, 'I16', {
    font: {
      name: 'Arial',
      sz: 9,
      italic: true,
      color: { rgb: MUTED },
    },
    alignment: {
      horizontal: 'right',
      vertical: 'center',
      wrapText: true,
    },
  });

  setCellStyle(ws, 'E18', {
    font: {
      name: 'Arial',
      sz: 11,
      italic: true,
      color: { rgb: MUTED },
    },
    alignment: {
      horizontal: 'center',
      vertical: 'center',
    },
  });

  setCellStyle(ws, 'D19', {
    font: {
      name: 'Arial',
      sz: 20,
      bold: true,
      color: { rgb: RED },
    },
    alignment: {
      horizontal: 'center',
      vertical: 'center',
    },
    border: {
      top: { style: 'medium', color: { rgb: RED } },
      bottom: { style: 'medium', color: { rgb: RED } },
      left: { style: 'medium', color: { rgb: RED } },
      right: { style: 'medium', color: { rgb: RED } },
    },
  });

  setCellStyle(ws, 'G19', {
    font: {
      name: 'Arial',
      sz: 20,
      bold: true,
      color: { rgb: BLUE },
    },
    alignment: {
      horizontal: 'center',
      vertical: 'center',
    },
    border: {
      top: { style: 'medium', color: { rgb: BLUE } },
      bottom: { style: 'medium', color: { rgb: BLUE } },
      left: { style: 'medium', color: { rgb: BLUE } },
      right: { style: 'medium', color: { rgb: BLUE } },
    },
  });

  applyStyle(ws, 'A21:K22', baseStyle);
  setCellStyle(ws, 'B21', boldCenterStyle);
  setCellStyle(ws, 'J21', boldCenterStyle);
  setCellStyle(ws, 'B22', {
    font: {
      name: 'Arial',
      sz: 10,
      bold: true,
      color: { rgb: TEXT },
    },
    alignment: {
      horizontal: 'left',
      vertical: 'center',
      wrapText: true,
    },
    border: borderThin,
  });

  RESULT_ROWS.forEach((_, index) => {
    const row = 24 + index;

    setCellStyle(ws, `A${row}`, codeStyle);
    applyStyle(ws, `B${row}:K${row}`, {
      ...baseStyle,
      font: {
        name: 'Arial',
        sz: 10,
        italic: true,
        color: { rgb: MUTED },
      },
    });
  });

  setCellStyle(ws, `J${rows.length}`, {
    font: {
      name: 'Arial',
      sz: 9,
      bold: true,
      color: { rgb: TEXT },
    },
    alignment: {
      horizontal: 'right',
      vertical: 'center',
    },
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Scoresheet');

  const fileName = `scoresheet_match_${data.matchNumber || Date.now()}.xlsx`;

  if (Platform.OS === 'web') {
    XLSX.writeFile(wb, fileName);
    return { fileUri: '', fileName };
  }

  throw new Error('Excel export is currently configured for web only.');
};