import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  MascotasService,
  Mascota,
  MascotaDatos
} from '../../core/services/mascotas';

import {
  TutoresService,
  Tutor
} from '../../core/services/tutores';

import {
  VeterinariasService,
  Veterinaria
} from '../../core/services/veterinarias';

@Component({
  selector: 'app-mascotas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mascotas.html',
  styleUrl: './mascotas.scss'
})
export class Mascotas implements OnInit {

  private mascotasService = inject(MascotasService);
  private tutoresService = inject(TutoresService);
  private veterinariasService = inject(VeterinariasService);
  private cdr = inject(ChangeDetectorRef);

  veterinarias: Veterinaria[] = [];
  tutores: Tutor[] = [];
  mascotas: Mascota[] = [];

  idVeterinariaSeleccionada: number | null = null;
  idMascotaEditando: number | null = null;

  cargando = false;
  guardando = false;
  mostrarFormulario = false;

  error = '';
  errorFormulario = '';
  mensajeExito = '';

  opcionesSexo = [
    'MACHO',
    'HEMBRA',
    'DESCONOCIDO'
  ];

  datosMascota: MascotaDatos = this.formularioVacio();

  private formularioVacio(): MascotaDatos {
    return {
      idTutor: 0,
      nombre: '',
      especie: '',
      raza: '',
      sexo: 'DESCONOCIDO',
      fechaNacimiento: null,
      observaciones: ''
    };
  }

  async ngOnInit(): Promise<void> {
    await this.cargarVeterinarias();
  }

  async cargarVeterinarias(): Promise<void> {
    this.cargando = true;
    this.error = '';

    try {
      this.veterinarias =
        await this.veterinariasService.listar();

      if (this.veterinarias.length > 0) {
        this.idVeterinariaSeleccionada =
          this.veterinarias[0].idVeterinaria;

        await this.cargarDatosVeterinaria();
      }

    } catch (error) {
      this.error = error instanceof Error
        ? error.message
        : 'No fue posible cargar las veterinarias.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  async cargarDatosVeterinaria(): Promise<void> {

    this.mascotas = [];
    this.tutores = [];

    if (this.idVeterinariaSeleccionada === null) {
      return;
    }

    this.cargando = true;
    this.error = '';

    try {
      const idVeterinaria =
        Number(this.idVeterinariaSeleccionada);

      const [mascotas, tutores] = await Promise.all([
        this.mascotasService.listar(idVeterinaria),
        this.tutoresService.listar(idVeterinaria)
      ]);

      if (
        Number(this.idVeterinariaSeleccionada) === idVeterinaria
      ) {
        this.mascotas = mascotas;
        this.tutores = tutores;
      }

    } catch (error) {
      this.error = error instanceof Error
        ? error.message
        : 'No fue posible cargar los datos.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  async cambiarVeterinaria(): Promise<void> {
    this.cancelarFormulario();
    this.mensajeExito = '';

    await this.cargarDatosVeterinaria();
  }

  obtenerNombreTutor(idTutor: number): string {

    const tutor = this.tutores.find(
      t => t.idTutor === idTutor
    );

    return tutor
      ? tutor.nombre
      : 'Tutor no encontrado';
  }

  abrirFormulario(): void {

    if (this.idVeterinariaSeleccionada === null) {
      this.error = 'Selecciona una veterinaria.';
      return;
    }

    if (this.tutores.length === 0) {
      this.error =
        'Debes registrar un tutor antes de crear una mascota.';
      return;
    }

    this.idMascotaEditando = null;
    this.datosMascota = this.formularioVacio();
    this.error = '';
    this.errorFormulario = '';
    this.mensajeExito = '';
    this.mostrarFormulario = true;
  }

  editarMascota(mascota: Mascota): void {

    this.idMascotaEditando = mascota.idMascota;

    this.datosMascota = {
      idTutor: mascota.idTutor,
      nombre: mascota.nombre,
      especie: mascota.especie,
      raza: mascota.raza ?? '',
      sexo: mascota.sexo ?? 'DESCONOCIDO',
      fechaNacimiento: mascota.fechaNacimiento
        ? mascota.fechaNacimiento.substring(0, 10)
        : null,
      observaciones: mascota.observaciones ?? ''
    };

    this.errorFormulario = '';
    this.mensajeExito = '';
    this.mostrarFormulario = true;
  }

  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.idMascotaEditando = null;
    this.errorFormulario = '';
  }

  async guardarMascota(): Promise<void> {

    if (this.guardando || this.cargando) {
      return;
    }

    if (this.idVeterinariaSeleccionada === null) {
      this.errorFormulario = 'Selecciona una veterinaria.';
      return;
    }

    if (!this.datosMascota.nombre.trim()) {
      this.errorFormulario = 'El nombre es obligatorio.';
      return;
    }

    if (!this.datosMascota.especie.trim()) {
      this.errorFormulario = 'La especie es obligatoria.';
      return;
    }

    const idTutor = Number(this.datosMascota.idTutor);

    if (!this.tutores.some(t => t.idTutor === idTutor)) {
      this.errorFormulario = 'Selecciona un tutor válido.';
      return;
    }

    if (!this.opcionesSexo.includes(this.datosMascota.sexo)) {
      this.errorFormulario = 'Selecciona un sexo válido.';
      return;
    }

    this.guardando = true;
    this.errorFormulario = '';

    try {
      const idVeterinaria =
        Number(this.idVeterinariaSeleccionada);

      const datos: MascotaDatos = {
        ...this.datosMascota,
        idTutor: idTutor,
        nombre: this.datosMascota.nombre.trim(),
        especie: this.datosMascota.especie.trim(),
        fechaNacimiento:
          this.datosMascota.fechaNacimiento || null
      };

      if (this.idMascotaEditando !== null) {

        await this.mascotasService.actualizar(
          idVeterinaria,
          this.idMascotaEditando,
          datos
        );

        this.mensajeExito =
          'Mascota actualizada correctamente.';

      } else {

        await this.mascotasService.crear(
          idVeterinaria,
          datos
        );

        this.mensajeExito =
          'Mascota registrada correctamente.';
      }

      this.cancelarFormulario();
      await this.cargarDatosVeterinaria();

    } catch (error) {
      this.errorFormulario = error instanceof Error
        ? error.message
        : 'No fue posible guardar la mascota.';
    } finally {
      this.guardando = false;
      this.cdr.detectChanges();
    }
  }
}