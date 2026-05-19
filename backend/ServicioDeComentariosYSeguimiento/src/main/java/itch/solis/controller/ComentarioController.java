package itch.solis.controller;

import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import itch.solis.dto.ComentarioDto;
import itch.solis.entity.ComentarioEvidencia;
import itch.solis.repository.ComentarioEvidenciaRepository;
import itch.solis.service.ComentarioService;

@RestController
@RequestMapping("/api/comentarios")
public class ComentarioController {

    private final ComentarioService service;
    private final ComentarioEvidenciaRepository evidenciaRepository;

    public ComentarioController(
            ComentarioService service,
            ComentarioEvidenciaRepository evidenciaRepository
    ) {
        this.service = service;
        this.evidenciaRepository = evidenciaRepository;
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

    @GetMapping("/{comentarioId}/evidencias")
    public ResponseEntity<List<ComentarioEvidencia>> obtenerEvidenciasComentario(
            @PathVariable Long comentarioId
    ) {
        return ResponseEntity.ok(
                evidenciaRepository.findByComentarioIdOrderByFechaAsc(comentarioId)
        );
    }

    @PostMapping("/{comentarioId}/evidencias/upload")
    public ResponseEntity<ComentarioEvidencia> subirImagenComentario(
            @PathVariable Long comentarioId,
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        String nombre = UUID.randomUUID() + "_" + file.getOriginalFilename();

        File carpeta = new File("imagenes_comentarios").getAbsoluteFile();
        carpeta.mkdirs();

        File destino = new File(carpeta, nombre);
        file.transferTo(destino);

        ComentarioEvidencia evidencia = new ComentarioEvidencia();
        evidencia.setComentarioId(comentarioId);
        evidencia.setUrlImagen("/imagenes_comentarios/" + nombre);
        evidencia.setFecha(LocalDateTime.now());

        return ResponseEntity.ok(evidenciaRepository.save(evidencia));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.ok("Comentario eliminado correctamente");
    }
}