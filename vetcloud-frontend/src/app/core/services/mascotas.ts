import { Injectable, inject } from '@angular/core';
import { Auth } from '../auth/auth';

export interface Mascota {
  idMascota: number;
  idVeterinaria: number;
  idTutor: number;
  nombre: string;
  especie: string;
  raza: string;
  sexo: string;
  fechaNacimiento: string;
  observaciones: string;
}

export interface MascotaDatos {
  idTutor: number;
  nombre: string;
  especie: string;
  raza: string;
  sexo: string;
  fechaNacimiento: string | null;
  observaciones: string;
}

@Injectable({
  providedIn: 'root'
})
export class MascotasService {

  private auth = inject(Auth);

  private readonly apiUrl =
    'http://localhost:8080/api/veterinarias';

  // Listar mascotas de una veterinaria
  async listar(idVeterinaria: number): Promise<Mascota[]> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/mascotas`,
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
        `Error consultando mascotas: HTTP ${response.status}`
      );
    }

    return await response.json();
  }

  // Consultar mascota por ID
  async buscarPorId(
    idVeterinaria: number,
    idMascota: number
  ): Promise<Mascota> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/mascotas/${idMascota}`,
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
        `Error consultando mascota: HTTP ${response.status}`
      );
    }

    return await response.json();
  }

  // Registrar mascota
  async crear(
    idVeterinaria: number,
    datos: MascotaDatos
  ): Promise<Mascota> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/mascotas`,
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
        `Error registrando mascota: HTTP ${response.status}`
      );
    }

    return await response.json();
  }

  // Actualizar mascota
  async actualizar(
    idVeterinaria: number,
    idMascota: number,
    datos: MascotaDatos
  ): Promise<Mascota> {

    const token = await this.auth.obtenerTokenApi();

    const response = await fetch(
      `${this.apiUrl}/${idVeterinaria}/mascotas/${idMascota}`,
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
        `Error actualizando mascota: HTTP ${response.status}`
      );
    }

    return await response.json();
  }
}