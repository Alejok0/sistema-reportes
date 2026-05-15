package itch.solis.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import itch.solis.dto.EvidenciaDto;
import itch.solis.service.EvidenciaService;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"})
@RequestMapping("/api/evidencias")
public class EvidenciaController {

    private final EvidenciaService service;

    public EvidenciaController(EvidenciaService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<EvidenciaDto>> obtenerTodas() {
        return ResponseEntity.ok(service.obtenerTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EvidenciaDto> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.obtenerPorId(id));
    }

    @GetMapping("/incidencia/{incidenciaId}")
    public ResponseEntity<List<EvidenciaDto>> obtenerPorIncidencia(@PathVariable Long incidenciaId) {
        return ResponseEntity.ok(service.obtenerPorIncidenciaId(incidenciaId));
    }

    @PostMapping
    public ResponseEntity<EvidenciaDto> guardar(@RequestBody EvidenciaDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.guardar(dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.ok("Evidencia eliminada correctamente");
    }
}