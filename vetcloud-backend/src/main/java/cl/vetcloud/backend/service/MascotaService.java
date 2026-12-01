package cl.vetcloud.backend.service;

import cl.vetcloud.backend.entity.Mascota;
import cl.vetcloud.backend.repository.MascotaRepository;
import cl.vetcloud.backend.repository.TutorRepository;
import cl.vetcloud.backend.repository.VeterinariaRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MascotaService {

    private final MascotaRepository mascotaRepository;
    private final TutorRepository tutorRepository;
    private final VeterinariaRepository veterinariaRepository;

    public MascotaService(
            MascotaRepository mascotaRepository,
            TutorRepository tutorRepository,
            VeterinariaRepository veterinariaRepository) {

        this.mascotaRepository = mascotaRepository;
        this.tutorRepository = tutorRepository;
        this.veterinariaRepository = veterinariaRepository;
    }

    // Listar mascotas por veterinaria
    public List<Mascota> listar(Long idVeterinaria) {

        validarVeterinaria(idVeterinaria);

        return mascotaRepository.findByIdVeterinaria(
            idVeterinaria
        );
    }

    // Buscar mascota por ID y veterinaria
    public Mascota buscarPorId(
            Long idVeterinaria,
            Long idMascota) {

        return mascotaRepository
            .findByIdMascotaAndIdVeterinaria(
                idMascota,
                idVeterinaria
            )
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Mascota no encontrada."
                )
            );
    }

    // Listar mascotas asociadas a un tutor
    public List<Mascota> listarPorTutor(
            Long idVeterinaria,
            Long idTutor) {

        validarTutor(idVeterinaria, idTutor);

        return mascotaRepository
            .findByIdVeterinariaAndIdTutor(
                idVeterinaria,
                idTutor
            );
    }

    // Registrar mascota
    @Transactional
    public Mascota crear(
            Long idVeterinaria,
            Mascota mascota) {

        validarVeterinaria(idVeterinaria);
        validarDatos(mascota);
        validarTutor(idVeterinaria, mascota.getIdTutor());

        mascota.setIdMascota(null);
        mascota.setIdVeterinaria(idVeterinaria);

        return mascotaRepository.save(mascota);
    }

    // Actualizar mascota
    @Transactional
    public Mascota actualizar(
            Long idVeterinaria,
            Long idMascota,
            Mascota datos) {

        Mascota mascota = buscarPorId(
            idVeterinaria,
            idMascota
        );

        validarDatos(datos);
        validarTutor(idVeterinaria, datos.getIdTutor());

        mascota.setIdTutor(datos.getIdTutor());
        mascota.setNombre(datos.getNombre());
        mascota.setEspecie(datos.getEspecie());
        mascota.setRaza(datos.getRaza());
        mascota.setSexo(datos.getSexo());
        mascota.setFechaNacimiento(
            datos.getFechaNacimiento()
        );
        mascota.setObservaciones(
            datos.getObservaciones()
        );

        return mascotaRepository.save(mascota);
    }

    // Validar existencia de la veterinaria
    private void validarVeterinaria(Long idVeterinaria) {

        if (!veterinariaRepository.existsById(idVeterinaria)) {

            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Veterinaria no encontrada."
            );
        }
    }

    // Validar que el tutor pertenezca a la veterinaria
    private void validarTutor(
            Long idVeterinaria,
            Long idTutor) {

        if (idTutor == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Debe seleccionar un tutor."
            );
        }

        if (tutorRepository
                .findByIdTutorAndIdVeterinaria(
                    idTutor,
                    idVeterinaria
                ).isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El tutor no pertenece a esta veterinaria."
            );
        }
    }

    // Validar datos obligatorios
    private void validarDatos(Mascota mascota) {

        if (mascota.getNombre() == null ||
            mascota.getNombre().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El nombre de la mascota es obligatorio."
            );
        }

        if (mascota.getEspecie() == null ||
            mascota.getEspecie().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La especie es obligatoria."
            );
        }
    }
}