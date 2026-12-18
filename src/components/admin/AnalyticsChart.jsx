import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export default function AnalyticsChart({ type, data, labels, colors = [] }) {
  if (type === 'sources') {
    if (!data.length) return <p className="admin-empty">{labels.noData}</p>
    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="54%" outerRadius="78%" paddingAngle={3}>
            {data.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    )
  }

  if (type === 'pages') {
    if (!data.length) return <p className="admin-empty">{labels.noData}</p>
    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 14, bottom: 4, left: 10 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={120} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="value" fill="var(--primary)" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    )
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 12, bottom: 4, left: -12 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey="date" minTickGap={24} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
        <YAxis allowDecimals={false} width={38} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey={labels.uniqueVisitors} stroke="var(--primary)" strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey={labels.pageViews} stroke="var(--secondary)" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
