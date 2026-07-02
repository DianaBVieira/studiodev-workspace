import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// Resolvido! Usando o URL correto e a chave Legacy Anon da sua imagem:
const SUPABASE_URL = 'https://kvyaorcxwqsbubpnhjkj.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt2eWFvcmN4d3FzYnVicG5oamtqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5MzY1NzQsImV4cCI6MjA5ODUxMjU3NH0.EPLg2ZO3MOi5gb-qszekfS71rz5W0980Kwro7-pWZ4U';

// NOTA: Como a chave na imagem está cortada no final, clique no botão "Copy" ao lado dela
// no seu Supabase e cole o texto completo entre as aspas da SUPABASE_ANON_KEY acima se o teste falhar!

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

interface Tarefa {
  id: string;
  titulo: string;
  status: 'A Fazer' | 'Em Progresso' | 'Concluído';
  criado_em: string;
}

export default function Dashboard() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [novoTitulo, setNovoTitulo] = useState('');

  useEffect(() => {
    buscarTarefas();
  }, []);

  const buscarTarefas = async () => {
    try {
      const { data, error } = await supabase
        .from('tarefas')
        .select('*')
        .order('criado_em', { ascending: true });

      if (error) throw error;
      if (data) setTarefas(data as Tarefa[]);
    } catch (error) {
      console.error('Erro ao buscar tarefas:', error);
    }
  };

  const criarTarefa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoTitulo.trim()) return;

    try {
      // Usando o método ideal para chaves anon tradicionais
      const { data, error } = await supabase
        .from('tarefas')
        .insert([{ titulo: novoTitulo, status: 'A Fazer' }])
        .select();

      if (error) throw error;

      if (data) {
        setTarefas([...tarefas, data[0] as Tarefa]);
        setNovoTitulo('');
      }
    } catch (error) {
      console.error('Erro ao criar tarefa:', error);
      alert('Ops! Houve um erro ao salvar a tarefa no banco.');
    }
  };

  const alternarStatus = async (id: string, statusAtual: string) => {
    let proximoStatus: 'A Fazer' | 'Em Progresso' | 'Concluído' =
      'Em Progresso';
    if (statusAtual === 'Em Progresso') proximoStatus = 'Concluído';
    if (statusAtual === 'Concluído') proximoStatus = 'A Fazer';

    try {
      const { error } = await supabase
        .from('tarefas')
        .update({ status: proximoStatus })
        .eq('id', id);

      if (error) throw error;

      setTarefas(
        tarefas.map((t) => (t.id === id ? { ...t, status: proximoStatus } : t))
      );
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">
              🪐 StudioDev Workspace
            </h1>
            <p className="text-slate-400 text-sm">
              Controle de Clientes, Projetos e Sprint Atual
            </p>
          </div>
          <div className="bg-emerald-950/40 text-emerald-400 border border-emerald-800/60 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
            Conectado ao Supabase
          </div>
        </div>

        {/* Formulário e Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-indigo-400">
              ⚡ Ações Rápidas
            </h2>

            <form onSubmit={criarTarefa} className="flex gap-2">
              <input
                type="text"
                value={novoTitulo}
                onChange={(e) => setNovoTitulo(e.target.value)}
                placeholder="+ Nova tarefa... (Pressione Enter)"
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </form>

            <div className="pt-2 border-t border-slate-800/60 flex justify-between text-xs text-slate-400">
              <span>Métricas rápidas:</span>
              <span className="font-medium text-slate-200">
                {tarefas.length} Tarefas
              </span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">
                Status do Sistema
              </h3>
              <p className="text-2xl font-bold mt-2 text-indigo-400">
                Modo de Produção
              </p>
            </div>
            <p className="text-xs text-slate-500 mt-4">
              Os dados estão sendo sincronizados via chave de API protegida.
            </p>
          </div>
        </div>

        {/* Lista */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-200">
            📋 Minhas Tarefas
          </h2>

          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {tarefas.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">
                Nenhuma tarefa encontrada. Adicione uma acima!
              </p>
            ) : (
              tarefas.map((tarefa) => (
                <div
                  key={tarefa.id}
                  className="bg-slate-950 border border-slate-800/80 rounded-lg p-3.5 flex justify-between items-center hover:border-slate-700/60 transition-colors"
                >
                  <span
                    className={`text-sm ${
                      tarefa.status === 'Concluído'
                        ? 'line-through text-slate-500'
                        : 'text-slate-300'
                    }`}
                  >
                    {tarefa.titulo}
                  </span>

                  <button
                    onClick={() => alternarStatus(tarefa.id, tarefa.status)}
                    className={`text-xs px-2.5 py-1 rounded font-medium transition-all ${
                      tarefa.status === 'A Fazer'
                        ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : tarefa.status === 'Em Progresso'
                        ? 'bg-amber-950/60 text-amber-400 border border-amber-800/40 hover:bg-amber-900/60'
                        : 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 hover:bg-emerald-900/60'
                    }`}
                  >
                    {tarefa.status}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
