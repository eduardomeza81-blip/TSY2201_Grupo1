
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  HistorialesService,
  HistorialClinico,
  HistorialDatos,
  ArchivoClinico
} from '../../core/services/historiales';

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
  selector: 'app-historiales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './historiales.html',
  styleUrl: './historiales.scss'
})
export class Historiales implements OnInit {

  private historialesService = inject(HistorialesService);
  private veterinariasService = inject(VeterinariasService);
  private mascotasService = inject(MascotasService);
  private usuariosService = inject(UsuariosService);
  private cdr = inject(ChangeDetectorRef);

  veterinarias: Veterinaria[] = [];
  mascotas: Mascota[] = [];
  veterinarios: Usuario[] = [];
  usuarios: Usuario[] = [];
  historiales: HistorialClinico[] = [];

  idVeterinariaSeleccionada: number | null = null;
  idMascotaSeleccionada: number | null = null;
  idHistorialEditando: number | null = null;

  cargando = false;
  guardando = false;
  mostrarFormulario = false;

  error = '';
  errorFormulario = '';
  mensajeExito = '';

  // Administración de archivos clínicos
  archivos: ArchivoClinico[] = [];

  historialSeleccionado: HistorialClinico | null = null;
  archivoSeleccionado: File | null = null;

  mostrarArchivos = false;
  cargandoArchivos = false;
  subiendoArchivo = false;
  descargandoArchivo = false;

  errorArchivos = '';
  mensajeArchivos = '';

  // Control de cambios de historial durante operaciones
  private versionArchivos = 0;

  datosHistorial: HistorialDatos = this.formularioVacio();

