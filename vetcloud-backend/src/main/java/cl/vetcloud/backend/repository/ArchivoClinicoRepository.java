package cl.vetcloud.backend.repository;

import cl.vetcloud.backend.entity.ArchivoClinico;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ArchivoClinicoRepository
        extends JpaRepository<ArchivoClinico, Long> {

    // Listar archivos de un historial clínico
    List<ArchivoClinico>
        findByIdHistorialOrderByFechaCargaDesc(
            Long idHistorial
        );

    // Buscar un archivo asociado a un historial
    Optional<ArchivoClinico>
        findByIdArchivoAndIdHistorial(
            Long idArchivo,
            Long idHistorial
        );
}