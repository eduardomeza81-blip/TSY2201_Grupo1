package cl.vetcloud.backend.repository;

import cl.vetcloud.backend.entity.Mascota;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MascotaRepository
        extends JpaRepository<Mascota, Long> {

    List<Mascota> findByIdVeterinaria(Long idVeterinaria);

    Optional<Mascota> findByIdMascotaAndIdVeterinaria(
            Long idMascota,
            Long idVeterinaria
    );

    List<Mascota> findByIdVeterinariaAndIdTutor(
            Long idVeterinaria,
            Long idTutor
    );
}