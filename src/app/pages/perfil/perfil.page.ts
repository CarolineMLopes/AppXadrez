import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { DatabaseService } from '../../services/database.service';
import { Usuario } from '../../models/models';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class PerfilPage implements OnInit {
  usuario: Usuario | null = null;
  form: FormGroup;
  stats = { vitorias: 0, derrotas: 0, empates: 0, total: 0 };
  editando = false;
  senhaVisivel = false;

  // Aba admin: todos os usuários
  abaAtiva: 'perfil' | 'usuarios' | 'dados' = 'perfil';
  todosUsuarios: Usuario[] = [];

  constructor(
    private auth: AuthService,
    private db: DatabaseService,
    private fb: FormBuilder,
    private toast: ToastController,
    private alertCtrl: AlertController,
    private router: Router
  ) {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      nivel: [''],
      senha: ['', [Validators.minLength(6)]]
    });
  }

  async ngOnInit() {
    this.usuario = this.auth.usuarioAtual;
    if (this.usuario?.id) {
      this.stats = await this.db.estatisticasUsuario(this.usuario.id);
    }
    this.form.patchValue({ nome: this.usuario?.nome, email: this.usuario?.email, nivel: this.usuario?.nivel });
    await this.carregarUsuarios();
  }

  async ionViewWillEnter() { await this.ngOnInit(); }

  async carregarUsuarios() {
    this.todosUsuarios = await this.db.listarUsuarios();
  }

  get winRate() {
    return this.stats.total > 0 ? Math.round((this.stats.vitorias / this.stats.total) * 100) : 0;
  }

  async salvar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const dados: Partial<Usuario> = { nome: this.form.value.nome, email: this.form.value.email, nivel: this.form.value.nivel };
    if (this.form.value.senha) dados['senha'] = this.form.value.senha;
    await this.auth.atualizarPerfil(dados);
    this.usuario = this.auth.usuarioAtual;
    this.editando = false;
    const t = await this.toast.create({ message: 'Perfil atualizado!', duration: 2000, color: 'success', position: 'top' });
    await t.present();
  }

  cancelarEdicao() {
    this.form.patchValue({ nome: this.usuario?.nome, email: this.usuario?.email, nivel: this.usuario?.nivel, senha: '' });
    this.editando = false;
  }

  async excluirUsuario(u: Usuario) {
    if (u.id === this.usuario?.id) {
      const t = await this.toast.create({ message: 'Não é possível excluir o próprio usuário logado.', duration: 3000, color: 'warning', position: 'top' });
      await t.present(); return;
    }
    const a = await this.alertCtrl.create({
      header: 'Excluir Usuário',
      message: `Remover ${u.nome}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Excluir', role: 'destructive', handler: async () => { await this.db.removerUsuario(u.id!); await this.carregarUsuarios(); } }
      ]
    });
    await a.present();
  }

  async confirmarLogout() {
    const a = await this.alertCtrl.create({
      header: 'Sair', message: 'Deseja sair da conta?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Sair', role: 'destructive', handler: () => { this.auth.logout(); this.router.navigateByUrl('/login', { replaceUrl: true }); } }
      ]
    });
    await a.present();
  }
}
