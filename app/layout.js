import "./globals.css";

export const metadata = {
  title: "ExamPrep AI - Smart Study Assistant",
  description: "Analyze video links and text to instantly extract key concepts, summaries, and visual study aids.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
