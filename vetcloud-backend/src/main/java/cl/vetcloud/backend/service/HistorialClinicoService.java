package cl.vetcloud.backend.service;

import cl.vetcloud.backend.entity.HistorialClinico;
import cl.vetcloud.backend.entity.Usuario;
import cl.vetcloud.backend.repository.HistorialClinicoRepository;
import cl.vetcloud.backend.repository.MascotaRepository;
import cl.vetcloud.backend.repository.UsuarioRepository;
import cl.vetcloud.backend.repository.VeterinariaRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class HistorialClinicoService {

    private final HistorialClinicoRepository historialRepository;
    private final MascotaRepository mascotaRepository;
    private final UsuarioRepository usuarioRepository;
    private final VeterinariaRepository veterinariaRepository;

    private static final Long ROL_VETERINARIO = 2L;

    public HistorialClinicoService(
            HistorialClinicoRepository historialRepository,
            MascotaRepository mascotaRepository,
            UsuarioRepository usuarioRepository,
            VeterinariaRepository veterinariaRepository) {

        this.historialRepository = historialRepository;
        this.mascotaRepository = mascotaRepository;
        this.usuarioRepository = usuarioRepository;
        this.veterinariaRepository = veterinariaRepository;
    }

    // Listar historiales de una veterinaria
    public List<HistorialClinico> listar(
            Long idVeterinaria) {

        validarVeterinaria(idVeterinaria);

        return historialRepository
            .findByIdVeterinariaOrderByFechaAtencionDesc(
                idVeterinaria
            );
    }

    // Consultar un historial específico
    public HistorialClinico buscarPorId(
            Long idVeterinaria,
            Long idHistorial) {

        return historialRepository
            .findByIdHistorialAndIdVeterinaria(
                idHistorial,
                idVeterinaria
            )
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Historial clínico no encontrado."
                )
            );
    }

    // Consultar historial clínico de una mascota
    public List<HistorialClinico> listarPorMascota(
            Long idVeterinaria,
            Long idMascota) {

        validarVeterinaria(idVeterinaria);
        validarMascota(idVeterinaria, idMascota);

        return historialRepository
            .findByIdVeterinariaAndIdMascotaOrderByFechaAtencionDesc(
                idVeterinaria,
                idMascota
            );
    }

    // Registrar una atención clínica
    @Transactional
    public HistorialClinico crear(
            Long idVeterinaria,
            HistorialClinico historial) {

        validarVeterinaria(idVeterinaria);
        validarDatos(idVeterinaria, historial);

        historial.setIdHistorial(null);
        historial.setIdVeterinaria(idVeterinaria);

        return historialRepository.save(historial);
    }

    // Actualizar un historial clínico existente
    @Transactional
    public HistorialClinico actualizar(
            Long idVeterinaria,
            Long idHistorial,
            HistorialClinico datos) {

        HistorialClinico historial = buscarPorId(
            idVeterinaria,
            idHistorial
        );

        historial.setDiagnostico(
            datos.getDiagnostico()
        );

        historial.setTratamiento(
            datos.getTratamiento()
        );

        historial.setObservaciones(
            datos.getObservaciones()
        );

        return historialRepository.save(historial);
    }

    // Validar existencia de la veterinaria
    private void validarVeterinaria(
            Long idVeterinaria) {

        if (!veterinariaRepository.existsById(
                idVeterinaria)) {

            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Veterinaria no encontrada."
            );
        }
    }

    // Validar pertenencia de la mascota
    private void validarMascota(
            Long idVeterinaria,
            Long idMascota) {

        mascotaRepository
            .findByIdMascotaAndIdVeterinaria(
                idMascota,
                idVeterinaria
            )
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La mascota no pertenece a esta veterinaria."
                )
            );
    }

    // Validar datos obligatorios y relaciones
    private void validarDatos(
            Long idVeterinaria,
            HistorialClinico historial) {

        if (historial.getIdMascota() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Debe seleccionar una mascota."
            );
        }

        if (historial.getIdVeterinario() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Debe seleccionar un veterinario."
            );
        }

        if (historial.getFechaAtencion() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La fecha de atención es obligatoria."
            );
        }

        validarMascota(
            idVeterinaria,
            historial.getIdMascota()
        );

        // Validar existencia del médico veterinario
        Usuario veterinario = usuarioRepository
            .findById(historial.getIdVeterinario())
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Veterinario no encontrado."
                )
            );

        // Validar pertenencia a la clínica
        if (!idVeterinaria.equals(
                veterinario.getIdVeterinaria())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El veterinario no pertenece a esta clínica."
            );
        }

        // Validar rol del médico veterinario
        if (!ROL_VETERINARIO.equals(
                veterinario.getIdRol())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El usuario seleccionado no tiene rol veterinario."
            );
        }

        // Validar que el veterinario esté activo
        if (!Integer.valueOf(1).equals(
                veterinario.getActivo())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El veterinario seleccionado no está activo."
            );
        }
    }
}