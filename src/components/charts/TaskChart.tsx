import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

interface TaskStatusChartProps {
  data: {
    completed: number;
    inProgress: number;
    todo: number;
  };
  type?: 'bar' | 'pie';
}

export const TaskStatusChart = ({ data, type = 'bar' }: TaskStatusChartProps) => {
  const chartData = {
    labels: ['Completed', 'In Progress', 'To Do'],
    datasets: [
      {
        label: 'Tasks',
        data: [data.completed, data.inProgress, data.todo],
        backgroundColor: [
          'hsl(142 76% 36%)', // success
          'hsl(262 83% 58%)', // primary
          'hsl(220 9% 46%)',  // muted
        ],
        borderColor: [
          'hsl(142 76% 36%)',
          'hsl(262 83% 58%)',
          'hsl(220 9% 46%)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
    },
    scales: type === 'bar' ? {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    } : undefined,
  };

  return (
    <Card className="bg-gradient-card shadow-card border-0">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Task Status Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          {type === 'bar' ? (
            <Bar data={chartData} options={options} />
          ) : (
            <Pie data={chartData} options={options} />
          )}
        </div>
      </CardContent>
    </Card>
  );
};

interface PriorityChartProps {
  data: {
    high: number;
    medium: number;
    low: number;
  };
}

export const PriorityChart = ({ data }: PriorityChartProps) => {
  const chartData = {
    labels: ['High Priority', 'Medium Priority', 'Low Priority'],
    datasets: [
      {
        label: 'Tasks by Priority',
        data: [data.high, data.medium, data.low],
        backgroundColor: [
          'hsl(0 84% 60%)',   // destructive (red)
          'hsl(38 92% 50%)',  // warning (orange)
          'hsl(142 76% 36%)', // success (green)
        ],
        borderColor: [
          'hsl(0 84% 60%)',
          'hsl(38 92% 50%)',
          'hsl(142 76% 36%)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  return (
    <Card className="bg-gradient-card shadow-card border-0">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Priority Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <Bar data={chartData} options={options} />
        </div>
      </CardContent>
    </Card>
  );
};