package com.chilpancingo.__incidencias_service.controller;

import java.util.List;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chilpancingo.__incidencias_service.dto.*;
import com.chilpancingo.__incidencias_service.entity.MotivoCierre;
import com.chilpancingo.__incidencias_service.service.ReporteService;

@RestController
@RequestMapping("/reportes")
public class ReportesController {
	@PutMapping("/{id}")
	public ReporteResponse actualizar(
	        @PathVariable Long id,
	        @RequestBody ReporteRequest request
	) {
	    return service.actualizar(id, request);
	}

	@GetMapping("/motivos-cierre")
	public List<MotivoCierre> listarMotivosCierre() {
	    return service.listarMotivosCierre();
	}

	@PutMapping("/{id}/validar")
	public ReporteResponse validarComoIncidencia(
	        @PathVariable Long id,
	        @RequestBody ValidarReporteRequest request
	) {
	    return service.validarComoIncidencia(id, request);
	}
    @Autowired
    private ReporteService service;

    @PostMapping
    public ReporteResponse crear(@RequestBody ReporteRequest request) {
        return service.crearReporte(request);
    }

    @GetMapping
    public List<ReporteResponse> listar() {
        return service.listar();
    }


    @GetMapping("/usuario/{usuarioId}")
    public List<ReporteResponse> listarPorUsuario(
            @PathVariable Long usuarioId
    ) {
        return service.listar()
                .stream()
                .filter(r -> r.getUsuarioId().equals(usuarioId))
                .toList();
    }

    @GetMapping("/verificador/{usuarioId}")
    public List<ReporteResponse> listarPorVerificador(@PathVariable Long usuarioId) {
        return service.listar()
                .stream()
                .filter(r -> "REVISANDO".equalsIgnoreCase(String.valueOf(r.getEstado())))
                .toList();
    }

    @GetMapping("/{id}")
    public ReporteResponse obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PutMapping("/{id}/estado")
    public ReporteResponse cambiarEstado(@PathVariable Long id,
                                         @RequestBody CambioEstadoRequest request) {
        return service.cambiarEstado(id, request);
    }

    @PutMapping("/{id}/cerrar")
    public ReporteResponse cerrar(@PathVariable Long id,
                                 @RequestBody CerrarReporteRequest request) {
        return service.cerrar(id, request);
    }
    
    @GetMapping("/{id}/incidencias-cercanas")
    public List<IncidenciaCercanaResponse> buscarIncidenciasCercanas(
            @PathVariable Long id,
            @RequestParam(defaultValue = "100") Double radioMetros
    ) {
        return service.buscarIncidenciasCercanas(id, radioMetros);
    }
    
    @PutMapping("/{reporteId}/anexar-incidencia/{incidenciaId}")
    public ReporteResponse anexarReporteAIncidencia(
            @PathVariable Long reporteId,
            @PathVariable Long incidenciaId
    ) {
        return service.anexarReporteAIncidencia(reporteId, incidenciaId);
    }
}
