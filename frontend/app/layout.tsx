import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "../components/Sidebar";
export const metadata: Metadata = {
  title: "HR Intelligence Platform",
  description: "Employee Attrition Prediction and HR Analytics System",};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;}>) {
  return (
    <html lang="en">
      <body>
        <div className="app-container">
          <Sidebar />
          {children}
        </div>
      </body>
    </html> );}