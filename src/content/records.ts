export interface WorldRecordEntry {
  year: number;
  value: string;
  who: string;
  plane?: string;
  id?: string;
}

export const WORLD_RECORDS: {
  asOf: string;
  distance: WorldRecordEntry[];
  time: WorldRecordEntry[];
} = {
  asOf: '2026 年 9 月',
  distance: [
    { year: 1985, value: '58.82 m', who: 'Tony Felch（美国）' },
    { year: 2003, value: '63.19 m', who: 'Stephen Krieger（美国）' },
    {
      year: 2012,
      value: '69.14 m',
      who: 'Joe Ayoob 投掷，John Collins 设计',
      plane: 'Suzanne',
      id: 'suzanne',
    },
    {
      year: 2022,
      value: '77.134 m',
      who: 'Kim Kyu-tae 投掷，Shin Moo-joon 折叠，Chee Yie Jian 设计（韩国 / 马来西亚）',
      plane: 'Cheetah',
    },
    {
      year: 2022,
      value: '88.31 m',
      who: 'Dillon Ruble、Nathan Erickson、Garrett Jensen（美国）',
      plane: 'Mach 5',
    },
    { year: 2025, value: '98.43 m', who: '刘力文投掷，中国学生团队', plane: 'Research' },
  ],
  time: [
    { year: 1983, value: '16.89 s', who: 'Ken Blackburn（美国）' },
    { year: 1994, value: '18.8 s', who: 'Ken Blackburn' },
    {
      year: 1998,
      value: '27.6 s',
      who: 'Ken Blackburn',
      plane: 'Blackburn 滑翔机',
      id: 'blackburn',
    },
    { year: 2009, value: '27.9 s', who: '户田拓夫（日本）', plane: 'Sky King', id: 'skyking' },
    { year: 2010, value: '29.2 s', who: '户田拓夫', plane: '多半是零战' },
    { year: 2026, value: '31.2 s', who: '刘力文投掷，中国学生团队' },
  ],
};

export const RECORDS_INTRO = `截至 ${WORLD_RECORDS.asOf}，两项吉尼斯纪录都在中国学生团队手里。规则是一张不超过 A4、不超过 100 g/m² 的纸，室内飞行，允许用一小块不超过 25 × 30 mm 的胶带。日本折纸飞机协会的比赛更严格，只许折，不许剪也不许粘。`;

export const FOOTNOTE_PARAGRAPHS = [
  '折法依据：Fold ’N Fly、origami-club、折り紙ヒコーキ協会 / ASOPPA!、伊势崎市へそ飛行機讲义、CSIRO Double Helix、Art of Manliness、Origamiway、John Collins（Make:）、HobbyCaptain 的 CAD 图样；纪录数据来自吉尼斯世界纪录官网及其中国站。',
  '所有步骤图、3D 动画和折痕模板都由本页的折叠模拟器按这些资料的几何重新计算、重新绘制，文字为重新撰写。美国 Letter 纸的尺寸按比例换算到了 A4。',
];
