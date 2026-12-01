package cl.vetcloud.backend.repository;

import cl.vetcloud.backend.entity.Cita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CitaRepository extends JpaRepository<Cita, Long> {

    // Listar citas de una veterinaria ordenadas por fecha y hora
    List<Cita> findByIdVeterinariaOrderByFechaHoraAsc(
        Long idVeterinaria
    );

    // Consultar una cita por ID y veterinaria
    Optional<Cita> findByIdCitaAndIdVeterinaria(
        Long idCita,
        Long idVeterinaria
    );
}