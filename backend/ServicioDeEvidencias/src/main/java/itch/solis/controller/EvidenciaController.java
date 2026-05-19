package itch.solis.controller;

import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import itch.solis.dto.EvidenciaDto;
import itch.solis.service.EvidenciaService;

@RestController
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174"
})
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
    public ResponseEntity<List<EvidenciaDto>> obtenerPorIncidencia(
            @PathVariable Long incidenciaId
    ) {
        return ResponseEntity.ok(
                service.obtenerPorIncidenciaId(incidenciaId)
        );
    }

    @PostMapping
    public ResponseEntity<EvidenciaDto> guardar(
            @RequestBody EvidenciaDto dto
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.guardar(dto));
    }

    @PostMapping("/upload/{incidenciaId}")
    public ResponseEntity<EvidenciaDto> subirImagen(
            @PathVariable Long incidenciaId,
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        String nombre =
                UUID.randomUUID() + "_" + file.getOriginalFilename();

        String ruta =
                "imagenes_reportes/" + nombre;

        File carpeta = new File("imagenes_reportes").getAbsoluteFile();
        carpeta.mkdirs();

        File destino = new File(carpeta, nombre);

        file.transferTo(destino);

        EvidenciaDto dto = new EvidenciaDto();

        dto.setIncidenciaId(incidenciaId);
        dto.setUrlImagen("/imagenes_reportes/" + nombre);
        dto.setFecha(LocalDateTime.now());

        EvidenciaDto guardada = service.guardar(dto);

        return ResponseEntity.ok(guardada);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable Long id) {

        service.eliminar(id);

        return ResponseEntity.ok(
                "Evidencia eliminada correctamente"
        );
    }
}
