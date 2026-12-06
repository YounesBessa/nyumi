import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type TooltipItem,
} from "chart.js";
import { Chart } from "react-chartjs-2";
import styled, { useTheme } from "styled-components";
import { formatNumber, shortDay } from "../../utils/stats";

ChartJS.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Legend,
  Tooltip
);

interface Props {
  series: { date: Date; value: number }[];
  goal: number;
  label: string;
  color: string;
}

/** Bars per day plus a dashed goal line. */
const DailyChart: React.FC<Props> = ({ series, goal, label, color }) => {
  const theme = useTheme();
  const text = theme.colors.text.light;
  const grid = theme.colors.border;

  const data = {
    labels: series.map((d) => shortDay(d.date)),
    datasets: [
      {
        type: "line" as const,
        label: "Objectif",
        data: series.map(() => goal),
        borderColor: theme.colors.text.lightest,
        borderDash: [6, 4],
        borderWidth: 1.5,
        pointRadius: 0,
        fill: false,
        hidden: goal <= 0,
      },
      {
        type: "bar" as const,
        label,
        data: series.map((d) => d.value),
        backgroundColor: color,
        borderRadius: 6,
        maxBarThickness: 22,
      },
    ],
  };

  const options = {
    maintainAspectRatio: false,
    responsive: true,
    animation: { duration: 300 },
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: { color: text, boxWidth: 12, usePointStyle: true },
      },
      tooltip: {
        callbacks: {
          label: (ctx: TooltipItem<"bar" | "line">) =>
            `${ctx.dataset.label} : ${formatNumber(ctx.parsed.y ?? 0)}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: text, maxRotation: 0, autoSkipPadding: 8 },
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        ticks: { color: text, precision: 0 },
        grid: { color: grid },
        border: { display: false },
      },
    },
  };

  return (
    <Container>
      <Chart type="bar" data={data} options={options} />
    </Container>
  );
};

const Container = styled.div`
  position: relative;
  height: 260px;
`;

export default DailyChart;
