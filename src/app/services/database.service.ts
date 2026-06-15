import { Injectable } from '@angular/core';
import { Partida, Treino, Usuario } from '../models/models';

// Usa localStorage para persistência em browser (compatível com ionic serve)
// Em device nativo, substitua por @capacitor-community/sqlite

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private db: { [table: string]: any[] } = {};

  constructor() {
    this.initDb();
  }

  private initDb() {
    this.db['usuarios'] = this.load('usuarios');
    this.db['partidas'] = this.load('partidas');
    this.db['treinos'] = this.load('treinos');

    if (this.db['treinos'].length === 0) {
      this.seedTreinos();
    }
    this.seedAdmin();
  }

  private load(table: string): any[] {
    try {
      return JSON.parse(localStorage.getItem('xadrez_' + table) || '[]');
    } catch {
      return [];
    }
  }

  private save(table: string) {
    localStorage.setItem('xadrez_' + table, JSON.stringify(this.db[table]));
  }

  private nextId(table: string): number {
    const rows: any[] = this.db[table];
    return rows.length > 0 ? Math.max(...rows.map((r: any) => r.id || 0)) + 1 : 1;
  }

  // ── USUÁRIOS ──────────────────────────────────────────────
  async criarUsuario(u: Usuario): Promise<number> {
    const id = this.nextId('usuarios');
    this.db['usuarios'].push({ ...u, id, data_cadastro: new Date().toISOString() });
    this.save('usuarios');
    return id;
  }

  async buscarUsuarioPorEmail(email: string): Promise<Usuario | null> {
    return this.db['usuarios'].find((u: any) => u.email === email) || null;
  }

  async buscarUsuarioPorId(id: number): Promise<Usuario | null> {
    return this.db['usuarios'].find((u: any) => u.id === id) || null;
  }

  async atualizarUsuario(u: Usuario): Promise<void> {
    const idx = this.db['usuarios'].findIndex((x: any) => x.id === u.id);
    if (idx !== -1) {
      this.db['usuarios'][idx] = { ...this.db['usuarios'][idx], ...u };
      this.save('usuarios');
    }
  }

  async listarUsuarios(): Promise<Usuario[]> {
    return [...this.db['usuarios']];
  }

  async removerUsuario(id: number): Promise<void> {
    this.db['usuarios'] = this.db['usuarios'].filter((u: any) => u.id !== id);
    this.save('usuarios');
  }

  // ── PARTIDAS ──────────────────────────────────────────────
  async criarPartida(p: Partida): Promise<number> {
    const id = this.nextId('partidas');
    this.db['partidas'].push({ ...p, id });
    this.save('partidas');
    return id;
  }

  async listarPartidasUsuario(usuario_id: number): Promise<Partida[]> {
    return this.db['partidas']
      .filter((p: any) => p.usuario_id === usuario_id)
      .sort((a: any, b: any) => new Date(b.data).getTime() - new Date(a.data).getTime());
  }

  async buscarPartida(id: number): Promise<Partida | null> {
    return this.db['partidas'].find((p: any) => p.id === id) || null;
  }

  async atualizarPartida(p: Partida): Promise<void> {
    const idx = this.db['partidas'].findIndex((x: any) => x.id === p.id);
    if (idx !== -1) {
      this.db['partidas'][idx] = { ...this.db['partidas'][idx], ...p };
      this.save('partidas');
    }
  }

  async removerPartida(id: number): Promise<void> {
    this.db['partidas'] = this.db['partidas'].filter((p: any) => p.id !== id);
    this.save('partidas');
  }

  async estatisticasUsuario(usuario_id: number): Promise<{ vitorias: number; derrotas: number; empates: number; total: number }> {
    const partidas = await this.listarPartidasUsuario(usuario_id);
    return {
      vitorias: partidas.filter(p => p.resultado === 'vitoria').length,
      derrotas: partidas.filter(p => p.resultado === 'derrota').length,
      empates: partidas.filter(p => p.resultado === 'empate').length,
      total: partidas.length
    };
  }

  // ── TREINOS ──────────────────────────────────────────────
  async listarTreinos(): Promise<Treino[]> {
    return [...this.db['treinos']];
  }

  async buscarTreino(id: number): Promise<Treino | null> {
    return this.db['treinos'].find((t: any) => t.id === id) || null;
  }

  async criarTreino(t: Treino): Promise<number> {
    const id = this.nextId('treinos');
    this.db['treinos'].push({ ...t, id });
    this.save('treinos');
    return id;
  }

  async atualizarTreino(t: Treino): Promise<void> {
    const idx = this.db['treinos'].findIndex((x: any) => x.id === t.id);
    if (idx !== -1) {
      this.db['treinos'][idx] = { ...this.db['treinos'][idx], ...t };
      this.save('treinos');
    }
  }

  async removerTreino(id: number): Promise<void> {
    this.db['treinos'] = this.db['treinos'].filter((t: any) => t.id !== id);
    this.save('treinos');
  }

  private seedTreinos() {
    const treinos: Treino[] = [
      { id: 1, titulo: 'Abertura Italiana', descricao: 'Aprenda uma das aberturas mais clássicas do xadrez.', categoria: 'Aberturas', dificuldade: 'iniciante', conteudo: '1.e4 e5 2.Cf3 Cc6 3.Bc4 — O bispo mira o ponto f7, fraqueza natural do rei adversário. Desenvolva peças, controle o centro e prepare o roque.' },
      { id: 2, titulo: 'Defesa Siciliana', descricao: 'A abertura mais popular do xadrez moderno.', categoria: 'Aberturas', dificuldade: 'intermediario', conteudo: '1.e4 c5 — As pretas criam tensão assimétrica. Jogo combativo e desequilibrado que favorece o contra-ataque.' },
      { id: 3, titulo: 'Garfo com Cavalo', descricao: 'Ataque simultâneo a duas peças adversárias.', categoria: 'Táticas', dificuldade: 'iniciante', conteudo: 'O cavalo ataca duas peças ao mesmo tempo. O adversário só pode salvar uma. Procure casas centrais (e5, d5) onde o cavalo seja intocável.' },
      { id: 4, titulo: 'Cravada', descricao: 'Imobilize uma peça adversária de valor menor.', categoria: 'Táticas', dificuldade: 'intermediario', conteudo: 'Uma peça fica "pregada" pois mover-se exporia outra de maior valor (ou o rei). Bispos e torres são mestres nessa tática.' },
      { id: 5, titulo: 'Rei + Torre vs Rei', descricao: 'Aprenda o final mais fundamental do xadrez.', categoria: 'Finais', dificuldade: 'iniciante', conteudo: 'Use a regra do retângulo: afaste o rei adversário para a borda com a torre, depois aproxime seu rei para dar xeque-mate.' },
      { id: 6, titulo: 'Controle do Centro', descricao: 'Por que as casas e4, d4, e5, d5 são tão importantes?', categoria: 'Estratégia', dificuldade: 'iniciante', conteudo: 'Peças no centro controlam mais casas. Ocupe ou ataque o centro com peões e peças. Evite peões dobrados e isolados.' },
      { id: 7, titulo: 'Ataque Duplo', descricao: 'Ameace duas coisas ao mesmo tempo.', categoria: 'Táticas', dificuldade: 'intermediario', conteudo: 'Crie duas ameaças simultâneas: cheque + captura, xeque duplo, ou duas capturas. O adversário só pode responder a uma.' },
      { id: 8, titulo: 'Abertura Espanhola', descricao: 'A Ruy Lopez, base do xadrez posicional.', categoria: 'Aberturas', dificuldade: 'avancado', conteudo: '1.e4 e5 2.Cf3 Cc6 3.Bb5 — Pressão indireta sobre o centro. Jogo longo e estratégico. Variantes: Berlinesa, Chigorin, Zaitsev.' },
    ];
    this.db['treinos'] = treinos;
    this.save('treinos');
  }

  private seedAdmin() {
    const jaExiste = this.db['usuarios'].find((u: any) => u.email === 'admin@xadrezpro.com');
    if (jaExiste) return;
    const id = this.nextId('usuarios');
    this.db['usuarios'].push({
      id,
      nome: 'Administrador',
      email: 'admin@xadrezpro.com',
      senha: 'admin123',
      nivel: 'Avançado',
      admin: true,
      data_cadastro: new Date().toISOString()
    });
    this.save('usuarios');
  }
}
