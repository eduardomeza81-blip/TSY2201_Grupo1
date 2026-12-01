import { Injectable, inject } from '@angular/core';
import { Auth } from '../auth/auth';

export type EstadoCita =
  | 'PROGRAMADA'
  | 'CONFIRMADA'
  | 'ATENDIDA'
  | 'CANCELADA';

export interface Cita {
  idCita: number;
  idVeterinaria: number;
  idMascota: number;
  idVeterinario: number;
  fechaHora: string;
  motivo: string;
  estado: EstadoCita;
}

export interface CitaDatos {
  idMascota: number;
  idVeterinario: number;
  fechaHora: string;
  motivo: string;
  estado: EstadoCita;
}

@Injectable({
  providedIn: 'root'
})
export class CitasService {

  private auth = inject(Auth);

  private readonly apiUrl =
    'http://localhost:8080/api/veterinarias';

  // Listar citas de una veterinaria
  async listar(idVeterinaria: number): Promise<Cita[]> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/citas`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }
      }
    );

    if (!response.ok) {
      throw new Error(
        `Error al consultar citas: HTTP ${response.status}`
      );
    }

    return await response.json() as Cita[];
  }

  // Consultar una cita por ID
  async buscarPorId(
    idVeterinaria: number,
    idCita: number
  ): Promise<Cita> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/citas/${idCita}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }
      }
    );

    if (!response.ok) {
      throw new Error(
        `Error al consultar cita: HTTP ${response.status}`
      );
    }

    return await response.json() as Cita;
  }

  // Registrar una nueva cita
  async crear(
    idVeterinaria: number,
    datos: CitaDatos
  ): Promise<Cita> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/citas`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(datos)
      }
    );

    if (!response.ok) {
      throw new Error(
        `Error al registrar cita: HTTP ${response.status}`
      );
    }

    return await response.json() as Cita;
  }

  // Actualizar una cita existente
  async actualizar(
    idVeterinaria: number,
    idCita: number,
    datos: CitaDatos
  ): Promise<Cita> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/citas/${idCita}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(datos)
      }
    );

    if (!response.ok) {
      throw new Error(
        `Error al actualizar cita: HTTP ${response.status}`
      );
    }

    return await response.json() as Cita;
  }

  // Cambiar el estado de una cita
  async cambiarEstado(
    idVeterinaria: number,
    idCita: number,
    estado: EstadoCita
  ): Promise<Cita> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/citas/${idCita}/estado`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ estado })
      }
    );

    if (!response.ok) {
      throw new Error(
        `Error al cambiar estado: HTTP ${response.status}`
      );
    }

    return await response.json() as Cita;
  }
}