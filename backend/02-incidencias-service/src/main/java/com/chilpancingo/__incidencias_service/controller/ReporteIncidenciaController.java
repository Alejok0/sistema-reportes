package com.chilpancingo.__incidencias_service.controller;

import com.chilpancingo.__incidencias_service.dto.ReporteIncidenciaRequest;
import com.chilpancingo.__incidencias_service.dto.ReporteIncidenciaResponse;
import com.chilpancingo.__incidencias_service.service.ReporteIncidenciaService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reporte-incidencia")
public class ReporteIncidenciaController {

    @Autowired
    private ReporteIncidenciaService service;

    @PostMapping
    public ReporteIncidenciaResponse crear(@RequestBody ReporteIncidenciaRequest request) {
        return service.crear(request);
    }

    @GetMapping
    public List<ReporteIncidenciaResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ReporteIncidenciaResponse obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @GetMapping("/reporte/{reporteId}")
    public List<ReporteIncidenciaResponse> listarPorReporte(@PathVariable Long reporteId) {
        return service.listarPorReporte(reporteId);
    }

    @GetMapping("/incidencia/{incidenciaId}")
    public List<ReporteIncidenciaResponse> listarPorIncidencia(@PathVariable Long incidenciaId) {
        return service.listarPorIncidencia(incidenciaId);
    }

    @PutMapping("/{id}")
    public ReporteIncidenciaResponse actualizar(@PathVariable Long id,
                                                @RequestBody ReporteIncidenciaRequest request) {
        return service.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}