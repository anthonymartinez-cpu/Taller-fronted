import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Foto } from '../../models/foto';
import { AuthService } from '../../services/auth-service';
import { FotosService } from '../../services/fotos-service';

@Component({
  selector: 'app-galeria',
  imports: [FormsModule],
  templateUrl: './galeria.html',
})
export class Galeria implements OnInit {
  private fotosService = inject(FotosService);
  protected auth = inject(AuthService);

  protected fotos = signal<Foto[]>([]);
  protected total = signal(0);
  protected cargando = signal(true);
  protected busqueda = signal('');
  protected paginaActual = signal(1);
  protected limite = signal(12);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.fotosService
      .listar({
        q: this.busqueda(),
        page: this.paginaActual(),
        limit: this.limite(),
      })
      .subscribe((pagina) => {
        this.fotos.set(pagina.data);
        this.total.set(pagina.total);
        this.cargando.set(false);
      });
  }

  buscar() {
    this.paginaActual.set(1);
    this.cargar();
  }

  cambiarPagina(nuevaPagina: number) {
    if (nuevaPagina < 1) return;
    this.paginaActual.set(nuevaPagina);
    this.cargar();
  }

  cambiarCalificacion(foto: Foto, valor: string) {
    const nuevaNota = Number(valor);
    if (Number.isNaN(nuevaNota)) return;

    this.fotosService.actualizarCalificacion(foto.id, nuevaNota).subscribe({
      next: (actualizada) =>
        this.fotos.update((lista) =>
          lista.map((f) =>
            f.id === foto.id
              ? { ...f, calificacion: actualizada?.calificacion ?? nuevaNota }
              : f
          )
        ),
      error: (e) =>
        alert(e.status === 403 ? 'Solo un admin puede editar' : 'Error al actualizar'),
    });
  }

  eliminar(foto: Foto) {
    this.fotosService.eliminar(foto.id).subscribe({
      next: () =>
        this.fotos.update((lista) => lista.filter((f) => f.id !== foto.id)),
      error: (e) =>
        alert(e.status === 403 ? 'Solo un admin puede eliminar' : 'Error'),
    });
  }
}