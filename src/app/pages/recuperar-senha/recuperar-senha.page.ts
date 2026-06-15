import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, AlertController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-recuperar-senha',
  templateUrl: './recuperar-senha.page.html',
  styleUrls: ['./recuperar-senha.page.scss'],
  standalone: true,
  imports: [IonicModule, ReactiveFormsModule, CommonModule]
})
export class RecuperarSenhaPage {
  form: FormGroup;
  enviado = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private alert: AlertController,
    private loading: LoadingController
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get emailCtrl() { return this.form.get('email')!; }

  async recuperar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const loader = await this.loading.create({ message: 'Verificando...' });
    await loader.present();
    try {
      const senha = await this.auth.recuperarSenha(this.form.value.email);
      await loader.dismiss();
      const a = await this.alert.create({
        header: 'Senha Encontrada',
        message: `Sua senha é: <strong>${senha}</strong><br><br>Em um app real, enviaríamos um link de redefinição por e-mail.`,
        buttons: [{ text: 'Fazer Login', handler: () => this.router.navigateByUrl('/login') }]
      });
      await a.present();
    } catch (e: any) {
      await loader.dismiss();
      const a = await this.alert.create({
        header: 'E-mail não encontrado',
        message: e.message,
        buttons: ['OK']
      });
      await a.present();
    }
  }

  voltar() { this.router.navigateByUrl('/login'); }
}
