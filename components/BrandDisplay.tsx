import React, { useEffect } from 'react';
import { BrandIdentity } from '../types';
import { Copy, ExternalLink, Download } from 'lucide-react';

interface BrandDisplayProps {
  data: BrandIdentity;
}

const BrandDisplay: React.FC<BrandDisplayProps> = ({ data }) => {
  
  // Dynamically load fonts
  useEffect(() => {
    if (data.fonts) {
      const { headerFont, bodyFont } = data.fonts;
      const link = document.createElement('link');
      link.href = `https://fonts.googleapis.com/css2?family=${headerFont.replace(/\s+/g, '+')}&family=${bodyFont.replace(/\s+/g, '+')}&display=swap`;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
      
      return () => {
        document.head.removeChild(link);
      }
    }
  }, [data.fonts]);

  const handleDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyColor = (hex: string) => {
    navigator.clipboard.writeText(hex);
    // Minimal toast could go here, simpler to just ignore for this demo scope
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-12 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-bold text-white tracking-tight" style={{ fontFamily: data.fonts.headerFont }}>
          {data.companyName}
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto" style={{ fontFamily: data.fonts.bodyFont }}>
          {data.missionSummary}
        </p>
      </div>

      {/* Logos Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Primary Logo */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 flex flex-col items-center">
          <h3 className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-4 self-start">Primary Logo</h3>
          {data.primaryLogoUrl ? (
            <div className="relative group w-full aspect-square flex items-center justify-center bg-black/20 rounded-xl overflow-hidden">
               <img src={data.primaryLogoUrl} alt="Primary Logo" className="max-w-full max-h-full object-contain p-4" />
               <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    onClick={() => handleDownload(data.primaryLogoUrl!, `${data.companyName}-logo.png`)}
                    className="bg-white text-black px-4 py-2 rounded-full flex items-center gap-2 font-bold hover:bg-gray-200 transition-colors"
                  >
                    <Download size={16} /> Download
                  </button>
               </div>
            </div>
          ) : (
            <div className="w-full aspect-square bg-gray-800 rounded-xl animate-pulse flex items-center justify-center text-gray-600">Generating...</div>
          )}
        </div>

        {/* Secondary Mark */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 flex flex-col items-center">
          <h3 className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-4 self-start">Secondary Mark</h3>
          {data.secondaryMarkUrl ? (
             <div className="relative group w-full aspect-square flex items-center justify-center bg-black/20 rounded-xl overflow-hidden">
             <img src={data.secondaryMarkUrl} alt="Secondary Mark" className="max-w-full max-h-full object-contain p-8" />
             <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={() => handleDownload(data.secondaryMarkUrl!, `${data.companyName}-mark.png`)}
                  className="bg-white text-black px-4 py-2 rounded-full flex items-center gap-2 font-bold hover:bg-gray-200 transition-colors"
                >
                  <Download size={16} /> Download
                </button>
             </div>
          </div>
          ) : (
            <div className="w-full aspect-square bg-gray-800 rounded-xl animate-pulse flex items-center justify-center text-gray-600">Generating...</div>
          )}
        </div>
      </div>

      {/* Color Palette */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-8">
        <h3 className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-6">Color Palette</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          {data.colors.map((color, idx) => (
            <div key={idx} className="space-y-3 group">
              <div 
                className="w-full aspect-[3/4] rounded-xl shadow-lg transition-transform group-hover:-translate-y-1 cursor-pointer relative"
                style={{ backgroundColor: color.hex }}
                onClick={() => handleCopyColor(color.hex)}
              >
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Copy className="text-white drop-shadow-md" />
                </div>
              </div>
              <div>
                <p className="font-bold text-white">{color.name}</p>
                <p className="text-xs font-mono text-gray-400">{color.hex}</p>
                <p className="text-xs text-gray-500 mt-1">{color.usage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Typography */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-8">
        <h3 className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-6">Typography</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-brand-500 font-mono uppercase">Header Font</span>
              <a 
                href={`https://fonts.google.com/specimen/${data.fonts.headerFont}`} 
                target="_blank" 
                rel="noreferrer"
                className="text-gray-500 hover:text-white transition-colors"
              >
                <ExternalLink size={14} />
              </a>
            </div>
            <p 
              className="text-5xl text-white leading-tight"
              style={{ fontFamily: data.fonts.headerFont }}
            >
              {data.fonts.headerFont}
            </p>
            <p className="text-gray-400 text-sm">Used for headlines, hero text, and primary calls to action.</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-brand-500 font-mono uppercase">Body Font</span>
              <a 
                href={`https://fonts.google.com/specimen/${data.fonts.bodyFont}`} 
                target="_blank" 
                rel="noreferrer"
                className="text-gray-500 hover:text-white transition-colors"
              >
                <ExternalLink size={14} />
              </a>
            </div>
            <p 
              className="text-lg text-white leading-relaxed"
              style={{ fontFamily: data.fonts.bodyFont }}
            >
              The quick brown fox jumps over the lazy dog. {data.fonts.bodyFont} is designed for legibility and readability in long-form content, user interfaces, and smaller text sizes.
            </p>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-700">
            <p className="text-sm text-gray-500 italic">
                <span className="font-bold text-gray-400">Design Note: </span> 
                {data.fonts.reasoning}
            </p>
        </div>
      </div>
    </div>
  );
};

export default BrandDisplay;
