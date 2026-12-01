import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  CitasService,
  Cita,
  CitaDatos,
  EstadoCita
} from '../../core/services/citas';

import {
  VeterinariasService,
  Veterinaria
} from '../../core/services/veterinarias';

import {
  MascotasService,
  Mascota
} from '../../core/services/mascotas';

import {
  UsuariosService,
  Usuario
} from '../../core/services/usuarios';

@Component({
  selector: 'app-citas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './citas.html',
  styleUrl: './citas.scss'
})
export class Citas implements OnInit {

  private citasService = inject(CitasService);
  private veterinariasService = inject(VeterinariasService);
  private mascotasService = inject(MascotasService);
  private usuariosService = inject(UsuariosService);
  private cdr = inject(ChangeDetectorRef);

  veterinarias: Veterinaria[] = [];
  mascotas: Mascota[] = [];
  veterinarios: Usuario[] = [];
  usuarios: Usuario[] = [];
  citas: Cita[] = [];

  idVeterinariaSeleccionada: number | null = null;
  idCitaEditando: number | null = null;

  cargando = false;
  guardando = false;
  mostrarFormulario = false;

  error = '';
  errorFormulario = '';
  mensajeExito = '';

  estados: EstadoCita[] = [
    'PROGRAMADA',
    'CONFIRMADA',
    'ATENDIDA',
    'CANCELADA'
  ];

  datosCita: CitaDatos = this.formularioVacio();

  private formularioVacio(): CitaDatos {
    return {
      idMascota: 0,
      idVeterinario: 0,
      fechaHora: '',
      motivo: '',
      estado: 'PROGRAMADA'
    };
  }

  async ngOnInit(): Promise<void> {
    await this.cargarVeterinarias();
  }

