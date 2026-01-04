
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Episode } from './types';
import { generatePodcastScript, generateSpeech, decodeAudioToBuffer } from './services/geminiService';
import AudioVisualizer from './components/AudioVisualizer';

const App: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
    }
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const playEpisode = async (episode: Episode) => {
    initAudio();
    stopAudio();

    if (!audioContextRef.current || !analyserRef.current) return;

    try {
      setIsPlaying(true);
      const audioData = await generateSpeech(episode.content);
      const buffer = await decodeAudioToBuffer(audioData, audioContextRef.current);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        setIsPlaying(false);
      };
      
      source.start(0);
      sourceNodeRef.current = source;
      setCurrentEpisode(episode);
    } catch (err) {
      console.error("Playback error", err);
      setIsPlaying(false);
      alert("Erro ao reproduzir áudio. Verifique a consola.");
    }
  };

  const handleCreateEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsGenerating(true);
    setStatusMessage("A analisar dinâmica de poder...");
    
    try {
      const result = await generatePodcastScript(topic);
      const newEpisode: Episode = {
        id: Date.now().toString(),
        title: result.title,
        topic: topic,
        content: result.script,
        timestamp: Date.now()
      };
      
      setEpisodes(prev => [newEpisode, ...prev]);
      setTopic('');
      setStatusMessage("Relatório geoestratégico pronto.");
      playEpisode(newEpisode);
    } catch (err) {
      console.error(err);
      setStatusMessage("Erro na análise.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row text-slate-200">
      {/* Sidebar - Recent Analyses */}
      <aside className="w-full md:w-80 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-6 overflow-y-auto max-h-screen">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-red-900/40 border border-red-500 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white serif leading-tight">História Mundial</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">por Serafim Tavares</p>
          </div>
        </div>

        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Análises Recentes</h3>
        <div className="space-y-2">
          {episodes.length === 0 && (
            <p className="text-sm text-slate-600 px-2 italic">Nenhum episódio gerado ainda.</p>
          )}
          {episodes.map(ep => (
            <button
              key={ep.id}
              onClick={() => playEpisode(ep)}
              className={`w-full text-left p-3 rounded-lg transition-all duration-200 group ${
                currentEpisode?.id === ep.id 
                  ? 'bg-red-900/20 border border-red-900/50 text-red-200' 
                  : 'hover:bg-slate-800/50 text-slate-400'
              }`}
            >
              <p className="font-medium text-sm line-clamp-1">{ep.title}</p>
              <p className="text-xs opacity-60">{new Date(ep.timestamp).toLocaleDateString()}</p>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-900/5 blur-[120px] pointer-events-none" />
        
        <div className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full flex flex-col">
          {/* Header Area */}
          <div className="mb-12 text-center md:text-left">
            <h2 className="text-4xl md:text-6xl font-bold text-white serif mb-4 leading-tight">
              Anatomia do <span className="text-red-500 italic">Império</span>.
            </h2>
            <p className="text-lg text-slate-400 font-light max-w-2xl leading-relaxed">
              Explorando as engrenagens da história através do Hard Power e Soft Power. 
              Submete um tema para uma análise geoestratégica detalhada.
            </p>
          </div>

          {/* Creation Section */}
          <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 mb-8 backdrop-blur-sm">
            <form onSubmit={handleCreateEpisode} className="flex flex-col gap-4">
              <label className="text-sm font-medium text-slate-400">Tópico de Investigação</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Ex: A queda da União Soviética, Soft Power Americano..."
                  disabled={isGenerating}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 focus:outline-none text-white placeholder:text-slate-600 transition-all"
                />
                <button
                  type="submit"
                  disabled={isGenerating || !topic}
                  className="bg-red-600 hover:bg-red-500 disabled:bg-slate-800 disabled:text-slate-600 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-red-900/20 flex items-center gap-2"
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      A Analisar...
                    </span>
                  ) : 'Gerar Podcast'}
                </button>
              </div>
              {statusMessage && (
                <p className="text-xs text-red-400 font-medium animate-pulse">{statusMessage}</p>
              )}
            </form>
          </section>

          {/* Player / Content Display */}
          {currentEpisode ? (
            <div className="flex-1 flex flex-col">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                <div className="p-6 border-b border-slate-800">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-white serif mb-1">{currentEpisode.title}</h3>
                      <p className="text-sm text-slate-500 italic">Análise solicitada sobre: {currentEpisode.topic}</p>
                    </div>
                    <button 
                      onClick={stopAudio}
                      className="p-3 bg-red-600/10 text-red-500 rounded-full hover:bg-red-600/20 transition-all border border-red-500/20"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/></svg>
                    </button>
                  </div>
                  
                  <AudioVisualizer analyser={analyserRef.current} isActive={isPlaying} />
                </div>
                
                <div className="p-8 overflow-y-auto flex-1 max-h-[400px]">
                  <div className="prose prose-invert prose-red max-w-none">
                    <p className="text-slate-300 leading-relaxed text-lg font-light whitespace-pre-wrap">
                      {currentEpisode.content}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-3xl p-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-800 text-slate-500">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11l5 3v-5z"/><path d="M9 13h6"/><path d="M9 9h6"/></svg>
                </div>
                <h4 className="text-slate-400 font-medium">Aguarda-se Ordem de Operação</h4>
                <p className="text-sm text-slate-600 max-w-xs mx-auto">Insere um tópico acima para que o Serafim Tavares realize a análise geopolítica.</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <footer className="p-6 border-t border-slate-900 bg-slate-950/80 backdrop-blur-md flex justify-between items-center">
          <p className="text-xs text-slate-600 uppercase tracking-widest font-bold">© 2024 História Mundial • Anti-Imperialismo • Geoestratégia</p>
          <div className="flex gap-4">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-[10px] text-red-500 font-bold uppercase">Sessão Ativa: Serafim Tavares</span>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
