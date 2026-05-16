package com.chilpancingo.__incidencias_service.dto;

import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IncidenciaCercanaResponse {

    private Long incidenciaId;
    private Long reporteRelacionadoId;
    private Long ubicacionId;

    private Long tipoIncidenciaId;
    private Long departamentoId;
    private String estado;
    private LocalDateTime fechaCreacion;

    private Double distanciaMetros;
    private String direccion;
    private String colonia;
}