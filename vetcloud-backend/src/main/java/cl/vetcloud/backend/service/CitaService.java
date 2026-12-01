package cl.vetcloud.backend.service;

import cl.vetcloud.backend.entity.Cita;
import cl.vetcloud.backend.entity.Usuario;
import cl.vetcloud.backend.repository.CitaRepository;
import cl.vetcloud.backend.repository.MascotaRepository;
import cl.vetcloud.backend.repository.UsuarioRepository;
import cl.vetcloud.backend.repository.VeterinariaRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Set;

@Service
public class CitaService {

    private final CitaRepository citaRepository;
    private final MascotaRepository mascotaRepository;
    private final UsuarioRepository usuarioRepository;
    private final VeterinariaRepository veterinariaRepository;

    private static final Long ROL_VETERINARIO = 2L;

    private static final Set<String> ESTADOS_VALIDOS = Set.of(
        "PROGRAMADA",
        "CONFIRMADA",
        "ATENDIDA",
        "CANCELADA"
    );

    public CitaService(
            CitaRepository citaRepository,
            MascotaRepository mascotaRepository,
            UsuarioRepository usuarioRepository,
            VeterinariaRepository veterinariaRepository) {

        this.citaRepository = citaRepository;
        this.mascotaRepository = mascotaRepository;
        this.usuarioRepository = usuarioRepository;
        this.veterinariaRepository = veterinariaRepository;
    }

    // Listar citas de una veterinaria
    public List<Cita> listar(Long idVeterinaria) {

        validarVeterinaria(idVeterinaria);

        return citaRepository
            .findByIdVeterinariaOrderByFechaHoraAsc(
                idVeterinaria
            );
    }

    // Consultar una cita específica
    public Cita buscarPorId(
            Long idVeterinaria,
            Long idCita) {

        return citaRepository
            .findByIdCitaAndIdVeterinaria(
                idCita,
                idVeterinaria
            )
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Cita no encontrada en esta veterinaria."
                )
            );
    }

    // Registrar una nueva cita
    @Transactional
    public Cita crear(
            Long idVeterinaria,
            Cita cita) {

        validarVeterinaria(idVeterinaria);
        validarDatos(idVeterinaria, cita);

        cita.setIdCita(null);
        cita.setIdVeterinaria(idVeterinaria);
        cita.setEstado("PROGRAMADA");

        return citaRepository.save(cita);
    }

    // Actualizar una cita existente
    @Transactional
    public Cita actualizar(
            Long idVeterinaria,
            Long idCita,
            Cita datos) {

        Cita cita = buscarPorId(
            idVeterinaria,
            idCita
        );

        validarDatos(idVeterinaria, datos);

        cita.setIdMascota(datos.getIdMascota());
        cita.setIdVeterinario(datos.getIdVeterinario());
        cita.setFechaHora(datos.getFechaHora());
        cita.setMotivo(datos.getMotivo());

        return citaRepository.save(cita);
    }

    // Cambiar estado de una cita
    @Transactional
    public Cita cambiarEstado(
            Long idVeterinaria,
            Long idCita,
            String estado) {

        Cita cita = buscarPorId(
            idVeterinaria,
            idCita
        );

        if (estado == null ||
                !ESTADOS_VALIDOS.contains(estado)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Estado de cita no válido."
            );
        }

        cita.setEstado(estado);

        return citaRepository.save(cita);
    }

    // Cancelar una cita
    @Transactional
    public Cita cancelar(
            Long idVeterinaria,
            Long idCita) {

        return cambiarEstado(
            idVeterinaria,
            idCita,
            "CANCELADA"
        );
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

    // Validar datos obligatorios y relaciones
    private void validarDatos(
            Long idVeterinaria,
            Cita cita) {

        if (cita.getIdMascota() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Debe seleccionar una mascota."
            );
        }

        if (cita.getIdVeterinario() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Debe seleccionar un veterinario."
            );
        }

        if (cita.getFechaHora() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La fecha y hora son obligatorias."
            );
        }

        if (cita.getMotivo() != null &&
                cita.getMotivo().length() > 500) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El motivo no puede superar 500 caracteres."
            );
        }

        // Validar pertenencia de la mascota
        mascotaRepository
            .findByIdMascotaAndIdVeterinaria(
                cita.getIdMascota(),
                idVeterinaria
            )
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La mascota no pertenece a esta veterinaria."
                )
            );

        // Validar existencia del médico veterinario
        Usuario veterinario = usuarioRepository
            .findById(cita.getIdVeterinario())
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

        // Validar rol del usuario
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