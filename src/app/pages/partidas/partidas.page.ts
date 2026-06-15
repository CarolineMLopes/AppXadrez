import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, AlertController, ToastController, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../services/database.service';
import { AuthService } from '../../services/auth.service';
import { Partida } from '../../models/models';

@Component({
  selector: 'app-partidas',
  templateUrl: './partidas.page.html',
  styleUrls: ['./partidas.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule, FormsModule]
})
export class PartidasPage implements OnInit {
  partidas: Partida[] = [];
  stats = { vitorias: 0, derrotas: 0, empates: 0, total: 0 };
  mostrarForm = false;
  editando: Partida | null = null;
  form: FormGroup;
  filtroResultado = 'todos';

  constructor(
    private db: DatabaseService,
    private auth: AuthService,
    private fb: FormBuilder,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {
    this.form = this.fb.group({
      adversario: ['', [Validators.required, Validators.minLength(2)]],
      resultado: ['vitoria', Validators.required],
      abertura: [''],
      observacoes: [''],
      data: [new Date().toISOString().substring(0, 10), Validators.required],
      duracao: ['']
    });
  }

  async ngOnInit() { await this.carregar(); }
  async ionViewWillEnter() { await this.carregar(); }

  async carregar() {
    const uid = this.auth.usuarioAtual?.id!;
    this.partidas = await this.db.listarPartidasUsuario(uid);
    this.stats = await this.db.estatisticasUsuario(uid);
  }

  get partidasFiltradas() {
    if (this.filtroResultado === 'todos') return this.partidas;
    return this.partidas.filter(p => p.resultado === this.filtroResultado);
  }

  abrirFormNovo() {
    this.editando = null;
    this.form.reset({ resultado: 'vitoria', data: new Date().toISOString().substring(0, 10) });
    this.mostrarForm = true;
  }

  abrirFormEditar(p: Partida) {
    this.editando = p;
    this.form.patchValue({ ...p });
    this.mostrarForm = true;
  }

  fecharForm() { this.mostrarForm = false; this.editando = null; }

  async salvar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const uid = this.auth.usuarioAtual?.id!;
    const dados = { ...this.form.value, usuario_id: uid };
    if (this.editando) {
      await this.db.atualizarPartida({ ...this.editando, ...dados });
    } else {
      await this.db.criarPartida(dados);
    }
    await this.carregar();
    this.fecharForm();
    const t = await this.toastCtrl.create({ message: this.editando ? 'Partida atualizada!' : 'Partida registrada!', duration: 2000, color: 'success', position: 'top' });
    await t.present();
  }

  async excluir(p: Partida) {
    const a = await this.alertCtrl.create({
      header: 'Excluir Partida',
      message: `Remover partida contra ${p.adversario}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Excluir', role: 'destructive', handler: async () => { await this.db.removerPartida(p.id!); await this.carregar(); } }
      ]
    });
    await a.present();
  }

  getResultadoIcon(r: string) {
    return r === 'vitoria' ? 'trophy-outline' : r === 'derrota' ? 'close-circle-outline' : 'remove-circle-outline';
  }
  getResultadoCor(r: string) {
    return r === 'vitoria' ? 'success' : r === 'derrota' ? 'danger' : 'warning';
  }
  getResultadoLabel(r: string) {
    return r === 'vitoria' ? 'Vitória' : r === 'derrota' ? 'Derrota' : 'Empate';
  }
  formatarData(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('pt-BR');
  }
}
