"use client"; // mark this file as a Client Component
import { useState } from "react";
import UploadCard from "./components/UploadCard";
import PreviewGrid from "./components/PreviewGrid";
import ExportStrip from "./components/ExportStrip"; 

export default function Home() {
  const [result, setResult] = useState(null);

  return (
    <main className="min-h-screen flex flex-col items-center bg-gray-50 p-6">
      <h1 className="text-4xl font-extrabold text-purple-600 mb-6">
        Comic Panel Maker 🎭
      </h1>

      <UploadCard onResult={setResult} />

      {result && (
        <>
          <PreviewGrid panels={result.panels} captions={result.captions} />
          <ExportStrip panels={result.panels} captions={result.captions} />
        </>
      )}
    </main>
  );
}
