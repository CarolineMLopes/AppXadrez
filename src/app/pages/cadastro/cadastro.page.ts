import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

function senhasIguais(g: AbstractControl): ValidationErrors | null {
  const s = g.get('senha')?.value;
  const c = g.get('confirmarSenha')?.value;
  return s === c ? null : { senhasDiferentes: true };
}

@Component({
  selector: 'app-cadastro',
  templateUrl: './cadastro.page.html',
  styleUrls: ['./cadastro.page.scss'],
  standalone: true,
  imports: [IonicModule, ReactiveFormsModule, CommonModule]
})
export class CadastroPage {
  form: FormGroup;
  senhaVisivel = false;
  confirmarVisivel = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toast: ToastController,
    private loading: LoadingController
  ) {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmarSenha: ['', Validators.required]
    }, { validators: senhasIguais });
  }

  get nomeCtrl() { return this.form.get('nome')!; }
  get emailCtrl() { return this.form.get('email')!; }
  get senhaCtrl() { return this.form.get('senha')!; }
  get confirmarCtrl() { return this.form.get('confirmarSenha')!; }

  async cadastrar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const loader = await this.loading.create({ message: 'Criando conta...' });
    await loader.present();
    try {
      await this.auth.cadastrar(this.form.value.nome, this.form.value.email, this.form.value.senha);
      await loader.dismiss();
      const t = await this.toast.create({ message: 'Conta criada com sucesso!', duration: 2000, color: 'success', position: 'top' });
      await t.present();
      this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch (e: any) {
      await loader.dismiss();
      const t = await this.toast.create({ message: e.message, duration: 3000, color: 'danger', position: 'top' });
      await t.present();
    }
  }

  voltar() { this.router.navigateByUrl('/login'); }
}
