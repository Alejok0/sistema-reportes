package com.chilpancingo.__incidencias_service.mapper;

import com.chilpancingo.__incidencias_service.dto.*;
import com.chilpancingo.__incidencias_service.entity.Incidencia;

import java.time.LocalDateTime;

public class IncidenciaMapper {

    public static Incidencia toEntity(IncidenciaRequest dto) {
        Incidencia i = new Incidencia();

        i.setTipoIncidenciaId(dto.getTipoIncidenciaId());
        i.setDepartamentoId(dto.getDepartamentoId());

        // estado por defecto
        i.setEstado(dto.getEstado() != null ? dto.getEstado() : "DETECTADA");

        i.setFechaCreacion(LocalDateTime.now());

        return i;
    }

    public static IncidenciaResponse toResponse(Incidencia i) {
        IncidenciaResponse dto = new IncidenciaResponse();

        dto.setId(i.getId());
        dto.setTipoIncidenciaId(i.getTipoIncidenciaId());
        dto.setDepartamentoId(i.getDepartamentoId());
        dto.setEstado(i.getEstado());
        dto.setFechaCreacion(i.getFechaCreacion());

        return dto;
    }

    public static void updateEntity(Incidencia i, IncidenciaRequest dto) {
        i.setTipoIncidenciaId(dto.getTipoIncidenciaId());
        i.setDepartamentoId(dto.getDepartamentoId());

        if (dto.getEstado() != null) {
            i.setEstado(dto.getEstado());
        }
    }
}