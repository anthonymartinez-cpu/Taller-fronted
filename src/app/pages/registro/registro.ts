import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink],
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(AuthService);
  private router = inject(Router);

  protected nombre = signal('');
  protected email = signal('');
  protected password = signal('');
  protected error = signal('');
  protected cargando = signal(false);

  registrar() {
    this.error.set('');
    this.cargando.set(true);

    this.auth.registro({nombre: this.nombre(), email: this.email(), password: this.password() }).subscribe({
      next: () => {
        // Si el backend no devolvió token en el registro, inicia sesión automáticamente
        if (!this.auth.autenticado()) {
          this.auth.login(this.email(), this.password()).subscribe({
            next: () => {
              this.cargando.set(false);
              this.router.navigate(['/']);
            },
            error: () => {
              this.cargando.set(false);
              this.router.navigate(['/login']);
            },
          });
        } else {
          this.cargando.set(false);
          this.router.navigate(['/']);
        }
      },
      error: (e) => {
        this.cargando.set(false);
        const msg = e.error?.message;
        this.error.set(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'No se pudo registrar'));
      },
    });
  }
}