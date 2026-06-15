import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, ReactiveFormsModule, CommonModule]
})
export class LoginPage {
  form: FormGroup;
  senhaVisivel = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toast: ToastController,
    private loading: LoadingController
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get emailCtrl() { return this.form.get('email')!; }
  get senhaCtrl() { return this.form.get('senha')!; }

  async entrar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const loader = await this.loading.create({ message: 'Entrando...' });
    await loader.present();
    try {
      await this.auth.login(this.form.value.email, this.form.value.senha);
      await loader.dismiss();
      this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch (e: any) {
      await loader.dismiss();
      const t = await this.toast.create({ message: e.message, duration: 3000, color: 'danger', position: 'top' });
      await t.present();
    }
  }

  irCadastro() { this.router.navigateByUrl('/cadastro'); }
  irRecuperar() { this.router.navigateByUrl('/recuperar-senha'); }
}
