import React, { useState } from 'react';
import { Download, Copy, Check } from 'lucide-react';

export default function GeradorSRT() {
  const [texto, setTexto] = useState('');
  const [palavrasPorLegenda, setPalavrasPorLegenda] = useState(5);
  const [duracaoPorLegenda, setDuracaoPorLegenda] = useState(2);
  const [srt, setSrt] = useState('');
  const [copiado, setCopiado] = useState(false);

  const gerarSRT = () => {
    if (!texto.trim()) {
      setSrt('');
      return;
    }

    // Remove espaços extras e divide em palavras
    const palavras = texto.trim().split(/\s+/);
    
    let srtContent = '';
    let index = 1;
    let tempoInicio = 0;

    // Agrupa palavras em legendas
    for (let i = 0; i < palavras.length; i += palavrasPorLegenda) {
      const grupo = palavras.slice(i, i + palavrasPorLegenda);
      const legendaTexto = grupo.join(' ');
      
      // Calcula timestamps
      const inicio = formatarTempo(tempoInicio);
      const fim = formatarTempo(tempoInicio + duracaoPorLegenda);
      
      // Adiciona entrada SRT
      srtContent += `${index}\n`;
      srtContent += `${inicio} --> ${fim}\n`;
      srtContent += `${legendaTexto}\n\n`;
      
      index++;
      tempoInicio += duracaoPorLegenda;
    }

    setSrt(srtContent.trim());
  };

  const formatarTempo = (segundos) => {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const segs = Math.floor(segundos % 60);
    const milissegundos = Math.floor((segundos % 1) * 1000);
    
    return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segs).padStart(2, '0')},${String(milissegundos).padStart(3, '0')}`;
  };

  const copiarSRT = async () => {
    if (srt) {
      await navigator.clipboard.writeText(srt);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  const baixarSRT = () => {
    if (!srt) return;
    
    try {
      const blob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'legendas.srt';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      
      // Cleanup após um pequeno delay
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
    } catch (error) {
      console.error('Erro ao baixar:', error);
      alert('Erro ao baixar o arquivo. Tente copiar o conteúdo.');
    }
  };

  React.useEffect(() => {
    gerarSRT();
  }, [texto, palavrasPorLegenda, duracaoPorLegenda]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Gerador de Legendas SRT
          </h1>
          <p className="text-gray-600">
            Cole seu texto e gere legendas automaticamente
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Painel de Entrada */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Texto Original
            </h2>
            
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Cole seu texto aqui..."
              className="w-full h-64 p-4 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none resize-none font-mono text-sm"
            />

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Palavras por legenda: {palavrasPorLegenda}
                </label>
                <input
                  type="range"
                  min="3"
                  max="10"
                  value={palavrasPorLegenda}
                  onChange={(e) => setPalavrasPorLegenda(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duração por legenda: {duracaoPorLegenda}s
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="0.5"
                  value={duracaoPorLegenda}
                  onChange={(e) => setDuracaoPorLegenda(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Painel de Saída */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Arquivo SRT
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={copiarSRT}
                  disabled={!srt}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {copiado ? <Check size={18} /> : <Copy size={18} />}
                  {copiado ? 'Copiado!' : 'Copiar'}
                </button>
                <button
                  onClick={baixarSRT}
                  disabled={!srt}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  <Download size={18} />
                  Baixar
                </button>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 h-96 overflow-y-auto border-2 border-gray-200">
              {srt ? (
                <pre className="text-sm font-mono text-gray-700 whitespace-pre-wrap">
                  {srt}
                </pre>
              ) : (
                <p className="text-gray-400 text-center mt-20">
                  Cole um texto para gerar as legendas SRT
                </p>
              )}
            </div>

            {srt && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  ✓ {srt.split('\n\n').length} legendas geradas
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