  // Cargar veterinarias y usuarios
  async cargarVeterinarias(): Promise<void> {

    this.cargando = true;
    this.error = '';

    try {

      this.veterinarias =
        await this.veterinariasService.listar();

      this.usuarios =
        await this.usuariosService.listar();

      if (this.veterinarias.length > 0) {

        this.idVeterinariaSeleccionada =
          this.veterinarias[0].idVeterinaria;

        await this.cargarDatos();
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

  // Cargar citas, mascotas y veterinarios
  async cargarDatos(): Promise<void> {

    this.citas = [];
    this.mascotas = [];
    this.veterinarios = [];

    if (this.idVeterinariaSeleccionada === null) {
      return;
    }

    this.cargando = true;
    this.error = '';

    try {

      const idVeterinaria =
        Number(this.idVeterinariaSeleccionada);

      const [citas, mascotas] = await Promise.all([
        this.citasService.listar(idVeterinaria),
        this.mascotasService.listar(idVeterinaria)
      ]);

      this.citas = citas;
      this.mascotas = mascotas;

      this.veterinarios = this.usuarios.filter(
        usuario =>
          usuario.idVeterinaria === idVeterinaria &&
          usuario.codigoRol === 'VETERINARIO' &&
          usuario.activo === 1
      );

    } catch (error) {

      this.error = error instanceof Error
        ? error.message
        : 'No fue posible cargar las citas.';

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  // Cambiar veterinaria seleccionada
  async cambiarVeterinaria(): Promise<void> {

    this.cancelarFormulario();
    this.mensajeExito = '';

    await this.cargarDatos();
  }

  // Obtener nombre de la mascota
  obtenerNombreMascota(idMascota: number): string {

    const mascota = this.mascotas.find(
      item => item.idMascota === idMascota
    );

    return mascota?.nombre ?? `Mascota ${idMascota}`;
  }

  // Obtener nombre del médico veterinario
  obtenerNombreVeterinario(
    idVeterinario: number
  ): string {

    const veterinario = this.usuarios.find(
      item => item.idUsuario === idVeterinario
    );

    return veterinario?.nombre
      ?? `Veterinario ${idVeterinario}`;
  }

  // Abrir formulario de registro
  abrirFormulario(): void {

    if (this.idVeterinariaSeleccionada === null) {
      this.error = 'Selecciona una veterinaria.';
      return;
    }

    this.idCitaEditando = null;
    this.datosCita = this.formularioVacio();

    this.errorFormulario = '';
    this.mensajeExito = '';
    this.mostrarFormulario = true;
  }

  // Editar una cita existente
  editarCita(cita: Cita): void {

    this.idCitaEditando = cita.idCita;

    this.datosCita = {
      idMascota: cita.idMascota,
      idVeterinario: cita.idVeterinario,
      fechaHora: cita.fechaHora.substring(0, 16),
      motivo: cita.motivo ?? '',
      estado: cita.estado
    };

    this.errorFormulario = '';
    this.mensajeExito = '';
    this.mostrarFormulario = true;
  }

  // Cerrar formulario
  cancelarFormulario(): void {

    this.mostrarFormulario = false;
    this.idCitaEditando = null;
    this.errorFormulario = '';
  }

  // Registrar o actualizar cita
  async guardarCita(): Promise<void> {

    if (this.guardando || this.cargando) {
      return;
    }

    if (this.idVeterinariaSeleccionada === null) {
      this.errorFormulario =
        'Selecciona una veterinaria.';
      return;
    }

    if (!this.datosCita.idMascota) {
      this.errorFormulario =
        'Selecciona una mascota.';
      return;
    }

    if (!this.datosCita.idVeterinario) {
      this.errorFormulario =
        'Selecciona un médico veterinario.';
      return;
    }

    if (!this.datosCita.fechaHora) {
      this.errorFormulario =
        'Selecciona la fecha y hora.';
      return;
    }

    if (!this.mascotas.some(
      mascota =>
        mascota.idMascota === Number(this.datosCita.idMascota)
    )) {
      this.errorFormulario =
        'La mascota no pertenece a esta veterinaria.';
      return;
    }

    if (!this.veterinarios.some(
      veterinario =>
        veterinario.idUsuario === Number(this.datosCita.idVeterinario)
    )) {
      this.errorFormulario =
        'Selecciona un veterinario activo de esta clínica.';
      return;
    }

    this.guardando = true;
    this.errorFormulario = '';

    try {

      const idVeterinaria =
        Number(this.idVeterinariaSeleccionada);

      const datos: CitaDatos = {
        ...this.datosCita,
        idMascota: Number(this.datosCita.idMascota),
        idVeterinario: Number(this.datosCita.idVeterinario)
      };

      if (datos.fechaHora.length === 16) {
        datos.fechaHora += ':00';
      }

      if (this.idCitaEditando !== null) {

        await this.citasService.actualizar(
          idVeterinaria,
          this.idCitaEditando,
          datos
        );

        this.mensajeExito =
          'Cita actualizada correctamente.';

      } else {

        await this.citasService.crear(
          idVeterinaria,
          datos
        );

        this.mensajeExito =
          'Cita registrada correctamente.';
      }

      this.cancelarFormulario();
      await this.cargarDatos();

    } catch (error) {

      this.errorFormulario = error instanceof Error
        ? error.message
        : 'No fue posible guardar la cita.';

    } finally {

      this.guardando = false;
      this.cdr.detectChanges();
    }
  }

  // Cambiar estado de una cita
  async cambiarEstado(
    cita: Cita,
    estado: EstadoCita
  ): Promise<void> {

    if (
      this.idVeterinariaSeleccionada === null ||
      this.guardando ||
      this.cargando
    ) {
      return;
    }

    if (estado === 'CANCELADA') {

      const confirmar = window.confirm(
        '¿Estás seguro de cancelar esta cita?'
      );

      if (!confirmar) {
        return;
      }
    }

    this.guardando = true;
    this.error = '';
    this.mensajeExito = '';

    try {

      await this.citasService.cambiarEstado(
        Number(this.idVeterinariaSeleccionada),
        cita.idCita,
        estado
      );

      this.mensajeExito =
        'Estado de la cita actualizado correctamente.';

      await this.cargarDatos();

    } catch (error) {

      this.error = error instanceof Error
        ? error.message
        : 'No fue posible cambiar el estado.';

    } finally {

      this.guardando = false;
      this.cdr.detectChanges();
    }
  }
}