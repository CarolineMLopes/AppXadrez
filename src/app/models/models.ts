export interface Usuario {
  id?: number;
  nome: string;
  email: string;
  senha: string;
  nivel?: string;
  foto?: string;
  admin?: boolean;
  data_cadastro?: string;
}

export interface Partida {
  id?: number;
  usuario_id: number;
  adversario: string;
  resultado: 'vitoria' | 'derrota' | 'empate';
  abertura?: string;
  observacoes?: string;
  data: string;
  duracao?: string;
}

export interface Treino {
  id?: number;
  titulo: string;
  descricao: string;
  categoria: string;
  dificuldade: 'iniciante' | 'intermediario' | 'avancado';
  conteudo?: string;
  concluido?: boolean;
}
