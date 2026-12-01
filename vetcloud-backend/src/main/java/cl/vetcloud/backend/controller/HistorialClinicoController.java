package cl.vetcloud.backend.controller;

import cl.vetcloud.backend.entity.HistorialClinico;
import cl.vetcloud.backend.service.HistorialClinicoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/veterinarias/{idVeterinaria}/historiales")
public class HistorialClinicoController {

    private final HistorialClinicoService historialService;

    public HistorialClinicoController(
            HistorialClinicoService historialService) {

        this.historialService = historialService;
    }

    // Listar historiales de una veterinaria
    @GetMapping
    public ResponseEntity<List<HistorialClinico>> listar(
            @PathVariable Long idVeterinaria) {

        return ResponseEntity.ok(
            historialService.listar(idVeterinaria)
        );
    }

    // Consultar historial por ID
    @GetMapping("/{idHistorial}")
    public ResponseEntity<HistorialClinico> buscarPorId(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idHistorial) {

        return ResponseEntity.ok(
            historialService.buscarPorId(
                idVeterinaria,
                idHistorial
            )
        );
    }

    // Consultar historial clínico de una mascota
    @GetMapping("/mascota/{idMascota}")
    public ResponseEntity<List<HistorialClinico>> listarPorMascota(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idMascota) {

        return ResponseEntity.ok(
            historialService.listarPorMascota(
                idVeterinaria,
                idMascota
            )
        );
    }

    // Registrar una atención clínica
    @PostMapping
    public ResponseEntity<HistorialClinico> crear(
            @PathVariable Long idVeterinaria,
            @RequestBody HistorialClinico historial) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(
                historialService.crear(
                    idVeterinaria,
                    historial
                )
            );
    }

    // Actualizar un historial clínico
    @PutMapping("/{idHistorial}")
    public ResponseEntity<HistorialClinico> actualizar(
            @PathVariable Long idVeterinaria,
            @PathVariable Long idHistorial,
            @RequestBody HistorialClinico datos) {

        return ResponseEntity.ok(
            historialService.actualizar(
                idVeterinaria,
                idHistorial,
                datos
            )
        );
    }
}