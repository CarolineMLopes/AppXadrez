import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../services/database.service';
import { Treino } from '../../models/models';

@Component({
  selector: 'app-treinos',
  templateUrl: './treinos.page.html',
  styleUrls: ['./treinos.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class TreinosPage implements OnInit {
  treinos: Treino[] = [];
  treinosFiltrados: Treino[] = [];
  categorias = ['Todos', 'Aberturas', 'Táticas', 'Finais', 'Estratégia'];
  categoriaAtiva = 'Todos';
  busca = '';
  treinoDetalhado: Treino | null = null;

  constructor(
    private db: DatabaseService,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  async ngOnInit() { await this.carregar(); }
  async ionViewWillEnter() { await this.carregar(); }

  async carregar() {
    this.treinos = await this.db.listarTreinos();
    this.filtrar();
  }

  filtrar() {
    this.treinosFiltrados = this.treinos.filter(t => {
      const porCategoria = this.categoriaAtiva === 'Todos' || t.categoria === this.categoriaAtiva;
      const porBusca = !this.busca || t.titulo.toLowerCase().includes(this.busca.toLowerCase());
      return porCategoria && porBusca;
    });
  }

  verDetalhes(t: Treino) { this.treinoDetalhado = t; }
  fecharDetalhes() { this.treinoDetalhado = null; }

  async marcarConcluido(t: Treino) {
    await this.db.atualizarTreino({ ...t, concluido: !t.concluido });
    await this.carregar();
    const msg = !t.concluido ? 'Treino marcado como concluído!' : 'Treino reaberto.';
    const toast = await this.toastCtrl.create({ message: msg, duration: 2000, color: 'success', position: 'top' });
    await toast.present();
  }

  async novoTreino() {
    const alert = await this.alertCtrl.create({
      header: 'Novo Treino',
      inputs: [
        { name: 'titulo', type: 'text', placeholder: 'Título do treino' },
        { name: 'categoria', type: 'text', placeholder: 'Categoria (ex: Táticas)' },
        { name: 'descricao', type: 'textarea', placeholder: 'Descrição' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            if (!data.titulo) return false;
            await this.db.criarTreino({ titulo: data.titulo, categoria: data.categoria || 'Geral', descricao: data.descricao || '', dificuldade: 'iniciante' });
            await this.carregar();
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async editarTreino(t: Treino) {
    const alert = await this.alertCtrl.create({
      header: 'Editar Treino',
      inputs: [
        { name: 'titulo', type: 'text', value: t.titulo, placeholder: 'Título' },
        { name: 'descricao', type: 'textarea', value: t.descricao, placeholder: 'Descrição' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            if (!data.titulo) return false;
            await this.db.atualizarTreino({ ...t, titulo: data.titulo, descricao: data.descricao });
            await this.carregar();
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async excluirTreino(t: Treino) {
    const alert = await this.alertCtrl.create({
      header: 'Remover Treino',
      message: `Remover "${t.titulo}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Remover', role: 'destructive', handler: async () => { await this.db.removerTreino(t.id!); await this.carregar(); } }
      ]
    });
    await alert.present();
  }

  getDificuldadeCor(d: string) {
    return d === 'iniciante' ? '#2ECC71' : d === 'intermediario' ? '#F39C12' : '#E74C3C';
  }
}