  private formularioVacio(): HistorialDatos {

    return {
      idMascota: 0,
      idVeterinario: 0,
      fechaAtencion: '',
      diagnostico: '',
      tratamiento: '',
      observaciones: ''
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

  // Cargar historiales, mascotas y veterinarios
  async cargarDatos(): Promise<void> {

    this.historiales = [];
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

      const [historiales, mascotas] = await Promise.all([
        this.historialesService.listar(idVeterinaria),
        this.mascotasService.listar(idVeterinaria)
      ]);

      this.historiales = historiales;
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
        : 'No fue posible cargar los historiales clínicos.';

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  // Cambiar veterinaria seleccionada
  async cambiarVeterinaria(): Promise<void> {

    this.cancelarFormulario();
    this.cerrarArchivos();

    this.idMascotaSeleccionada = null;
    this.mensajeExito = '';

    await this.cargarDatos();
  }

  // Filtrar historiales por mascota
  async filtrarPorMascota(): Promise<void> {

    if (
      this.idVeterinariaSeleccionada === null ||
      this.guardando ||
      this.cargando
    ) {
      return;
    }

    this.cerrarArchivos();

    this.cargando = true;
    this.error = '';
    this.historiales = [];

    try {

      const idVeterinaria =
        Number(this.idVeterinariaSeleccionada);

      if (this.idMascotaSeleccionada === null) {

        this.historiales =
          await this.historialesService.listar(
            idVeterinaria
          );

      } else {

        this.historiales =
          await this.historialesService.listarPorMascota(
            idVeterinaria,
            Number(this.idMascotaSeleccionada)
          );
      }

    } catch (error) {

      this.error = error instanceof Error
        ? error.message
        : 'No fue posible consultar los historiales.';

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();
    }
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

    this.cerrarArchivos();

    this.idHistorialEditando = null;
    this.datosHistorial = this.formularioVacio();

    if (this.idMascotaSeleccionada !== null) {

      this.datosHistorial.idMascota =
        Number(this.idMascotaSeleccionada);
    }

    this.errorFormulario = '';
    this.mensajeExito = '';
    this.mostrarFormulario = true;
  }

  // Editar historial clínico existente
  editarHistorial(historial: HistorialClinico): void {

    this.cerrarArchivos();

    this.idHistorialEditando = historial.idHistorial;

    this.datosHistorial = {
      idMascota: historial.idMascota,
      idVeterinario: historial.idVeterinario,
      fechaAtencion: historial.fechaAtencion.substring(0, 16),
      diagnostico: historial.diagnostico ?? '',
      tratamiento: historial.tratamiento ?? '',
      observaciones: historial.observaciones ?? ''
    };

    this.errorFormulario = '';
    this.mensajeExito = '';
    this.mostrarFormulario = true;
  }

  // Cerrar formulario
  cancelarFormulario(): void {

    this.mostrarFormulario = false;
    this.idHistorialEditando = null;
    this.errorFormulario = '';
  }

  // Registrar o actualizar historial clínico
  async guardarHistorial(): Promise<void> {

    if (this.guardando || this.cargando) {
      return;
    }

    if (this.idVeterinariaSeleccionada === null) {

      this.errorFormulario =
        'Selecciona una veterinaria.';
      return;
    }

    if (!this.datosHistorial.idMascota) {

      this.errorFormulario =
        'Selecciona una mascota.';
      return;
    }

    if (!this.datosHistorial.idVeterinario) {

      this.errorFormulario =
        'Selecciona un médico veterinario.';
      return;
    }

    if (!this.datosHistorial.fechaAtencion) {

      this.errorFormulario =
        'Selecciona la fecha y hora de atención.';
      return;
    }

    // Validar pertenencia de la mascota
    if (!this.mascotas.some(
      mascota =>
        mascota.idMascota ===
          Number(this.datosHistorial.idMascota)
    )) {

      this.errorFormulario =
        'La mascota no pertenece a esta veterinaria.';
      return;
    }

    // Validar médico veterinario activo
    if (!this.veterinarios.some(
      veterinario =>
        veterinario.idUsuario ===
          Number(this.datosHistorial.idVeterinario)
    )) {

      this.errorFormulario =
        'Selecciona un veterinario activo de esta clínica.';
      return;
    }

    this.guardando = true;
    this.errorFormulario = '';

    let guardadoCorrectamente = false;

    try {

      const idVeterinaria =
        Number(this.idVeterinariaSeleccionada);

      const datos: HistorialDatos = {
        ...this.datosHistorial,
        idMascota: Number(this.datosHistorial.idMascota),
        idVeterinario: Number(
          this.datosHistorial.idVeterinario
        )
      };

      if (datos.fechaAtencion.length === 16) {

        datos.fechaAtencion += ':00';
      }

      if (this.idHistorialEditando !== null) {

        await this.historialesService.actualizar(
          idVeterinaria,
          this.idHistorialEditando,
          datos
        );

        this.mensajeExito =
          'Historial clínico actualizado correctamente.';

      } else {

        await this.historialesService.crear(
          idVeterinaria,
          datos
        );

        this.mensajeExito =
          'Historial clínico registrado correctamente.';
      }

      guardadoCorrectamente = true;

      this.cancelarFormulario();

    } catch (error) {

      this.errorFormulario = error instanceof Error
        ? error.message
        : 'No fue posible guardar el historial clínico.';

    } finally {

      this.guardando = false;

      if (guardadoCorrectamente) {

        await this.filtrarPorMascota();
      }

      this.cdr.detectChanges();
    }
  }

  // ==========================================
  // ADMINISTRACIÓN DE ARCHIVOS CLÍNICOS
  // ==========================================

  // Abrir sección de archivos
  async abrirArchivos(
    historial: HistorialClinico
  ): Promise<void> {

    if (
      this.idVeterinariaSeleccionada === null ||
      this.cargando ||
      this.guardando
    ) {
      return;
    }

    if (
      historial.idVeterinaria !==
      Number(this.idVeterinariaSeleccionada)
    ) {
      this.error =
        'El historial no pertenece a esta veterinaria.';
      return;
    }

    this.cancelarFormulario();
    this.cerrarArchivos();

    this.historialSeleccionado = historial;
    this.mostrarArchivos = true;
    this.mensajeExito = '';

    await this.cargarArchivos();
  }

  // Listar archivos del historial seleccionado
  async cargarArchivos(): Promise<void> {

    if (
      this.idVeterinariaSeleccionada === null ||
      this.historialSeleccionado === null
    ) {
      return;
    }

    const version = this.versionArchivos;

    this.cargandoArchivos = true;
    this.errorArchivos = '';
    this.archivos = [];

    try {

      const archivos =
        await this.historialesService.listarArchivos(
          Number(this.idVeterinariaSeleccionada),
          this.historialSeleccionado.idHistorial
        );

      if (version === this.versionArchivos) {
        this.archivos = archivos;
      }

    } catch (error) {

      if (version === this.versionArchivos) {

        this.errorArchivos = error instanceof Error
          ? error.message
          : 'No fue posible cargar los archivos.';
      }

    } finally {

      if (version === this.versionArchivos) {

        this.cargandoArchivos = false;
        this.cdr.detectChanges();
      }
    }
  }

  // Seleccionar archivo desde el equipo
  seleccionarArchivo(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.archivoSeleccionado =
      input.files?.[0] ?? null;

    this.errorArchivos = '';
    this.mensajeArchivos = '';
  }

  // Cargar archivo clínico
  async cargarArchivo(
    inputArchivo?: HTMLInputElement
  ): Promise<void> {

    if (
      this.subiendoArchivo ||
      this.cargandoArchivos ||
      this.descargandoArchivo
    ) {
      return;
    }

    if (
      this.idVeterinariaSeleccionada === null ||
      this.historialSeleccionado === null
    ) {
      return;
    }

    if (this.archivoSeleccionado === null) {

      this.errorArchivos =
        'Debes seleccionar un archivo.';
      return;
    }

    if (this.archivoSeleccionado.size === 0) {

      this.errorArchivos =
        'El archivo seleccionado está vacío.';
      return;
    }

    const version = this.versionArchivos;

    this.subiendoArchivo = true;
    this.errorArchivos = '';
    this.mensajeArchivos = '';

    try {

      await this.historialesService.cargarArchivo(
        Number(this.idVeterinariaSeleccionada),
        this.historialSeleccionado.idHistorial,
        this.archivoSeleccionado
      );

      if (version !== this.versionArchivos) {
        return;
      }

      this.archivoSeleccionado = null;

      if (inputArchivo) {
        inputArchivo.value = '';
      }

      this.mensajeArchivos =
        'Archivo clínico cargado correctamente.';

      await this.cargarArchivos();

    } catch (error) {

      if (version === this.versionArchivos) {

        this.errorArchivos = error instanceof Error
          ? error.message
          : 'No fue posible cargar el archivo.';
      }

    } finally {

      if (version === this.versionArchivos) {

        this.subiendoArchivo = false;
        this.cdr.detectChanges();
      }
    }
  }

  // Descargar archivo clínico
  async descargarArchivo(
    archivo: ArchivoClinico
  ): Promise<void> {

    if (
      this.idVeterinariaSeleccionada === null ||
      this.historialSeleccionado === null ||
      this.descargandoArchivo ||
      this.subiendoArchivo ||
      this.cargandoArchivos
    ) {
      return;
    }

    if (
      archivo.idHistorial !==
      this.historialSeleccionado.idHistorial
    ) {
      this.errorArchivos =
        'El archivo no pertenece al historial seleccionado.';
      return;
    }

    const version = this.versionArchivos;

    this.descargandoArchivo = true;
    this.errorArchivos = '';
    this.mensajeArchivos = '';

    try {

      const contenido =
        await this.historialesService.descargarArchivo(
          Number(this.idVeterinariaSeleccionada),
          this.historialSeleccionado.idHistorial,
          archivo.idArchivo
        );

      if (version !== this.versionArchivos) {
        return;
      }

      const url = URL.createObjectURL(contenido);

      const enlace = document.createElement('a');

      enlace.href = url;
      enlace.download = archivo.nombreArchivo;

      document.body.appendChild(enlace);

      try {

        enlace.click();

      } finally {

        enlace.remove();

        setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 1000);
      }

      this.mensajeArchivos =
        'Descarga del archivo iniciada correctamente.';

    } catch (error) {

      if (version === this.versionArchivos) {

        this.errorArchivos = error instanceof Error
          ? error.message
          : 'No fue posible descargar el archivo.';
      }

    } finally {

      if (version === this.versionArchivos) {

        this.descargandoArchivo = false;
        this.cdr.detectChanges();
      }
    }
  }

  // Formatear tamaño de archivo
  formatearTamano(bytes: number): string {

    if (bytes < 1024) {

      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {

      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  // Cerrar sección de archivos
  cerrarArchivos(): void {

    this.versionArchivos++;

    this.mostrarArchivos = false;
    this.historialSeleccionado = null;
    this.archivoSeleccionado = null;

    this.archivos = [];

    this.cargandoArchivos = false;
    this.subiendoArchivo = false;
    this.descargandoArchivo = false;

    this.errorArchivos = '';
    this.mensajeArchivos = '';
  }
}
