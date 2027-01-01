export interface SubjectTemplate {
  id: string;
  label: string;
  description: string;
  items: { name: string; color: string; icon: string }[];
}

export const OPTIONAL_SUBJECT_TEMPLATES: SubjectTemplate[] = [
  {
    id: 'sma-ipa',
    label: 'Paket Mapel SMA IPA',
    description: 'Berisi 8 mata pelajaran umum jurusan IPA. Bisa kamu ubah atau hapus kapan saja.',
    items: [
      { name: 'Matematika', color: '#76B5FC', icon: 'Calculator' },
      { name: 'Fisika', color: '#9DB3F2', icon: 'Atom' },
      { name: 'Kimia', color: '#CDCFF6', icon: 'FlaskConical' },
      { name: 'Biologi', color: '#6CC5A7', icon: 'Leaf' },
      { name: 'Bahasa Indonesia', color: '#FCCE8E', icon: 'BookOpen' },
      { name: 'Bahasa Inggris', color: '#A2D6FD', icon: 'Languages' },
      { name: 'Sejarah', color: '#F2A98E', icon: 'Landmark' },
      { name: 'Informatika', color: '#8CA8F8', icon: 'Code2' },
    ],
  },
  {
    id: 'sma-ips',
    label: 'Paket Mapel SMA IPS',
    description: 'Berisi 7 mata pelajaran umum jurusan IPS. Semua bisa disesuaikan.',
    items: [
      { name: 'Ekonomi', color: '#FCCE8E', icon: 'TrendingUp' },
      { name: 'Sosiologi', color: '#CDCFF6', icon: 'Users' },
      { name: 'Geografi', color: '#6CC5A7', icon: 'Globe2' },
      { name: 'Sejarah', color: '#F2A98E', icon: 'Landmark' },
      { name: 'Matematika', color: '#76B5FC', icon: 'Calculator' },
      { name: 'Bahasa Indonesia', color: '#A2D6FD', icon: 'BookOpen' },
      { name: 'Bahasa Inggris', color: '#9DB3F2', icon: 'Languages' },
    ],
  },
  {
    id: 'smp-umum',
    label: 'Paket Mapel SMP Umum',
    description: 'Berisi 7 mata pelajaran inti SMP.',
    items: [
      { name: 'Matematika', color: '#76B5FC', icon: 'Calculator' },
      { name: 'IPA', color: '#6CC5A7', icon: 'FlaskConical' },
      { name: 'IPS', color: '#FCCE8E', icon: 'Globe2' },
      { name: 'Bahasa Indonesia', color: '#F2A98E', icon: 'BookOpen' },
      { name: 'Bahasa Inggris', color: '#A2D6FD', icon: 'Languages' },
      { name: 'PKn', color: '#9DB3F2', icon: 'Shield' },
      { name: 'Informatika', color: '#CDCFF6', icon: 'Code2' },
    ],
  },
];

export const SUBJECT_COLORS = [
  '#76B5FC', '#A2D6FD', '#9DB3F2', '#CDCFF6', '#FCCE8E', '#F2A98E', '#6CC5A7', '#F4A6C1',
];

export const SUBJECT_ICONS = [
  'BookOpen', 'Calculator', 'Atom', 'FlaskConical', 'Leaf', 'Languages',
  'Landmark', 'Code2', 'TrendingUp', 'Globe2', 'Users', 'Shield', 'Music', 'Palette',
];
