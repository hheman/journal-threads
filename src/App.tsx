import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import { Button } from "@/components/ui/button";

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-[#242424] text-[rgba(255,255,255,0.87)] text-center flex items-center justify-center">
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex justify-center gap-12 mb-12">
          <a
            href="https://vite.dev"
            target="_blank"
            className="transition-all duration-300 hover:drop-shadow-[0_0_2em_#646cffaa]"
          >
            <img
              src={viteLogo}
              className="h-24 p-6 will-change-[filter] hover:drop-shadow-[0_0_2em_#646cffaa]"
              alt="Vite logo"
            />
          </a>
          <a
            href="https://react.dev"
            target="_blank"
            className="transition-all duration-300 hover:drop-shadow-[0_0_2em_#61dafbaa]"
          >
            <img
              src={reactLogo}
              className="h-24 p-6 will-change-[filter] animate-[spin_20s_linear_infinite] hover:drop-shadow-[0_0_2em_#61dafbaa]"
              alt="React logo"
            />
          </a>
        </div>
        <h1 className="text-5xl font-bold leading-tight mb-12">Vite + React</h1>
        <div className="p-8">
          <Button
            onClick={() => setCount((count) => count + 1)}
            className="px-5 py-2 rounded-lg border border-transparent font-medium bg-[#1a1a1a] cursor-pointer transition-all duration-200 hover:border-[#646cff] hover:bg-[#1a1a1a] focus-visible:ring-4 focus-visible:ring-[#646cff]"
          >
            count is {count}
          </Button>
          <p className="mt-4">
            Edit{" "}
            <code className="bg-[#1a1a1a] px-1.5 py-0.5 rounded font-mono text-sm">
              src/App.tsx
            </code>{" "}
            and save to test HMR
          </p>
        </div>
        <p className="text-[#888] mt-8">
          Click on the Vite and React logos to learn more
        </p>
      </div>
    </div>
  );
}

export default App;
