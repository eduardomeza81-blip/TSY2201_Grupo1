package cl.vetcloud.backend.controller;

import cl.vetcloud.backend.entity.Cita;
import cl.vetcloud.backend.service.CitaService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/veterinarias/{idVeterinaria}/citas")
public class CitaController {

    private final CitaService citaService;

    public CitaController(CitaService citaService) {
        this.citaService = citaService;
    }

    // Listar citas de una veterinaria
    @GetMapping
    public ResponseEntity<List<Cita>> listar(
            @PathVariable Long idVeterinaria) {

        return ResponseEntity.ok(
            citaService.listar(idVeterinaria)
        );
    }

    // Consultar cita por ID
    @GetMapping("/{idCita}")
    public ResponseEntity<Cita> buscarPorId(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idCita) {

        return ResponseEntity.ok(
            citaService.buscarPorId(
                idVeterinaria,
                idCita
            )
        );
    }

    // Registrar una nueva cita
    @PostMapping
    public ResponseEntity<Cita> crear(
            @PathVariable Long idVeterinaria,
            @RequestBody Cita cita) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(citaService.crear(
                idVeterinaria,
                cita
            ));
    }

    // Actualizar una cita
    @PutMapping("/{idCita}")
    public ResponseEntity<Cita> actualizar(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idCita,
            @RequestBody Cita cita) {

        return ResponseEntity.ok(
            citaService.actualizar(
                idVeterinaria,
                idCita,
                cita
            )
        );
    }

    // Cambiar estado de una cita
    @PatchMapping("/{idCita}/estado")
    public ResponseEntity<Cita> cambiarEstado(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idCita,
            @RequestBody Map<String, String> datos) {

        return ResponseEntity.ok(
            citaService.cambiarEstado(
                idVeterinaria,
                idCita,
                datos.get("estado")
            )
        );
    }

    // Cancelar una cita
    @PatchMapping("/{idCita}/cancelar")
    public ResponseEntity<Cita> cancelar(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idCita) {

        return ResponseEntity.ok(
            citaService.cancelar(
                idVeterinaria,
                idCita
            )
        );
    }
}