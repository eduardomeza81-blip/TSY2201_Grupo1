package cl.vetcloud.backend.controller;

import cl.vetcloud.backend.entity.ArchivoClinico;
import cl.vetcloud.backend.service.ArchivoClinicoService;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping(
    "/api/veterinarias/{idVeterinaria}/historiales/{idHistorial}/archivos"
)
public class ArchivoClinicoController {

    private final ArchivoClinicoService archivoService;

    public ArchivoClinicoController(
            ArchivoClinicoService archivoService) {

        this.archivoService = archivoService;
    }

    // Listar archivos de un historial clínico
    @GetMapping
    public ResponseEntity<List<ArchivoClinico>> listar(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idHistorial) {

        return ResponseEntity.ok(
            archivoService.listar(
                idVeterinaria,
                idHistorial
            )
        );
    }

    // Consultar información de un archivo
    @GetMapping("/{idArchivo}")
    public ResponseEntity<ArchivoClinico> buscarPorId(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idHistorial,
            @PathVariable Long idArchivo) {

        return ResponseEntity.ok(
            archivoService.buscarPorId(
                idVeterinaria,
                idHistorial,
                idArchivo
            )
        );
    }

    // Cargar archivo adjunto
    @PostMapping(
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ArchivoClinico> cargar(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idHistorial,
            @RequestParam("archivo") MultipartFile archivo) {

        ArchivoClinico nuevoArchivo =
            archivoService.cargar(
                idVeterinaria,
                idHistorial,
                archivo
            );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(nuevoArchivo);
    }

    // Descargar archivo clínico
    @GetMapping("/{idArchivo}/descargar")
    public ResponseEntity<byte[]> descargar(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idHistorial,
            @PathVariable Long idArchivo) {

        ArchivoClinico archivo =
            archivoService.descargar(
                idVeterinaria,
                idHistorial,
                idArchivo
            );

        String disposicion = ContentDisposition
            .attachment()
            .filename(
                archivo.getNombreArchivo(),
                StandardCharsets.UTF_8
            )
            .build()
            .toString();

        return ResponseEntity.ok()
            .contentType(
                MediaType.parseMediaType(
                    archivo.getTipoArchivo()
                )
            )
            .contentLength(
                archivo.getContenido().length
            )
            .header(
                HttpHeaders.CONTENT_DISPOSITION,
                disposicion
            )
            .header(
                "X-Content-Type-Options",
                "nosniff"
            )
            .header(
                HttpHeaders.CACHE_CONTROL,
                "no-store"
            )
            .body(archivo.getContenido());
    }
}