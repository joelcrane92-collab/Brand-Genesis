import React, { useState, useEffect, useCallback } from 'react';
import { BrandIdentity, ImageSize } from './types';
import { generateBrandTextStrategy, generateBrandImage, checkApiKeySelection, promptApiKeySelection } from './services/geminiService';
import BrandDisplay from './components/BrandDisplay';
import ChatBot from './components/ChatBot';
import { Wand2, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [mission, setMission] = useState("");
  const [imageSize, setImageSize] = useState<ImageSize>(ImageSize.Size1K);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>(""); // "Analyzing Strategy", "Designing Logo", "Finalizing"
  const [brandData, setBrandData] = useState<BrandIdentity | null>(null);
  const [apiKeySet, setApiKeySet] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Check API Key on mount
  useEffect(() => {
    const checkKey = async () => {
      const hasKey = await checkApiKeySelection();
      setApiKeySet(hasKey);
    };
    checkKey();
  }, []);

  const handleApiKeySelection = async () => {
    try {
      await promptApiKeySelection();
      // Re-check
      const hasKey = await checkApiKeySelection();
      setApiKeySet(hasKey);
      setError(null);
    } catch (e) {
      console.error(e);
      setError("Failed to select API Key.");
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!mission.trim()) return;
    if (!apiKeySet) {
      setError("Please select an API Key to continue.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setBrandData(null);

    try {
      // Step 1: Generate Text Strategy
      setGenerationStep("Analyzing Mission & Strategy...");
      const textData = await generateBrandTextStrategy(mission);
      
      setBrandData({ ...textData }); // Render partial data if we want, but safer to wait or do partial
      
      // Step 2: Generate Primary Logo
      setGenerationStep("Designing Primary Logo...");
      const logoUrl = await generateBrandImage(textData.logoPrompt, imageSize);

      // Step 3: Generate Secondary Mark
      setGenerationStep("Creating Secondary Mark...");
      const markUrl = await generateBrandImage(textData.secondaryMarkPrompt, imageSize);

      // Final Assembly
      setBrandData({
        ...textData,
        primaryLogoUrl: logoUrl,
        secondaryMarkUrl: markUrl
      });

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong during generation. Please try again.");
    } finally {
      setIsGenerating(false);
      setGenerationStep("");
    }
  }, [mission, imageSize, apiKeySet]);

  // API Key Gate Screen
  if (!apiKeySet) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-brand-600/20 text-brand-500 rounded-full flex items-center justify-center mx-auto">
              <ShieldCheck size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white">API Key Required</h2>
            <p className="text-gray-400">
              BrandGenesis uses advanced Gemini models (including 2K/4K image generation) which require a paid API key selection.
            </p>
            <div className="bg-gray-900/50 p-4 rounded-lg text-sm text-gray-500">
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-brand-400">
                    View Billing Documentation
                </a>
            </div>
            <button
              onClick={handleApiKeySelection}
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-3 px-6 rounded-xl transition-colors"
            >
              Select API Key
            </button>
            {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-bold text-xl tracking-tight">
            <Sparkles className="text-brand-500" />
            <span>BrandGenesis</span>
          </div>
          <div className="text-sm text-gray-500 hidden sm:block">
            Powered by Gemini 3 Pro
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {!brandData && !isGenerating ? (
          // Empty State / Input Form
          <div className="flex-1 flex flex-col items-center justify-center p-6 animate-fade-in">
            <div className="max-w-2xl w-full space-y-8">
              <div className="text-center space-y-2">
                <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
                  Build your brand in seconds.
                </h1>
                <p className="text-lg text-gray-400">
                  Describe your mission. We'll design your logo, colors, and typography.
                </p>
              </div>

              <div className="space-y-6 bg-gray-800/30 p-8 rounded-3xl border border-gray-700/50 shadow-2xl backdrop-blur-sm">
                <div className="space-y-2">
                  <label htmlFor="mission" className="block text-sm font-medium text-gray-300">
                    Mission Statement
                  </label>
                  <textarea
                    id="mission"
                    rows={4}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl p-4 text-white placeholder-gray-600 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all resize-none"
                    placeholder="e.g. We provide sustainable coffee to tech startups to fuel innovation while protecting the rainforest."
                    value={mission}
                    onChange={(e) => setMission(e.target.value)}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                       Logo Quality
                    </label>
                    <div className="relative">
                        <select 
                            value={imageSize}
                            onChange={(e) => setImageSize(e.target.value as ImageSize)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 pr-10 text-white appearance-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                        >
                            <option value={ImageSize.Size1K}>1K Resolution (Fast)</option>
                            <option value={ImageSize.Size2K}>2K Resolution (High)</option>
                            <option value={ImageSize.Size4K}>4K Resolution (Ultra)</option>
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                            ▼
                        </div>
                    </div>
                  </div>
                  <div className="flex items-end">
                     <button
                        onClick={handleGenerate}
                        disabled={!mission.trim()}
                        className="w-full sm:w-auto bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-brand-900/20 flex items-center justify-center gap-2"
                    >
                        <Wand2 size={20} />
                        Generate Brand
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-red-900/20 border border-red-800 text-red-200 p-4 rounded-xl flex items-center gap-3 animate-pulse">
                  <AlertCircle size={20} />
                  {error}
                </div>
              )}
            </div>
          </div>
        ) : isGenerating ? (
          // Loading State
          <div className="flex-1 flex flex-col items-center justify-center p-6">
             <div className="relative w-24 h-24 mb-8">
                 <div className="absolute inset-0 border-4 border-gray-700 rounded-full"></div>
                 <div className="absolute inset-0 border-t-4 border-brand-500 rounded-full animate-spin"></div>
                 <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-500 animate-pulse" />
             </div>
             <h2 className="text-2xl font-bold text-white animate-pulse">{generationStep}</h2>
             <p className="text-gray-400 mt-2">Consulting Gemini 3 Pro...</p>
          </div>
        ) : (
          // Results State
          <div className="flex-1 pb-20">
             {brandData && <BrandDisplay data={brandData} />}
             <div className="max-w-6xl mx-auto px-6 mt-8 flex justify-center">
                <button 
                    onClick={() => setBrandData(null)}
                    className="text-gray-500 hover:text-white underline transition-colors"
                >
                    Start Over
                </button>
             </div>
          </div>
        )}
      </main>

      {/* Chatbot is always available if we have context */}
      <ChatBot brandContext={brandData} />
    </div>
  );
};

export default App;
