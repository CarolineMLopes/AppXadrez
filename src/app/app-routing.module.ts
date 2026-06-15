import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { authGuard, noAuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'splash', pathMatch: 'full' },
  { path: 'splash', loadComponent: () => import('./pages/splash/splash.page').then(m => m.SplashPage) },
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage), canActivate: [noAuthGuard] },
  { path: 'cadastro', loadComponent: () => import('./pages/cadastro/cadastro.page').then(m => m.CadastroPage), canActivate: [noAuthGuard] },
  { path: 'recuperar-senha', loadComponent: () => import('./pages/recuperar-senha/recuperar-senha.page').then(m => m.RecuperarSenhaPage) },
  { path: 'home', loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage), canActivate: [authGuard] },
  { path: 'treinos', loadComponent: () => import('./pages/treinos/treinos.page').then(m => m.TreinosPage), canActivate: [authGuard] },
  { path: 'partidas', loadComponent: () => import('./pages/partidas/partidas.page').then(m => m.PartidasPage), canActivate: [authGuard] },
  { path: 'perfil', loadComponent: () => import('./pages/perfil/perfil.page').then(m => m.PerfilPage), canActivate: [authGuard] },
  { path: '**', redirectTo: 'splash' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
