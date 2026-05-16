package itch.solis.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import itch.solis.dto.NotificacionRequest;
import itch.solis.dto.NotificacionResponse;
import itch.solis.service.NotificacionService;

@RestController
@RequestMapping("/notificaciones")
public class NotificacionController {

    @Autowired
    private NotificacionService service;

    @PostMapping
    public NotificacionResponse crear(@RequestBody NotificacionRequest request) {
        return service.crear(request);
    }

    @GetMapping
    public List<NotificacionResponse> listar() {
        return service.listar();
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<NotificacionResponse> listarPorUsuario(@PathVariable Long usuarioId) {
        return service.listarPorUsuario(usuarioId);
    }

    @GetMapping("/usuario/{usuarioId}/no-leidas")
    public List<NotificacionResponse> listarNoLeidasPorUsuario(@PathVariable Long usuarioId) {
        return service.listarNoLeidasPorUsuario(usuarioId);
    }

    @GetMapping("/reporte/{reporteId}")
    public List<NotificacionResponse> listarPorReporte(@PathVariable Long reporteId) {
        return service.listarPorReporte(reporteId);
    }

    @GetMapping("/incidencia/{incidenciaId}")
    public List<NotificacionResponse> listarPorIncidencia(@PathVariable Long incidenciaId) {
        return service.listarPorIncidencia(incidenciaId);
    }

    @PutMapping("/{id}/leer")
    public NotificacionResponse marcarComoLeida(@PathVariable Long id) {
        return service.marcarComoLeida(id);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}