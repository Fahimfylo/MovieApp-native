interface Props {
  title: string;
  value: number | string;
  subtitle?: string;
  color?: 'amber' | 'green' | 'red' | 'blue' | 'gray';
}

const colorMap = {
  amber: 'text-amber-400',
  green: 'text-green-400',
  red: 'text-red-400',
  blue: 'text-blue-400',
  gray: 'text-gray-400',
};

export function StatCard({ title, value, subtitle, color = 'amber' }: Props) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <p className={`text-3xl font-bold ${colorMap[color]}`}>{value}</p>
      {subtitle && <p className="text-xs text-gray-600 mt-1">{subtitle}</p>}
    </div>
  );
}
