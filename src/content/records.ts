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
    { year: 1985, value: '58.82 m', who: 'Tony Felch（美国）', plane: '费尔奇飞镖', id: 'felch' },
    { year: 2003, value: '63.19 m', who: 'Stephen Krieger（美国）', plane: '克里格长箭', id: 'krieger' },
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
      plane: '猎豹 Cheetah',
      id: 'cheetah',
    },
    {
      year: 2022,
      value: '88.31 m',
      who: 'Dillon Ruble、Nathan Erickson、Garrett Jensen（美国）',
      plane: '马赫五号 Mach 5',
      id: 'mach5',
    },
    {
      year: 2025,
      value: '98.43 m',
      who: '刘力文投掷，中国学生团队',
      plane: '探索者 Research',
      id: 'research',
    },
  ],
  time: [
    {
      year: 1983,
      value: '16.89 s',
      who: 'Ken Blackburn（美国）',
      plane: 'Blackburn 1983 滑翔机',
      id: 'blackburn83',
    },
    {
      year: 1994,
      value: '18.8 s',
      who: 'Ken Blackburn',
      plane: 'Blackburn 1994 滑翔机',
      id: 'blackburn94',
    },
    {
      year: 1998,
      value: '27.6 s',
      who: 'Ken Blackburn',
      plane: 'Blackburn 滑翔机',
      id: 'blackburn',
    },
    { year: 2009, value: '27.9 s', who: '户田拓夫（日本）', plane: 'Sky King', id: 'skyking' },
    { year: 2010, value: '29.2 s', who: '户田拓夫', plane: '零战纸飞机', id: 'zerofighter' },
    { year: 2026, value: '31.2 s', who: '刘力文投掷，中国学生团队' },
  ],
};

export const RECORDS_RULE_NOTE = `截至 ${WORLD_RECORDS.asOf} · 吉尼斯规则：不超过 A4、≤100 g/m²，室内飞行，允许 ≤25 × 30 mm 胶带。`;
