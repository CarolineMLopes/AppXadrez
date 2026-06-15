import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { DatabaseService } from '../../services/database.service';
import { Usuario } from '../../models/models';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class HomePage implements OnInit {
  usuario: Usuario | null = null;
  stats = { vitorias: 0, derrotas: 0, empates: 0, total: 0 };
  winRate = 0;
  nivel = 'Iniciante';

  menus = [
    { titulo: 'Treinos', subtitulo: 'Aberturas e táticas', icone: '♟', rota: '/treinos', cor: '#4A90D9' },
    { titulo: 'Partidas', subtitulo: 'Registre seus jogos', icone: '⚔', rota: '/partidas', cor: '#2ECC71' },
    { titulo: 'Perfil', subtitulo: 'Seus dados', icone: '👤', rota: '/perfil', cor: '#9B59B6' },
  ];

  constructor(
    private auth: AuthService,
    private db: DatabaseService,
    private router: Router,
    private alertCtrl: AlertController
  ) {}

  async ngOnInit() {
    this.usuario = this.auth.usuarioAtual;
    if (this.usuario?.id) {
      this.stats = await this.db.estatisticasUsuario(this.usuario.id);
      this.winRate = this.stats.total > 0
        ? Math.round((this.stats.vitorias / this.stats.total) * 100) : 0;
      this.calcularNivel();
    }
  }

  ionViewWillEnter() { this.ngOnInit(); }

  calcularNivel() {
    if (this.usuario?.nivel) {
      this.nivel = this.usuario.nivel;
      return;
    }
    if (this.stats.total >= 50) this.nivel = 'Avançado';
    else if (this.stats.total >= 20) this.nivel = 'Intermediário';
    else this.nivel = 'Iniciante';
  }

  navegar(rota: string) { this.router.navigateByUrl(rota); }

  async confirmarLogout() {
    const a = await this.alertCtrl.create({
      header: 'Sair',
      message: 'Deseja sair da sua conta?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Sair', role: 'destructive', handler: () => { this.auth.logout(); this.router.navigateByUrl('/login', { replaceUrl: true }); } }
      ]
    });
    await a.present();
  }
}
