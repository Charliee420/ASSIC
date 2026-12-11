import { Save, Download, Video, VideoOff, Settings2, SlidersHorizontal, ImageDown } from 'lucide-react';

const ASCII_SETS = {
  standard: '@%#*+=-:. ',
  variant1: 'Ñ@#W$9876543210?!abc;:+=-,._ ',
  blocky: '█▓▒░ ',
  binary: '10 ',
  matrix: 'ｦｧｨｩｪｫｬｭｮｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ',
};

const Toolbar = ({ settings, setSettings, webcamEnabled, setWebcamEnabled }) => {
  const updateSetting = (key, value) => {
    setSettings(s => ({ ...s, [key]: value }));
  };

  return (
    <div className="w-80 bg-zinc-900 border-l border-zinc-800 p-6 flex flex-col h-full overflow-y-auto scrollbar-hide shadow-xl">
      <div className="mb-8 flex items-center gap-3 border-b border-zinc-800 pb-4">
        <Settings2 className="text-emerald-500" />
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
          ASCII STUDIO
        </h1>
      </div>

      {/* Visual Settings */}
      <div className="mb-8 space-y-6">
        <h3 className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mb-4 flex items-center gap-2">
          <SlidersHorizontal size={14} /> Style & Tuning
        </h3>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <label className="text-zinc-400">Resolution (Font Size)</label>
            <span className="text-emerald-400">{settings.resolutionMs}px</span>
          </div>
          <input 
            type="range" min="4" max="24" step="1" 
            value={settings.resolutionMs} onChange={(e) => updateSetting('resolutionMs', parseInt(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <label className="text-zinc-400">Brightness</label>
            <span className="text-emerald-400">{settings.brightness}</span>
          </div>
          <input 
            type="range" min="-100" max="100" step="1" 
            value={settings.brightness} onChange={(e) => updateSetting('brightness', parseInt(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <label className="text-zinc-400">Contrast</label>
            <span className="text-emerald-400">{settings.contrast}</span>
          </div>
          <input 
            type="range" min="-100" max="100" step="1" 
            value={settings.contrast} onChange={(e) => updateSetting('contrast', parseInt(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>
      </div>

      {/* Filters & Modes */}
      <div className="mb-8 space-y-4">
        <h3 className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mb-4">Filters</h3>
        
        <div className="flex flex-col gap-2">
          <label className="text-sm text-zinc-400">ASCII Character Set</label>
          <select 
            value={Object.keys(ASCII_SETS).find(k => ASCII_SETS[k] === settings.asciiSet) || 'standard'}
            onChange={(e) => updateSetting('asciiSet', ASCII_SETS[e.target.value])}
            className="bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="standard">Standard (@%#*+)</option>
            <option value="variant1">Extended (Ñ@#W$)</option>
            <option value="blocky">Blocky (█▓▒░)</option>
            <option value="binary">Binary (10)</option>
            <option value="matrix">Matrix (Katakana)</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm text-zinc-400">Color Mode</label>
          <div className="flex bg-zinc-950 rounded-lg p-1 border border-zinc-800">
            <button 
              onClick={() => updateSetting('colorMode', 'monochrome')} 
              className={`flex-1 py-1 text-sm rounded ${settings.colorMode === 'monochrome' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Matrix Green
            </button>
            <button 
              onClick={() => updateSetting('colorMode', 'color')} 
              className={`flex-1 py-1 text-sm rounded ${settings.colorMode === 'color' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Full Color
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm text-zinc-400">Image Filter</label>
          <select 
            value={settings.filter}
            onChange={(e) => updateSetting('filter', e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="none">Normal</option>
            <option value="inverted">Inverted</option>
            <option value="sepia">Sepia FX</option>
            <option value="neon">Neon Edges</option>
          </select>
        </div>
      </div>

      <div className="mt-auto space-y-4 pt-4 border-t border-zinc-800">
        <button 
          onClick={() => setWebcamEnabled(!webcamEnabled)}
          className={`w-full py-3 flex justify-center items-center gap-2 rounded-lg font-medium transition-all ${
            webcamEnabled ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'bg-emerald-600 text-white hover:bg-emerald-500'
          }`}
        >
          {webcamEnabled ? <><VideoOff size={18} /> Stop Camera</> : <><Video size={18} /> Start Camera</>}
        </button>

        <div className="flex gap-2">
          <button 
            id="download-png-btn"
            className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm rounded flex justify-center items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!webcamEnabled}
          >
            <ImageDown size={16} /> PNG
          </button>
          <button 
            id="download-txt-btn"
            className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm rounded flex justify-center items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!webcamEnabled}
          >
            <Save size={16} /> TXT
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
