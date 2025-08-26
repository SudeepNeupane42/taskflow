import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie, Doughnut } from 'react-chartjs-2';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, PieChart } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

interface TaskStatusChartProps {
  data: {
    completed: number;
    inProgress: number;
    todo: number;
  };
  type?: 'bar' | 'pie' | 'doughnut';
}

export const TaskStatusChart = ({ data, type = 'doughnut' }: TaskStatusChartProps) => {
  const chartData = {
    labels: ['Completed', 'In Progress', 'To Do'],
    datasets: [
      {
        label: 'Tasks',
        data: [data.completed, data.inProgress, data.todo],
        backgroundColor: [
          'hsl(var(--success) / 0.8)',
          'hsl(var(--warning) / 0.8)', 
          'hsl(var(--muted) / 0.8)',
        ],
        borderColor: [
          'hsl(var(--success))',
          'hsl(var(--warning))',
          'hsl(var(--muted))',
        ],
        borderWidth: 2,
        hoverBackgroundColor: [
          'hsl(var(--success))',
          'hsl(var(--warning))',
          'hsl(var(--muted))',
        ],
        ...(type === 'bar' && {
          borderRadius: 8,
          borderSkipped: false,
        }),
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          color: 'hsl(var(--foreground))',
          font: {
            size: 12,
            weight: 500,
          },
        },
      },
      tooltip: {
        backgroundColor: 'hsl(var(--popover))',
        titleColor: 'hsl(var(--popover-foreground))',
        bodyColor: 'hsl(var(--popover-foreground))',
        borderColor: 'hsl(var(--border))',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context: any) => {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ${context.parsed} (${percentage}%)`;
          },
        },
      },
    },
    ...(type === 'doughnut' && {
      cutout: '60%',
      elements: {
        arc: {
          borderWidth: 0,
        },
      },
    }),
    ...(type === 'bar' && {
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'hsl(var(--border) / 0.3)',
            drawBorder: false,
          },
          ticks: {
            color: 'hsl(var(--muted-foreground))',
            font: {
              size: 11,
            },
            stepSize: 1,
          },
          border: {
            display: false,
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: 'hsl(var(--muted-foreground))',
            font: {
              size: 11,
              weight: 500,
            },
          },
          border: {
            display: false,
          },
        },
      },
      layout: {
        padding: {
          top: 10,
        },
      },
    }),
  };

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return <Bar data={chartData} options={options} />;
      case 'pie':
        return <Pie data={chartData} options={options} />;
      case 'doughnut':
      default:
        return <Doughnut data={chartData} options={options} />;
    }
  };

  return (
    <Card className="bg-gradient-card shadow-card border-0">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          {type === 'bar' ? (
            <BarChart3 className="w-5 h-5 text-primary" />
          ) : (
            <PieChart className="w-5 h-5 text-primary" />
          )}
          Task Overview
        </CardTitle>
        <div className="text-xs text-muted-foreground">
          Total: {data.completed + data.inProgress + data.todo}
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-80 w-full">
          {renderChart()}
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
          'hsl(var(--destructive) / 0.8)',   // destructive (red)
          'hsl(var(--warning) / 0.8)',      // warning (orange)
          'hsl(var(--success) / 0.8)',      // success (green)
        ],
        borderColor: [
          'hsl(var(--destructive))',
          'hsl(var(--warning))',
          'hsl(var(--success))',
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: [
          'hsl(var(--destructive))',
          'hsl(var(--warning))',
          'hsl(var(--success))',
        ],
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          color: 'hsl(var(--foreground))',
          font: {
            size: 12,
            weight: 500,
          },
        },
      },
      tooltip: {
        backgroundColor: 'hsl(var(--popover))',
        titleColor: 'hsl(var(--popover-foreground))',
        bodyColor: 'hsl(var(--popover-foreground))',
        borderColor: 'hsl(var(--border))',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context: any) => {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ${context.parsed} (${percentage}%)`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'hsl(var(--border) / 0.3)',
          drawBorder: false,
        },
        ticks: {
          color: 'hsl(var(--muted-foreground))',
          font: {
            size: 11,
          },
          stepSize: 1,
        },
        border: {
          display: false,
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: 'hsl(var(--muted-foreground))',
            font: {
              size: 11,
              weight: 500,
            },
        },
        border: {
          display: false,
        },
      },
    },
    layout: {
      padding: {
        top: 10,
      },
    },
  };

  return (
    <Card className="bg-gradient-card shadow-card border-0">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Priority Distribution
        </CardTitle>
        <div className="text-xs text-muted-foreground">
          Total: {data.high + data.medium + data.low}
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-80 w-full">
          <Bar data={chartData} options={options} />
        </div>
      </CardContent>
    </Card>
  );
};