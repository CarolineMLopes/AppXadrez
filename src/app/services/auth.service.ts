import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Usuario } from '../models/models';
import { DatabaseService } from './database.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _usuario = new BehaviorSubject<Usuario | null>(null);
  usuario$ = this._usuario.asObservable();

  constructor(private db: DatabaseService) {
    const salvo = localStorage.getItem('xadrez_sessao');
    if (salvo) {
      try { this._usuario.next(JSON.parse(salvo)); } catch { }
    }
  }

  get usuarioAtual(): Usuario | null {
    return this._usuario.value;
  }

  get estaLogado(): boolean {
    return !!this._usuario.value;
  }

  async login(email: string, senha: string): Promise<Usuario> {
    const u = await this.db.buscarUsuarioPorEmail(email);
    if (!u) throw new Error('E-mail não cadastrado.');
    if (u.senha !== senha) throw new Error('Senha incorreta.');
    this._usuario.next(u);
    localStorage.setItem('xadrez_sessao', JSON.stringify(u));
    return u;
  }

  async cadastrar(nome: string, email: string, senha: string): Promise<Usuario> {
    const existe = await this.db.buscarUsuarioPorEmail(email);
    if (existe) throw new Error('E-mail já cadastrado.');
    const id = await this.db.criarUsuario({ nome, email, senha, nivel: 'Iniciante' });
    const u = await this.db.buscarUsuarioPorId(id);
    this._usuario.next(u!);
    localStorage.setItem('xadrez_sessao', JSON.stringify(u));
    return u!;
  }

  async recuperarSenha(email: string): Promise<string> {
    const u = await this.db.buscarUsuarioPorEmail(email);
    if (!u) throw new Error('E-mail não encontrado.');
    // Em produção: enviar e-mail. Aqui exibimos a senha para demo.
    return u.senha;
  }

  async atualizarPerfil(dados: Partial<Usuario>): Promise<void> {
    if (!this._usuario.value) return;
    const atualizado = { ...this._usuario.value, ...dados };
    await this.db.atualizarUsuario(atualizado);
    this._usuario.next(atualizado);
    localStorage.setItem('xadrez_sessao', JSON.stringify(atualizado));
  }

  logout() {
    this._usuario.next(null);
    localStorage.removeItem('xadrez_sessao');
  }
}
