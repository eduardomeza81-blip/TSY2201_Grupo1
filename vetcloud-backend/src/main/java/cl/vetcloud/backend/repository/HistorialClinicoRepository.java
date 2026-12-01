package cl.vetcloud.backend.repository;

import cl.vetcloud.backend.entity.HistorialClinico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HistorialClinicoRepository
        extends JpaRepository<HistorialClinico, Long> {

    // Listar historiales de una veterinaria
    List<HistorialClinico>
        findByIdVeterinariaOrderByFechaAtencionDesc(
            Long idVeterinaria
        );

    // Consultar historial por ID y veterinaria
    Optional<HistorialClinico>
        findByIdHistorialAndIdVeterinaria(
            Long idHistorial,
            Long idVeterinaria
        );

    // Listar historial clínico de una mascota
    List<HistorialClinico>
        findByIdVeterinariaAndIdMascotaOrderByFechaAtencionDesc(
            Long idVeterinaria,
            Long idMascota
        );

    // Listar atenciones realizadas por un veterinario
    List<HistorialClinico>
        findByIdVeterinariaAndIdVeterinarioOrderByFechaAtencionDesc(
            Long idVeterinaria,
            Long idVeterinario
        );
}