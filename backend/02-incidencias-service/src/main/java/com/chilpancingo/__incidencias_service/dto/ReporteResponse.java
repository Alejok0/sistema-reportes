package com.chilpancingo.__incidencias_service.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReporteResponse {

    private Long id;
    private Long usuarioId;
    private Long ubicacionId;
    private String descripcion;
    private String estado;
    private LocalDateTime fecha;
    private Long idMotivoCierre;
    private LocalDateTime fechaCierre;

    private List<String> evidenciaRutas;
}