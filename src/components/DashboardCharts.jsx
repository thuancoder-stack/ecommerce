import React from "react";
import { Line, Bar, Doughnut } from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

// =============================
//      DASHBOARD CHARTS
// =============================
const DashboardCharts = ({
  monthlyRevenue = {},
  statusCounts = {},
  productSales = {},
  weeklyRevenue = {},
  customerSegments = {}   // ⭐ thêm biểu đồ phân khúc khách hàng
}) => {

  // =============================
  // 1. Revenue per Month (Line)
  // =============================
  const lineData = {
    labels: Object.keys(monthlyRevenue),
    datasets: [
      {
        label: "Monthly Revenue ($)",
        data: Object.values(monthlyRevenue),
        borderColor: "#fbc02d",
        backgroundColor: "rgba(251,192,45,0.4)",
        tension: 0.4,
        borderWidth: 3
      }
    ]
  };

  // =============================
  // 2. Sales Overview (Bar)
  // =============================
  const barData = {
    labels: ["Processing", "Shipping", "Delivered"],
    datasets: [
      {
        label: "Orders Count",
        data: [
          statusCounts.processing || 0,
          statusCounts.shipping || 0,
          statusCounts.delivered || 0
        ],
        backgroundColor: ["#ffca28", "#29b6f6", "#66bb6a"]
      }
    ]
  };

  // =============================
  // 3. Status Distribution (Donut)
  // =============================
  const donutData = {
    labels: ["Processing", "Shipping", "Delivered"],
    datasets: [
      {
        data: [
          statusCounts.processing || 0,
          statusCounts.shipping || 0,
          statusCounts.delivered || 0
        ],
        backgroundColor: ["#ffca28", "#29b6f6", "#66bb6a"],
        hoverOffset: 6
      }
    ]
  };

  // =============================
  // 4. Top selling products
  // =============================
  const topSellingData = {
    labels: Object.keys(productSales),
    datasets: [
      {
        label: "Units Sold",
        data: Object.values(productSales),
        backgroundColor: "#42a5f5"
      }
    ]
  };

  // =============================
  // 5. Weekly revenue (7 days)
  // =============================
  const weeklyData = {
    labels: Object.keys(weeklyRevenue),
    datasets: [
      {
        label: "Revenue ($)",
        data: Object.values(weeklyRevenue),
        borderColor: "#ef5350",
        backgroundColor: "rgba(239,83,80,0.3)",
        borderWidth: 2,
        tension: 0.3
      }
    ]
  };

  // =============================
  // 6. Customer Segments (Donut) ⭐ NEW
  // =============================
  const segmentChart =
    Object.keys(customerSegments).length > 0
      ? {
          labels: Object.keys(customerSegments),
          datasets: [
            {
              data: Object.values(customerSegments),
              backgroundColor: ["#ffd54f", "#4fc3f7", "#ba68c8", "#ff8a65"],
              hoverOffset: 6
            }
          ]
        }
      : null;

  return (
    <div className="charts-grid">

      <div className="chart-box">
        <h3>📅 Monthly Revenue</h3>
        <Line data={lineData} />
      </div>

      <div className="chart-box">
        <h3>📦 Sales Overview</h3>
        <Bar data={barData} />
      </div>

      <div className="chart-box">
        <h3>🟢 Status Distribution</h3>
        <Doughnut data={donutData} />
      </div>

      <div className="chart-box">
        <h3>🔥 Top Selling Products</h3>
        <Bar data={topSellingData} />
      </div>

      <div className="chart-box">
        <h3>📊 Revenue Last 7 Days</h3>
        <Line data={weeklyData} />
      </div>

      {/* ⭐ NEW — Customer Segments Chart */}
      {segmentChart && (
        <div className="chart-box">
          <h3>🧩 Customer Segmentation</h3>
          <Doughnut data={segmentChart} />
        </div>
      )}

    </div>
  );
};

export default DashboardCharts;
