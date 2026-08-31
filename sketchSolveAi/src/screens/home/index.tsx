"use client";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Eraser,
  Pen,
  Keyboard,
  Mouse,
  RefreshCw,
  HelpCircle,
} from "lucide-react";
import axios from "axios";
import Draggable from "react-draggable";
import { Toaster, toast } from "sonner";

const SWATCHES = [
  "#000000",
  "#FF0000",
  "#00FF00",
  "#0000FF",
  "#FFFF00",
  "#FFA500",
  "#800080",
];

interface GeneratedResult {
  expr: string;
  result: string;
  assign?: boolean;
}

interface Response {
  expr: string;
  result: string;
  assign: boolean;
}

export default function MathSolver() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lineWidth, setLineWidth] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [color, setColor] = useState("#000000");
  const [textInput, setTextInput] = useState("");
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [inputMode, setInputMode] = useState<"draw" | "type">("draw");
  const [latexPosition, setLatexPosition] = useState({ x: 20, y: 20 });
  const [latexExpression, setLatexExpression] = useState<string[]>([]);
  const [dictOfVars, setDictOfVars] = useState({});
  const [isDebugMode, setIsDebugMode] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.scale(dpr, dpr);
        ctx.lineCap = "round";
        ctx.lineWidth = lineWidth;
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const newWidth = window.innerWidth * dpr;
        const newHeight = window.innerHeight * dpr;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });

        if (ctx) {
          // Only try to get image data if canvas has valid dimensions
          if (canvas.width > 0 && canvas.height > 0) {
            try {
              const imageData = ctx.getImageData(
                0,
                0,
                canvas.width,
                canvas.height
              );
              canvas.width = newWidth;
              canvas.height = newHeight;
              ctx.putImageData(imageData, 0, 0);
            } catch (error) {
              // If getImageData fails, just resize the canvas without preserving content
              console.warn(
                "Could not preserve canvas content during resize:",
                error
              );
              canvas.width = newWidth;
              canvas.height = newHeight;
            }
          } else {
            // If canvas has no dimensions yet, just set the new dimensions
            canvas.width = newWidth;
            canvas.height = newHeight;
          }

          // Apply scale after setting dimensions
          ctx.scale(dpr, dpr);
          ctx.lineCap = "round";
          ctx.lineWidth = lineWidth;
        }
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [lineWidth]);

  useEffect(() => {
    if (latexExpression.length > 0 && window.MathJax) {
      setTimeout(() => {
        if (window.MathJax && window.MathJax.Hub) {
          window.MathJax.Hub.Queue(["Typeset", window.MathJax.Hub]);
        }
      }, 100);
    }
  }, [latexExpression]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.9/MathJax.js?config=TeX-MML-AM_CHTML";
    script.async = true;
    document.head.appendChild(script);

    // Add MathJax configuration
    const config = document.createElement("script");
    config.type = "text/x-mathjax-config";
    config.text = `
      MathJax.Hub.Config({
        tex2jax: {
          inlineMath: [['\\\$$','\\\$$']],
          displayMath: [['\\\\[','\\\\]']],
          processEscapes: true
        }
      });
    `;
    document.head.appendChild(config);

    return () => {
      try {
        document.head.removeChild(script);
        document.head.removeChild(config);
      } catch (e) {
        console.warn("Error removing MathJax scripts:", e);
      }
    };
  }, []);

  const resetCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    setTextInput("");
    setResult(null);
    setLatexExpression([]);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        ctx.beginPath();
        ctx.strokeStyle = isEraser ? "white" : color;
        ctx.lineWidth = isEraser ? lineWidth * 2 : lineWidth;
        ctx.moveTo(x, y);
        setIsDrawing(true);
      }
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    }
  };

  const sendData = async () => {
    try {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      if (inputMode === "draw") {
        const pixelData = ctx.getImageData(
          0,
          0,
          canvas.width,
          canvas.height
        ).data;
        const hasContent = [...pixelData].some((value, index) => {
          if (index % 4 === 3) return false;
          return value < 255;
        });
        if (!hasContent) {
          toast.error("Canvas is empty! Draw something first");
          return;
        }
      }

      let data;
      if (inputMode === "draw") {
        data = {
          image: canvas.toDataURL("image/png"),
          dict_of_vars: dictOfVars,
        };
      } else {
        data = {
          text_input: textInput,
          dict_of_vars: dictOfVars,
        };
      }

      const response = await axios({
        method: "post",
        url: `http://localhost:8000/calculate`,
        data: {
          image: canvas.toDataURL("image/png"),
          dict_of_vars: dictOfVars,
        },
      });

      const resp = await response.data;
      console.log("Response", resp);
      resp.data.forEach((data: Response) => {
        if (data.assign === true) {
          // dict_of_vars[resp.result] = resp.answer;
          setDictOfVars({
            ...dictOfVars,
            [data.expr]: data.result,
          });
        }
      });

      // Log the response for debugging
      if (isDebugMode) {
        console.log("API Response:", response.data);
      }

      // Check different possible response structures
      let responseData = null;
      if (Array.isArray(response.data)) {
        responseData = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        responseData = response.data.data;
      } else if (response.data && typeof response.data === "object") {
        // Try to extract data if it's a single object
        responseData = [response.data];
      }

      if (responseData && responseData.length > 0) {
        const firstResult = responseData[0];

        // Ensure the result has the expected structure
        if (firstResult && firstResult.expr && firstResult.result) {
          setResult(firstResult);

          if (firstResult.assign) {
            setDictOfVars({
              ...dictOfVars,
              [firstResult.expr]: firstResult.result,
            });
          }

          const latex = `\$$\\LARGE{${firstResult.expr} = ${firstResult.result}}\$$`;
          setLatexExpression([latex]);

          if (inputMode === "draw") {
            const imageData = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height
            );
            let minX = canvas.width;
            let minY = canvas.height;
            let maxX = 0;
            let maxY = 0;

            for (let y = 0; y < canvas.height; y++) {
              for (let x = 0; x < canvas.width; x++) {
                const i = (y * canvas.width + x) * 4;
                if (imageData.data[i] < 255) {
                  minX = Math.min(minX, x);
                  minY = Math.min(minY, y);
                  maxX = Math.max(maxX, x);
                  maxY = Math.max(maxY, y);
                }
              }
            }

            // Ensure we have valid bounds
            if (minX < maxX && minY < maxY) {
              const centerX = (minX + maxX) / 2;
              const centerY = (minY + maxY) / 2;
              setLatexPosition({ x: centerX, y: centerY });
            }
          }

          toast.success("Calculation successful!");
        } else {
          // Handle malformed result
          setResult({
            expr: "⚠️ Invalid result format",
            result: "Try again",
          });
          toast.error("Invalid result format from server");
        }
      } else {
        setResult({
          expr: "⚠️ Not detected",
          result: "Try again",
        });
        toast.error("No valid expression detected");
      }
    } catch (error) {
      toast.error("Processing failed. Check console for details.");
      console.error("Error details:", error);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Toaster position="top-right" richColors />
      {/* Toolbar */}
      <div className="fixed top-0 left-0 right-0 z-10 p-4 bg-white">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Left Controls */}
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={resetCanvas}
              variant="destructive"
              className="gap-2"
            >
              <RefreshCw size={16} /> Reset
            </Button>
            <Button
              onClick={() => setIsEraser(!isEraser)}
              variant={isEraser ? "secondary" : "outline"}
              className="gap-2"
            >
              {isEraser ? <Eraser size={16} /> : <Pen size={16} />}
              {isEraser ? "Eraser" : "Pen"}
            </Button>
            <div className="flex items-center gap-2 bg-gray-200 p-2 rounded-lg">
              <span className="text-sm">Thickness:</span>
              <Slider
                value={[lineWidth]}
                onValueChange={(v) => setLineWidth(v[0])}
                min={1}
                max={15}
                step={1}
                className="w-32"
              />
            </div>
          </div>
          {/* Middle Controls */}
          <div className="flex gap-2">
            <Button
              onClick={() => setInputMode("draw")}
              variant={inputMode === "draw" ? "default" : "outline"}
              className="gap-2"
            >
              <Mouse size={16} /> Draw
            </Button>
            <Button
              onClick={() => setInputMode("type")}
              variant={inputMode === "type" ? "default" : "outline"}
              className="gap-2"
            >
              <Keyboard size={16} /> Type
            </Button>
          </div>
          {/* Right Controls */}
          <div className="flex items-center gap-4">
            {!isEraser && (
              <div className="flex gap-2">
                {SWATCHES.map((swatch, index) => (
                  <button
                    key={index}
                    style={{ backgroundColor: swatch }}
                    className={`w-6 h-6 rounded-full border-2 ${
                      color === swatch
                        ? "border-gray-700"
                        : "border-transparent"
                    }`}
                    onClick={() => setColor(swatch)}
                  />
                ))}
              </div>
            )}
            <Button
              onClick={sendData}
              className="bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 gap-2"
            >
              Calculate
            </Button>
            <Button
              onClick={() => setExplanationOpen(true)}
              variant="outline"
              className="gap-2"
            >
              <HelpCircle size={16} /> Help
            </Button>
            {/* Debug toggle */}
            <Button
              onClick={() => setIsDebugMode(!isDebugMode)}
              variant={isDebugMode ? "default" : "outline"}
              size="sm"
              className="text-xs"
            >
              {isDebugMode ? "Debug: ON" : "Debug: OFF"}
            </Button>
          </div>
        </div>
      </div>
      {/* Canvas / Text Input */}
      <div>
        {inputMode === "draw" ? (
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={() => setIsDrawing(false)}
            onMouseLeave={() => setIsDrawing(false)}
            style={{
              width: "100vw",
              height: "100vh",
              display: "block",
              imageRendering: "pixelated",
            }}
          />
        ) : (
          <div className="flex justify-center pt-20">
            <Input
              type="text"
              placeholder="Enter expression (e.g., 2+2*3)"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="w-full max-w-2xl text-lg p-4 bg-white border border-gray-300 rounded-lg focus:border-gray-400"
            />
          </div>
        )}
      </div>
      {/* Draggable Latex Result */}
      {latexExpression.length > 0 && (
        <Draggable
          bounds="parent"
          position={latexPosition}
          onStop={(_, data) => setLatexPosition({ x: data.x, y: data.y })}
          nodeRef={dragRef}
        >
          <div
            ref={dragRef}
            className="fixed p-4 bg-white border-2 border-gray-300 rounded-lg shadow-lg z-50"
          >
            <div className="text-gray-900 text-2xl font-mono">
              {latexExpression.map((eq, index) => (
                <div key={index} className="latex-container">
                  <span dangerouslySetInnerHTML={{ __html: eq }} />
                </div>
              ))}
            </div>
            {isDebugMode && result && (
              <div className="mt-2 text-xs text-gray-500 border-t pt-2">
                <div>Expression: {result.expr}</div>
                <div>Result: {result.result}</div>
              </div>
            )}
          </div>
        </Draggable>
      )}
      {/* Help Sheet */}
      <Sheet open={explanationOpen} onOpenChange={setExplanationOpen}>
        <SheetContent className="bg-white text-gray-900">
          <SheetHeader>
            <SheetTitle className="text-3xl">Help & Documentation</SheetTitle>
            <SheetDescription className="text-gray-700">
              Tips for best results and feature explanations
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-6 mt-4">
            <div className="p-4 bg-gray-100 rounded-lg">
              <h3 className="text-xl font-semibold mb-2 text-blue-600">
                Drawing Tips
              </h3>
              <ul className="text-gray-800 list-disc pl-5">
                <li>Use thick lines (5-10px) for better recognition</li>
                <li>Draw on white background with dark colors</li>
                <li>Write numbers/letters clearly and separately</li>
              </ul>
            </div>
            <div className="p-4 bg-gray-100 rounded-lg">
              <h3 className="text-xl font-semibold mb-2 text-green-600">
                Supported Operations
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="font-bold">Basic:</span> + - × ÷
                </div>
                <div>
                  <span className="font-bold">Advanced:</span> √ⁿ, x², sin(),
                  log()
                </div>
              </div>
            </div>
            <div className="p-4 bg-gray-100 rounded-lg">
              <h3 className="text-xl font-semibold mb-2 text-purple-600">
                Examples
              </h3>
              <div className="flex gap-4">
                <div className="text-center">
                  <img
                    src="/example1.png"
                    alt="Example 1"
                    className="w-24 h-24 mb-2 rounded-lg"
                  />
                  <span>2+3×4</span>
                </div>
                <div className="text-center">
                  <img
                    src="/example2.png"
                    alt="Example 2"
                    className="w-24 h-24 mb-2 rounded-lg"
                  />
                  <span>√(16)+5</span>
                </div>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
