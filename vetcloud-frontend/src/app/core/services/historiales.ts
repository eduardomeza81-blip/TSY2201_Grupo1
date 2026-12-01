
import { Injectable, inject } from '@angular/core';
import { Auth } from '../auth/auth';

// Datos que devuelve el backend
export interface HistorialClinico {
  idHistorial: number;
  idVeterinaria: number;
  idMascota: number;
  idVeterinario: number;
  fechaAtencion: string;
  diagnostico: string;
  tratamiento: string;
  observaciones: string;
}

// Datos para registrar o actualizar un historial
export interface HistorialDatos {
  idMascota: number;
  idVeterinario: number;
  fechaAtencion: string;
  diagnostico: string;
  tratamiento: string;
  observaciones: string;
}

// Datos de los archivos clínicos
export interface ArchivoClinico {
  idArchivo: number;
  idHistorial: number;
  nombreArchivo: string;
  tipoArchivo: string;
  tamanoArchivo: number;
  fechaCarga: string;
}

@Injectable({
  providedIn: 'root'
})
export class HistorialesService {

  private auth = inject(Auth);

  private readonly apiUrl =
    'http://localhost:8080/api/veterinarias';

  // Obtener encabezados con token Microsoft Entra
  private async obtenerHeaders(
    conContenido: boolean = false
  ): Promise<HeadersInit> {

    const token = await this.auth.obtenerTokenApi();

    return {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      ...(conContenido
        ? { 'Content-Type': 'application/json' }
        : {})
    };
  }

  // Listar historiales de una veterinaria
  async listar(
    idVeterinaria: number
  ): Promise<HistorialClinico[]> {

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/historiales`,
      {
        method: 'GET',
        headers: await this.obtenerHeaders()
      }
    );

    if (!response.ok) {
      throw new Error(
        `Error consultando historiales: HTTP ${response.status}`
      );
    }

    return await response.json() as HistorialClinico[];
  }

  // Consultar historial por ID
  async buscarPorId(
    idVeterinaria: number,
    idHistorial: number
  ): Promise<HistorialClinico> {

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/historiales/${idHistorial}`,
      {
        method: 'GET',
        headers: await this.obtenerHeaders()
      }
    );

    if (!response.ok) {
      throw new Error(
        `Error consultando historial: HTTP ${response.status}`
      );
    }

    return await response.json() as HistorialClinico;
  }

  // Listar historiales de una mascota
  async listarPorMascota(
    idVeterinaria: number,
    idMascota: number
  ): Promise<HistorialClinico[]> {

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/historiales/mascota/${idMascota}`,
      {
        method: 'GET',
        headers: await this.obtenerHeaders()
      }
    );

    if (!response.ok) {
      throw new Error(
        `Error consultando historial de mascota: HTTP ${response.status}`
      );
    }

    return await response.json() as HistorialClinico[];
  }

  // Registrar historial clínico
  async crear(
    idVeterinaria: number,
    datos: HistorialDatos
  ): Promise<HistorialClinico> {

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/historiales`,
      {
        method: 'POST',
        headers: await this.obtenerHeaders(true),
        body: JSON.stringify(datos)
      }
    );

    if (response.status === 400) {
      throw new Error(
        'Los datos ingresados no son válidos.'
      );
    }

    if (!response.ok) {
      throw new Error(
        `Error registrando historial: HTTP ${response.status}`
      );
    }

    return await response.json() as HistorialClinico;
  }

  // Actualizar historial clínico
  async actualizar(
    idVeterinaria: number,
    idHistorial: number,
    datos: HistorialDatos
  ): Promise<HistorialClinico> {

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/historiales/${idHistorial}`,
      {
        method: 'PUT',
        headers: await this.obtenerHeaders(true),
        body: JSON.stringify(datos)
      }
    );

    if (response.status === 404) {
      throw new Error(
        'Historial clínico no encontrado.'
      );
    }

    if (response.status === 400) {
      throw new Error(
        'Los datos ingresados no son válidos.'
      );
    }

    if (!response.ok) {
      throw new Error(
        `Error actualizando historial: HTTP ${response.status}`
      );
    }

    return await response.json() as HistorialClinico;
  }

  // Listar archivos de un historial clínico
  async listarArchivos(
    idVeterinaria: number,
    idHistorial: number
  ): Promise<ArchivoClinico[]> {

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/historiales/${idHistorial}/archivos`,
      {
        method: 'GET',
        headers: await this.obtenerHeaders()
      }
    );

    if (response.status === 403) {
      throw new Error(
        'No tienes permisos para consultar estos archivos.'
      );
    }

    if (response.status === 404) {
      throw new Error(
        'Historial clínico no encontrado.'
      );
    }

    if (!response.ok) {
      throw new Error(
        `Error consultando archivos: HTTP ${response.status}`
      );
    }

    return await response.json() as ArchivoClinico[];
  }

  // Cargar archivo clínico
  async cargarArchivo(
    idVeterinaria: number,
    idHistorial: number,
    archivo: File
  ): Promise<ArchivoClinico> {

    const formData = new FormData();

    formData.append('archivo', archivo);

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/historiales/${idHistorial}/archivos`,
      {
        method: 'POST',
        headers: await this.obtenerHeaders(),
        body: formData
      }
    );

    if (response.status === 400) {
      throw new Error(
        'El archivo seleccionado no es válido.'
      );
    }

    if (response.status === 403) {
      throw new Error(
        'No tienes permisos para cargar archivos.'
      );
    }

    if (response.status === 404) {
      throw new Error(
        'Historial clínico no encontrado.'
      );
    }

    if (response.status === 413) {
      throw new Error(
        'El archivo supera el tamaño máximo permitido.'
      );
    }

    if (response.status === 415) {
      throw new Error(
        'El tipo de archivo no está permitido.'
      );
    }

    if (!response.ok) {
      throw new Error(
        `Error cargando archivo: HTTP ${response.status}`
      );
    }

    return await response.json() as ArchivoClinico;
  }

  // Descargar archivo clínico
  async descargarArchivo(
    idVeterinaria: number,
    idHistorial: number,
    idArchivo: number
  ): Promise<Blob> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/historiales/${idHistorial}/archivos/${idArchivo}/descargar`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: '*/*'
        }
      }
    );

    if (response.status === 403) {
      throw new Error(
        'No tienes permisos para descargar este archivo.'
      );
    }

    if (response.status === 404) {
      throw new Error(
        'Archivo clínico no encontrado.'
      );
    }

    if (!response.ok) {
      throw new Error(
        `Error descargando archivo: HTTP ${response.status}`
      );
    }

    return await response.blob();
  }
}
