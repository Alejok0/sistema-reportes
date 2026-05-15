package itch.solis.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import itch.solis.dto.ComentarioDto;
import itch.solis.service.ComentarioService;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"})
@RequestMapping("/api/comentarios")
public class ComentarioController {

    private final ComentarioService service;

    public ComentarioController(ComentarioService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<ComentarioDto>> obtenerTodos() {
        return ResponseEntity.ok(service.obtenerTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ComentarioDto> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.obtenerPorId(id));
    }

    @GetMapping("/incidencia/{incidenciaId}")
    public ResponseEntity<List<ComentarioDto>> obtenerPorIncidencia(@PathVariable Long incidenciaId) {
        return ResponseEntity.ok(service.obtenerPorIncidenciaId(incidenciaId));
    }

    @PostMapping
    public ResponseEntity<ComentarioDto> guardar(@RequestBody ComentarioDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.guardar(dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.ok("Comentario eliminado correctamente");
    }
}