package com.chilpancingo.__incidencias_service.mapper;

import java.time.LocalDateTime;
import java.util.List;

import com.chilpancingo.__incidencias_service.dto.ReporteRequest;
import com.chilpancingo.__incidencias_service.dto.ReporteResponse;
import com.chilpancingo.__incidencias_service.entity.EvidenciaReporte;
import com.chilpancingo.__incidencias_service.entity.Reporte;
import com.chilpancingo.__incidencias_service.util.EstadosReporte;

public class ReporteMapper {

    public static Reporte toEntity(ReporteRequest request) {

        Reporte r = new Reporte();

        r.setUsuarioId(request.getUsuarioId());
        r.setUbicacionId(request.getUbicacionId());
        r.setDescripcion(request.getDescripcion());

        if (request.getEstado() != null) {
            r.setEstado(request.getEstado());
        } else {
            r.setEstado(EstadosReporte.REPORTADO);
        }

        r.setFecha(LocalDateTime.now());

        return r;
    }

    public static ReporteResponse toResponse(
            Reporte reporte,
            List<EvidenciaReporte> evidencias
    ) {

        ReporteResponse r = new ReporteResponse();

        r.setId(reporte.getId());

        r.setUsuarioId(reporte.getUsuarioId());
        r.setUbicacionId(reporte.getUbicacionId());

        r.setDescripcion(reporte.getDescripcion());
        r.setEstado(reporte.getEstado());
        r.setFecha(reporte.getFecha());

        r.setEvidenciaRutas(
                evidencias.stream()
                        .map(EvidenciaReporte::getRuta)
                        .toList()
        );

        return r;
    }
}