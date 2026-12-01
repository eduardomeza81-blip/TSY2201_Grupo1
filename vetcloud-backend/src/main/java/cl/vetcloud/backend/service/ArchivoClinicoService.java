package cl.vetcloud.backend.service;

import cl.vetcloud.backend.entity.ArchivoClinico;
import cl.vetcloud.backend.repository.ArchivoClinicoRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.util.List;

@Service
public class ArchivoClinicoService {

    private final ArchivoClinicoRepository archivoRepository;
    private final HistorialClinicoService historialService;

    private static final long TAMANO_MAXIMO =
        5 * 1024 * 1024;

    public ArchivoClinicoService(
            ArchivoClinicoRepository archivoRepository,
            HistorialClinicoService historialService) {

        this.archivoRepository = archivoRepository;
        this.historialService = historialService;
    }

    // Listar archivos de un historial clínico
    @Transactional(readOnly = true)
    public List<ArchivoClinico> listar(
            Long idVeterinaria,
            Long idHistorial) {

        historialService.buscarPorId(
            idVeterinaria,
            idHistorial
        );

        return archivoRepository
            .findByIdHistorialOrderByFechaCargaDesc(
                idHistorial
            );
    }

    // Consultar archivo específico
    @Transactional(readOnly = true)
    public ArchivoClinico buscarPorId(
            Long idVeterinaria,
            Long idHistorial,
            Long idArchivo) {

        historialService.buscarPorId(
            idVeterinaria,
            idHistorial
        );

        return archivoRepository
            .findByIdArchivoAndIdHistorial(
                idArchivo,
                idHistorial
            )
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Archivo clínico no encontrado."
                )
            );
    }

    // Registrar archivo adjunto
    @Transactional
    public ArchivoClinico cargar(
            Long idVeterinaria,
            Long idHistorial,
            MultipartFile archivo) {

        // Validar pertenencia del historial
        historialService.buscarPorId(
            idVeterinaria,
            idHistorial
        );

        // Validar que exista un archivo
        if (archivo == null || archivo.isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Debe seleccionar un archivo."
            );
        }

        // Validar tamaño máximo
        if (archivo.getSize() > TAMANO_MAXIMO) {

            throw new ResponseStatusException(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "El archivo no puede superar los 5 MB."
            );
        }

        try {

            byte[] contenido = archivo.getBytes();

            String tipoArchivo =
                detectarTipoArchivo(contenido);

            String nombreArchivo =
                archivo.getOriginalFilename();

            if (nombreArchivo == null ||
                    nombreArchivo.isBlank()) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre del archivo no es válido."
                );
            }

            // Eliminar posibles rutas del nombre
            nombreArchivo = nombreArchivo
                .replace('\\', '/');

            nombreArchivo = nombreArchivo.substring(
                nombreArchivo.lastIndexOf('/') + 1
            );

            if (nombreArchivo.isBlank() ||
                    nombreArchivo.length() > 255 ||
                    nombreArchivo.chars().anyMatch(
                        Character::isISOControl
                    )) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre del archivo no es válido."
                );
            }

            ArchivoClinico nuevoArchivo =
                new ArchivoClinico();

            nuevoArchivo.setIdHistorial(idHistorial);
            nuevoArchivo.setNombreArchivo(nombreArchivo);
            nuevoArchivo.setTipoArchivo(tipoArchivo);
            nuevoArchivo.setTamanoArchivo(
                (long) contenido.length
            );
            nuevoArchivo.setContenido(contenido);

            return archivoRepository.save(nuevoArchivo);

        } catch (IOException error) {

            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "No fue posible leer el archivo.",
                error
            );
        }
    }

    // Descargar archivo clínico
    @Transactional(readOnly = true)
    public ArchivoClinico descargar(
            Long idVeterinaria,
            Long idHistorial,
            Long idArchivo) {

        return buscarPorId(
            idVeterinaria,
            idHistorial,
            idArchivo
        );
    }

    // Detectar formato mediante firma binaria
    private String detectarTipoArchivo(
            byte[] contenido) {

        // PDF
        if (coincideFirma(
                contenido,
                new int[]{
                    0x25, 0x50, 0x44, 0x46, 0x2D
                })) {

            return "application/pdf";
        }

        // JPG / JPEG
        if (coincideFirma(
                contenido,
                new int[]{
                    0xFF, 0xD8, 0xFF
                })) {

            return "image/jpeg";
        }

        // PNG
        if (coincideFirma(
                contenido,
                new int[]{
                    0x89, 0x50, 0x4E, 0x47,
                    0x0D, 0x0A, 0x1A, 0x0A
                })) {

            return "image/png";
        }

        throw new ResponseStatusException(
            HttpStatus.UNSUPPORTED_MEDIA_TYPE,
            "Solo se permiten archivos PDF, JPG y PNG."
        );
    }

    // Comparar encabezado binario
    private boolean coincideFirma(
            byte[] contenido,
            int[] firma) {

        if (contenido.length < firma.length) {
            return false;
        }

        for (int i = 0; i < firma.length; i++) {

            if ((contenido[i] & 0xFF) != firma[i]) {
                return false;
            }
        }

        return true;
    }
}