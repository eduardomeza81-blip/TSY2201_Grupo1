package cl.vetcloud.backend.controller;

import cl.vetcloud.backend.entity.Mascota;
import cl.vetcloud.backend.service.MascotaService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/veterinarias/{idVeterinaria}/mascotas")
public class MascotaController {

    private final MascotaService mascotaService;

    public MascotaController(MascotaService mascotaService) {
        this.mascotaService = mascotaService;
    }

    // Listar mascotas de una veterinaria
    @GetMapping
    public ResponseEntity<List<Mascota>> listar(
            @PathVariable Long idVeterinaria) {

        return ResponseEntity.ok(
            mascotaService.listar(idVeterinaria)
        );
    }

    // Consultar mascota por ID
    @GetMapping("/{idMascota}")
    public ResponseEntity<Mascota> buscarPorId(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idMascota) {

        return ResponseEntity.ok(
            mascotaService.buscarPorId(
                idVeterinaria,
                idMascota
            )
        );
    }

    // Listar mascotas asociadas a un tutor
    @GetMapping("/tutor/{idTutor}")
    public ResponseEntity<List<Mascota>> listarPorTutor(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idTutor) {

        return ResponseEntity.ok(
            mascotaService.listarPorTutor(
                idVeterinaria,
                idTutor
            )
        );
    }

    // Registrar mascota
    @PostMapping
    public ResponseEntity<Mascota> crear(
            @PathVariable Long idVeterinaria,
            @RequestBody Mascota mascota) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(
                mascotaService.crear(
                    idVeterinaria,
                    mascota
                )
            );
    }

    // Actualizar mascota
    @PutMapping("/{idMascota}")
    public ResponseEntity<Mascota> actualizar(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idMascota,
            @RequestBody Mascota mascota) {

        return ResponseEntity.ok(
            mascotaService.actualizar(
                idVeterinaria,
                idMascota,
                mascota
            )
        );
    }
}