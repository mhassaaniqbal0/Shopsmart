import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatPrice, type PricePoint } from "../types/Product";

export default function PriceChart({ data }: { data: PricePoint[] }) {
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid stroke="#dfe3dd" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#626d67" }} tickLine={false} />
          <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#626d67" }} tickLine={false} axisLine={false} width={70} tickFormatter={(v: number) => v.toLocaleString("en-PK")} />
          <Tooltip formatter={(v: number) => [formatPrice(v), "Price"]} />
          <Line type="stepAfter" dataKey="price" stroke="#0f3d2e" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
